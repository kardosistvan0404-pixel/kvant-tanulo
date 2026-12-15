/* PKK · 16. tétel: Vállalati kockázatkezelés sajátosságai, ERM koncepció, CFaR, EaR bemutatása. Korrelált kockázati
   faktorok szimulációja, Cholesky-dekompozíció.
   Források: PKK szóbeli tételsor (2024), Hull: Risk Management and Financial Institutions, 24. fejezet (ERM, kockázati
   étvágy és a béta, 24.1. képlet; kockázati kultúra: Wells Fargo, Santander–Metro do Porto, ABACUS; kognitív torzítások;
   stratégiai kockázatkezelés; 24.6., 24.7., 24.10. feladat), a PKK vállalati kockázatkezelés előadása (devizakockázat
   típusai, IAS 21, fedezeti eszközök, határidős fedezés példája, szintetikus forintforrás, fix–változó arány, WACC),
   a CFaR szemináriumi handout feladatai (a feladatok szövege és a megoldás módszere; a számokat itt saját kóddal
   számoljuk újra), Medvegyev P. – Száz J.: A meglepetések jellege a pénzügyi piacokon (Cholesky). A bootstrap példa
   hozammintája illusztratív, a historikus minta átlagára és szórására kalibrált. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normInv, rng, normal } = KTPlot;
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
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  // gyakorisági hisztogram lépcsős terület-adatsorként
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { let k = Math.floor((x - lo) / w); if (k === bins) k--; if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => pts.push([lo + k * w, n], [lo + (k + 1) * w, n]));
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) };
  }
  // percentilis lineáris interpolációval (mint az Excel PERCENTILIS függvénye), rendezett tömbön
  function pctl(s, p) { const h = (s.length - 1) * p, i = Math.floor(h), fr = h - i; return i + 1 < s.length ? s[i] + fr * (s[i + 1] - s[i]) : s[i]; }
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
  // Cholesky-felbontás; ha a mátrix nem pozitív definit, a hibás sor indexét adja vissza
  function cholesky(A) {
    const n = A.length, L = A.map(() => new Array(n).fill(0));
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
      let s = A[i][j]; for (let k = 0; k < j; k++) s -= L[i][k] * L[j][k];
      if (i === j) { if (s <= 1e-12) return { ok: false, row: i, rest: s, L }; L[i][i] = Math.sqrt(s); } else L[i][j] = s / L[j][j];
    }
    return { ok: true, L };
  }
  const ANN = 100 / 1.1 * 0.06 / (1 - Math.pow(1.06, -5)); // a beruházás évi annuitása (millió EUR)

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    erm: { w: 900, h: 330, aria: 'Az ERM felülről lefelé és alulról felfelé irányú folyamata',
      nodes: { B: party(450, 45, 'Igazgatóság', 'kockázati étvágy, kockázati politika', 'me', 270), R: party(450, 160, 'Kockázatkezelés (CRO)', 'aggregálás, limitek, monitoring', 'ccp', 270),
        U1: party(130, 280, 'Üzletág A', 'például hitelezés', 'bank', 200), U2: party(450, 280, 'Üzletág B', 'például treasury', 'bank', 200), U3: party(770, 280, 'Üzletág C', 'például biztosítás', 'bank', 200) },
      edges: [{ from: 'B', to: 'R', label: 'étvágy, célok', color: 'c4', lane: -1 }, { from: 'R', to: 'B', label: 'kockázati profil', color: 'c1', lane: -1 },
        { from: 'R', to: 'U1', label: 'limitek', color: 'c4', lane: -1 }, { from: 'U1', to: 'R', label: 'mért kockázat', color: 'c1', lane: -1 },
        { from: 'R', to: 'U3', label: 'limitek', color: 'c4', lane: -1 }, { from: 'U3', to: 'R', label: 'mért kockázat', color: 'c1', lane: -1 },
        { from: 'R', to: 'U2', color: 'c4', lane: -1 }, { from: 'U2', to: 'R', color: 'c1', lane: -1 }],
      caption: 'Hull szerint az ERM két irányból működik. <b>Felülről lefelé</b> (narancs): az igazgatóság meghatározza az egész szervezet kockázati étvágyát, és ezt a kockázatkezelés üzletági limitekre bontja. <b>Alulról felfelé</b> (kék): az üzletágak mérik a saját kockázataikat (VaR, hitelkockázat, CFaR), a kockázatkezelés ezeket a köztük lévő korrelációkkal együtt összesíti, és visszajelzi az igazgatóságnak, belefér-e a teljes kockázati profil az étvágyba. Mindkét irány kell: az első adja a célt, a második az ellenőrzést.' },
    mdp: { w: 900, h: 250, aria: 'A Santander és a Metro do Porto hógolyó-swapja',
      nodes: { H: party(140, 105, 'Hitelezők', 'a vasút meglévő hitelei', 'mkt', 190), M: party(450, 105, 'Metro do Porto', 'állami vasúttársaság', 'me', 220), S: party(770, 105, 'Santander', 'swappartner', 'bank', 180) },
      edges: [{ from: 'M', to: 'H', label: '4,76% kamat', color: 'c2' }, { from: 'S', to: 'M', label: '4,76%', color: 'c3', lane: -1 }, { from: 'M', to: 'S', label: '1,76% + felár', color: 'c2', lane: -1 }],
      notes: [{ x: 450, y: 205, text: 'felár: első két év 0, utána negyedévente: max[0; előző felár + 2·max(2% − R; 0) + 2·max(R − 6%; 0) − D]' }, { x: 450, y: 230, text: 'R: 3 havi Euribor; D = 0,5%, ha 2% ≤ R ≤ 6%, különben 0' }],
      caption: 'Hull 24.2. esettanulmánya (2007, 14 éves swap). A Santander átvállalta a vasút 4,76%-os finanszírozási költségét, cserébe a vasút 1,76% plusz egy felárat fizetett. Ha az Euribor 2% és 6% között marad, a felár nem nő, és a vasút évi 3 százalékpontot spórol. A felár azonban <b>halmozódik</b>: minden negyedévben az előző negyedévi felárhoz adódik a sávon kívüli eltérés kétszerese, és csak lassan (negyedévente 0,5 százalékponttal) csökken. 2009-re az Euribor 2% alá esett, és évekig ott maradt; a felár 2013 szeptemberére 40,6%-ra nőtt. Per lett belőle, a hasonló ügyletek többségét peren kívül rendezték.' },
    fwd: { w: 900, h: 260, aria: 'Kintlévőség fedezése határidős devizaeladással',
      nodes: { C: party(450, 55, 'Brit vállalat', 'funkcionális deviza: GBP', 'me', 230), V: party(140, 195, 'Amerikai vevő', '1 millió USD, augusztus 15-én fizet', 'mkt', 250), B: party(760, 195, 'Bank', '2 hónapos USD-eladási forward', 'bank', 240) },
      edges: [{ from: 'V', to: 'C', label: '1 000 000 USD', color: 'c3' }, { from: 'C', to: 'B', label: '1 000 000 USD', color: 'c2', lane: -1 }, { from: 'B', to: 'C', label: '793 651 GBP', color: 'c3', lane: -1 }],
      caption: 'A vállalati kockázatkezelés előadásának példája. Június 15-én a brit vállalat 1 millió dolláros számlát állít ki, a számla augusztus 15-én esedékes. Aznap az árfolyam 1,25 USD/GBP, így a könyvekben 800 000 fontos követelés szerepel. Ugyanaznap eladja a bankjának a dollárt két hónapos határidőre 1,26-os árfolyamon: augusztusban bármi lesz az árfolyam, a vevő dollárját átadja a banknak, és 1 000 000 / 1,26 = 793 651 fontot kap. A fedezés nem nyereséget ígér, hanem <b>biztos pénzáramot</b>.' },
    fwdcf: { type: 'cf', n: 2, w: 720, rowH: 118, left: 190, right: 150, ticks: ['06.15: számla, forward', '07.15', '08.15: fizetés'],
      rows: [{ name: 'Követelés', sub: 'a vevőtől, USD', flows: [{ t: 2, v: 1, text: '+1 000 000 USD', color: 'c3' }] },
        { name: 'Forward', sub: 'eladás 1,26 USD/GBP-n', flows: [{ t: 2, v: -1, text: '−1 000 000 USD', color: 'c2', dx: -48 }, { t: 2, v: 0.79, text: '+793 651 GBP', color: 'c3', dx: 48 }] },
        { name: 'Együtt', sub: 'a dollár kiesik', flows: [{ t: 2, v: 0.79, text: '+793 651 GBP, biztosan', color: 'c1' }] }],
      caption: 'Ugyanez idővonalon. A dollárbevétel és a forward dollárkifizetése kioltja egymást, csak a rögzített fontösszeg marad. A forwardnak ma nincs ára (pénzmozgás nélkül jön létre); a bank csak partnerkockázati limitet (hitelkeretet) köt le a vállalatra.' },
    swap: { w: 900, h: 300, aria: 'Szintetikus forintforrás euróhitelből és devizaswapból',
      nodes: { C: party(450, 50, 'Magyar vállalat', 'forintra van szüksége', 'me', 220), L: party(150, 200, 'EUR-hitelező bank', 'k_EUR kamatra hitelez', 'bank', 220), S: party(750, 200, 'Swappartner bank', 'EUR/HUF devizaswap', 'bank', 220) },
      edges: [{ from: 'L', to: 'C', label: 'EUR-hitel', color: 'c3', lane: -1 }, { from: 'C', to: 'L', label: 'EUR kamat és tőke', color: 'c2', lane: -1 },
        { from: 'C', to: 'S', label: 'ma EUR, lejáratkor HUF', color: 'c2', lane: -1 }, { from: 'S', to: 'C', label: 'ma HUF, lejáratkor EUR', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 282, text: 'szintetikus forintkamat: k* ≈ k_EUR + (r_HUF − r_EUR)' }],
      caption: 'Az előadás példája. Ha a vállalat euróban olcsóbban jut hitelhez, mint forintban, felveheti az eurót, és egy devizaswappal forintra cserélheti: ma eurót ad és forintot kap (azonnali láb), lejáratkor forintot ad vissza és eurót kap (határidős láb), amiből visszafizeti a hitelt. Az árfolyamkockázat eltűnik, a forintforrás tényleges kamata pedig az euró hitelkamat plusz a két pénzpiaci kamat különbsége, mert a swap határidős árfolyama a fedezett kamatparitásból adódik.' },
    loan: { type: 'cf', n: 5, w: 720, rowH: 150, left: 190, ticks: ['0', '1. év', '2. év', '3. év', '4. év', '5. év'],
      rows: [{ name: 'USD-hitel', sub: 'millió USD, LIBOR + 2%', flows: [{ t: 0, v: 100, text: '+100', color: 'c3' }, { t: 1, v: -3, text: '−3,00' }, { t: 2, v: -3.1, text: '−(r₁+2%)·100' }, { t: 3, v: -3.1 }, { t: 4, v: -3.1 }, { t: 5, v: -103, text: '−100 − kamat' }] },
        { name: 'Beruházás', sub: 'millió EUR, 6%-os annuitás', flows: [{ t: 0, v: -90.9, text: '−90,91' }, { t: 1, v: 21.58, text: '+21,58' }, { t: 2, v: 21.58 }, { t: 3, v: 21.58 }, { t: 4, v: 21.58 }, { t: 5, v: 21.58, text: '+21,58' }] }],
      caption: 'A handout 2. feladatának pénzáramai. A dollárban fizetett kamatot és tőkét az adott évi EUR/USD árfolyamon kell euróra váltani, ezért a vállalat nettó euró-pénzárama két kockázati tényezőtől függ: az árfolyamtól és a LIBOR-tól. A t-edik évi kamatot a t−1-edik év végén megfigyelt LIBOR határozza meg (a kamatot előre fixálják, utólag fizetik), így az 1. évi kamat (1% + 2%)·100 = 3 millió dollár már ma ismert.' },
    oil: { w: 900, h: 300, aria: 'Az olajimportőr pénzáramai',
      nodes: { C: party(450, 50, 'Magyar olajkereskedő', 'havonta 1 millió hordó', 'me', 240), S: party(140, 175, 'Olajpiac', 'dollárban, piaci áron', 'mkt', 200), K: party(760, 175, 'Hazai vevők', '40 000 Ft/hordó, rögzített áron', 'mkt', 240), B: party(450, 260, 'Bank', 'USD-vétel forintért', 'bank', 200) },
      edges: [{ from: 'C', to: 'S', label: 'USD, piaci ár', color: 'c2', lane: -1 }, { from: 'S', to: 'C', label: 'olaj', color: 'c1', lane: -1 }, { from: 'K', to: 'C', label: '40 Mrd Ft/hó', color: 'c3' },
        { from: 'C', to: 'B', label: 'HUF', color: 'c2', lane: -1 }, { from: 'B', to: 'C', label: 'USD', color: 'c3', lane: -1 }],
      caption: 'A handout 3. feladata. A bevétel forintban rögzített (havi 1 millió hordó, hordónként 40 000 Ft), a költség viszont az olaj dolláros piaci ára szorozva a USD/HUF árfolyammal, ráadásul havi 50 millió Ft működési költség is van. A vállalat tehát egyszerre két kockázati tényezőnek van kitéve (olajár, árfolyam), de csak a szorzatuk, a forintban kifejezett olajár számít. Fedezés: olaj-határidős ügylet vagy olajswap és határidős dollárvétel, vagy forintban elszámolt olajswap.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 16. tétel</p>
  <h1>Vállalati kockázatkezelés: ERM, CFaR, EaR és korrelált kockázati tényezők</h1>
  <p class="hero-lead">Egy bankot jellemzően az érdekel, mennyit érhet holnap vagy tíz nap múlva a portfóliója. Egy termelő vagy kereskedő vállalatot az, hogy a következő negyedévekben és években lesz-e elég pénze kamatot fizetni, beruházni és osztalékot adni. A tétel bemutatja, miben más a vállalati kockázatkezelés, mit jelent az egész vállalatot átfogó kockázatkezelés (ERM) és a kockázati étvágy, hogyan mérjük a pénzáram és az eredmény kockázatát (CFaR, EaR), és hogyan szimulálunk egymással korreláló kockázati tényezőket Cholesky-felbontással.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha}(\text{CF}_t)}, \qquad \htmlClass{c-prem}{x = L\,\varepsilon,\quad L L^{\top} = \Sigma}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>CFaR: mennyivel maradhat el a pénzáram a várttól α valószínűséggel</span><span><i class="c-prem-bg"></i>Cholesky: független véletlen számokból korrelált kockázati tényezők</span></div>
  </div>
  <ol class="story">
    <li><a href="#t16-erm"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="45" y="6" width="30" height="14" rx="3" fill="var(--hero-accent)"/><g fill="currentColor" opacity=".5"><rect x="8" y="44" width="28" height="14" rx="3"/><rect x="46" y="44" width="28" height="14" rx="3"/><rect x="84" y="44" width="28" height="14" rx="3"/></g><path d="M60 20 V44 M60 30 L22 44 M60 30 L98 44" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. ERM</b><span>étvágy, limitek, kultúra</span></a></li>
    <li><a href="#t16-fx"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 20, 50 50, 70 30 S 100 20, 112 28" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M8 34 H112" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>2. Fedezés</b><span>deviza, kamat, áru</span></a></li>
    <li><a href="#t16-cfar"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".45"><rect x="20" y="40" width="10" height="16"/><rect x="32" y="26" width="10" height="30"/><rect x="44" y="14" width="10" height="42"/><rect x="56" y="10" width="10" height="46"/><rect x="68" y="20" width="10" height="36"/><rect x="80" y="34" width="10" height="22"/></g><rect x="8" y="48" width="10" height="8" fill="var(--hero-accent)"/><path d="M19 8 V58" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>3. CFaR, EaR</b><span>a pénzáram alsó kvantilise</span></a></li>
    <li><a href="#t16-chol"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".5"><circle cx="20" cy="50" r="3"/><circle cx="34" cy="42" r="3"/><circle cx="46" cy="38" r="3"/><circle cx="58" cy="30" r="3"/><circle cx="72" cy="26" r="3"/><circle cx="86" cy="18" r="3"/><circle cx="100" cy="12" r="3"/></g><path d="M14 54 L106 8" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>4. Cholesky, MC</b><span>korrelált szimuláció</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t16-hatter">Elmélet</a><a href="#t16-vall">Mi más a vállalatnál?</a><a href="#t16-erm">ERM</a><a href="#t16-kult">Kockázati kultúra</a><a href="#t16-fx">Vállalati kockázatok, fedezés</a>
  <a href="#t16-cfar">CFaR, EaR</a><a href="#t16-chol">Cholesky</a><a href="#t16-mc">Monte Carlo CFaR</a><a href="#t16-boot">Bootstrap EaR</a><a href="#t16-folyamat">Folyamat</a><a href="#t16-hibak">Hibák</a><a href="#t16-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t16-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Vállalati kockázatkezelés</b><i>corporate risk management</i><p>A nem pénzügyi vállalatok (termelők, kereskedők, közművek) pénzügyi kockázatainak azonosítása, mérése és kezelése. A kockázat itt nem egy kereskedési portfólióból, hanem a működésből ered: a vállalat devizában ad el, nyersanyagot vásárol, változó kamatra vesz fel hitelt.</p></div>
  <div><b>ERM</b><i>enterprise risk management</i><p>Egész vállalatot átfogó kockázatkezelés. Ahelyett, hogy minden kockázatot (piaci, hitel-, működési, stratégiai, hírnév) a saját „silójában” kezelnénk, egyetlen keretben nézi őket, a köztük lévő kölcsönhatásokkal együtt, és a vállalat stratégiájához köti.</p></div>
  <div><b>Kockázati étvágy</b><i>risk appetite</i><p>Az a kockázatmennyiség (és -fajta), amelyet a szervezet a céljai érdekében hajlandó vállalni. Az igazgatóság hagyja jóvá. Egy része számszerű („95% valószínűséggel ne veszítsünk többet 10%-nál egy év alatt”), egy része szöveges („nem vállalunk a hírnevünket veszélyeztető ügyletet”).</p></div>
  <div><b>Kockázatviselő képesség, limit, profil</b><i>capacity, limits, profile</i><p>A kockázatviselő képesség a felső határ, amelyet a vállalat még túlél (tőke, likviditás, kovenánsok). Az étvágy ennél kisebb. A limitek az étvágyat bontják le üzletágakra és kockázattípusokra. A kockázati profil a ténylegesen vállalt kockázat, ezt mérjük a limitekhez.</p></div>
  <div><b>Kockázati kultúra</b><i>risk culture</i><p>Az, hogy a szervezetben hogyan születnek a döntések: mérlegelik-e a hosszabb távú kockázatokat a rövid távú nyereség mellett. A jó kockázati kultúra nem azt jelenti, hogy nem vállalnak kockázatot, hanem azt, hogy tudatosan, a hozammal és az étvággyal összevetve vállalják.</p></div>
  <div><b>Pénzáram (cash flow) és eredmény</b><i>cash flow vs. earnings</i><p>A pénzáram a ténylegesen be- és kifolyó pénz egy időszakban. Az eredmény számviteli fogalom: időbeli elhatárolásokat, értékcsökkenést, nem realizált átértékelést is tartalmaz. Egy vállalat lehet nyereséges, és mégis fizetésképtelenné válhat, ha a pénz rossz időben jön be.</p></div>
  <div><b>CFaR</b><i>cash flow at risk</i><p>Kockáztatott pénzáram: egy adott jövőbeli időszak pénzáramának az a része, amely α (például 95%) valószínűséggel nem vész el. Két szokás van: a <b>relatív</b> CFaR a várható pénzáram és az alsó kvantilis különbsége, az <b>abszolút</b> CFaR maga az alsó kvantilis. Mindig meg kell mondani, melyiket használjuk.</p></div>
  <div><b>EaR</b><i>earnings at risk</i><p>Kockáztatott eredmény: ugyanaz a gondolat, mint a CFaR, de a számviteli eredményre (például az éves adózott eredményre vagy az EBITDA-ra). Akkor hasznos, ha a befektetők, a hitelezők (kovenánsok) vagy a menedzsment ösztönzői az eredményhez kötődnek.</p></div>
  <div><b>Kvantilis</b><i>quantile</i><p>Az eloszlás $q_{p}$ kvantilise az az érték, amely alá a kimenetek $p$ hányada esik. A $q_{5\%}$ tehát az az érték, amelynél csak 5% valószínűséggel kapunk rosszabbat. Szimulációnál a rendezett minta megfelelő eleme (vagy két elem közötti interpoláció).</p></div>
  <div><b>Természetes fedezés</b><i>natural hedge</i><p>Fedezés származtatott ügylet nélkül: a vállalat úgy alakítja a működését vagy finanszírozását, hogy a kockázatok kioltsák egymást. Például az euróbevételű exportőr euróban vesz fel hitelt, vagy euróban vásárol alapanyagot.</p></div>
  <div><b>Devizakockázat típusai</b><i>transaction, translation, economic</i><p><b>Tranzakciós kockázat</b>: már megkötött, devizában szóló jövőbeli kifizetések forintértéke változik. <b>Átváltási kockázat</b>: a külföldi leányvállalat mérlegét a konszolidációkor át kell váltani. <b>Gazdasági kockázat</b>: az árfolyam a vállalat versenyhelyzetét és a még meg sem kötött jövőbeli üzleteit is érinti.</p></div>
  <div><b>Monte Carlo szimuláció</b><i>Monte Carlo simulation</i><p>A kockázati tényezők jövőbeli értékét sokszor (például 1000-szer) véletlenszerűen előállítjuk egy feltételezett eloszlásból, mindegyik forgatókönyvben kiszámoljuk a pénzáramot, és a kapott mintából becsüljük az eloszlást, a várható értéket és a kvantilist.</p></div>
  <div><b>Historikus (bootstrap) szimuláció</b><i>bootstrap</i><p>Nem tételezünk fel eloszlást: a múltban megfigyelt hozamokból húzunk visszatevéssel, és ezekből rakjuk össze a jövőbeli pályákat. Így a vastag farok és a ferdeség megmarad, de csak az lehet a jövőben, ami a mintában már megtörtént.</p></div>
  <div><b>Kovarianciamátrix, pozitív definit</b><i>covariance matrix</i><p>A Σ mátrix főátlójában a varianciák, máshol a kovarianciák állnak. Pozitív definit, ha minden nem nulla súlyvektorral képzett portfólió varianciája pozitív. Csak ilyen mátrixnak van Cholesky-felbontása; egy tetszőlegesen kitöltött „korrelációs mátrix” nem feltétlenül ilyen.</p></div>
  <div><b>Cholesky-felbontás</b><i>Cholesky decomposition</i><p>Egy szimmetrikus, pozitív definit mátrix felírása egy alsó háromszögmátrix és a transzponáltja szorzataként: $\Sigma = L L^{\top}$. Ha $\varepsilon$ független standard normális változók vektora, akkor $x = L\varepsilon$ kovarianciamátrixa éppen Σ.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Modigliani és Miller 1958-as tételéből az következik, hogy tökéletes piacon a vállalatnak nem érdemes fedeznie: a részvényesek maguk is diverzifikálhatnak vagy fedezhetnek, a fedezés tehát nem növeli a vállalat értékét. A valódi piacok azonban nem tökéletesek. Smith és Stulz (1985) megmutatta, hogy a pénzügyi nehézség költségei (csődeljárás, elpártoló vevők és beszállítók) és a progresszív, konvex adófüggvény miatt az ingadozó eredmény értéket rombol. Froot, Scharfstein és Stein (1993) azt, hogy ha a külső finanszírozás drága, a pénzáram-ingadozás miatt elmaradnak jó beruházások; a fedezés célja tehát annak biztosítása, hogy a vállalatnak legyen pénze a beruházásaira. Stulz (1996) szerint a vállalati kockázatkezelés feladata nem a szórás minimalizálása, hanem az alsó farok, a pénzügyi nehézség elkerülése.</p>
<p>A gyakorlatot a kilencvenes évek botrányai formálták. A német Metallgesellschaft amerikai leányvállalata 1993-ban tíz évre rögzített áron adott el olajtermékeket, és rövid lejáratú határidős ügyletekkel fedezte magát. Gazdaságilag a fedezés értelmes volt, de amikor az olajár esett, a határidős pozíciókon azonnal pótfedezetet kellett fizetni, míg a hosszú szerződések nyeresége csak évek alatt jött volna be. A vállalat a pénzáram-kockázatba bukott bele, és mintegy 1,3 milliárd dolláros veszteséggel zárta a pozíciókat. 1994-ben a Procter &amp; Gamble a Bankers Trusttól vett, általa nem értett kamatderivatívákon veszített; Hull ezt a kockázati kultúra tankönyvi példájaként hozza. A bankoknak a J.P. Morgan 1994-ben tette elérhetővé a RiskMetrics VaR-módszertanát; a vállalati megfelelőjét, a CFaR-t és EaR-t a RiskMetrics Group 1999-es CorporateMetrics kézikönyve fogalmazta meg.</p>
<p>Az ERM a belső kontroll felől érkezett. Az amerikai COSO (a Treadway Bizottság támogató szervezeteinek bizottsága) 1992-ben belső kontroll keretrendszert adott ki, majd az Enron-botrány és a Sarbanes–Oxley törvény (2002) után 2004-ben az ERM integrált keretrendszerét, amelyet 2017-ben a stratégiához és a teljesítményhez kötve átdolgozott. A nemzetközi ISO 31000 szabvány 2009-ben jelent meg (2018-ban frissítették). A pénzügyi válság után a Pénzügyi Stabilitási Tanács (FSB) 2013-ban kiadta a hatékony kockázatiétvágy-keretrendszer elveit, és a felügyeletek azóta elvárják a bankoktól az igazgatóság által jóváhagyott kockázatiétvágy-nyilatkozatot.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Pénzáram, nem piaci érték</strong><p>A vállalat nem tudja holnap eladni a gyárát vagy a vevőkapcsolatait. Ezért nem az a kérdés, mennyit ér ma a kitettség, hanem az, hogy a következő évek pénzárama elég lesz-e a kötelezettségekre és a beruházásokra.</p></div>
  <div class="tile t2"><strong>Egyben, nem silókban</strong><p>Az ERM az összes kockázatot egy keretben nézi, a közöttük lévő korrelációval, felülről az étvágyból kiindulva és alulról a mérésekből összesítve. A kockázati kultúra legalább annyira fontos, mint a modell.</p></div>
  <div class="tile t3"><strong>A tényezők együtt mozognak</strong><p>Árfolyam, kamat, nyersanyagár: a pénzáram egyszerre több, egymással korreláló tényezőtől függ. A Monte Carlo szimulációhoz ezért korrelált véletlen számok kellenek, ezeket a Cholesky-felbontás állítja elő.</p></div>
</div>

<details class="derive"><summary>Levezetés: a kockázati étvágyból a béta, a CFaR normális esetben, a lognormális lépés, a Cholesky-mátrix és a 3×3-as korrelációs mátrix</summary>
<p><b>1. Kockázati étvágyból béta (Hull 24.1).</b> Az alap a vagyona β részét a piaci portfólióba, $1-\beta$ részét kockázatmentesen fekteti. Ekkor a várható hozam és a szórás</p>
$$\mu_P = (1-\beta)R_F + \beta R_M, \qquad \sigma_P = \beta\,\sigma_M$$
<p>Normális eloszlásnál annak a valószínűsége, hogy a hozam a megengedett $R^{*}$ alá esik, $N\big((R^{*} - \mu_P)/\sigma_P\big)$. Ezt $1-p$-vel egyenlővé téve és β-ra rendezve:</p>
$$\frac{R^{*} - (1-\beta)R_F - \beta R_M}{\beta\sigma_M} = N^{-1}(1-p) \quad\Longrightarrow\quad \beta = \frac{R^{*} - R_F}{R_M - R_F + N^{-1}(1-p)\,\sigma_M}$$
<p>A számláló negatív ($R^{*} \lt R_F$). Ha a nevező is negatív, ez a legnagyobb megengedett béta; ha a nevező pozitív, a piaci többlethozam olyan nagy a szóráshoz képest, hogy a feltétel semmilyen pozitív bétánál nem köt.</p>
<p><b>2. CFaR normális eloszlásnál.</b> Ha $\text{CF}_t \sim N(\mu, \sigma^2)$, akkor az alsó kvantilis $q_{1-\alpha} = \mu + N^{-1}(1-\alpha)\,\sigma = \mu - z_{\alpha}\sigma$, így a relatív CFaR egyszerűen a szórás többszöröse:</p>
$$\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha} = z_{\alpha}\,\sigma, \qquad z_{95\%} = 1{,}645$$
<p>Ha a pénzáram lineárisan függ a kockázati tényezőktől, $\text{CF} = a + b^{\top}x$, akkor $\sigma^2 = b^{\top}\Sigma\, b$, ugyanúgy, mint a delta-normál VaR-nál. A valódi vállalati pénzáramok azonban többnyire nem lineárisak (például devizában fizetett kamat osztva az árfolyammal), ezért a gyakorlatban szimulálunk.</p>
<p><b>3. Monoton függvény kvantilise.</b> Ha a pénzáram egyetlen tényező monoton függvénye, $\text{CF} = g(S)$, akkor a kvantilis átvihető: növekvő $g$-nél $q_{p}(\text{CF}) = g\big(q_{p}(S)\big)$. A handout 2. feladatában az 1. évi pénzáram csak az árfolyamtól függ, és növekvő függvénye, így a szimulációt pontos képlettel ellenőrizhetjük.</p>
<p><b>4. A lognormális lépés és a „nincs trend” feltevés.</b> A handout szerint a loghozam normális: $\ln(S_t/S_{t-1}) = m_S + \sigma_S x_t$. Ekkor $\mathbb{E}[S_t \mid S_{t-1}] = S_{t-1}e^{m_S + \sigma_S^2/2}$. Ha azt akarjuk, hogy a várható érték ne változzon (nincs trend), akkor $m_S = -\sigma_S^2/2$ kell; ezért szerepel a szemináriumi táblában $m = -0{,}1^2/2 = -0{,}005$ az árfolyamnál és $-0{,}05^2/2 = -0{,}00125$ a LIBOR-nál.</p>
<p><b>5. A 2×2-es Cholesky-mátrix.</b> Keressük az $x_1 = \varepsilon_1$, $x_2 = a\,\varepsilon_1 + b\,\varepsilon_2$ alakú változókat úgy, hogy $\text{Var}(x_2) = 1$ és $\text{Cov}(x_1, x_2) = \rho$ legyen. A függetlenség miatt $\text{Cov}(x_1,x_2) = a = \rho$ és $\text{Var}(x_2) = a^2 + b^2 = 1$, ahonnan $b = \sqrt{1-\rho^2}$:</p>
$$x_1 = \varepsilon_1, \qquad x_2 = \rho\,\varepsilon_1 + \sqrt{1-\rho^2}\,\varepsilon_2, \qquad L = \begin{pmatrix} 1 & 0 \\ \rho & \sqrt{1-\rho^2}\end{pmatrix}$$
<p><b>6. Általános eset.</b> Az $L L^{\top} = \Sigma$ egyenletet soronként, balról jobbra oldjuk meg:</p>
$$l_{jj} = \sqrt{\sigma_{jj} - \sum_{k \lt j} l_{jk}^2}, \qquad l_{ij} = \frac{1}{l_{jj}}\Big(\sigma_{ij} - \sum_{k \lt j} l_{ik}\, l_{jk}\Big) \quad (i \gt j)$$
<p>Ha $\varepsilon$ független standard normális vektor ($\text{Cov}(\varepsilon) = I$), akkor $\text{Cov}(L\varepsilon) = L\,I\,L^{\top} = \Sigma$. A gyök alatti mennyiség csak akkor pozitív minden lépésben, ha Σ pozitív definit.</p>
<p><b>7. Mikor lehet három korreláció egyszerre?</b> Egy 3×3-as korrelációs mátrix akkor pozitív definit, ha a determinánsa pozitív (a 2×2-es főminorok $1-\rho^2 \gt 0$ feltétele mellett):</p>
$$\det R = 1 + 2\rho_{12}\rho_{13}\rho_{23} - \rho_{12}^2 - \rho_{13}^2 - \rho_{23}^2 \gt 0 \iff \rho_{23} \in \Big(\rho_{12}\rho_{13} \pm \sqrt{(1-\rho_{12}^2)(1-\rho_{13}^2)}\Big)$$
<p>Ha például két tényező egyaránt erősen pozitívan korrelál egy harmadikkal, akkor egymással sem lehetnek erősen negatívan korreláltak. Ezt a feltételt sérti a „kézzel kitöltött” stresszkorrelációs mátrix, és ilyenkor a Cholesky-felbontás elakad.</p>
</details>

<h3>A vállalati kockázatmérés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kockázati tényezők loghozamai együttesen normális eloszlásúak, állandó szórással és korrelációval.</b> Erre épül a Monte Carlo szimuláció és a Cholesky-felbontás: a korrelált normális vektor teljesen leírható a várható értékkel és a kovarianciamátrixszal. A valóságban a hozamok vastag farkúak, a korreláció válságban megnő, ezért a normális feltevés a szélsőséges kimeneteket alábecsüli; ezen a historikus bootstrap vagy a stresszteszt segít.</p>
<p><b>2. A tényezőknek nincs trendje (a várható jövőbeli érték a mai érték).</b> A handout ezt írja elő, és ettől lesz a szimuláció „semleges”: nem fogadunk az árfolyam irányára. Következetesebb lenne a határidős árfolyamot venni várható értéknek, mert az a kamatkülönbséget is tartalmazza. A bootstrap példában éppen az a tanulság, hogy a múltbeli trend akaratlanul is bekerülhet az előrejelzésbe.</p>
<p><b>3. A mennyiségek és az üzleti döntések rögzítettek.</b> A példákban a vállalat havonta pontosan 1 millió hordót ad el rögzített áron, és a beruházás hozama fix. Ez teszi a pénzáramot a piaci tényezők egyszerű függvényévé. A valóságban a mennyiség is kockázatos (mennyiségi kockázat), és a vállalat reagál: áremelést próbál, költséget csökkent. Ezt a gazdasági kockázat fogalma ragadja meg.</p>
<p><b>4. Historikus szimulációnál a múltbeli hozamok függetlenek, azonos eloszlásúak, és a múlt reprezentatív.</b> A bootstrap egymástól függetlenül húzza a havi hozamokat, így elveszik a volatilitás csoportosulása és az esetleges átlaghoz való visszahúzás. Ha a minta egy erős emelkedő trendet tartalmaz, az a szimulált jövőbe is átkerül.</p>
<p><b>5. Az éven belüli pénzáramok időértékét elhanyagoljuk.</b> A handout 3. feladata ezt kifejezetten előírja: a havi pénzáramokat egyszerűen összeadjuk. Kis kamatnál és egyéves horizontnál ez kis hiba; több évre már diszkontálni kellene.</p>
<p><b>6. A kockázati étvágy egyetlen kvantilissel kifejezhető.</b> A CFaR ugyanúgy kvantilis, mint a VaR, ezért nem mondja meg, mekkora a veszteség a legrosszabb α-n túli esetekben, és nem is szubadditív. A kockázati étvágyat ezért több mutatóval (CFaR, a kovenánsok teljesülésének valószínűsége, minősítés megtartása) és szöveges elvekkel együtt érdemes megfogalmazni.</p>
<p><b>7. A korrelációs mátrix pozitív definit.</b> Csak ilyen mátrixnak van Cholesky-felbontása. Becsült mátrixnál ez automatikusan teljesül, ha elég hosszú a minta; kézzel módosított (stresszelt) korrelációknál ellenőrizni kell, különben a szimuláció nem futtatható.</p>
</div>
</section>

<section class="sec" id="t16-vall">
<h2><span class="num">1</span>Miben más a vállalati kockázatkezelés?</h2>
<p>A PKK korábbi tételei a bankok és befektetők szemszögéből mérték a kockázatot: egy portfólió piaci értékének eloszlását néztük egy rövid horizonton, és feltételeztük, hogy a pozíció szükség esetén lezárható. Egy vállalatnál ezek a feltevések nem állnak.</p>
<table class="t"><tr><th>Szempont</th><th>Bank, befektető</th><th>Nem pénzügyi vállalat</th></tr>
<tr><td>Mit féltünk?</td><td>a portfólió piaci értékét</td><td>a pénzáramot és a számviteli eredményt</td></tr>
<tr><td>Horizont</td><td>1–10 nap (piaci kockázat), 1 év (hitelkockázat)</td><td>negyedév, üzleti év, több éves terv</td></tr>
<tr><td>Lezárható-e a kitettség?</td><td>a kereskedési pozíció gyorsan eladható vagy fedezhető</td><td>az üzleti kitettség (gyár, vevőkör, beszállítói szerződés) nem</td></tr>
<tr><td>Kockázati tényezők</td><td>piaci árak, kamatok, felárak</td><td>árak és <b>mennyiségek</b>, nyersanyag, árfolyam, kamat, működés</td></tr>
<tr><td>Mérőszám</td><td>VaR, ES</td><td>CFaR, EaR, kovenánsok teljesülésének valószínűsége</td></tr>
<tr><td>Szabályozás</td><td>Bázel, CRR: tőkekövetelmény</td><td>számvitel (IFRS 9 fedezeti elszámolás, IAS 21), hitelszerződés</td></tr>
<tr><td>Cél</td><td>a tőke elég legyen a veszteségekre</td><td>a vállalat finanszírozni tudja a működést és a beruházást</td></tr></table>

<h3>Miért fedez egyáltalán egy vállalat?</h3>
<p>Modigliani és Miller világában a fedezés felesleges, mert a részvényes maga is diverzifikálhat. Hogy a valóságban mégis érdemes, annak négy fő oka van. Az első a <b>pénzügyi nehézség költsége</b>: ha a pénzáram egy rossz évben a kötelezettségek alá esik, a vállalat drágán kénytelen forrást szerezni, a vevők és beszállítók bizalmatlanná válnak, a legrosszabb esetben csőd következik; a fedezés ennek a valószínűségét csökkenti. A második az <b>adózás konvexitása</b>: ha a jó években magasabb kulccsal adózik a vállalat, mint amennyi adót a rossz években megtakarít, az ingadozó eredmény után átlagosan több adót fizet. A harmadik a <b>beruházások finanszírozása</b> (Froot–Scharfstein–Stein): ha a belső forrás olcsóbb, mint a külső, akkor a pénzáram ingadozása miatt jó beruházások maradnak el, éppen akkor, amikor pénz kellene rájuk. A negyedik az <b>érintettek érdeke</b>: a menedzserek, munkavállalók és hitelezők nem tudják diverzifikálni a vállalathoz kötődő kockázatukat, ezért stabilabb vállalatnak jobb feltételekkel dolgoznak és hiteleznek.</p>
<p>A fedezésnek ára és kockázata is van. A Metallgesellschaft esete mutatja, hogy egy értékben jó fedezés pénzáramban veszélyes lehet (pótfedezet), és hogy a fedezett tétel és a fedezeti ügylet eltérő időzítése önmagában likviditási kockázat. Ezért a vállalatnak nem a szórást kell minimalizálnia, hanem a pénzáram alsó farkát kell az étvágyán belül tartania. Erre szolgál a CFaR.</p>
</section>

<section class="sec" id="t16-erm">
<h2><span class="num">2</span>Az ERM koncepció</h2>
<p>A COSO 2004-es meghatározása szerint az ERM olyan folyamat, amelyet a szervezet igazgatósága, vezetése és munkatársai működtetnek; a stratégia kialakításában és az egész szervezetben alkalmazzák; célja azoknak az eseményeknek az azonosítása, amelyek hatással lehetnek a szervezetre, és a kockázatok kockázati étvágyon belül tartása, hogy a szervezet céljai ésszerű bizonyossággal teljesüljenek. Hull öt dolgot emel ki ebből: az igazgatóság részt vesz benne; az ERM a stratégia része; a kedvezőtlen események azonosításával foglalkozik; a kockázati étvágy meghatározását és betartását jelenti; és a célok elérését szolgálja. A hagyományos, „megfelelési” (compliance) szemlélettel szemben, amely csak a szabályozó elvárásait akarja teljesíteni, az ERM értéket teremtő, stratégiai funkcióként tekint a kockázatkezelésre.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Silók helyett egy keret</span>$$\text{kockázat}_{\text{összes}} \ne \sum \text{kockázat}_{\text{üzletág}}$$<p>Egy kedvezőtlen esemény teljes hatása nagyobb (vagy kisebb) lehet, mint az egyes kockázattípusok külön-külön mért hatásainak összege. Egy recesszió egyszerre növeli a hitelveszteséget, rontja a piaci pozíciókat, és csökkenti a díjbevételt.</p></div>
  <div class="fcard"><span class="flabel">Felülről lefelé</span>$$\text{étvágy} \to \text{limitek}$$<p>Az igazgatóság az egész szervezetre határozza meg az étvágyat (például „az AA minősítés megtartásához egy év alatt legfeljebb 0,03% valószínűséggel veszíthetünk 50 milliárd dollárnál többet”), majd ezt üzletági VaR-, hitel- és koncentrációs limitekre bontják.</p></div>
  <div class="fcard"><span class="flabel">Alulról felfelé</span>$$\text{mérés} \to \text{aggregálás}$$<p>Az üzletágak mérik a saját kockázataikat, a kockázatkezelés a korrelációkkal együtt összesíti őket, és ellenőrzi, hogy az összesített profil belefér-e az étvágyba. Hull szerint a limitek beállítása gyakran próbálgatás: addig hangolják őket, amíg az összesítés az étvágyon belül marad.</p></div>
</div>
<div class="deal" data-deal="erm"></div>

<h3>A kockázati étvágy rétegei</h3>
<p>Az FSB 2013-as elvei szerint a kockázatiétvágy-keretrendszer egymásba ágyazott fogalmakból áll. A <b>kockázatviselő képesség</b> az a legnagyobb kockázat, amelyet a szervezet a szabályozói tőke- és likviditási követelmények, valamint a hitelezőkkel és ügyfelekkel szembeni kötelezettségei megsértése nélkül elvisel. A <b>kockázati étvágy</b> ennél kisebb: ennyit akar vállalni a stratégiája érdekében. A <b>kockázati limitek</b> az étvágyat bontják le üzletágakra, kockázattípusokra, partnerekre és ágazatokra; ide tartoznak a koncentrációs limitek is (Hull: 2006–2007-ben sok nagybank portfóliója túlságosan a másodrendű jelzáloghitelekre koncentrált). A <b>kockázati profil</b> a pillanatnyilag ténylegesen vállalt kockázat, ezt hasonlítják folyamatosan a limitekhez. Az FSB dokumentuma azt is rögzíti, mi a felelőssége az igazgatóságnak, a vezérigazgatónak, a kockázatkezelési vezetőnek (CRO), a pénzügyi vezetőnek és az üzletági vezetőknek.</p>
<p>Az étvágy egy része könnyen számszerűsíthető: egy alapkezelőnél a portfólió bétája meghatározza a várható hozamot és a kockázatot, így a VaR-típusú étvágyból közvetlenül kiszámítható a megengedett béta. Más része nem számszerűsíthető: hírnév, minősítés, szabályozói megfelelés, jogi kockázat. Ezeket szövegesen fogalmazzák meg, például: „elfogadhatatlan minden olyan ügylet, amely érdemben ronthatja a megítélésünket a fő ügyfeleink körében”.</p>
<div class="viz" id="viz-app"></div>

<h3>Stratégiai kockázatkezelés: mit tehetünk egy azonosított kockázattal?</h3>
<p>Michael Porter szerint a kockázat azt méri, mennyire rosszul teljesít egy stratégia, ha a „rossz” forgatókönyv következik be. Hull a stratégiai döntések mellé öt választ sorol fel. Hogy melyiket választják, az a helyzettől függ, de a lényeg, hogy a kockázatot azonosítsák és tudatosan mérlegeljék, ne hagyják figyelmen kívül.</p>
<div class="tiles">
  <div class="tile t1"><strong>Elkerülés</strong><p>Kilépés az üzletágból vagy a befektetésből, ha a kockázat nem fér bele az étvágyba.</p></div>
  <div class="tile t2"><strong>Csökkentés</strong><p>Olyan lépés, amely az esemény valószínűségét vagy hatását csökkenti (kontrollok, diverzifikáció).</p></div>
  <div class="tile t3"><strong>Kiigazítás</strong><p>A tervek módosítása: kisebb lépték, fokozatos belépés, kilépési stratégia előre.</p></div>
  <div class="tile t1"><strong>Megosztás, biztosítás</strong><p>A kockázat egy részének átadása: biztosítás, fedezeti ügylet, közös vállalat.</p></div>
  <div class="tile t2"><strong>Elfogadás</strong><p>Tudatosan nem tesz semmit, mert a kockázat belefér az étvágyba, és a hozam megéri.</p></div>
</div>
<p>Hull példája: egy sikeres kanadai bank egy kisebb amerikai bank megvételét fontolgatja. Át tudja-e vinni a kanadai sikerét egy versenyzőbb piacra? Megtartja-e a felvásárolt bank ügyfeleit és kulcsembereit? Mi lesz, ha közvetlenül az akvizíció után kétéves recesszió jön? Az étvágy előírhatja, hogy a legrosszabb forgatókönyv se veszélyeztesse érdemben a kanadai alaptevékenységet, és hogy legyen kidolgozott kilépési stratégia. A kockázatviselés szervezeti oldalát a <b>három védelmi vonal</b> modellje írja le: az első vonal az üzletág, amely a kockázatot vállalja és kezeli, a második a független kockázatkezelés és a megfelelési funkció, a harmadik a belső ellenőrzés.</p>
</section>

<section class="sec" id="t16-kult">
<h2><span class="num">3</span>Kockázati kultúra és kognitív torzítások</h2>
<p>A kockázati kultúra arról szól, hogyan születnek a döntések. Hull szerint a jó kultúrában minden döntés fegyelmezetten, a lehetséges kimenetek gondos mérlegelésével születik, és a rövid távú nyereség mellett a közép- és hosszú távú kockázatokat is figyelembe veszik. Három esettanulmánya ugyanazt mutatja: rövid távú nyereségért vállalt, később súlyos következményekkel járó kockázatot.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Wells Fargo (2011–2016)</span>$$\text{értékesítési kvóták} \to \text{csalás}$$<p>A fiókok dolgozóit irreális keresztértékesítési kvótákkal hajtották. Az ügyfelek tudta nélkül nyitottak számlákat és igényeltek hitelkártyákat (2016-os bírság: 185 millió dollár, később kb. 3,5 millió jogosulatlan számlát becsültek). 5300 dolgozót bocsátottak el, a vezérigazgató lemondott, 28 millió dollár fizetését visszakövetelték. Ha az étvágy a hírnevet is védte volna, a nyomást csökkentették volna.</p></div>
  <div class="fcard"><span class="flabel">Santander és a Metro do Porto (2007)</span>$$\text{2 év spórolás} \to \text{40\% felár}$$<p>Egy 14 éves swap az első két évben évi 3 százalékpontot spórolt a portói vasútnak, utána egy halmozódó képlet szerint számolt felárat; az Euribor esése után a felár 2013-ra 40,6%-ra nőtt. Egy londoni fedezési tanácsadó „minden idők legrosszabb ügyletének” esélyesének nevezte. Az ügyfélnek forgatókönyv-elemzést kellett volna futtatnia, a banknak pedig mérlegelnie, hogy kell-e ilyet eladnia.</p></div>
  <div class="fcard"><span class="flabel">ABACUS (Goldman Sachs, 2007)</span>$$\text{550 millió dollár bírság}$$<p>Egy szintetikus ABS CDO, amelynek alapjait állítólag éppen az a fedezeti alap (Paulson) válogatta, amely ellene fogadott, míg a vevőnek (IKB) azt mondták, egy független kezelő választotta. A bírság akkor rekordnak számított, és a Goldman kultúraváltási programot indított.</p></div>
</div>
<div class="deal" data-deal="mdp"></div>
<div class="viz" id="viz-snow"></div>
<p>A kultúrát az ösztönzők is formálják. Ha a bónuszt évente fizetik az éves eredmény alapján, a döntéshozó horizontja a következő bónusz napja, és a később jelentkező kockázatokat figyelmen kívül hagyja. A válság óta ezért a bónuszok egy részét több évre elhalasztva fizetik ki, és visszakövetelhetők, ha a későbbi események szerint az év mégsem volt olyan jó (clawback). Mivel a már kifizetett bónuszt jogilag nehéz visszaszerezni, a visszakövetelést a halasztással együtt alkalmazzák.</p>

<h3>Kognitív torzítások: miért becsüljük alá a farokkockázatot?</h3>
<p>Az ERM egyik feladata a nagy kockázatok azonosítása, ebben azonban az emberi gondolkodás rendszeresen téved. Daniel Kahneman és Amos Tversky munkássága nyomán több mint száz kognitív torzítást írtak le (Kahneman 2002-ben kapott közgazdasági Nobel-díjat). Hull a következőket emeli ki.</p>
<table class="t"><tr><th>Torzítás</th><th>Mit jelent?</th><th>Példa a kockázatkezelésben</th></tr>
<tr><td>Vágyvezérelt gondolkodás</td><td>nehezen választjuk el, amit szeretnénk, attól, amire számítunk</td><td>a saját projektünk sikerét túlbecsüljük</td></tr>
<tr><td>Horgonyhatás</td><td>az első becsléshez ragaszkodunk, és csak keveset igazítunk rajta</td><td>a „5–95%-os” sávok túl szűkek: a valódi érték sokkal gyakrabban esik kívül, mint 10%</td></tr>
<tr><td>Elérhetőség</td><td>a friss információt túlsúlyozzuk</td><td>jó évek után a kockázatkezelőt nem hallgatják meg; a válság emléke halványul</td></tr>
<tr><td>Reprezentativitás</td><td>a helyzetet a korábbi tapasztalat mintájába soroljuk</td><td>„velünk ezen a piacon senki sem versenyezhet”, korlátozott múltbeli tapasztalat alapján</td></tr>
<tr><td>A feltételes valószínűség megfordítása</td><td>összekeverjük $P(A \mid B)$-t és $P(B \mid A)$-t</td><td>a 99%-ban pontos teszt pozitív eredménye 1/10 000-es gyakoriságú betegségnél csak kb. 1% esélyt jelent</td></tr>
<tr><td>Elsüllyedt költség</td><td>a már elköltött, visszaszerezhetetlen összeg befolyásolja a döntést</td><td>egy kudarcos piacra lépést túl sokáig folytatnak, mert „már egymilliárdot beletettünk”</td></tr></table>
<p>A tesztes példa Bayes-tétellel: 10 000 emberből átlagosan 1 beteg (őt a teszt kimutatja), a 9999 egészségesből pedig kb. 100-nál téved a teszt. A kb. 101 pozitív eredményből tehát csak 1 valódi, $P(\text{beteg} \mid \text{pozitív}) \approx 1/101 \approx 1\%$, miközben $P(\text{pozitív} \mid \text{beteg}) = 99\%$. A torzítások még akkor is megmaradnak, ha a résztvevőknek elmagyarázzák őket, és pénzt ígérnek a jó becslésért; ezért kellenek a különböző hátterű bizottságok, és az, hogy valaki szándékosan az ördög ügyvédje legyen. Ide tartozik a <b>Bowman-paradoxon</b> is: Bowman (1980) a legtöbb ágazatban negatív kapcsolatot talált a vállalatok kockázata és hozama között, és később azt, hogy a bajban lévő vállalatok gyakran indokolatlanul nagy kockázatot vállalnak, például egy kis eséllyel sikeres, de a túlélést ígérő projekttel.</p>
</section>

<section class="sec" id="t16-fx">
<h2><span class="num">4</span>A vállalat pénzügyi kockázatai és a fedezés eszközei</h2>
<p>A vállalati kockázatkezelés előadása a devizakockázatból indul, mert egy kis, nyitott gazdaságban, mint a magyar, ez a legtöbb vállalatot érinti. A devizakockázatnak három fajtája van, és mindhárom másképp jelentkezik a pénzáramban és az eredményben.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Tranzakciós kockázat</span>$$\Delta\text{CF} = \text{devizaösszeg}\cdot\Delta S$$<p>Már megkötött ügyletekből származó jövőbeli devizás be- és kifizetések (kintlévőség, szállítói tartozás, devizahitel kamata) hazai pénzben kifejezett értéke bizonytalan. Közvetlenül a pénzáramot érinti; határidős ügylettel, opcióval jól fedezhető.</p></div>
  <div class="fcard"><span class="flabel">Átváltási (konszolidációs) kockázat</span>$$\text{IAS 21}$$<p>A külföldi leányvállalat mérlegét és eredményét a konszolidációkor át kell váltani. Az IAS 21 szerint a monetáris tételeket (pénz, követelés, tartozás) a fordulónapi árfolyamon kell értékelni, a különbözet az eredménybe megy; a nem monetáris tételek (tárgyi eszköz, készlet) a bekerüléskori árfolyamon maradnak. A külföldi leányvállalat átváltási különbözete az egyéb átfogó eredménybe (OCI) kerül; ez fedezhető nettóbefektetés-fedezettel. Pénzáramot közvetlenül nem jelent, de az EaR-t és a mérleget érinti.</p></div>
  <div class="fcard"><span class="flabel">Gazdasági kockázat</span>$$\text{versenyhelyzet}(S)$$<p>Az árfolyam a még meg sem kötött jövőbeli üzletek feltételeit is megváltoztatja: egy forintköltségű, euróárbevételű exportőr az erős forinttal versenyképességet veszít, egy importőr versenytársa olcsóbban vásárolhat. Hosszú távú, nehezen számszerűsíthető, inkább működési döntésekkel (beszerzés, telephely, árazás) kezelhető.</p></div>
</div>
<p>Hasonlóan gondolkodhatunk a <b>kamatkockázatról</b> (változó kamatozású hitel kamata vagy fix kamatozásúé, amelynek az újrafinanszírozása bizonytalan) és az <b>árukockázatról</b> (olaj, gáz, villamos energia, fémek, mezőgazdasági termékek ára). A <b>természetes fedezés</b> mindig az első kérdés: ha a bevétel és a költség vagy a hitel ugyanabban a devizában van, a kockázat részben eleve kioltódik, és csak a nettó kitettséget kell fedezni.</p>

<h3>A fedezés eszközei</h3>
<table class="t"><tr><th>Eszköz</th><th>Mire jó?</th><th>Előny és hátrány</th></tr>
<tr><td>Határidős devizaügylet (forward)</td><td>ismert összegű, ismert időpontú devizás pénzáram rögzítése</td><td>nincs díja, egyszerű; a kedvező elmozdulásból sem profitálunk, és partnerkockázati limit kell hozzá</td></tr>
<tr><td>Devizaopció</td><td>a kedvezőtlen irány elleni védelem, a kedvező irány megtartása</td><td>előre fizetett opciós díj; bizonytalan összegű (például tender) kitettségre is jó</td></tr>
<tr><td>Devizaswap (FX swap)</td><td>egy devizában lévő forrás átmeneti átváltása másik devizára</td><td>rövid távú likviditás- és forrásmenedzsment; a határidős láb kamatkülönbséget tartalmaz</td></tr>
<tr><td>Kamatcsere (IRS), devizás kamatcsere (CCS)</td><td>fix és változó kamat cseréje, illetve hosszú távú hitel átváltása más devizára kamatostul</td><td>hosszú távú kitettségre; a futamidő alatt jelentős partnerkockázat és értékváltozás</td></tr>
<tr><td>Áru-határidős ügylet, áruswap</td><td>nyersanyagár rögzítése</td><td>tőzsdei határidős ügyletnél napi elszámolás és pótfedezet (Metallgesellschaft!), OTC swapnál partnerkockázat</td></tr></table>
<p>A határidős árfolyam nem előrejelzés. A fedezett kamatparitás szerint a forward árfolyam a két deviza kamatkülönbségéből adódik, $K = S_0\,(1 + r_{\text{HUF}})/(1 + r_{\text{EUR}})$ forint/euróban számolva, különben arbitrázs lenne. Az előadás szerint a fedezetlen kamatparitás (a várható árfolyamváltozás egyenlő a kamatkülönbséggel) és a vásárlóerő-paritás (például a Big Mac-index: 1620 Ft / 4,5 euró = 360 Ft/euró „paritásos” árfolyam a piaci kb. 410 helyett) hosszabb távon is csak lazán teljesül, ezért a fedezés sem „nyerő”, sem „vesztes” stratégia előre, hanem a pénzáram bizonytalanságát csökkenti.</p>

<h3>Az előadás példája: kintlévőség fedezése határidős ügylettel</h3>
<div class="deal" data-deal="fwd"></div>
<div class="deal" data-deal="fwdcf"></div>
<div class="viz" id="viz-fx"></div>

<h3>Szintetikus forintforrás devizaswappal</h3>
<div class="deal" data-deal="swap"></div>
<p>A szintetikus forrás kamata a fedezett kamatparitásból adódik. Ha a vállalat 4%-on kap euróhitelt, a forint pénzpiaci kamata 6,5%, az eurós 3%, akkor a swappal forintosított forrás költsége kb. $k^{*} \approx 4\% + 6{,}5\% - 3\% = 7{,}5\%$. Ez akkor éri meg, ha a vállalat forinthitelének kamata ennél magasabb, vagyis ha a vállalat euróban relatíve jobb hitelfelárat kap. Az árfolyamkockázat ilyenkor eltűnik, de a swap lejáratakor (ha rövidebb, mint a hitel) a megújítás ára bizonytalan: ez a forrásmegújítási és kamatkockázat.</p>

<h3>Finanszírozási döntések: fix vagy változó kamat?</h3>
<p>Az előadás szerint a fix és a változó kamatozású források arányát az üzletág természete határozza meg. Ha a bevételek az inflációval vagy a kamatszinttel együtt mozognak (például szabályozott, inflációkövető díjak), a változó kamat természetes fedezést ad; ha a bevétel hosszú távon rögzített (például fix árú hosszú szerződés), a fix kamat csökkenti a pénzáram ingadozását. A döntésben számít a hozamgörbe szintje és a futamidő-prémium is: a fix kamat ára a hosszú hozam, amely a várható rövid kamatokon felül futamidő-prémiumot tartalmaz. A források ára végül a vállalat tőkeköltségében (WACC) jelenik meg:</p>
<div class="fcard wide">$$\text{WACC} = \frac{E}{V}K_e + \frac{D}{V}K_d(1-t), \qquad K_e = R_F + \beta_E\cdot\text{ERP}, \qquad \beta_E = \beta_A\Big(1 + \frac{D}{E}(1-t)\Big)$$<p>A saját tőke költségét a CAPM adja (lásd <a href="#/bnp/capm">CAPM</a>). Az előadás gyakorlata: kockázatmentes hozamnak az állampapírhozam és a CDS-felár különbségét veszik (például 10 éves USD: 0,8% − 0,2% = 0,6%), a részvénypiaci kockázati prémium (ERP) kb. 5% (az implicit becslések 1,5% és 9% között szóródnak), a bétát kétéves heti adatokból becsülik, és az eszközbétát a tőkeszerkezettel „újratőkeáttételezik”. Felülről lefelé építkező (top-down) becslésnél az országkockázati prémiumot (CRP) is hozzáadják.</p></div>
</section>

<section class="sec" id="t16-cfar">
<h2><span class="num">5</span>CFaR és EaR</h2>
<p>A CFaR és az EaR a VaR gondolatát viszi át a vállalatra: egy jövőbeli időszak pénzáramának vagy eredményének eloszlását becsüljük, és annak alsó kvantilisét nézzük. A különbség a mért mennyiségben, a horizontban és abban van, hogy a kitettséget nem lehet lezárni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Relatív CFaR (eltérés a várttól)</span>$$\text{CFaR}_{\alpha} = \mathbb{E}[\text{CF}_t] - q_{1-\alpha}(\text{CF}_t)$$<p>Mennyivel maradhat el a pénzáram a várttól (a tervtől) α valószínűséggel. A RiskMetrics CorporateMetrics így definiálja; ezzel lehet a tervhez képesti „kockázati puffert” kijelölni.</p></div>
  <div class="fcard"><span class="flabel">Abszolút CFaR (az alsó kvantilis)</span>$$q_{1-\alpha}(\text{CF}_t)$$<p>A legrosszabb pénzáram, amely α valószínűséggel nem lesz még rosszabb. A szemináriumi megoldás ezt nevezi CFaR-nak (például 95%-on 18,32 millió euró). Ezt közvetlenül össze lehet vetni a kötelezettségekkel: elég-e a legrosszabb esetben is a törlesztésre?</p></div>
  <div class="fcard"><span class="flabel">EaR</span>$$\text{EaR}_{\alpha} = \mathbb{E}[\text{E}_t] - q_{1-\alpha}(\text{E}_t)$$<p>Ugyanez a számviteli eredményre. Az átváltási kockázat, a nem realizált átértékelés és a fedezeti elszámolás (IFRS 9) miatt az eredmény kockázata eltérhet a pénzáramétól; a handout 3. feladata „nyereségről” beszél, de az időértéket elhanyagolva valójában pénzáramot összegez.</p></div>
</div>
<p><b>Konvenciók.</b> Azért van kétféle CFaR, mert a VaR-nál is kétféle szokás él: a VaR-t mérhetjük a nulla értékváltozáshoz vagy a várható értékváltozáshoz képest. Egy napra a különbség elhanyagolható, mert a várható napi hozam kicsi. Egy éves vagy több éves horizonton viszont a várható pénzáram nagy (a példában 18,8 millió euró évente), ezért a két szám teljesen más: a relatív CFaR 0,5 millió, az abszolút CFaR 18,3 millió euró. A treasury a tervtől való eltérést (relatív) szokta limitálni, a hitelezők és a likviditástervezés az abszolút szintet nézik. A vizsgán és a gyakorlatban is mindig meg kell mondani, melyikről van szó, és milyen konfidenciaszinten.</p>

<table class="t"><tr><th></th><th>VaR</th><th>CFaR</th><th>EaR</th></tr>
<tr><td>Mért mennyiség</td><td>a portfólió piaci értékének változása</td><td>egy időszak pénzárama</td><td>egy időszak számviteli eredménye</td></tr>
<tr><td>Horizont</td><td>1–10 nap</td><td>negyedév, év, több év (évenként külön)</td><td>üzleti év</td></tr>
<tr><td>A pozíció a horizonton</td><td>változatlan, de lezárható</td><td>az üzleti terv szerint fut, nem zárható le</td><td>az üzleti terv szerint fut</td></tr>
<tr><td>Kockázati tényezők</td><td>piaci árak</td><td>piaci árak, mennyiségek, működési tényezők</td><td>mint a CFaR, plusz számviteli hatások</td></tr>
<tr><td>Jellemző módszer</td><td>historikus, delta-normál, MC</td><td>Monte Carlo (több évre), historikus bootstrap</td><td>Monte Carlo, forgatókönyvek</td></tr></table>

<h3>A számítás három útja</h3>
<div class="tiles">
  <div class="tile t1"><strong>Paraméteres</strong><p>Ha a pénzáram közelítőleg lineáris és normális: $\text{CFaR} = z_{\alpha}\sigma$, ahol $\sigma^2 = b^{\top}\Sigma b$. Gyors, de a nemlinearitást (például árfolyammal osztás) és a vastag farkat nem kezeli.</p></div>
  <div class="tile t2"><strong>Monte Carlo</strong><p>A tényezők pályáit egy feltételezett (például korrelált lognormális) modellből szimuláljuk, és minden pályán a teljes üzleti modellel számoljuk a pénzáramot. Több évre és nemlineáris kitettségre ez a szokásos módszer; korrelált tényezőkhöz Cholesky kell.</p></div>
  <div class="tile t3"><strong>Historikus (bootstrap)</strong><p>A múltbeli hozamokból húzunk visszatevéssel, és ezekből rakjuk össze a jövőbeli pályákat. Megtartja az empirikus eloszlás alakját és a tényezők együttmozgását (ha ugyanazon időpont hozamait húzzuk együtt), de csak azt látja, ami a mintában megtörtént.</p></div>
</div>
</section>

<section class="sec" id="t16-chol">
<h2><span class="num">6</span>Korrelált kockázati faktorok szimulációja: a Cholesky-felbontás</h2>
<p>A vállalat pénzárama egyszerre több kockázati tényezőtől függ, és ezek együtt mozognak: a handout 2. feladatában az EUR/USD árfolyam és a dolláros LIBOR loghozamának korrelációja 0,5. Ha a tényezőket egymástól függetlenül szimulálnánk, a pénzáram eloszlása hibás lenne: a kockázatok hol felerősítik, hol kioltják egymást, attól függően, milyen irányú a korreláció. A megoldás: független standard normális számokat állítunk elő (ezt minden program tudja), és egy jól választott lineáris transzformációval korrelálttá tesszük őket. A transzformáció mátrixa a kovariancia- (vagy korrelációs) mátrix Cholesky-felbontása. Az elvet, a szóródási diagramot és egy háromrészvényes portfólió szimulációját az <a href="#/pkk/t01">1. tétel</a> mutatja be; itt a két- és háromfaktoros esetet nézzük meg, azt, hogy mikor nem létezik a felbontás, és hogyan épül be a CFaR-szimulációba.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Két tényező (a handout képlete)</span>$$x_1 = \varepsilon_1, \qquad x_2 = \rho\,\varepsilon_1 + \sqrt{1-\rho^2}\,\varepsilon_2$$<p>Ha $\varepsilon_1, \varepsilon_2$ független standard normális, akkor $x_1, x_2$ is standard normális, és a korrelációjuk ρ. Excelben: két oszlop NORM.S.INV(RAND()), a harmadik oszlop a második képlet.</p></div>
  <div class="fcard"><span class="flabel">Általánosan</span>$$x = L\,\varepsilon, \qquad L L^{\top} = \Sigma$$<p>L alsó háromszögmátrix. A $k$-adik korrelált tényező csak az első $k$ független számtól függ, ezért a sorrend megválasztható: az első tényező „önmaga”, a többi hozzá igazodik.</p></div>
  <div class="fcard"><span class="flabel">Szórással és trenddel</span>$$\ln\frac{S_t}{S_{t-1}} = m_S + \sigma_S\, x_{1}, \qquad \ln\frac{r_t}{r_{t-1}} = m_r + \sigma_r\, x_{2}$$<p>A korrelált standard normális számokat a szórással szorozzuk, és hozzáadjuk a drift tagot ($m = -\sigma^2/2$ a „nincs trend” feltevéshez). A kovarianciamátrixos alak ezzel egyenértékű: $\Sigma = D R D$, ahol D a szórások diagonális mátrixa.</p></div>
</div>
<div class="viz" id="viz-chol"></div>
</section>

<section class="sec" id="t16-mc">
<h2><span class="num">7</span>Monte Carlo CFaR: a dollárhitelből finanszírozott euróberuházás</h2>
<p><b>A feladat (handout 2.).</b> Egy német vállalat 100 millió dollár névértékű, változó kamatozású hitelt vett fel LIBOR + 2% kamatra, évente egyszeri kamatfizetéssel, 5 évre; a tőkét lejáratkor egy összegben törleszti. Ma 1 euró 1,1 dollárt ér, a 12 havi dolláros LIBOR 1%. A teljes összeget (100/1,1 = 90,91 millió eurót) 5 évre beruházta; a beruházás fix annuitást fizet, évi 6% hozammal euróban. Az EUR/USD árfolyamnak és a LIBOR-nak nincs trendje, a loghozamaik kétváltozós normális eloszlásúak, a korreláció 0,5, az árfolyam volatilitása évi 10%, a LIBOR-é évi 5%. Számítsuk ki az 1–5. évi CFaR-t 1000 realizációs Monte Carlo szimulációval 95%-os szinten, nézzük meg, hogyan hat a korreláció, és hogy normális eloszlásúnak tekinthetők-e a pénzáramok.</p>
<div class="deal" data-deal="loan"></div>
<p><b>A pénzáram képlete.</b> A beruházás évi annuitása $90{,}91\cdot 0{,}06/(1-1{,}06^{-5}) = 21{,}58$ millió euró. A $t$-edik évi dollárkifizetés a $t-1$-edik év végi LIBOR-ral számolt kamat (és az 5. évben a tőke), amelyet a $t$-edik évi árfolyamon kell euróra váltani:</p>
<div class="fcard wide">$$\text{CF}_t = 21{,}58 - \frac{(r_{t-1} + 2\%)\cdot 100 + 100\cdot\mathbb{1}_{t=5}}{S_t}\quad\text{(millió EUR)}, \qquad S_t = S_{t-1}\,e^{m_S + \sigma_S x_{1,t}},\quad r_t = r_{t-1}\,e^{m_r + \sigma_r x_{2,t}}$$</div>
<p><b>Konvenció: előre fixált, utólag fizetett kamat.</b> A változó kamatozású hitelek szokása, hogy a kamatperiódus elején figyelik meg a referenciakamatot (fixing), és a periódus végén fizetik a kamatot. Ezért az 1. évi kamat már ma ismert (3 millió dollár), és csak az árfolyam bizonytalan; a LIBOR kockázata a 2. évtől jelenik meg. (A LIBOR-t 2021–2023 között kivezették; ma a dolláros hitelek a SOFR-hoz, az eurósok az €STR-hez vagy az Euriborhoz kötődnek, de a módszer ugyanaz.)</p>
<div class="viz" id="viz-cfar"></div>
<p><b>A kérdésekre adott válaszok.</b> (a) Az 1–4. évben a pénzáram várható értéke kb. 18,8 millió euró, a relatív CFaR évről évre nő (kb. 0,48-ról 0,97 millió euróra), mert a későbbi évek árfolyama és LIBOR-ja egyre bizonytalanabb; az 5. évben a dollártőke visszafizetése miatt a várható pénzáram kb. −77 millió euró, az abszolút CFaR kb. −117 millió euró. (b) A pozitív korreláció csökkenti a kockázatot: ha a LIBOR emelkedik (drágább a kamat), az árfolyam is hajlamos emelkedni (gyengébb dollár, olcsóbb dollárvásárlás euróért), így a két hatás részben kioltja egymást. Negatív korrelációnál felerősítik egymást. Az 1. évre a korreláció nem hat, mert a kamat már ismert. (c) A pénzáramok nem normálisak: az árfolyammal osztunk, és a lognormális változó reciproka is lognormális, így a pénzáram egy konstans mínusz egy lognormális változó, balra elnyúló (negatívan ferde) eloszlással. Az 1. évben ez alig látszik, mert a kamat kicsi a beruházás hozamához képest, az 5. évben, ahol a 100 millió dolláros tőkét is váltani kell, már szemmel látható.</p>
<p><b>Mit tehetne a vállalat?</b> Az 5. év kockázata a deviza-eltérésből fakad: dollárban tartozik, euróban keres. A természetes fedezés az lett volna, ha euróban vesz fel hitelt. Utólag egy devizás kamatcsere (CCS) teszi ugyanezt: a dollárkamatot és -tőkét euróra cseréli, a változó kamatot pedig akár fixre is. Ekkor a pénzáram szinte biztos lesz, a CFaR közel nulla.</p>
</section>

<section class="sec" id="t16-boot">
<h2><span class="num">8</span>Historikus bootstrap EaR: az olajimportőr</h2>
<p><b>A feladat (handout 3.).</b> Egy magyar vállalat olajat importál, és a hazai piacon értékesíti. A következő évben havonta fix 1 millió hordót ad el, hordónként 40 000 Ft-os rögzített áron. Az olajat mindig az aktuális piaci áron, dollárért vásárolja; a hónapok végén 50 millió Ft működési költség merül fel. Számítsuk ki az év végi nyereség várható értékét és kockáztatott értékét historikus bootstrap módszerrel, forintban, 95%-os szinten, az éven belüli időértéket elhanyagolva. (A feladat szerint 2022 októberében vagyunk; az olajár és a USD/HUF havi idősora 1999 elejétől áll rendelkezésre.)</p>
<div class="deal" data-deal="oil"></div>
<p><b>A módszer lépései.</b> Először a két idősort összeszorozzuk: a forintos olajár $P = \text{olajár}_{\text{USD}}\cdot\text{USD/HUF}$, mert a vállalatot csak ez érdekli. (Ha külön húznánk a két hozamot különböző hónapokból, elveszne a köztük lévő korreláció; a szorzat idősora ezt automatikusan megőrzi.) Ebből kiszámoljuk a havi hozamokat (284 megfigyelés). Egy szimulált évhez 12-szer húzunk egyenletes eloszlású véletlen sorszámot 1 és 284 között (Excelben RANDBETWEEN), a hozzá tartozó hozammal léptetjük a mai árat ($P_m = P_{m-1}(1+r)$), és összeadjuk a havi eredményeket. Ezt 1000-szer megismételve kapjuk az éves eredmény eloszlását.</p>
<div class="fcard wide">$$\text{E} = \sum_{m=1}^{12}\Big[(40\,000 - P_m)\cdot Q - 50\ \text{millió}\Big], \qquad P_m = P_{m-1}\,(1 + r_{k_m}),\quad k_m \sim \text{egyenletes}\{1,\dots,284\}$$<p>A mai forintos olajár 2022 októberében 89,76 dollár · 428,57 Ft/dollár = 38 468 Ft/hordó, így a havi fedezeti különbözet változatlan ár mellett $(40\,000 - 38\,468)\cdot 10^6 - 50\cdot 10^6 = 1{,}48$ milliárd Ft. A fedezeti pont: $P^{*} = 40\,000 - 50 = 39\,950$ Ft/hordó.</p></div>
<div class="viz" id="viz-boot"></div>
<p><b>Mit tanulunk belőle?</b> A szemináriumi megoldás a valódi adatokkal kb. −30,8 milliárd forint várható eredményt és kb. −229,6 milliárd forintos 5%-os kvantilist kapott: a vállalat várhatóan veszteséges. Ennek oka nem az, hogy rossz üzlet, hanem hogy a nyers historikus hozamok átlaga havi kb. +1,5%: 1999 és 2022 között a forintos olajár a tizenhatszorosára nőtt (az olajár is emelkedett, a forint is gyengült). A bootstrap ezt a trendet előrevetíti. Ha a hozamokat átlagukkal csökkentve „trendmentesítjük”, a várható eredmény kb. +17,8 milliárd forint lesz, a kockázat (EaR) viszont nagyjából ugyanakkora marad. A tanulság: a historikus szimulációnál el kell dönteni, hogy a múltbeli átlagos hozamot is a jövőre vetítjük-e. Kockázatméréshez általában a kockázatsemleges vagy határidős árakból számolt várható értéket és csak a historikus ingadozást használjuk. A fedezési arány csúszkájával az is látszik, hogy egy határidős olaj- és dollárvétel a teljes kockázatot megszünteti: a vállalat ekkor a mai határidős árat fizeti, és a 17,8 milliárdos eredmény biztos.</p>
</section>

<section class="sec" id="t16-folyamat">
<h2><span class="num">9</span>Hogyan épül fel egy vállalati kockázatkezelési program, és hogyan kötnek meg egy fedezést?</h2>
<ol class="steps">
  <li><span class="who">Igazgatóság, felső vezetés</span><b>Kockázati politika és étvágy.</b> Mit akar a vállalat elkerülni (likviditási hiány, kovenánssértés, a terv jelentős elmaradása)? Például: „95%-os valószínűséggel a következő évi EBITDA ne essen 20 milliárd forint alá, és a nettó adósság/EBITDA mutató maradjon 3 alatt.” Ki köthet fedezeti ügyletet, milyen eszközökkel (spekuláció tilalma), milyen limitekkel.</li>
  <li><span class="who">Treasury, kontrolling</span><b>A kitettségek feltérképezése.</b> Melyik pénzáram melyik kockázati tényezőtől függ (deviza, kamat, áru, mennyiség)? Hol van természetes fedezés, és mekkora a nettó kitettség hónapokra, évekre bontva?</li>
  <li><span class="who">Kockázatkezelés</span><b>Mérés: CFaR, EaR.</b> A tényezők modellje (volatilitás, korreláció, Cholesky), Monte Carlo vagy historikus szimuláció, az üzleti modell minden forgatókönyvön, majd a kvantilisek és a hozzájárulások: melyik tényező okozza a kockázat nagyobb részét.</li>
  <li><span class="who">Treasury, pénzügyi igazgató</span><b>Fedezési stratégia.</b> Fedezési arány (például a következő 12 hónap kitettségének 70–80%-a, a távolabbi évek fokozatosan kisebb része), eszközök (forward, opció, swap), futamidők; a CFaR újraszámolása a fedezés után, és összevetése az étvággyal.</li>
  <li><span class="who">Treasury és a bankok</span><b>Az ügylet megkötése.</b> Keretszerződés a bankokkal (ISDA vagy hazai keretszerződés), a bank partnerkockázati limitet állapít meg a vállalatra (a forwardnak ma nincs ára, de a lejáratig a bank hitelkockázatot vállal). Több banktól kért árajánlat telefonon vagy elektronikus platformon, a legjobb elfogadása, írásos visszaigazolás (konfirmáció) ugyanaznap. Lejáratkor fizikai teljesítés vagy nettó elszámolás.</li>
  <li><span class="who">Számvitel</span><b>Fedezeti elszámolás (IFRS 9).</b> Ha a vállalat dokumentálja a fedezeti kapcsolatot (fedezett tétel, eszköz, cél, hatékonyság), a fedezeti ügylet értékváltozása a fedezett tétellel egy időben jelenik meg az eredményben (cash flow fedezetnél addig az OCI-ban gyűlik), így az EaR is csökken.</li>
  <li><span class="who">Kockázatkezelés, igazgatóság</span><b>Monitoring és jelentés.</b> A profil rendszeres összevetése a limitekkel, a CFaR és a fedezési arány jelentése, a feltevések (volatilitás, korreláció) felülvizsgálata, stresszteszt a pótfedezeti igényre is.</li>
</ol>
</section>

<section class="sec" id="t16-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A CFaR ugyanaz, mint a VaR, csak más néven.</b><p class="ok">✓ A VaR a portfólió piaci értékének változását méri rövid horizonton, lezárható pozícióra. A CFaR egy jövőbeli időszak pénzáramának eloszlását, hosszú horizonton, a folyamatosan futó üzlet mellett.</p></div>
  <div class="bad"><b>✗ A CFaR egy szám, nem kell megmondani, melyik.</b><p class="ok">✓ Relatív (várható érték mínusz kvantilis) vagy abszolút (maga a kvantilis), és milyen konfidenciaszinten, melyik évre. A szemináriumi megoldás az abszolút kvantilist közli.</p></div>
  <div class="bad"><b>✗ A korrelált tényezőket elég külön-külön szimulálni.</b><p class="ok">✓ Független szimulációnál a korreláció nulla. A korrelációt Cholesky-transzformációval kell beépíteni, különben a pénzáram kockázata hibás (pozitív korrelációnál itt túlbecsült, negatívnál alulbecsült).</p></div>
  <div class="bad"><b>✗ Bármilyen szimmetrikus, egyesekkel a főátlóban kitöltött mátrix korrelációs mátrix.</b><p class="ok">✓ Pozitív definitnek is kell lennie; például ρ₁₂ = ρ₁₃ = 0,9 mellett ρ₂₃ nem lehet −0,9. Ilyenkor a Cholesky-felbontás nem létezik.</p></div>
  <div class="bad"><b>✗ A loghozam várható értéke nulla, tehát nincs trend.</b><p class="ok">✓ Ha a loghozam várható értéke nulla, a szint várható értéke $e^{\sigma^2/2}$-szeresére nő. A „nincs trend” feltevéshez $m = -\sigma^2/2$ drift kell.</p></div>
  <div class="bad"><b>✗ A bootstrap modellfüggetlen, ezért biztosan torzítatlan.</b><p class="ok">✓ A múltbeli trendet és időszakot is előrevetíti, és feltételezi, hogy a havi hozamok függetlenek. A példában a nyers minta miatt jön ki várható veszteség.</p></div>
  <div class="bad"><b>✗ A fedezés célja a nyereség növelése, a forward árfolyam a jövőbeli árfolyam előrejelzése.</b><p class="ok">✓ A fedezés a pénzáram bizonytalanságát csökkenti; a forward árfolyamot a kamatparitás határozza meg. Utólag a fedezett vállalat „veszíthet” is a fedezetlenhez képest (a példában −6 349 font).</p></div>
  <div class="bad"><b>✗ Az ERM a kockázatkezelési osztály feladata.</b><p class="ok">✓ Az igazgatóság határozza meg az étvágyat, az üzletágak vállalják és kezelik a kockázatot, a kockázatkezelés aggregál és ellenőriz, a belső ellenőrzés felülvizsgál; a kultúra mindenkin múlik.</p></div>
</div>
</section>

<section class="sec" id="t16-quiz">
<h2><span class="num">11</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mi a különbség a felülről lefelé és az alulról felfelé irányú kockázatkezelés között, és miért kell mindkettő az ERM-ben? (Hull 24.1)</summary>
<div class="ans">Alulról felfelé: az üzletágak kockázatait mérik, és ezeket összesítik. Felülről lefelé: az egész szervezet kockázati étvágyából indulnak ki, és ezt bontják le üzletági limitekre. Az elsőhöz cél kell (mi a megengedett összes kockázat), a másodikhoz ellenőrzés (belefér-e a ténylegesen vállalt kockázat az étvágyba), ezért egymás nélkül nem működnek.</div></details>
<details><summary>Mi a Bowman-paradoxon? (Hull 24.2)</summary>
<div class="ans">Bowman (1980) a legtöbb ágazatban negatív kapcsolatot talált a vállalatok kockázata és hozama között, ellentétben az elmélettel. Egy magyarázat: a bajban lévő vállalatoknak kevés versenyelőnyük van, és hajlamosak indokolatlanul nagy kockázatot vállalni (kis esélyű, de a túlélést ígérő projektek).</div></details>
<details><summary>Handout 1.: egy alap 90% valószínűséggel nem akar többet veszíteni 20%-nál egy év alatt. Az S&P 500 átlagos éves hozama 1970–2013 között 11,92%, szórása 17,63%, a kockázatmentes hozam 3%. Mekkora bétájú portfóliót állítson össze?</summary>
<div class="ans">$N^{-1}(0{,}1) = -1{,}2816$, így $\beta = \dfrac{-0{,}2 - 0{,}03}{0{,}1192 - 0{,}03 - 1{,}2816\cdot 0{,}1763} = \dfrac{-0{,}23}{-0{,}1367} = 1{,}68$. Az alap a vagyona 168%-át fektetheti a piaci portfólióba, vagyis 68%-nyi hitelt is felvehet hozzá.</div></details>
<details><summary>Hull 24.6 és 24.10: mekkora béta felel meg a „90%-os valószínűséggel legfeljebb 20% veszteség, 3% kockázatmentes hozam”, illetve a „97,5%-os valószínűséggel legfeljebb 25% veszteség, 2,5% kockázatmentes hozam” étvágynak, ha a piac átlaga 12,45%, szórása 16,88%?</summary>
<div class="ans">24.6: $\beta = (-0{,}2-0{,}03)/(0{,}1245-0{,}03-1{,}2816\cdot 0{,}1688) = 1{,}89$. 24.10: $\beta = (-0{,}25-0{,}025)/(0{,}1245-0{,}025-1{,}96\cdot 0{,}1688) = 1{,}19$.</div></details>
<details><summary>Hull 24.7: mekkora kamatot fizet a Metro do Porto hat évvel az ügylet kezdete után, ha az Euribor a 2. évtől 8%?</summary>
<div class="ans">A 2. évtől negyedévente a felár $2\cdot(8\%-6\%) = 4$ százalékponttal nő (D = 0, mert az Euribor a sávon kívül van). A 2. és a 6. év között 16 negyedév telik el, így a felár 64%, a fizetett kamat $1{,}76\% + 64\% = 65{,}76\%$.</div></details>
<details><summary>Miben különbözik a CFaR a VaR-tól? Miért nem elég a vállalatnak a VaR?</summary>
<div class="ans">A VaR egy lezárható portfólió piaci értékének változását méri rövid (1–10 napos) horizonton. A vállalat kitettsége a működésből fakad (gyár, vevők, szerződések), nem zárható le, és a kérdés az, hogy egy jövőbeli időszakban (negyedév, év) elég lesz-e a pénzáram a kötelezettségekre és a beruházásokra; ezt a CFaR méri, évenként külön.</div></details>
<details><summary>A handout 2. feladatában miért sokkal nagyobb az 5. évi CFaR, mint az 1–4. évi? Hogyan lehetne csökkenteni?</summary>
<div class="ans">Mert az 5. évben a 100 millió dolláros tőkét is euróra kell váltani, öt év halmozott árfolyam-bizonytalanság mellett (öt év alatt a szórás kb. $10\%\cdot\sqrt 5 \approx 22\%$). A vállalat dollárban tartozik, euróban keres: deviza-eltérés. Csökkenthető euróhitellel (természetes fedezés), devizás kamatcserével (CCS) vagy a tőke határidős dollárvételével.</div></details>
<details><summary>Hogyan hat a két tényező korrelációja a pénzáramra a handout 2. feladatában?</summary>
<div class="ans">A magasabb LIBOR növeli a dollárkamatot (rossz), a magasabb EUR/USD árfolyam csökkenti a kamat euróban mért értékét (jó). Pozitív korrelációnál a két hatás jellemzően együtt jár, és kioltja egymást, ezért a CFaR kisebb; negatív korrelációnál felerősítik egymást. Az 1. évre nincs hatás, mert a kamat már ismert.</div></details>
<details><summary>Normális eloszlásúak-e a handout 2. feladatának pénzáramai?</summary>
<div class="ans">Nem. A dollárkifizetést az árfolyammal osztjuk, a lognormális árfolyam reciproka is lognormális, így a pénzáram egy konstans mínusz egy lognormális változó: balra elnyúló, negatívan ferde eloszlás. Az 5. évben ez a tőke miatt szemmel látható; az 1. évben kicsi a kitettség, ezért alig.</div></details>
<details><summary>Írd fel a Cholesky-mátrixot ρ = 0,5 esetén, és alakítsd át az ε = (1; −0,5) független párt korrelálttá!</summary>
<div class="ans">$L = \begin{pmatrix}1 & 0\\ 0{,}5 & 0{,}866\end{pmatrix}$, így $x_1 = 1$, $x_2 = 0{,}5\cdot 1 + 0{,}866\cdot(-0{,}5) = 0{,}067$.</div></details>
<details><summary>Mi a devizakockázat három típusa? Adj mindegyikre példát!</summary>
<div class="ans">Tranzakciós: egy megkötött dolláros kintlévőség fontértéke (az előadás példája). Átváltási: egy külföldi leányvállalat mérlegének átváltása a konszolidációkor (IAS 21, OCI). Gazdasági: az erős forint rontja egy forintköltségű exportőr versenyképességét a jövőbeli, még meg sem kötött üzletekben.</div></details>
<details><summary>Az előadás példájában miért −6 349 font a fedezett vállalat eredménye a könyvelt követeléshez képest, és miért írja az előadás −6 800-at?</summary>
<div class="ans">A követelést 1,25-ön 800 000 fontra könyvelték, a forwarddal 1 000 000/1,26 = 793 651 font folyik be: −6 349 font, ami a forward és a spot árfolyam különbsége (a két deviza kamatkülönbsége). Felbontva: a követelés átértékelése 1,21-en +26 446, a forward eredménye −32 795 font; az előadás a kerekített 0,026 és 0,0328 millióval számolt, ezért kapott −6 800-at.</div></details>
<details><summary>Mennyi a szintetikus forintforrás kamata, ha a vállalat 4%-on kap euróhitelt, a forint pénzpiaci kamata 6,5%, az eurós 3%?</summary>
<div class="ans">$k^{*} \approx k_{\text{EUR}} + r_{\text{HUF}} - r_{\text{EUR}} = 4\% + 6{,}5\% - 3\% = 7{,}5\%$. Akkor éri meg, ha a forinthitel ennél drágább.</div></details>
<details><summary>Miért jön ki várható veszteség a bootstrap példában, és mit kellene tenni?</summary>
<div class="ans">Mert a nyers historikus havi hozamok átlaga kb. +1,5% (a forintos olajár 1999 és 2022 között tizenhatszorosára nőtt), és a bootstrap ezt a trendet a jövőre vetíti. Kockázatméréshez a hozamokat trendmentesíteni kell (vagy a határidős árat venni várható értéknek), és csak az ingadozást átvenni a múltból.</div></details>
<details><summary>Egy betegség 10 000 emberből egyet érint, a teszt 99%-ban pontos. Mennyi az esélye, hogy pozitív eredménnyel valaki tényleg beteg? Melyik torzítást mutatja?</summary>
<div class="ans">Kb. 1%: 10 000 emberből kb. 100 téves pozitív és 1 valódi pozitív lesz, $1/101$. A feltételes valószínűség megfordítását: $P(\text{beteg} \mid \text{pozitív}) \ne P(\text{pozitív} \mid \text{beteg})$.</div></details>
</div>
</section>
`;

  // ---------- 2. Kockázati étvágyból béta (Hull 24.1) ----------
  function vizApp(root) {
    const f = frame(root, 'Kockázati étvágyból béta: mekkora piaci kitettséget engedhet meg az alap? (Hull 24.1. képlet)', 'Az alap β arányban fektet a piaci portfólióba, 1 − β arányban kockázatmentesen; β > 1 hitelből finanszírozott tőkeáttételt jelent. A szórás–várható hozam síkon a kék egyenes a lehetséges portfóliók (tőkeallokációs egyenes), a sárga szaggatott vonal a kockázati étvágy határa: e fölött a hozam legfeljebb 1 − p valószínűséggel esik R* alá. A legnagyobb megengedett β a két egyenes metszéspontja.');
    const PRE = [['Hull 24.1. példa', [0.95, -0.10, 0.02, 0.1245, 0.1688]], ['Handout 1. feladat', [0.90, -0.20, 0.03, 0.1192, 0.1763]], ['Hull 24.6', [0.90, -0.20, 0.03, 0.1245, 0.1688]], ['Hull 24.10', [0.975, -0.25, 0.025, 0.1245, 0.1688]]];
    modeButtons(f, PRE.map(p => p[0]), i => { const v = PRE[i][1]; [sP, sR, sF, sM, sS].forEach((s, k) => { s.value = v[k]; }); upd(); });
    const sP = slider(f.ctr, { label: 'Biztonsági szint p (ekkora valószínűséggel ne legyen nagyobb a veszteség)', min: 0.8, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    const sR = slider(f.ctr, { label: 'A megengedett legrosszabb éves hozam R*', min: -0.4, max: -0.02, step: 0.01, value: -0.1, format: p0 }, upd);
    const sF = slider(f.ctr, { label: 'Kockázatmentes hozam R_F', min: 0, max: 0.06, step: 0.0025, value: 0.02, format: p2 }, upd);
    const sM = slider(f.ctr, { label: 'A piac várható hozama R_M', min: 0.04, max: 0.16, step: 0.0001, value: 0.1245, format: p2 }, upd);
    const sS = slider(f.ctr, { label: 'A piac szórása σ_M', min: 0.08, max: 0.3, step: 0.0001, value: 0.1688, format: p2 }, upd);
    function upd() {
      const p = sP.value, R = sR.value, RF = sF.value, RM = sM.value, s = sS.value, z = normInv(1 - p), den = RM - RF + z * s, binds = den < 0, b = binds ? (R - RF) / den : NaN;
      const smax = 0.5, calEnd = RF + (RM - RF) / s * smax;
      const yLo = niceDn(Math.min(R, RF) - 0.03, 0.05), yHi = niceUp(Math.max(calEnd, RM, 0.25) + 0.02, 0.05);
      const muP = RF + b * (RM - RF), sgP = b * s;
      const ser = [{ type: 'line', data: [[0, RF], [smax, calEnd]], color: C1, width: 2.2, hover: false }, { type: 'line', data: [[0, R], [smax, R - z * smax]], color: C4, width: 2, dash: '6 4', hover: false },
        { type: 'hline', value: 0, color: MUTED, dash: '2 4' }, { type: 'points', data: [[s, RM]], color: C3, r: 6 }, { type: 'points', data: [[0, RF]], color: C1, r: 5 }];
      if (binds && sgP <= smax) ser.push({ type: 'vline', value: sgP, color: C2, dash: '3 4' }, { type: 'points', data: [[sgP, muP]], color: C2, r: 7 });
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, smax], label: 'A portfólió szórása σ_P', format: p0 }, y: { domain: [yLo, yHi], label: 'Várható hozam μ_P', format: p0 },
        legend: [{ label: 'tőkeallokációs egyenes (β változik)', color: C1 }, { label: 'étvágy határa: μ = R* + |z|·σ', color: C4 }, { label: 'piaci portfólió (β = 1)', color: C3, point: true }, { label: 'legnagyobb megengedett β', color: C2, point: true }],
        series: ser, tooltip: q => `σ = ${p1(q[0])}, μ = ${p2(q[1])}${Math.abs(q[0] - s) < 1e-9 ? ' (piac)' : ''}` });
      f.out.innerHTML = `<span>z = N⁻¹(1 − p): <b>${n3(z)}</b></span>` + (binds ? `<span>Megengedett β: <b>${n3(b)}</b></span><span>Piaci rész: <b>${p0(b)}</b>, kockázatmentes rész: <b>${p0(1 - b)}</b></span><span>μ_P = ${p2(muP)}, σ_P = ${p2(sgP)}</span>`
        : '<span><b>A feltétel nem köt</b>: a piaci többlethozam a szóráshoz képest olyan nagy, hogy bármekkora β mellett teljesül.</span>');
      const steps = [
        ['A biztonsági szinthez tartozó standard normális kvantilis (negatív, mert az alsó farokról van szó):', String.raw`z = N^{-1}(1-p) = N^{-1}(${F(1 - p, 3)}) = ${F(z, 4)}`],
        ['A β-s portfólió várható hozama és szórása:', String.raw`\mu_P = (1-\beta)\cdot ${F(RF * 100, 2)}\% + \beta\cdot ${F(RM * 100, 2)}\%, \qquad \sigma_P = \beta\cdot ${F(s * 100, 2)}\%`],
        ['A feltétel: \\(P(R_P \\lt R^{*}) = 1-p\\), vagyis \\(\\mu_P + z\\,\\sigma_P = R^{*}\\). β-ra rendezve (Hull 24.1. képlet):', String.raw`\beta = \frac{R^{*} - R_F}{R_M - R_F + z\,\sigma_M} = \frac{${F(R, 2)} - ${F(RF, 4)}}{${F(RM, 4)} - ${F(RF, 4)} ${z < 0 ? '-' : '+'} ${F(Math.abs(z), 4)}\cdot ${F(s, 4)}} = \frac{${F(R - RF, 4)}}{${F(den, 4)}}${binds ? ` = ${F(b, 3)}` : ''}`],
      ];
      if (binds) {
        steps.push(['Ellenőrzés: ekkora bétánál a hozam éppen \\(1-p\\) valószínűséggel esik \\(R^{*}\\) alá.', String.raw`\mu_P = ${F(muP * 100, 2)}\%,\quad \sigma_P = ${F(sgP * 100, 2)}\%,\quad N\Big(\frac{${F(R * 100, 1)} - ${F(muP * 100, 2)}}{${F(sgP * 100, 2)}}\Big) = N(${F((R - muP) / sgP, 4)}) = ${F(N((R - muP) / sgP), 3)}`]);
        steps.push([b > 1 ? `Értelmezés: β > 1, tehát az alap a vagyona ${p0(b)}-át fekteti a piacba, a különbözetet (${p0(b - 1)}) hitelből finanszírozza. Ez tőkeáttétel: a feltétel még éppen teljesül, mert a piaci többlethozam elég nagy.` : `Értelmezés: a vagyon ${p0(b)}-a megy a piaci portfólióba, ${p0(1 - b)}-a kockázatmentes eszközbe. Ennél nagyobb β mellett a hozam 1 − p-nél nagyobb valószínűséggel esne R* alá.`, null]);
      } else steps.push(['A nevező nem negatív: a \\(\\mu_P + z\\sigma_P\\) alsó kvantilis β-val együtt nő, így a feltétel minden pozitív β-nál teljesül. Ilyenkor az étvágy ezen része nem korlátozza a bétát, és más szempont (például ES, likviditás, tőkeáttételi korlát) dönt.', null]);
      steps.push(['Próbáld ki a gombokat: a handout feladatában (90%, −20%) a béta 1,68, Hull példájában (95%, −10%) 0,69. Minél szigorúbb a biztonsági szint vagy a veszteségkorlát, annál kisebb a megengedett piaci kitettség.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. A Metro do Porto hógolyó-swapja ----------
  function vizSnow(root) {
    const f = frame(root, 'A hógolyó-swap: mennyit fizet a Metro do Porto? (Hull 24.2, 24.7, 24.9)', '14 év negyedéves bontásban. Az első két évben a felár nulla, utána minden negyedévben a képlet szerint változik. Két üzemmód: két szakaszból álló Euribor-pálya, vagy véletlen bolyongás, amelyben az Euribort negyedévente normális eloszlású, x bázispont szórású változás éri (Hull 24.9). A szaggatott vízszintes vonalak a 2–6%-os sávot jelzik.');
    let mode = 0, seed = 7;
    modeButtons(f, ['Kétszakaszos pálya', 'Véletlen pálya (Hull 24.9)'], i => { mode = i; vis(); upd(); });
    const sA = slider(f.ctr, { label: 'Euribor a 2. és a 6. év között', min: -0.5, max: 9, step: 0.1, value: 1, format: v => n1(v) + '%' }, upd);
    const sB = slider(f.ctr, { label: 'Euribor a 6. év után', min: -0.5, max: 9, step: 0.1, value: 3, format: v => n1(v) + '%' }, upd);
    const sX = slider(f.ctr, { label: 'Az Euribor negyedéves változásának szórása x (bázispont)', min: 5, max: 60, step: 5, value: 50, format: n0 }, upd);
    const bt = actionButton(f, 'Új véletlen pálya', () => { seed += 1; upd(); });
    function vis() { sA.el.style.display = sB.el.style.display = mode ? 'none' : ''; sX.el.style.display = bt.parentElement.style.display = mode ? '' : 'none'; }
    function run(R) { const s = []; let cur = 0; R.forEach((r, q) => { if (q >= 8) { const D = r >= 2 && r <= 6 ? 0.5 : 0; cur = Math.max(0, cur + 2 * Math.max(2 - r, 0) + 2 * Math.max(r - 6, 0) - D); } s.push(cur); }); return s; }
    function walk(r, x) { const R = [4]; for (let q = 1; q < 56; q++) R.push(R[q - 1] + x / 100 * normal(r)); return R; }
    function upd() {
      const x = sX.value; let R;
      if (mode === 0) R = Array.from({ length: 56 }, (_, q) => (q < 8 ? 4 : q < 24 ? sA.value : sB.value)); else R = walk(rng(seed * 7919), x);
      const S = run(R), rate = S.map(v => 1.76 + v), avg = mean(rate), q6 = 23;
      const step = a => a.flatMap((v, q) => [[q / 4, v], [(q + 1) / 4, v]]);
      const yHi = niceUp(Math.max(10, ...rate, ...R) * 1.08, 5), yLo = Math.min(-1, niceDn(Math.min(...R) - 0.5, 1));
      let dist = '';
      if (mode === 1) { const r2 = rng(12345 + x), av = []; for (let k = 0; k < 500; k++) { const RR = walk(r2, x); av.push(mean(run(RR).map(v => 1.76 + v))); } av.sort((a, b) => a - b); dist = `<span>500 véletlen pálya, 14 éves átlagkamat: 5%: <b>${n2(pctl(av, 0.05))}%</b>, medián: <b>${n2(pctl(av, 0.5))}%</b>, 95%: <b>${n2(pctl(av, 0.95))}%</b></span>`; }
      draw(f.plot, { width: 760, height: 330, autoFit: false, x: { domain: [0, 14], label: 'Év', format: n0 }, y: { domain: [yLo, yHi], label: 'Kamat (%)', format: n0 },
        legend: [{ label: '3 havi Euribor (R)', color: C1 }, { label: 'a vasút által fizetett kamat: 1,76% + felár', color: C2 }, { label: 'eredeti finanszírozási költség: 4,76%', color: C4 }],
        series: [{ type: 'hline', value: 2, color: MUTED, dash: '3 5' }, { type: 'hline', value: 6, color: MUTED, dash: '3 5' }, { type: 'hline', value: 4.76, color: C4, dash: '6 4', width: 1.6 },
          { type: 'line', data: step(R), color: C1, width: 2 }, { type: 'line', data: step(rate), color: C2, width: 2.4 }, { type: 'vline', value: 6, color: MUTED, dash: '2 4' }],
        tooltip: p => `${n2(p[0])}. év: ${n2(p[1])}%` });
      f.out.innerHTML = `<span>Fizetett kamat a 6. év végén: <b>${n2(rate[q6])}%</b></span><span>Legmagasabb: <b>${n2(Math.max(...rate))}%</b></span><span>14 éves átlag: <b>${n2(avg)}%</b> (swap nélkül 4,76%)</span>` + dist;
      const prev = S[q6 - 1], r6 = R[q6], D6 = r6 >= 2 && r6 <= 6 ? 0.5 : 0, lo = 2 * Math.max(2 - r6, 0), hi = 2 * Math.max(r6 - 6, 0);
      explain(f.calc, null, [
        ['Az első két évben (8 negyedév) a felár nulla, a vasút 1,76%-ot fizet a 4,76% helyett: évi 3 százalékpont megtakarítás.', String.raw`\text{felár}_{0} = \dots = \text{felár}_{7} = 0`],
        ['Utána minden negyedévben az előző felárhoz hozzáadódik a 2–6%-os sávon kívüli eltérés kétszerese, és levonódik a D „digikupon”, ha az Euribor a sávon belül van:', String.raw`\text{felár}_n = \max\big[0;\ \text{felár}_{n-1} + 2\max(2\% - R_n; 0) + 2\max(R_n - 6\%; 0) - D_n\big]`],
        [`A 6. év utolsó negyedéve (24. negyedév) a mostani pályán: az előző felár ${n2(prev)}%, az Euribor ${n2(r6)}%.`, String.raw`\text{felár} = \max\big[0;\ ${F(prev, 2)} + ${F(lo, 2)} + ${F(hi, 2)} - ${F(D6, 1)}\big] = ${F(S[q6], 2)}\%, \qquad \text{kamat} = 1{,}76\% + ${F(S[q6], 2)}\% = ${F(rate[q6], 2)}\%`],
        ['A 14 év átlagos kamata (negyedéves átlag), összevetve a swap nélküli 4,76%-kal:', String.raw`\overline{\text{kamat}} = \frac{1}{56}\sum_{n=0}^{55}\big(1{,}76\% + \text{felár}_n\big) = ${F(avg, 2)}\%`],
        ['A csapda a halmozódás: ha az Euribor tartósan 0,5% (mint 2012 után), a felár negyedévente 3, évente 12 százalékponttal nő, és ha később visszatér a sávba, csak negyedévi 0,5 ponttal csökken (Hull). Hull 24.7: 8%-os Euribornál a 6. év végére a felár 16 · 4 = 64%, a kamat 65,76%. Próbáld ki a véletlen pályát nagy x-szel: az átlagkamat eloszlásának jobb farka óriási.', null],
      ]);
    }
    vis(); upd();
  }

  // ---------- 4. Kintlévőség fedezése határidős ügylettel ----------
  function vizFx(root) {
    const f = frame(root, 'Fedezett és fedezetlen kintlévőség: hány fontot kap a vállalat augusztus 15-én?', 'A vízszintes tengely az augusztus 15-i azonnali árfolyam (USD/GBP: hány dollár egy font). A fedezetlen vállalat a vevő dollárját az akkori árfolyamon váltja, a fedezett a forward árfolyamon; részleges fedezésnél a kettő súlyozott átlaga. A szaggatott vonal a június 15-én könyvelt 800 000 font.');
    const sT = slider(f.ctr, { label: 'Az azonnali árfolyam augusztus 15-én (USD/GBP)', min: 1.1, max: 1.4, step: 0.005, value: 1.21, format: n3 }, upd);
    const sH = slider(f.ctr, { label: 'Fedezési arány h', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Forward árfolyam K (USD/GBP)', min: 1.2, max: 1.32, step: 0.005, value: 1.26, format: n3 }, upd);
    function upd() {
      const ST = sT.value, h = sH.value, K = sK.value, book = 1e6 / 1.25, un = 1e6 / ST, fw = h * 1e6 / K + (1 - h) * un, reval = un - book, fres = h * (1e6 / K - un);
      const xs = Array.from({ length: 61 }, (_, i) => 1.1 + i * 0.005);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [1.1, 1.4], label: 'Azonnali árfolyam augusztus 15-én (USD/GBP)', format: n2 }, y: { domain: [700, 920], label: 'Befolyó összeg (ezer GBP)', format: n0 },
        legend: [{ label: 'fedezetlen: 1 000 000 / S', color: C2 }, { label: `fedezett (h = ${p0(h)})`, color: C1 }, { label: 'könyvelt követelés (1,25)', color: C4 }],
        series: [{ type: 'hline', value: book / 1000, color: C4, dash: '6 4' }, { type: 'line', data: xs.map(x => [x, 1000 / x]), color: C2, width: 2.2 },
          { type: 'line', data: xs.map(x => [x, (h * 1e6 / K + (1 - h) * 1e6 / x) / 1000]), color: C1, width: 2.2 }, { type: 'vline', value: ST, color: MUTED, dash: '3 4' },
          { type: 'points', data: [[ST, un / 1000]], color: C2, r: 6 }, { type: 'points', data: [[ST, fw / 1000]], color: C1, r: 6 }],
        tooltip: p => `S = ${n3(p[0])}: ${n1(p[1])} ezer GBP` });
      f.out.innerHTML = `<span>Fedezetlen: <b>${n0(un)}</b> GBP</span><span>Fedezett: <b>${n0(fw)}</b> GBP</span><span>Eltérés a könyvelttől: fedezetlen <b>${n0(un - book)}</b>, fedezett <b>${n0(fw - book)}</b> GBP</span>`;
      explain(f.calc, null, [
        ['Június 15-én a számlát az aznapi 1,25-ös árfolyamon könyvelik:', String.raw`\frac{1\,000\,000}{1{,}25} = 800\,000\ \text{GBP}`],
        [`Augusztus 15-én a dollár ${n3(ST)}-en ér fontot, a követelés átértékelése:`, String.raw`\frac{1\,000\,000}{${F(ST, 3)}} - 800\,000 = ${F(un, 0)} - 800\,000 = ${F(reval, 0)}\ \text{GBP}`],
        [`A forward eredménye: a dollár ${p0(h)}-át ${n3(K)}-en adja el a piaci ${n3(ST)} helyett:`, String.raw`${F(h, 2)}\cdot\Big(\frac{1\,000\,000}{${F(K, 3)}} - \frac{1\,000\,000}{${F(ST, 3)}}\Big) = ${F(fres, 0)}\ \text{GBP}`],
        ['Együtt: a könyvelt összeg, plusz az átértékelés, plusz a forward eredménye. Teljes fedezésnél ez \\(1\\,000\\,000/K\\), bármi legyen az árfolyam.', String.raw`800\,000 + (${F(reval, 0)}) + (${F(fres, 0)}) = ${F(fw, 0)}\ \text{GBP}`],
        ['Az előadás számai (S = 1,21, K = 1,26, teljes fedezés): átértékelés +26 446, forward −32 795, összesen −6 349 font (kerekített milliókkal: 0,026 − 0,0328 ≈ −0,0068 millió). A −6 349 font a forward és a spot árfolyam különbségéből adódik, ezt ismerte a vállalat már júniusban. Próbáld ki: ha augusztusban 1,32 lenne az árfolyam, a fedezés „nyerne”; a lényeg, hogy előre tudni lehet a fontösszeget.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Cholesky: létezik-e a felbontás? ----------
  function vizChol(root) {
    const f = frame(root, 'Létezik-e a Cholesky-felbontás? Három korreláció egyszerre', 'Három kockázati tényező: 1 = EUR/USD árfolyam, 2 = dolláros kamat, 3 = olajár (a korrelációk illusztratívak). A grafikon a korrelációs mátrix determinánsát mutatja ρ₂₃ függvényében, a másik két korrelációt rögzítve. Ahol a determináns pozitív (kiemelt sáv), ott a mátrix pozitív definit, és létezik a felbontás.');
    const PRE = [['Illusztratív példa', [0.5, -0.3, 0.2]], ['Az 1. tétel portfóliója', [0.48, 0.3, 0.19]], ['Lehetetlen mátrix', [0.9, 0.9, -0.9]]];
    modeButtons(f, PRE.map(p => p[0]), i => { const v = PRE[i][1]; [s12, s13, s23].forEach((s, k) => { s.value = v[k]; }); upd(); });
    const s12 = slider(f.ctr, { label: 'ρ₁₂ (árfolyam – kamat)', min: -0.95, max: 0.95, step: 0.01, value: 0.5, format: n2 }, upd);
    const s13 = slider(f.ctr, { label: 'ρ₁₃ (árfolyam – olaj)', min: -0.95, max: 0.95, step: 0.01, value: -0.3, format: n2 }, upd);
    const s23 = slider(f.ctr, { label: 'ρ₂₃ (kamat – olaj)', min: -0.95, max: 0.95, step: 0.01, value: 0.2, format: n2 }, upd);
    function upd() {
      const a = s12.value, b = s13.value, c = s23.value, det = r => 1 + 2 * a * b * r - a * a - b * b - r * r;
      const w = Math.sqrt((1 - a * a) * (1 - b * b)), lo = a * b - w, hi = a * b + w, d = det(c);
      const R = [[1, a, b], [a, 1, c], [b, c, 1]], ch = cholesky(R), L = ch.L, ok = ch.ok;
      const xs = Array.from({ length: 201 }, (_, i) => -1 + i * 0.01), curve = xs.map(x => [x, det(x)]), feas = xs.filter(x => x >= lo && x <= hi).map(x => [x, det(x)]);
      const yMin = niceDn(Math.min(...curve.map(p => p[1]), -0.25), 0.25), yMax = niceUp(Math.max(...curve.map(p => p[1]), 0.25) + 0.1, 0.25);
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-1, 1], label: 'ρ₂₃', format: n1 }, y: { domain: [yMin, yMax], label: 'det R', format: n2 },
        legend: [{ label: 'det R(ρ₂₃)', color: C1 }, { label: 'megengedett tartomány', color: C3 }, { label: 'a választott ρ₂₃', color: ok ? C4 : C2, point: true }],
        series: [{ type: 'area', data: feas, color: C3, opacity: 0.25, base: 0 }, { type: 'hline', value: 0, color: MUTED, dash: '3 4' }, { type: 'line', data: curve, color: C1, width: 2.2 },
          { type: 'vline', value: Math.max(-1, lo), color: C3, dash: '4 4' }, { type: 'vline', value: Math.min(1, hi), color: C3, dash: '4 4' }, { type: 'points', data: [[c, d]], color: ok ? C4 : C2, r: 7 }],
        tooltip: p => `ρ₂₃ = ${n2(p[0])}: det = ${n3(p[1])}` });
      f.out.innerHTML = `<span>det R = <b>${n3(d)}</b></span><span>ρ₂₃ lehetséges tartománya: <b>(${n2(Math.max(-1, lo))}; ${n2(Math.min(1, hi))})</b></span><span>${ok ? '<b>Pozitív definit: a felbontás létezik</b>' : '<b>Nem pozitív definit: a felbontás nem létezik</b>'}</span>`;
      const pr = v => (v < 0 ? `(${F(v)})` : F(v)), l22 = Math.sqrt(1 - a * a), l32 = (c - a * b) / l22, rest = 1 - b * b - l32 * l32;
      const steps = [
        ['Az első oszlop: az első tényező „önmaga”, a többi elem a korreláció vele.', String.raw`l_{11} = 1, \qquad l_{21} = \rho_{12} = ${F(a)}, \qquad l_{31} = \rho_{13} = ${F(b)}`],
        ['A második oszlop a levezetés képleteiből:', String.raw`l_{22} = \sqrt{1 - ${pr(a)}^2} = ${F(l22, 4)}, \qquad l_{32} = \frac{\rho_{23} - l_{31}l_{21}}{l_{22}} = \frac{${F(c)} - (${F(b)})(${F(a)})}{${F(l22, 4)}} = ${F(l32, 4)}`],
        [ok ? 'A harmadik átlóelem: a gyök alatt pozitív szám áll.' : 'A harmadik átlóelemnél elakadunk: a gyök alatt nem pozitív szám áll, a mátrix nem pozitív definit.', String.raw`l_{33} = \sqrt{1 - l_{31}^2 - l_{32}^2} = \sqrt{1 - ${F(b * b, 4)} - ${F(l32 * l32, 4)}} = \sqrt{${F(rest, 4)}}${ok ? ` = ${F(L[2][2], 4)}` : '\\ \\text{nem értelmezett}'}`],
      ];
      if (ok) {
        const e = [1, -0.5, 0.8], x = L.map(r => r.reduce((s, v, k) => s + v * e[k], 0));
        steps.push(['Az eredmény, és egy példa: az \\(\\varepsilon = (1;\\ -0{,}5;\\ 0{,}8)\\) független húzásból korrelált tényezőket kapunk.', String.raw`L = \begin{pmatrix} 1 & 0 & 0 \\ ${F(a, 3)} & ${F(l22, 3)} & 0 \\ ${F(b, 3)} & ${F(l32, 3)} & ${F(L[2][2], 3)} \end{pmatrix}, \qquad x = L\varepsilon = \begin{pmatrix} ${F(x[0], 3)} \\ ${F(x[1], 3)} \\ ${F(x[2], 3)} \end{pmatrix}`]);
        steps.push(['Ellenőrzés: \\(LL^{\\top}\\) második sorának harmadik eleme visszaadja \\(\\rho_{23}\\)-at.', String.raw`l_{21}l_{31} + l_{22}l_{32} = (${F(a, 3)})(${F(b, 3)}) + ${F(l22, 3)}\cdot ${F(l32, 3)} = ${F(a * b + l22 * l32, 3)} = \rho_{23}`]);
      } else steps.push(['Megoldás a gyakorlatban: a kézzel beállított korrelációkat a legközelebbi pozitív definit mátrixra kell javítani (például a negatív sajátértékek nullázásával és újraskálázással), vagy a korrelációkat egy faktormodellből kell előállítani.', null]);
      steps.push([`A determináns képlete szerint ρ₂₃ csak a \\(\\rho_{12}\\rho_{13} \\pm \\sqrt{(1-\\rho_{12}^2)(1-\\rho_{13}^2)}\\) közötti tartományban lehet: most (${n2(Math.max(-1, lo))}; ${n2(Math.min(1, hi))}). Próbáld ki a „lehetetlen mátrix” gombot: ha két tényező is 0,9-del korrelál a harmadikkal, egymással legalább 0,62-vel korrelálniuk kell.`, String.raw`\det R = 1 + 2(${F(a)})(${F(b)})(${F(c)}) - ${pr(a)}^2 - ${pr(b)}^2 - ${pr(c)}^2 = ${F(d, 4)}`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 7. Monte Carlo CFaR (handout 2.) ----------
  function vizCFaR(root) {
    const f = frame(root, 'Monte Carlo CFaR: a dollárhitelből finanszírozott euróberuházás pénzárama (handout 2.)', 'Minden szimulációban öt évre előállítjuk az EUR/USD árfolyam és a dolláros LIBOR pályáját korrelált lognormális lépésekkel, és kiszámoljuk a nettó euró-pénzáramot (millió euró). Bal: az 1–4. év várható értéke (pont) és a kvantilisek közötti sáv; az 5. év a tőke miatt más nagyságrendű, ezt a jobb oldali hisztogramon nézd meg. Jobb: a kiválasztott év pénzáramának hisztogramja.');
    let yr = 0, seed = 11, res = null;
    modeButtons(f, ['1. év', '2. év', '3. év', '4. év', '5. év'], i => { yr = i; render(); });
    const sRho = slider(f.ctr, { label: 'Korreláció ρ (árfolyam – LIBOR loghozam)', min: -0.95, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'Az árfolyam volatilitása σ_S', min: 0.02, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'A LIBOR volatilitása σ_r', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Konfidenciaszint α', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Szimulációk száma N', min: 500, max: 10000, step: 500, value: 1000, format: n0 }, upd);
    actionButton(f, 'Új szimuláció (más véletlen számok)', () => { seed += 1; upd(); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function sim(rho, sSv, sRv, n, sd) {
      const r = rng(sd * 104729 + 17), Y = [[], [], [], [], []], mS = -sSv * sSv / 2, mR = -sRv * sRv / 2, c = Math.sqrt(1 - rho * rho); let first = null;
      for (let k = 0; k < n; k++) {
        let S = 1.1, L = 0.01; const det = [];
        for (let t = 1; t <= 5; t++) {
          const e1 = normal(r), e2 = normal(r), x1 = e1, x2 = rho * e1 + c * e2, Lp = L;
          S *= Math.exp(mS + sSv * x1); L *= Math.exp(mR + sRv * x2);
          const usd = (Lp + 0.02) * 100 + (t === 5 ? 100 : 0), cf = ANN - usd / S; Y[t - 1].push(cf);
          if (k === 0) det.push({ e1, e2, x1, x2, S, L, Lp, usd, cf });
        }
        if (k === 0) first = det;
      }
      return { Y, sorted: Y.map(y => y.slice().sort((a, b) => a - b)), first, mS, mR };
    }
    function stats(o, al) { return o.sorted.map((s, i) => ({ m: mean(o.Y[i]), q: pctl(s, 1 - al), u: pctl(s, al), sd: sdev(o.Y[i]) })); }
    function upd() {
      const rho = sRho.value, n = sN.value;
      res = { a: sim(rho, sS.value, sR.value, n, seed), b: sim(-rho, sS.value, sR.value, n, seed) };
      render();
    }
    function render() {
      const al = sA.value, A = stats(res.a, al), B = stats(res.b, al), rho = sRho.value;
      const lo4 = Math.min(...A.slice(0, 4).map(s => s.q)), hi4 = Math.max(...A.slice(0, 4).map(s => s.u));
      const pad = Math.max(0.2, (hi4 - lo4) * 0.15);
      draw(f.plot.children[0], { width: 380, height: 310, autoFit: false, x: { domain: [0.5, 4.5], label: 'Év', ticks: 4, format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) + '.' : '') }, y: { domain: [niceDn(lo4 - pad, 0.5), niceUp(hi4 + pad, 0.5)], label: 'Pénzáram (millió EUR)', format: n1 },
        legend: [{ label: 'várható érték', color: C1, point: true }, { label: `${p0(1 - al)}-os kvantilis`, color: C2, point: true }, { label: `${p0(al)}-os kvantilis`, color: C3, point: true }],
        series: A.slice(0, 4).map((s, i) => ({ type: 'segment', from: [i + 1, s.q], to: [i + 1, s.u], color: MUTED, width: 3 })).concat([
          { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.m]), color: C1, r: 6 }, { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.q]), color: C2, r: 5 }, { type: 'points', data: A.slice(0, 4).map((s, i) => [i + 1, s.u]), color: C3, r: 5 }]),
        tooltip: p => `${n0(p[0])}. év: ${n3(p[1])} millió EUR` });
      const ys = res.a.sorted[yr], s = A[yr], lo = ys[0], hi = ys[ys.length - 1], H = histo(ys, lo, hi, 36);
      const skew = mean(res.a.Y[yr].map(v => Math.pow((v - s.m) / s.sd, 3)));
      draw(f.plot.children[1], { width: 380, height: 310, autoFit: false, x: { domain: [lo, hi], label: `A ${yr + 1}. év pénzárama (millió EUR)`, ticks: 5, format: yr === 4 ? n0 : n2 }, y: { domain: [0, H.max * 1.18], label: 'Gyakoriság', format: n0 },
        legend: [{ label: 'várható érték', color: C1 }, { label: `${p0(1 - al)}-os kvantilis`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C5, opacity: 0.35 }, { type: 'line', data: H.pts, color: C5, width: 1.2, hover: false }, { type: 'vline', value: s.m, color: C1, width: 2, dash: '' }, { type: 'vline', value: s.q, color: C2, width: 2, dash: '6 4' }] });
      f.out.innerHTML = `<span>${yr + 1}. év: E[CF] = <b>${n3(s.m)}</b></span><span>${p0(1 - al)}-os kvantilis (abszolút CFaR): <b>${n3(s.q)}</b></span><span>Relatív CFaR: <b>${n3(s.m - s.q)}</b></span><span>Ugyanez ρ = ${n2(-rho)}-del: kvantilis ${n3(B[yr].q)}, relatív ${n3(B[yr].m - B[yr].q)}</span><span>Ferdeség: <b>${n2(skew)}</b></span>`;
      const p = res.a.first, mS = res.a.mS, mR = res.a.mR, sSv = sS.value, sRv = sR.value, n = sN.value, h = (n - 1) * (1 - al), i0 = Math.floor(h);
      const z = normInv(1 - al), q1 = ANN - 3 / (1.1 * Math.exp(mS + sSv * z));
      const row = (k, X, Y2) => `${k + 1} & ${F(X[k].m, 3)} & ${F(X[k].q, 3)} & ${F(X[k].m - X[k].q, 3)} & ${F(Y2[k].q, 3)} & ${F(Y2[k].m - Y2[k].q, 3)}`;
      explain(f.calc, null, [
        ['A paraméterek. A „nincs trend” feltevéshez a loghozam várható értéke \\(m = -\\sigma^2/2\\); a beruházás annuitása:', String.raw`m_S = -\frac{${F(sSv, 2)}^2}{2} = ${F(mS, 5)}, \quad m_r = -\frac{${F(sRv, 2)}^2}{2} = ${F(mR, 5)}, \quad \frac{90{,}909\cdot 0{,}06}{1 - 1{,}06^{-5}} = ${F(ANN, 4)}`],
        [`Az első szimulált pálya 1. éve: két független standard normális szám, majd a Cholesky-lépés (ρ = ${n2(rho)}):`, String.raw`\varepsilon = (${F(p[0].e1, 3)};\ ${F(p[0].e2, 3)}) \;\Rightarrow\; x_1 = ${F(p[0].x1, 3)},\quad x_2 = ${F(rho, 2)}\cdot (${F(p[0].e1, 3)}) + ${F(Math.sqrt(1 - rho * rho), 3)}\cdot (${F(p[0].e2, 3)}) = ${F(p[0].x2, 3)}`],
        ['A tényezők új értéke, és az 1. évi pénzáram (a kamat a mai, 1%-os LIBOR-ral már ismert: 3 millió dollár):', String.raw`S_1 = 1{,}1\,e^{${F(mS, 4)} + ${F(sSv, 2)}\cdot (${F(p[0].x1, 3)})} = ${F(p[0].S, 4)}, \quad r_1 = 0{,}01\,e^{${F(mR, 5)} + ${F(sRv, 2)}\cdot (${F(p[0].x2, 3)})} = ${F(p[0].L * 100, 4)}\%, \quad \text{CF}_1 = ${F(ANN, 3)} - \frac{3}{${F(p[0].S, 4)}} = ${F(p[0].cf, 3)}`],
        ['A 2. évben már az 1. év végi LIBOR számít, és az 5. évben a tőke is megjelenik:', String.raw`\text{CF}_2 = ${F(ANN, 3)} - \frac{(${F(p[1].Lp * 100, 4)}\% + 2\%)\cdot 100}{${F(p[1].S, 4)}} = ${F(p[1].cf, 3)}, \qquad \text{CF}_5 = ${F(ANN, 3)} - \frac{${F(p[4].usd, 3)}}{${F(p[4].S, 4)}} = ${F(p[4].cf, 3)}`],
        [`A kvantilis: a ${n0(n)} szimulált értéket sorba rendezzük; a ${p0(1 - al)}-os kvantilis a \\(j = (N-1)(1-\\alpha)\\) helyen van (0-tól számozva), két szomszédos elem között interpolálva, ahogy az Excel PERCENTILIS függvénye számol.`, String.raw`j = ${F(n - 1, 0)}\cdot ${F(1 - al, 2)} = ${F(h, 2)} \;\Rightarrow\; q = y_{(${i0})} + ${F(h - i0, 2)}\,\big(y_{(${i0 + 1})} - y_{(${i0})}\big) = ${F(s.q, 3)}`],
        [`Az összes év (millió euró; az utolsó két oszlop ugyanazokkal a véletlen számokkal, ρ = ${n2(-rho)} mellett):`, String.raw`\begin{array}{c|ccc|cc} \text{év} & \mathbb{E}[\text{CF}] & q & \text{CFaR} & q\ (-\rho) & \text{CFaR}\ (-\rho) \\ \hline ${[0, 1, 2, 3, 4].map(k => row(k, A, B)).join(String.raw` \\ `)} \end{array}`],
        ['Ellenőrzés az 1. évre pontos képlettel: a pénzáram az árfolyam növekvő függvénye, így a kvantilise az árfolyam kvantiliséből számolható. A szimulációs eredmény ehhez van közel, az eltérés mintavételi hiba (N növelésével csökken).', String.raw`q_{${F((1 - al) * 100, 0)}\%}(\text{CF}_1) = ${F(ANN, 3)} - \frac{3}{1{,}1\,e^{${F(mS, 4)} + ${F(sSv, 2)}\cdot(${F(z, 3)})}} = ${F(q1, 3)}`],
        ['Próbáld ki: a korrelációt −0,95 és +0,95 között mozgatva a 2–4. év kvantilise érezhetően változik (pozitív korrelációnál a kamat és az árfolyam hatása kioltja egymást), az 1. évé nem. Az 5. évet a tőke árfolyamkockázata uralja, a ferdeség itt a legnagyobb; nagy árfolyam-volatilitásnál a hisztogram láthatóan balra nyúlik.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. Historikus bootstrap EaR (handout 3.) ----------
  function vizBoot(root) {
    const f = frame(root, 'Historikus bootstrap: az olajimportőr éves eredménye (handout 3.)', 'A minta 284 havi forintos olajár-hozam. Itt egy illusztratív minta szerepel, amelyet a valódi idősor (1999–2022) átlagára (havi +1,54%), szórására (10,50%) és vastag farkára kalibráltunk; a szemináriumi megoldás a valódi adatokkal számol. Bal: az éves eredmény eloszlása (milliárd Ft). Jobb: 25 szimulált árpálya és a fedezeti pont.');
    // illusztratív minta: Student-t (5 szabadságfok), pontosan a historikus átlagra és szórásra skálázva
    const SAMPLE = (() => { const r = rng(221), s = []; for (let i = 0; i < 284; i++) { const z = normal(r); let c = 0; for (let k = 0; k < 5; k++) { const g = normal(r); c += g * g; } s.push(z / Math.sqrt(c / 5)); }
      const m = mean(s), sd = sdev(s); return s.map(x => (x - m) / sd * 0.104968 + 0.015414); })();
    const P0 = 38468.4432, SELL = 40000, Q = 1e6, OPEX = 50e6;
    let demean = false, seed = 3;
    modeButtons(f, ['Nyers hozamok (trenddel)', 'Trendmentesített hozamok'], i => { demean = i === 1; upd(); });
    const sH = slider(f.ctr, { label: 'Fedezési arány h (a havi olajvásárlás ekkora része határidős áron)', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Konfidenciaszint', min: 0.9, max: 0.99, step: 0.01, value: 0.95, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Szimulált évek száma', min: 1000, max: 10000, step: 1000, value: 1000, format: n0 }, upd);
    actionButton(f, 'Új szimuláció (más véletlen húzások)', () => { seed += 1; upd(); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const mu = mean(SAMPLE);
    function upd() {
      const h = sH.value, al = sA.value, n = sN.value, r = rng(seed * 7727 + 5), out = [], paths = []; let first = null;
      for (let k = 0; k < n; k++) {
        let P = P0, tot = 0; const pth = [[0, P0]], det = [];
        for (let m = 1; m <= 12; m++) {
          const idx = Math.floor(r() * SAMPLE.length), ret = SAMPLE[idx] - (demean ? mu : 0); P *= 1 + ret;
          const res = ((SELL - (h * P0 + (1 - h) * P)) * Q - OPEX) / 1e9; tot += res; pth.push([m, P]); if (k === 0) det.push({ idx, ret, P, res });
        }
        out.push(tot); if (k < 25) paths.push(pth); if (k === 0) first = det;
      }
      const s = out.slice().sort((a, b) => a - b), E = mean(out), q = pctl(s, 1 - al), pl = out.filter(v => v < 0).length / n;
      const lo = s[0], hi = s[s.length - 1], span = Math.max(hi - lo, 1), H = histo(out, lo - span * 0.01, hi + span * 0.01, 40);
      draw(f.plot.children[0], { width: 380, height: 310, autoFit: false, x: { domain: [lo - span * 0.01, hi + span * 0.01], label: 'Éves eredmény (milliárd Ft)', ticks: 5, format: n0 }, y: { domain: [0, H.max * 1.18], label: 'Gyakoriság', format: n0 },
        legend: [{ label: 'várható érték', color: C1 }, { label: `${p0(1 - al)}-os kvantilis`, color: C2 }],
        series: [{ type: 'area', data: H.pts, color: C5, opacity: 0.35 }, { type: 'line', data: H.pts, color: C5, width: 1.2, hover: false }, { type: 'vline', value: E, color: C1, width: 2, dash: '' }, { type: 'vline', value: q, color: C2, width: 2, dash: '6 4' }] });
      const allP = paths.flat().map(p => p[1]), pLo = niceDn(Math.min(...allP, 30000), 5000), pHi = niceUp(Math.max(...allP, 45000), 5000);
      draw(f.plot.children[1], { width: 380, height: 310, autoFit: false, x: { domain: [0, 12], label: 'Hónap', ticks: 4, format: n0 }, y: { domain: [pLo, pHi], label: 'Forintos olajár (Ft/hordó)', format: n0 },
        legend: [{ label: 'szimulált árpályák', color: C1 }, { label: 'fedezeti pont: 39 950 Ft', color: C4 }],
        series: paths.map(pt => ({ type: 'line', data: pt, color: C1, width: 1, hover: false })).concat([{ type: 'hline', value: 39950, color: C4, dash: '6 4', width: 1.8 }, { type: 'points', data: [[0, P0]], color: C4, r: 5 }]),
        tooltip: p => `${n0(p[1])} Ft/hordó` });
      f.out.innerHTML = `<span>Várható eredmény: <b>${n1(E)}</b> Mrd Ft</span><span>${p0(1 - al)}-os kvantilis: <b>${n1(q)}</b> Mrd Ft</span><span>EaR (relatív): <b>${n1(E - q)}</b> Mrd Ft</span><span>Veszteség valószínűsége: <b>${p0(pl)}</b></span>`;
      const d = first, sMean = mean(SAMPLE), sSd = sdev(SAMPLE);
      explain(f.calc, null, [
        [`A minta: 284 havi hozam, átlag ${p2(sMean)}, szórás ${p2(sSd)}, legkisebb ${p1(Math.min(...SAMPLE))}, legnagyobb ${p1(Math.max(...SAMPLE))}. ${demean ? 'Trendmentesítve minden hozamból levonjuk az átlagot, így a húzott hozamok átlaga nulla.' : 'A nyers hozamok átlaga pozitív; egy évre ez kb. ekkora várható áremelkedést jelent:'}`, demean ? String.raw`r_k^{\text{trendmentes}} = r_k - \bar r = r_k - ${F(sMean * 100, 2)}\%` : String.raw`(1 + \bar r)^{12} - 1 = (1 + ${F(sMean * 100, 2)}\%)^{12} - 1 \approx ${F((Math.pow(1 + sMean, 12) - 1) * 100, 1)}\%`],
        ['Az első szimulált év első három hónapja: minden hónapban véletlen sorszámot húzunk 1 és 284 között, és az ahhoz tartozó hozammal léptetjük az árat.', String.raw`\begin{gathered}${d.slice(0, 3).map((x, i) => String.raw`m=${i + 1}:\ k=${x.idx + 1},\ r=${F(x.ret * 100, 2)}\%,\ P_{${i + 1}} = ${F(x.P, 0)}`).join(String.raw`\\[3pt]`)}\end{gathered}`],
        [`A havi eredmény (milliárd Ft) a fedezési aránnyal: a vásárlás ${p0(h)}-át a mai ${n0(P0)} Ft-os határidős áron, a többit piaci áron fizeti. Az első hónap:`, String.raw`\frac{\big(40\,000 - (${F(h, 2)}\cdot ${F(P0, 0)} + ${F(1 - h, 2)}\cdot ${F(d[0].P, 0)})\big)\cdot 10^6 - 50\cdot 10^6}{10^9} = ${F(d[0].res, 3)}`],
        ['Az éves eredmény a 12 havi eredmény összege (az időértéket elhanyagoljuk), ezt ismételjük meg minden szimulált évre:', String.raw`\text{E}^{(1)} = \sum_{m=1}^{12}\text{havi eredmény}_m = ${F(d.reduce((a, x) => a + x.res, 0), 2)}`],
        [`A sorba rendezett ${n0(n)} éves eredményből a kvantilis és az EaR:`, String.raw`\mathbb{E}[\text{E}] = ${F(E, 2)}, \qquad q_{${F((1 - al) * 100, 0)}\%} = ${F(q, 2)}, \qquad \text{EaR} = ${F(E, 2)} - (${F(q, 2)}) = ${F(E - q, 2)}\ \text{Mrd Ft}`],
        ['A fedezés hatása: a fedezett rész ára biztos, így minden forgatókönyvben az eredmény bizonytalan része \\(1-h\\)-szorosára csökken; teljes fedezésnél (h = 100%) az eredmény biztosan 12 · 1,48 = 17,8 milliárd forint. A valóságban a határidős ár nem a mai ár (kamatkülönbség, olajpiaci contango vagy backwardation), és fedezni kellene a dollárt is.', null],
        ['Összevetés: a szemináriumi megoldás a valódi adatokkal kb. −30,8 milliárd forint várható eredményt és −229,6 milliárd forintos 5%-os kvantilist kapott. Próbáld ki a trendmentesítést: a várható érték kb. +17,8 milliárdra ugrik, az EaR viszont alig változik. A várható veszteség tehát a múltbeli trend előrevetítéséből jön, nem a kockázatból.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t16'] = {
    glossary: {
      defs: {
        CFaR: ['CFaR', 'Kockáztatott pénzáram: relatív alakban a várható pénzáram és az alsó (1−α) kvantilis különbsége; abszolút alakban maga a kvantilis.'],
        EaR: ['EaR', 'Kockáztatott eredmény: mint a CFaR, de a számviteli eredményre.'],
        CF: ['CF_t', 'A t-edik időszak nettó pénzárama (a példában millió euró).'], Ea: ['E', 'Az időszak (éves) eredménye; a bootstrap példában a 12 havi eredmény összege.'],
        q: ['q_p', 'Az eloszlás p-kvantilise: a kimenetek p hányada ennél kisebb.'], al: ['α', 'Konfidenciaszint (például 95%).'],
        E: ['𝔼', 'Várható érték.'], Ninv: ['N⁻¹(·)', 'A standard normális eloszlásfüggvény inverze (kvantilisfüggvény).'], Nf: ['N(·)', 'A standard normális eloszlásfüggvény.'],
        z: ['z', 'Standard normális kvantilis; z_α = N⁻¹(α), például z_95% = 1,645.'],
        eps: ['ε', 'Független standard normális véletlen számok (vektora).'], x: ['x', 'Korrelált standard normális tényezők: x = Lε.'],
        L: ['L', 'A Cholesky-mátrix: alsó háromszögmátrix, amelyre L·Lᵀ = Σ (vagy R).'], l: ['l_ij', 'A Cholesky-mátrix i-edik sorának j-edik eleme.'],
        Sig: ['Σ', 'A kockázati tényezők kovarianciamátrixa (főátlóban a varianciák).'], sij: ['σ_ij', 'A Σ kovarianciamátrix eleme: i = j-nél variancia, egyébként kovariancia.'],
        R: ['R', 'Korrelációs mátrix (főátlójában 1-esek).'], det: ['det', 'Determináns; pozitív definit mátrixnál minden főminor pozitív.'],
        rho: ['ρ', 'Korrelációs együttható; ρ_ij: az i. és j. tényező loghozama közötti korreláció.'],
        sig: ['σ', 'Szórás, volatilitás.'], sigS: ['σ_S', 'Az EUR/USD árfolyam loghozamának éves szórása (10%).'], sigr: ['σ_r', 'A LIBOR loghozamának éves szórása (5%).'],
        sigM: ['σ_M', 'A piaci portfólió hozamának szórása.'], sigP: ['σ_P', 'A portfólió hozamának szórása: βσ_M.'],
        mu: ['μ', 'Várható érték.'], muP: ['μ_P', 'A portfólió várható hozama: (1−β)R_F + βR_M.'],
        beta: ['β', 'A portfólió bétája: a piaci portfólióba fektetett vagyonhányad (β > 1: tőkeáttétel).'], betaE: ['β_E', 'A saját tőke (részvény) bétája, tőkeáttétellel.'], betaA: ['β_A', 'Eszközbéta: a tőkeáttétel nélküli vállalat bétája.'],
        RF: ['R_F', 'Kockázatmentes hozam.'], RM: ['R_M', 'A piaci portfólió várható hozama.'], RP: ['R_P', 'A portfólió (véletlen) hozama.'], Rs: ['R*', 'A kockázati étvágyban megengedett legrosszabb hozam (például −10%).'],
        p: ['p', 'Biztonsági szint: ekkora valószínűséggel ne legyen rosszabb a hozam R*-nál.'],
        S: ['S_t', 'Devizaárfolyam a t-edik időpontban (a 2. feladatban EUR/USD: dollár per euró; a fedezési példában USD/GBP).'], K: ['K', 'Határidős (forward) árfolyam vagy ár.'],
        r: ['r_t', 'A 12 havi dolláros LIBOR a t-edik év végén; a t+1-edik év kamatát határozza meg.'], m: ['m', 'A loghozam várható értéke (drift); a „nincs trend” feltevéshez m = −σ²/2.'],
        P: ['P_m', 'A forintos olajár (Ft/hordó) az m-edik hónap végén.'], Q: ['Q', 'A havonta eladott mennyiség (1 millió hordó).'], h: ['h', 'Fedezési arány: a kitettség határidős ügylettel rögzített hányada.'],
        rk: ['r_k', 'A historikus minta k-adik havi hozama.'], rbar: ['r̄', 'A historikus havi hozamok átlaga.'],
        ks: ['k*', 'A szintetikus (swappal forintosított) forrás kamata.'], kE: ['k_EUR', 'Az euróhitel kamata.'], rc: ['r_HUF, r_EUR', 'Pénzpiaci (bankközi) kamat az adott devizában; a swap határidős árfolyamát határozza meg.'],
        WACC: ['WACC', 'Súlyozott átlagos tőkeköltség.'], Ke: ['K_e', 'A saját tőke költsége (CAPM).'], Kd: ['K_d', 'Az idegen tőke (hitel) költsége.'], t: ['t', 'Társasági adókulcs (az adópajzs miatt).'],
        EV: ['E/V', 'A saját tőke aránya a vállalat teljes értékében.'], DV: ['D/V', 'Az adósság aránya a vállalat teljes értékében.'], DE: ['D/E', 'Adósság és saját tőke aránya.'], ERP: ['ERP', 'Részvénypiaci kockázati prémium.'],
        spr: ['felár_n', 'A Metro do Porto által az 1,76% fölött fizetett felár az n-edik negyedévben.'], Rn: ['R_n', 'A 3 havi Euribor az n-edik negyedévben.'], Dn: ['D_n', '„Digikupon”: 0,5%, ha 2% ≤ R_n ≤ 6%, egyébként 0.'],
        I: ['𝟙', 'Indikátorfüggvény: 1, ha a feltétel teljesül, egyébként 0.'],
      },
      symbols: [
        [String.raw`\\text\{CFaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?`, 'CFaR'], [String.raw`\\text\{EaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?`, 'EaR'],
        [String.raw`\\text\{CF\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_t|_\d)?`, 'CF'], [String.raw`\\text\{E\}(?:\^\{\(1\)\}|_t)?`, 'Ea'],
        [String.raw`(?<![A-Za-z\\{_])q_\{(?:[^{}]|\{[^{}]*\})*\}|(?<![A-Za-z\\{_])q_p`, 'q'], [String.raw`\\alpha`, 'al'], [String.raw`\\mathbb\{E\}`, 'E'],
        [String.raw`(?<![A-Za-z\\{_])N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\Big\(|\\big\(|\()`, 'Nf'], [String.raw`(?<![A-Za-z\\{_])z(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_\\alpha)?(?![A-Za-z_])`, 'z'],
        [String.raw`\\varepsilon(?:_\{?\d\}?)?`, 'eps'], [String.raw`(?<![A-Za-z\\{_])x(?:_\{\d,t\}|_\d)?(?![A-Za-z_])`, 'x'], [String.raw`(?<![A-Za-z\\{_])L(?:\^\{\\top\})?(?![A-Za-z_{])`, 'L'],
        [String.raw`(?<![A-Za-z\\{_])l_\{(?:\d\d|ij|jj|ik|jk)\}(?:\^2)?`, 'l'], [String.raw`\\Sigma`, 'Sig'], [String.raw`\\sigma_\{(?:ij|jj)\}`, 'sij'], [String.raw`(?<![A-Za-z\\{_])R(?=\s*=\s*1|\s*\(|\s*=\s*\\begin)|\\det R`, 'R'],
        [String.raw`\\rho(?:_\{\d\d\})?`, 'rho'], [String.raw`\\sigma_S`, 'sigS'], [String.raw`\\sigma_r`, 'sigr'], [String.raw`\\sigma_M`, 'sigM'], [String.raw`\\sigma_P`, 'sigP'], [String.raw`\\sigma(?![A-Za-z_])`, 'sig'],
        [String.raw`\\mu_P`, 'muP'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\beta_E`, 'betaE'], [String.raw`\\beta_A`, 'betaA'], [String.raw`\\beta(?![A-Za-z_])`, 'beta'],
        [String.raw`R_F`, 'RF'], [String.raw`R_M`, 'RM'], [String.raw`R_P`, 'RP'], [String.raw`R\^\{\*\}`, 'Rs'], [String.raw`R_n`, 'Rn'], [String.raw`D_n`, 'Dn'],
        [String.raw`(?<![A-Za-z\\{_])S_(?:\{t-1\}|t|T|0|\d)`, 'S'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])r_(?:\{t-1\}|t|\d)`, 'r'], [String.raw`(?<![A-Za-z\\{_])m_(?:S|r)`, 'm'],
        [String.raw`(?<![A-Za-z\\{_])P_(?:\{m-1\}|\{\d+\}|m|0|\d)|(?<![A-Za-z\\{_])P\^\{\*\}`, 'P'], [String.raw`(?<![A-Za-z\\{_])Q(?![A-Za-z_])`, 'Q'], [String.raw`(?<![A-Za-z\\{_])h(?![A-Za-z_])`, 'h'],
        [String.raw`(?<![A-Za-z\\{_])r_k(?:\^\{\\text\{trendmentes\}\})?|r_\{k_m\}`, 'rk'], [String.raw`\\bar r`, 'rbar'],
        [String.raw`k\^\{\*\}|k\^\*`, 'ks'], [String.raw`k_\{\\text\{EUR\}\}`, 'kE'], [String.raw`r_\{\\text\{(?:HUF|EUR)\}\}`, 'rc'],
        [String.raw`\\text\{WACC\}`, 'WACC'], [String.raw`K_e`, 'Ke'], [String.raw`K_d`, 'Kd'], [String.raw`\\frac\{E\}\{V\}`, 'EV'], [String.raw`\\frac\{D\}\{V\}`, 'DV'], [String.raw`\\frac\{D\}\{E\}`, 'DE'], [String.raw`\\text\{ERP\}`, 'ERP'],
        [String.raw`\(1-t\)`, 't'], [String.raw`\\text\{felár\}_(?:\{n-1\}|n|\{\d\})`, 'spr'], [String.raw`\\mathbb\{1\}_\{t=5\}`, 'I'],
      ],
      terms: [
        ['vállalati kockázatkezelés', 'Vállalati kockázatkezelés', 'Nem pénzügyi vállalatok működésből eredő pénzügyi kockázatainak azonosítása, mérése és kezelése.'],
        ['kockázati étvágy', 'Kockázati étvágy', 'Az a kockázat, amelyet a szervezet a céljai érdekében hajlandó vállalni; az igazgatóság hagyja jóvá.'],
        ['kockázatviselő képesség', 'Kockázatviselő képesség', 'Az a legnagyobb kockázat, amelyet a szervezet a kötelezettségei megsértése nélkül elvisel.'],
        ['kockázati limit', 'Kockázati limit', 'Az étvágy üzletágakra, kockázattípusokra, partnerekre lebontott korlátja.'],
        ['kockázati profil', 'Kockázati profil', 'A ténylegesen vállalt kockázat, amelyet a limitekhez mérnek.'],
        ['kockázati kultúra', 'Kockázati kultúra', 'A döntéshozatal módja: mérlegelik-e a hosszabb távú kockázatokat a rövid távú nyereség mellett.'],
        ['CFaR', 'CFaR (cash flow at risk)', 'Kockáztatott pénzáram: a pénzáram alsó kvantilise (abszolút) vagy a várható értéktől való eltérése (relatív).'],
        ['EaR', 'EaR (earnings at risk)', 'Kockáztatott eredmény: a számviteli eredmény alsó kvantilise vagy annak eltérése a várttól.'],
        ['természetes fedezés', 'Természetes fedezés', 'Fedezés származtatott ügylet nélkül, a bevételek és költségek vagy források devizájának, kamatozásának összehangolásával.'],
        ['tranzakciós kockázat', 'Tranzakciós devizakockázat', 'Megkötött, devizában szóló jövőbeli kifizetések hazai pénzben mért értékének bizonytalansága.'],
        ['átváltási kockázat', 'Átváltási (konszolidációs) kockázat', 'A külföldi leányvállalat mérlegének és eredményének átváltásából eredő kockázat (IAS 21).'],
        ['gazdasági kockázat', 'Gazdasági devizakockázat', 'Az árfolyam hatása a vállalat versenyhelyzetére és jövőbeli, még meg nem kötött üzleteire.'],
        ['Cholesky', 'Cholesky-felbontás', 'Pozitív definit mátrix felírása alsó háromszögmátrix és transzponáltja szorzataként: Σ = LLᵀ.'],
        ['bootstrap', 'Bootstrap', 'Visszatevéses mintavétel a múltbeli megfigyelésekből; historikus szimulációhoz használják.'],
        ['Monte Carlo', 'Monte Carlo szimuláció', 'A kockázati tényezők sok véletlen forgatókönyvének előállítása egy feltételezett eloszlásból.'],
        ['kvantilis', 'Kvantilis', 'Az az érték, amely alá az eloszlás adott hányada esik.'],
        ['pozitív definit', 'Pozitív definit mátrix', 'Minden nem nulla w-re wᵀΣw > 0; csak ilyen mátrixnak van Cholesky-felbontása.'],
        ['COSO', 'COSO', 'A Treadway Bizottság támogató szervezeteinek bizottsága; belső kontroll (1992) és ERM (2004, 2017) keretrendszereket adott ki.'],
        ['Bowman-paradoxon', 'Bowman-paradoxon', 'A vállalatok kockázata és hozama között a legtöbb ágazatban negatív kapcsolat figyelhető meg.'],
        ['horgonyhatás', 'Horgonyhatás', 'Kognitív torzítás: az első becsléshez ragaszkodunk, és csak keveset igazítunk rajta.'],
        ['elsüllyedt költség', 'Elsüllyedt költség', 'Már elköltött, visszaszerezhetetlen összeg, amely racionálisan nem befolyásolhatja a döntést.'],
        ['devizaswap', 'Devizaswap (FX swap)', 'Azonnali és ellentétes irányú határidős devizaügylet együtt; egy devizában lévő forrás átmeneti átváltása.'],
        ['fedezeti elszámolás', 'Fedezeti elszámolás (hedge accounting)', 'IFRS 9 szerinti elszámolás, amelyben a fedezeti ügylet és a fedezett tétel eredményhatása egy időben jelenik meg.'],
        ['három védelmi vonal', 'Három védelmi vonal', 'Üzletág (1.), független kockázatkezelés és megfelelés (2.), belső ellenőrzés (3.).'],
        ['partnerkockázati limit', 'Partnerkockázati limit', 'Az a keret, ameddig a bank egy ügyféllel származtatott ügyletet köthet, mert az ügyfél nemteljesítése veszteséget okozhat.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizApp(c.querySelector('#viz-app')); vizSnow(c.querySelector('#viz-snow')); vizFx(c.querySelector('#viz-fx')); vizChol(c.querySelector('#viz-chol'));
      vizCFaR(c.querySelector('#viz-cfar')); vizBoot(c.querySelector('#viz-boot'));
      wireJumps(c);
    },
  };
})();
