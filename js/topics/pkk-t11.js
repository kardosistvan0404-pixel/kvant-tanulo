/* PKK · 11. tétel: hitelkockázati kockáztatott érték (hitel-VaR) számítási módszerei, a minősítésalapú megközelítés,
   a CreditMetrics-módszertan, átmenetmátrix és átmenetvalószínűségek, a hitelkockázati tőkekövetelmény
   számításának módszerei a Bázel II-ben.
   Források: PKK szóbeli tételsor (2024), PKK 7. előadás (Öcsi B.: hitel-VaR, strukturális és aktuáriusi modellek,
   Moody's 1970–2013 egyéves átmenetmátrix, CreditMetrics BBB-kötvény: VaR(99,82%) = 56,42 = 107,55 − 51,13,
   CreditRisk+, Vasicek/IRB), Hull: Risk Management and Financial Institutions, 19. fejezet (19.1–19.5. táblázat,
   Vasicek, Credit Risk Plus, CreditMetrics korrelációs modell, 19.1. példa, állandó kockázati szint),
   J.P. Morgan: CreditMetrics Technical Document (1997) BBB-kötvény példája (határidős hozamgörbék, értékek). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normInv, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), p3 = pct(3), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const N = normCdf;

  function modeButtons(f, labels, onPick, start = 0) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    f.ctr.before(box); return bs;
  }
  function lgamma(x) {
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1; let a = c[0]; const t = x + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }
  const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
  const mpow = (A, n) => { let P = A; for (let i = 1; i < n; i++) P = mmul(P, A); return P; };

  // ---------- Adatok ----------
  const MAT = [
    { nm: "Moody's 1970–2013 (előadás)", st: ['Aaa', 'Aa', 'A', 'Baa', 'Ba', 'B', 'Caa', 'Ca-C', 'D'], m: [
      [90.65, 8.67, 0.65, 0.00, 0.03, 0.00, 0.00, 0.00, 0.00], [0.95, 89.44, 8.95, 0.54, 0.07, 0.02, 0.01, 0.00, 0.02], [0.06, 2.56, 90.73, 5.86, 0.58, 0.11, 0.03, 0.00, 0.06],
      [0.04, 0.18, 4.20, 90.27, 4.17, 0.78, 0.16, 0.02, 0.18], [0.01, 0.06, 0.37, 6.17, 83.45, 8.06, 0.65, 0.07, 1.16], [0.01, 0.03, 0.12, 0.34, 5.08, 82.90, 6.69, 0.65, 4.18],
      [0.00, 0.02, 0.02, 0.12, 0.42, 9.74, 71.07, 4.06, 14.55], [0.00, 0.00, 0.07, 0.00, 0.43, 2.37, 10.59, 42.36, 44.20], [0, 0, 0, 0, 0, 0, 0, 0, 100]],
      cum: { yrs: [1, 2, 3, 4, 5, 7, 10], q: [[0.000, 0.013, 0.013, 0.037, 0.104, 0.241, 0.489], [0.022, 0.068, 0.136, 0.260, 0.410, 0.682, 1.017], [0.062, 0.199, 0.434, 0.679, 0.958, 1.615, 2.759],
        [0.174, 0.504, 0.906, 1.373, 1.862, 2.872, 4.623], [1.110, 3.071, 5.371, 7.839, 10.065, 13.911, 19.323], [3.904, 9.274, 14.723, 19.509, 23.869, 31.774, 40.560], [15.894, 27.003, 35.800, 42.796, 48.828, 56.878, 66.212]] } },
    { nm: 'S&P 1981–2020 (Hull 19.1)', st: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC/C', 'D'], m: [
      [89.85, 9.35, 0.55, 0.05, 0.11, 0.03, 0.05, 0.00], [0.50, 90.76, 8.08, 0.49, 0.05, 0.06, 0.02, 0.02], [0.03, 1.67, 92.61, 5.23, 0.27, 0.12, 0.02, 0.05],
      [0.00, 0.10, 3.45, 91.93, 3.78, 0.46, 0.11, 0.17], [0.01, 0.03, 0.12, 5.03, 86.00, 7.51, 0.61, 0.70], [0.00, 0.02, 0.08, 0.17, 5.18, 85.09, 5.66, 3.81],
      [0.00, 0.00, 0.12, 0.20, 0.65, 14.72, 50.90, 33.42], [0, 0, 0, 0, 0, 0, 0, 100]],
      cum: { yrs: [1, 2, 3, 4, 5, 7, 10, 15], q: [[0.00, 0.03, 0.13, 0.24, 0.34, 0.51, 0.70, 0.90], [0.02, 0.06, 0.11, 0.21, 0.30, 0.49, 0.70, 0.99], [0.05, 0.13, 0.22, 0.33, 0.46, 0.76, 1.20, 1.84],
        [0.16, 0.43, 0.75, 1.14, 1.54, 2.27, 3.24, 4.54], [0.63, 1.93, 3.46, 4.99, 6.43, 8.89, 11.64, 14.65], [3.34, 7.80, 11.75, 14.89, 17.35, 20.99, 24.62, 28.24], [28.30, 38.33, 43.42, 46.36, 48.58, 50.75, 52.76, 54.76]] } },
  ];
  MAT.forEach(M => { M.P = M.m.map(r => { const s = r.reduce((a, b) => a + b, 0); return r.map(x => x / s); }); });
  // CreditMetrics Technical Document: egyéves átmenetmátrix (S&P), határidős zéró hozamgörbék, a BBB-kötvény értékei
  const CM = { st: ['AAA', 'AA', 'A', 'BBB', 'BB', 'B', 'CCC', 'D'], m: [
      [90.81, 8.33, 0.68, 0.06, 0.12, 0, 0, 0], [0.70, 90.65, 7.79, 0.64, 0.06, 0.14, 0.02, 0], [0.09, 2.27, 91.05, 5.52, 0.74, 0.26, 0.01, 0.06], [0.02, 0.33, 5.95, 86.93, 5.30, 1.17, 0.12, 0.18],
      [0.03, 0.14, 0.67, 7.73, 80.53, 8.84, 1.00, 1.06], [0, 0.11, 0.24, 0.43, 6.48, 83.46, 4.07, 5.20], [0.22, 0, 0.22, 1.30, 2.38, 11.24, 64.86, 19.79]],
    fw: [[3.60, 4.17, 4.73, 5.12], [3.65, 4.22, 4.78, 5.17], [3.72, 4.32, 4.93, 5.32], [4.10, 4.67, 5.25, 5.63], [5.55, 6.02, 6.78, 7.27], [6.05, 7.02, 8.03, 8.52], [15.05, 15.02, 14.03, 13.52]],
    v: [109.37, 109.19, 108.66, 107.55, 102.02, 98.10, 83.64, 51.13] };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    mod: { w: 900, h: 300, aria: 'Hitel-VaR módszertanok',
      nodes: { S: party(150, 60, 'Strukturális, „mark-to-market”', 'a csőd mögött közgazdasági modell', 'mkt', 260), A: party(150, 240, 'Aktuáriusi, „default mode”', 'a csőd olyan, mint egy káresemény', 'bank', 260),
        M: party(480, 30, 'Merton, KMV', 'eszközérték, csődpont', 'me', 200), C: party(480, 100, 'CreditMetrics', 'teljes minősítési mátrix', 'me', 200), P: party(480, 240, 'CreditRisk+', 'PD és a PD szórása', 'me', 200),
        V: party(770, 150, 'Vasicek, Bázel II IRB', 'egyfaktoros, diverzifikált', 'ccp', 220) },
      edges: [{ from: 'S', to: 'M', color: 'c1' }, { from: 'S', to: 'C', color: 'c1' }, { from: 'A', to: 'P', color: 'c2' }, { from: 'C', to: 'V', color: 'c5', dash: '5 4' }, { from: 'P', to: 'V', color: 'c5', dash: '5 4' }],
      caption: 'Az előadás felosztása. A strukturális modellekben a csőd oka modellezett (Merton: az eszközök az adósság alá esnek), a CreditMetrics a teljes minősítésváltozást becsüli. Az aktuáriusi modellekben a csőd oka nem megfigyelhető, mint egy káreseménynél; a CreditRisk+ elemi eloszlások rekurzív összegzésével számol, és a PD-k mellett a PD szórását is igényli. A kettő kombinációja a Vasicek-modell, amely egyszerű normalitási feltevésekkel, diverzifikált portfólióra a Bázel II IRB-képletet adja.' },
    bond: { type: 'cf', n: 5, w: 760, rowH: 120, left: 200, right: 50, rows: [
      { name: 'BBB-kötvény', sub: '5 év, 6% kupon, névérték 100', flows: [1, 2, 3, 4].map(t => ({ t, v: 12, text: '+6', color: 'c1' })).concat([{ t: 5, v: 60, text: '+106', color: 'c1' }]) },
      { name: 'Érték 1 év múlva', sub: 'kupon + a maradék jelenértéke', flows: [{ t: 1, v: 60, text: '6 + PV(az év végi minősítés görbéjével)', color: 'c3' }] }],
      ticks: ['ma', '1 év (VaR-horizont)', '2', '3', '4', '5'],
      caption: 'A CreditMetrics példakötvénye: 5 éves, évi 6%-os kuponú, BBB minősítésű, elsőbbségi fedezetlen kötvény. A kockázati horizont 1 év: ekkor kapjuk meg az első kupont, a maradék négy pénzáramot pedig az év végi minősítéshez tartozó határidős hozamgörbével diszkontáljuk. Ha a kibocsátó addig csődbe megy, a kötvény a megtérülést éri (elsőbbségi fedezetlennél átlagosan a névérték 51,13%-át).' },
    cm: { w: 900, h: 300, aria: 'A CreditMetrics lépései',
      nodes: { E: party(110, 60, 'Kitettségek', 'kötvények, hitelek, derivatívák', 'mkt', 200), R: party(110, 150, 'Átmenetmátrix', 'egyéves minősítésváltozás', 'mkt', 200), S: party(110, 240, 'Hozamgörbék', 'határidős felár minősítésenként', 'mkt', 200),
        K: party(420, 60, 'Korreláció', 'részvényhozamokból, Gauss-kopula', 'bank', 230), V: party(420, 195, 'Újraértékelés', 'minden lehetséges év végi minősítésre', 'bank', 230),
        D: party(740, 130, 'Portfólióérték eloszlása', 'Monte Carlo szimuláció', 'me', 230), Q: party(740, 245, 'Hitel-VaR', 'percentilis: várható − kvantilis', 'ccp', 200) },
      edges: [{ from: 'E', to: 'V', color: 'c1' }, { from: 'R', to: 'V', color: 'c1' }, { from: 'S', to: 'V', color: 'c1' }, { from: 'E', to: 'K', color: 'c1' }, { from: 'K', to: 'D', color: 'c5' }, { from: 'V', to: 'D', color: 'c3' }, { from: 'D', to: 'Q', color: 'c2' }],
      caption: 'A CreditMetrics (J.P. Morgan, 1997) építőkövei. Minden partnerre: milyen valószínűséggel kerül egy év múlva melyik minősítésbe (átmenetmátrix), és mennyit ér akkor a kitettség (újraértékelés a minősítéshez tartozó határidős görbével, csődkor a megtérülés). A partnerek minősítésváltozását a részvényhozamaik korrelációjával kapcsoljuk össze; a szimulált portfólióértékek eloszlásából adódik a VaR.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 11. tétel</p>
  <h1>Hitel-VaR: minősítési mátrixok, CreditMetrics, CreditRisk+ és Bázel II</h1>
  <p class="hero-lead">Mennyit veszíthet egy bank a hitelportfólióján egy rossz évben? A hitel-VaR erre ad választ. A tétel bemutatja az átmenetmátrixot és a belőle számolható több éves átmenetvalószínűségeket, a CreditMetrics módszert (amely a leminősülés miatti értékvesztést is méri), a biztosítási logikájú CreditRisk+ modellt, a csődök közötti korreláció kezelését, és azt, hogyan lett a Vasicek-modellből a Bázel II hitelkockázati tőkekövetelménye.</p>
  <div class="hero-formula">$$P^{(n)} = P^n, \qquad \htmlClass{c-beta}{\text{VaR}_{q}} = E[V_1] - V_1^{(1 - q)}, \qquad \htmlClass{c-prem}{\text{WCDR}} = N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{\rho}\,N^{-1}(q)}{\sqrt{1 - \rho}}\Big)$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>hitel-VaR a portfólióérték eloszlásából</span><span><i class="c-prem-bg"></i>legrosszabb esetbeli csődráta</span></div>
  </div>
  <ol class="story">
    <li><a href="#t11-matrix"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><rect x="10" y="8" width="22" height="14"/><rect x="36" y="26" width="22" height="14"/><rect x="62" y="44" width="22" height="14"/></g><g fill="var(--hero-accent)"><rect x="10" y="8" width="22" height="14"/><rect x="36" y="26" width="22" height="14"/><rect x="62" y="44" width="22" height="14"/></g></svg><b>1. Átmenetmátrix</b><span>minősítésváltozás</span></a></li>
    <li><a href="#t11-cm"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 56 V48 M30 56 V50 M46 56 V40 M62 56 V8 M78 56 V44 M94 56 V52" stroke="currentColor" stroke-width="4"/><path d="M14 56 V48" stroke="var(--hero-accent)" stroke-width="4"/></svg><b>2. CreditMetrics</b><span>újraértékelés, VaR</span></a></li>
    <li><a href="#t11-crp"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 20 10, 36 10, 50 40 C 62 56, 90 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. CreditRisk+</b><span>csődök száma</span></a></li>
    <li><a href="#t11-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="44" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="var(--hero-accent)">99,9%</text></svg><b>4. Bázel II</b><span>tőkekövetelmény</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t11-hatter">Elmélet</a><a href="#t11-matrix">Átmenetmátrix</a><a href="#t11-cm">CreditMetrics</a><a href="#t11-kopula">Korreláció</a><a href="#t11-port">Portfólió-VaR</a>
  <a href="#t11-crp">CreditRisk+</a><a href="#t11-vasicek">Vasicek</a><a href="#t11-felar">Felárkockázat</a><a href="#t11-bazel">Bázel II tőke</a><a href="#t11-osszevet">Összevetés</a><a href="#t11-folyamat">Folyamat</a><a href="#t11-hibak">Hibák</a><a href="#t11-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t11-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Hitel-VaR</b><i>credit value at risk</i><p>A piaci VaR-ral analóg (előadás): az a hitelveszteség, amelyet egy adott időtávon (jellemzően 1 év) adott valószínűséggel (például 99,9%) nem lépünk túl. Egyes modellek csak a csődből, mások a leminősülésből és a felárváltozásból eredő veszteséget is számolják.</p></div>
  <div><b>Minősítés és minősítési kategória</b><i>rating</i><p>A hitelképesség betűjeles besorolása (S&P: AAA, AA, A, BBB, BB, B, CCC/C; Moody's: Aaa, Aa, A, Baa, Ba, B, Caa, Ca-C). BBB/Baa-ig befektetési, alatta spekulatív kategória. A bankok saját, belső minősítést is használnak.</p></div>
  <div><b>Átmenetmátrix</b><i>transition (migration) matrix</i><p>Táblázat, amelynek $i$-edik sorában az áll, hogy az $i$ minősítésű cég egy év múlva milyen valószínűséggel kerül az egyes kategóriákba (és a csődbe). Soronként 100%-ot ad ki. A csőd „elnyelő” állapot: onnan nincs visszaút.</p></div>
  <div><b>Markov-tulajdonság</b><i>Markov property</i><p>A jövőbeli minősítésváltozás csak a mostani minősítéstől függ, a múltbeliektől nem. Ekkor a több éves mátrix az egyéves hatványa. A valóságban nem teljesen igaz: a nemrég leminősített cégek nagyobb eséllyel minősülnek le újra („minősítési lendület”, rating momentum).</p></div>
  <div><b>Határidős hozamgörbe</b><i>forward curve</i><p>A ma rögzíthető jövőbeli (itt: egy év múlva induló) zérókupon-hozamok. A CreditMetrics minősítésenként egy-egy határidős görbét használ: ezzel értékeli újra a kötvényt az év végi minősítés szerint.</p></div>
  <div><b>Megtérülés csődkor</b><i>recovery</i><p>A csődbe ment kötvény értéke a névérték arányában. A CreditMetrics elsőbbségi fedezetlen kötvényre átlagosan 51,13%-ot, 25,45% szórással használ (9. tétel: a rangsor szerint változik).</p></div>
  <div><b>Csődkorreláció</b><i>default correlation</i><p>A csődök nem függetlenek: rossz gazdasági évben sok cég egyszerre megy csődbe. Hull szerint ez minden hitel-VaR modell kulcseleme; ha a korreláció nő (stresszben jellemzően nő), a portfólió kockázata nő.</p></div>
  <div><b>Gauss-kopula</b><i>Gaussian copula</i><p>Módszer, amellyel tetszőleges egyedi eloszlásokat (itt: minősítésváltozásokat) normális eloszlású, korrelált „rejtett” változókon keresztül kapcsolunk össze. A CreditMetrics és a Vasicek-modell is ezt használja.</p></div>
  <div><b>Poisson- és negatív binomiális eloszlás</b><i>Poisson, negative binomial</i><p>Sok kis valószínűségű, független esemény számának eloszlása a Poisson. Ha maga a csődráta is ingadozik (gamma-eloszlás szerint), a csődök száma negatív binomiális lesz, vastagabb farokkal: ezt használja a CreditRisk+.</p></div>
  <div><b>Szabályozói és gazdasági tőke</b><i>regulatory vs economic capital</i><p>A szabályozói tőke a jogszabály szerinti minimum (Bázel II: Vasicek-képlet, 99,9%, 1 év). A gazdasági tőke a bank saját becslése a kockázataira (gyakran CreditMetrics-szerű modellel), amelyet üzletágak teljesítményének mérésére (RAROC) is használ.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A piaci kockázat VaR-ját a J.P. Morgan 1994-ben tette széles körben ismertté (RiskMetrics). A hitelkockázatnál a feladat nehezebb: a horizont hosszabb (1 év, nem 1 nap), a veszteségeloszlás erősen ferde, és a történeti szimuláció nem működik, mert a ma is élő cégek a múltban nem mentek csődbe. 1997-ben szinte egyszerre jelent meg három megközelítés. A J.P. Morgan <b>CreditMetrics</b>-e (technikai dokumentum, 1997. április) a minősítési átmenetmátrixra és a kötvények újraértékelésére épül; a Credit Suisse Financial Products <b>CreditRisk+</b>-a (1997. október) a biztosításmatematika eszközeivel csak a csődöket számolja; a KMV pedig a Merton-modellből indult (10. tétel). Oldřich Vasicek már 1987-ben, a KMV belső tanulmányában levezette egy nagy hitelportfólió csődrátájának eloszlását; Michael Gordy (2003) megmutatta, hogy egyfaktoros, granulált portfólióban a hitelenkénti tőke összeadható. Ezen alapul a Bázel II (2004) belső minősítésen alapuló (IRB) tőkeképlete (8. tétel).</p>
<div class="deal" data-deal="mod"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A veszteség nem csak a csőd</strong><p>Ha egy BBB-s kötvény BB-re minősül le, nagyobb hozamot várnak el tőle, így az ára esik: piaci értéken ez is veszteség. A CreditMetrics ezt is méri, a csőd-alapú modellek nem.</p></div>
  <div class="tile t2"><strong>A korreláció adja a farkat</strong><p>Független csődöknél a veszteség eloszlása szinte szimmetrikus, és egy nagy portfólió kockázata kicsi. A közös tényező (a gazdaság) miatt a rossz évek nagyon rosszak: a farok vastag, a VaR nagy.</p></div>
  <div class="tile t3"><strong>A Bázel II képlete egy VaR</strong><p>Az IRB tőkekövetelmény a Vasicek-modell 99,9%-os, egyéves veszteségkvantilise mínusz a várható veszteség, hitelenként összeadva.</p></div>
</div>

<details class="derive"><summary>Levezetés: több éves átmenetmátrix, CreditMetrics-küszöbök és a negatív binomiális eloszlás</summary>
<p><b>1. Több éves mátrix.</b> Jelölje $p_{ij}$ annak valószínűségét, hogy az $i$ minősítésű cég egy év múlva $j$ minősítésű. Ha a minősítésváltozás Markov-folyamat (az évek függetlenek, és csak a mostani minősítés számít), akkor két év alatt $i$-ből $j$-be a lehetséges közbülső minősítéseken keresztül juthatunk:</p>
$$p^{(2)}_{ij} = \sum_k p_{ik}\,p_{kj} \quad\Rightarrow\quad P^{(2)} = P\cdot P = P^2, \qquad P^{(n)} = P^n$$
<p>Az $n$ éves kumulatív csődvalószínűség a $P^n$ utolsó oszlopa. Rövidebb időszakhoz a mátrix gyökét kell venni (fél év: $P^{1/2}$, egy hónap: $P^{1/12}$), ez sajátérték-felbontással számolható (Hull J. függelék).</p>
<p><b>2. Küszöbök a minősítésekhez.</b> A CreditMetrics minden céghez egy standard normális „rejtett” változót ($x$) rendel, amely a cég eszközhozamának felel meg. A sor valószínűségeit a normális eloszlás intervallumaira képezzük le, a legjobb minősítéstől a csődig:</p>
$$x &lt; N^{-1}(p_{\text{AAA}}) \Rightarrow \text{AAA}; \quad N^{-1}(p_{\text{AAA}}) &lt; x &lt; N^{-1}(p_{\text{AAA}} + p_{\text{AA}}) \Rightarrow \text{AA}; \;\dots;\; x > N^{-1}(1 - p_{\text{D}}) \Rightarrow \text{csőd}$$
<p>Így egyetlen cégre pontosan a mátrix sorát kapjuk vissza. Két cég $x$-ei korreláltak (a részvényhozamaik korrelációjával), ettől lesznek a minősítésváltozásaik összefüggők.</p>
<p><b>3. A csődök száma (CreditRisk+).</b> $n$ független hitel, mindegyik $q$ csődvalószínűséggel: a csődök száma binomiális, kis $q$-nál és nagy $n$-nél Poisson, $\mu = qn$ várható értékkel: $P(m) = e^{-\mu}\mu^m/m!$. Ha $\mu$ maga is véletlen, gamma-eloszlású ($\alpha$ alak, $\beta$ skála), akkor a Poisson-valószínűségeket a gamma-sűrűséggel súlyozva kiintegrálva negatív binomiális eloszlást kapunk:</p>
$$P(m) = \frac{\Gamma(m + \alpha)}{\Gamma(m + 1)\,\Gamma(\alpha)}\,p^m(1 - p)^\alpha, \qquad \alpha = \frac{\mu^2}{\sigma^2}, \quad p = \frac{\sigma^2}{\mu + \sigma^2}$$
<p>ahol $\mu$ és $\sigma$ a csődök várható számának várható értéke és szórása. $\sigma \to 0$ esetén visszakapjuk a Poisson-eloszlást.</p>
<p><b>4. Vasicek.</b> Ha a cégek rejtett változója $x_i = \sqrt{\rho}\,Z + \sqrt{1 - \rho}\,\varepsilon_i$ (egy közös tényező), akkor adott $Z$ mellett a csődráta $N\big((N^{-1}(\text{PD}) - \sqrt{\rho}Z)/\sqrt{1 - \rho}\big)$, és a $Z$ rossz kvantilisét behelyettesítve kapjuk a WCDR-t (8. tétel).</p>
</details>

<h3>A hitel-VaR modellek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A minősítésváltozás Markov-folyamat, és az átmenetmátrix időben állandó.</b> Ettől lesz a több éves mátrix az egyéves hatványa, és ettől használható egyetlen, hosszú időszakra átlagolt mátrix. A valóságban van minősítési lendület, és a mátrix a gazdasági ciklussal változik (válságban több a leminősülés); ezért a hatványozott mátrix a jó minősítésűek nagy leminősülési kockázatát alábecsüli (Hull 19.2. táblázat megjegyzése).</p>
<p><b>2. Az azonos minősítésű cégek homogének.</b> Minden BBB-s cégnek ugyanaz az átmenet-valószínűsége és ugyanaz a felára. Ez teszi lehetővé, hogy a táblázat soraiból számoljunk; ára, hogy a cégspecifikus információ elvész (a KMV éppen ezt kritizálja, 10. tétel).</p>
<p><b>3. Az újraértékeléshez a mai határidős hozamgörbék adják az év végi felárakat minősítésenként.</b> Így egy év múlva csak a minősítés változik, a felárak szintje nem. Hull szerint ez egyszerű feltevés; a bővítésben egy felárindex is véletlen, és minden felár attól függ.</p>
<p><b>4. A minősítésváltozások korrelációja a részvényhozamok korrelációjával egyezik, és Gauss-kopulával kapcsoljuk őket össze.</b> Ez teszi megfigyelhetővé a korrelációt (a csődök közötti korrelációt közvetlenül alig lehet mérni, mert kevés a csőd). A Gauss-kopulának kicsi a farok-összefüggése, ezért a közös extrém eseményeket alábecsülheti.</p>
<p><b>5. A megtérülés véletlen, de független a minősítésváltozásoktól.</b> A megtérülést gyakran egy empirikus eloszlásból (például béta-eloszlásból) mintavételezik. Valójában rossz években alacsonyabb (9. tétel), ami a farkat tovább vastagítja.</p>
<p><b>6. Vasicek / Bázel: egy közös tényező és végtelenül granulált portfólió.</b> Ettől számolható a tőke hitelenként és adható össze. Koncentrált portfólióban (néhány nagy adós) a valódi kockázat nagyobb (8. tétel).</p>
</div>
</section>

<section class="sec" id="t11-matrix">
<h2><span class="num">1</span>Átmenetmátrix és átmenetvalószínűségek</h2>
<p>Az előadás egyéves Moody's-mátrixában (1970–2013) például egy Baa minősítésű cég 90,27% eséllyel marad Baa, 4,20% eséllyel minősül fel A-ra, 4,17% eséllyel le Ba-ra, és 0,18% eséllyel megy csődbe. Hull szerint, ha a minősítésváltozás egyik évben független a másiktól, a mátrixból tetszőleges időszakra számolható átmenetmátrix: két évre a mátrixot önmagával szorozzuk, öt évre az ötödik hatványát vesszük. Hull 19.2. táblázata így kapja az ötéves S&P-mátrixot.</p>
<div class="viz" id="viz-mat"></div>
<p>Hull megfigyelése: ha az így számolt ötéves mátrixot a ténylegesen megfigyelt ötéves átmenetekkel vetjük össze, a jó minősítésű cégek a valóságban gyakrabban mennek csődbe vagy minősülnek le nagyot, mint a Markov-feltevés mondaná. Ez a minősítési lendület következménye: aki egyszer leminősült, nagyobb eséllyel minősül le ismét.</p>
</section>

<section class="sec" id="t11-cm">
<h2><span class="num">2</span>A CreditMetrics-módszertan egy kötvényre</h2>
<p>A CreditMetrics a minősítésalapú megközelítés legismertebb modellje. Egyetlen kötvényre három lépésben adja meg az egy év múlva várható érték eloszlását: (1) az átmenetmátrix sorából a lehetséges év végi minősítések valószínűségei; (2) minden minősítésre a kötvény év végi értéke, a minősítéshez tartozó határidős hozamgörbével diszkontálva (csődnél a megtérülés); (3) a kettőből a teljes eloszlás, és ebből a VaR.</p>
<div class="deal" data-deal="bond"></div>
<table class="t"><tr><th>Év végi minősítés</th><th>1 év</th><th>2 év</th><th>3 év</th><th>4 év</th><th>A kötvény értéke 1 év múlva</th></tr>
<tr><td>AAA</td><td>3,60%</td><td>4,17%</td><td>4,73%</td><td>5,12%</td><td>109,37</td></tr><tr><td>AA</td><td>3,65%</td><td>4,22%</td><td>4,78%</td><td>5,17%</td><td>109,19</td></tr>
<tr><td>A</td><td>3,72%</td><td>4,32%</td><td>4,93%</td><td>5,32%</td><td>108,66</td></tr><tr><td>BBB</td><td>4,10%</td><td>4,67%</td><td>5,25%</td><td>5,63%</td><td>107,55</td></tr>
<tr><td>BB</td><td>5,55%</td><td>6,02%</td><td>6,78%</td><td>7,27%</td><td>102,02</td></tr><tr><td>B</td><td>6,05%</td><td>7,02%</td><td>8,03%</td><td>8,52%</td><td>98,10</td></tr>
<tr><td>CCC</td><td>15,05%</td><td>15,02%</td><td>14,03%</td><td>13,52%</td><td>83,64</td></tr><tr><td>Csőd</td><td colspan="4">megtérülés (elsőbbségi fedezetlen, átlag)</td><td>51,13</td></tr></table>
<p>Az előadás példája ebből: $\text{VaR}(99{,}82\%) = 107{,}55 - 51{,}13 = 56{,}42$ dollár. A jegyzet magyarázata szerint a 99,82%-os szint nem csak „kényelmes” választás: egy BBB-s minősítésű bank számára ez lenne a minősítésének „megfelelő” szint, mert a VaR-nál nagyobb veszteség (a csőd) esélye évente $100\% - 99{,}82\% = 0{,}18\%$, éppen a BBB kategória egyéves PD-je. Az alábbi ábrán más kiinduló minősítést és konfidenciaszintet is választhatsz; a kötvény év végi értékei a minősítéstől függenek, a kiinduló minősítés csak a valószínűségeket változtatja.</p>
<div class="viz" id="viz-cm"></div>
</section>

<section class="sec" id="t11-kopula">
<h2><span class="num">3</span>Korreláció: a CreditMetrics kopulamodellje</h2>
<p>Egy portfólióban a partnerek minősítésváltozása összefügg. Hull leírása: minden szimulációs lépésben két (vagy több) standard normális változót mintavételezünk, amelyek korrelációja a cégek részvényhozamainak korrelációja (például 0,2). Az A minősítésű cég $x_A$ értéke a sorának küszöbei szerint dönti el az új minősítését: Hull 19.1. táblázatából $x_A &lt; -3{,}3416$ esetén AAA, $-3{,}3416$ és $-2{,}1201$ között AA, $-2{,}1201$ és $1{,}5813$ között marad A, … és $x_A > 3{,}2905$ esetén csőd. A B minősítésűnél a csőd küszöbe $N^{-1}(0{,}9619) = 1{,}7744$.</p>
<div class="viz" id="viz-cop"></div>
</section>

<section class="sec" id="t11-port">
<h2><span class="num">4</span>Portfólió hitel-VaR Monte Carlo szimulációval</h2>
<p>Most több egyforma kötvényt teszünk a portfólióba (a CreditMetrics-példa kötvényét, különböző kibocsátóktól), és egyfaktoros modellel korreláljuk a minősítésváltozásaikat: $x_i = \sqrt{\rho}\,Z + \sqrt{1 - \rho}\,\varepsilon_i$. Figyeld meg a két hatást: a <b>diverzifikáció</b> (több kötvény) csökkenti a kötvényenkénti VaR-t, de csak addig, amíg a <b>korreláció</b> engedi; nagy $\rho$ mellett a sok kötvény sem segít, mert együtt romlanak.</p>
<div class="viz" id="viz-port"></div>
</section>

<section class="sec" id="t11-crp">
<h2><span class="num">5</span>CreditRisk+: a biztosítási megközelítés</h2>
<p>A CreditRisk+ (Credit Suisse, 1997) Hull szerint a biztosítási iparban jól bevált analitikus közelítéseket használ, és csak a csődből eredő veszteséget számolja (aktuáriusi, „default mode” modell, 9. tétel). Az előadás szerint a PD-k mellett a PD szórását is igényli. A logika: ha a csődráta ismert és a csődök függetlenek, a csődök száma Poisson-eloszlású; ha a csődráta bizonytalan (évről évre változik), a csődök száma negatív binomiális. A csődráta bizonytalansága hozza létre a csődök közötti korrelációt: minden cégnek ugyanaz a (magas vagy alacsony) csődrátája abban az évben.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Poisson (ismert csődráta)</span>$$P(m) = \frac{e^{-\mu}\mu^m}{m!}$$<p>$\mu = qn$ a csődök várható száma. Hull 19.4. táblázata: $\mu = 4$ esetén a 99,9%-os percentilis 11 csőd.</p></div>
  <div class="fcard"><span class="flabel">Negatív binomiális (bizonytalan ráta)</span>$$P(m) = \frac{\Gamma(m + \alpha)}{\Gamma(m + 1)\Gamma(\alpha)}p^m(1 - p)^\alpha$$<p>$\alpha = \mu^2/\sigma^2$, $p = \sigma^2/(\mu + \sigma^2)$. $\sigma = 10$ mellett a 99,9%-os percentilis 98 csőd: a farok óriási.</p></div>
  <div class="fcard"><span class="flabel">Veszteség</span>$$L = \sum_{\text{csődök}} (1 - R)\,\text{EAD}$$<p>Az előadás szerint a kitettségeket a megtérüléssel csökkentve kitettségi sávokba sorolják (mindegyikben egy átlagos kitettséggel), és a veszteségeloszlást a valószínűség-generáló függvény zárt alakjából, rekurzívan számolják.</p></div>
</div>
<div class="viz" id="viz-crp"></div>
<p>Hull Monte Carlo-változata: (1) mintavételezünk egy teljes csődrátát (például a historikus évekből), (2) egy regresszióval meghatározzuk ebből az egyes adóskategóriák csődrátáját, (3) mintavételezzük a csődök számát kategóriánként, (4) minden csődhöz egy veszteségrátát, (5) összegezzük a veszteséget, (6) ezt sokszor megismételjük, (7) a veszteségeloszlásból kiolvassuk a VaR-t.</p>
</section>

<section class="sec" id="t11-vasicek">
<h2><span class="num">6</span>A Vasicek-modell: a hitel-VaR zárt képlete</h2>
<p>Hull szerint a Vasicek-féle Gauss-kopula modell egy hitelportfólió csődrátája eloszlásának magas percentiliseit adja. A $T$ időszak $X$-edik percentilise (worst case default rate):</p>
$$\text{WCDR}(T, X) = N\Big(\frac{N^{-1}(\text{PD}) + \sqrt{\rho}\,N^{-1}(X)}{\sqrt{1 - \rho}}\Big), \qquad \text{VaR} \approx \sum_i \text{WCDR}_i\cdot\text{EAD}_i\cdot\text{LGD}_i$$
<p>Az összegzés Gordy (2003) eredménye: egyfaktoros világban, ha minden hitel a portfólió kis része, a percentilis közelítőleg a hitelenkénti percentilisek összege. A $\rho$ Hull szerint közelítőleg a két cég eszközhozamainak, így részvényhozamainak korrelációja; nem tőzsdei cégeknél hasonló tőzsdei cégek átlagos korrelációja. Az alábbi ábra Hull 19.10. feladatát számolja (10 millió dollár kis kitettség, PD 1%, megtérülés 40%, $\rho = 0{,}2$, 99,5%).</p>
<div class="viz" id="viz-vas"></div>
</section>

<section class="sec" id="t11-felar">
<h2><span class="num">7</span>Hitelfelár-kockázat a kereskedési könyvben</h2>
<p>A kereskedési könyvben a hitelérzékeny termékek értéke a felárakon múlik, ezért ott rövid (például 10 napos) horizontú VaR kell. Hull két lehetőséget említ: <b>történeti szimulációt</b> a felárváltozásokra (gond: a ma élő cégek a múltban nem mentek csődbe, így a csőd kimarad; a felárak sem frissülnek naponta minden cégre), vagy a <b>CreditMetrics egy változatát</b>, 10 napos átmenetmátrixszal és minősítésenként véletlen felárakkal.</p>
<p>Hull 19.1. példája: egy 2 éves, 1000 dolláros zérókupon kötvény, kockázatmentes hozam 3%, felár 200 bp, ár $1000/1{,}05^2 = 907{,}03$. A következő hónapban 0,6% eséllyel BBB-re javul, 98,5% eséllyel BB marad, 0,8% eséllyel B-re romlik, 0,1% eséllyel csődbe megy (ekkor 400-at ér). Minden minősítéshez három egyformán valószínű felár tartozik.</p>
<table class="t"><tr><th>Minősítés</th><th>Felár (bp)</th><th>Valószínűség</th><th>Kötvényérték</th><th>Veszteség</th></tr>
<tr><td>Csőd</td><td></td><td>0,100%</td><td>400,00</td><td>507,03</td></tr><tr><td>B</td><td>500</td><td>0,267%</td><td>862,85</td><td>44,17</td></tr>
<tr><td>B</td><td>450</td><td>0,267%</td><td>870,56</td><td>36,47</td></tr><tr><td>B</td><td>400</td><td>0,267%</td><td>878,38</td><td>28,65</td></tr>
<tr><td>BB</td><td>240</td><td>32,833%</td><td>904,11</td><td>2,92</td></tr><tr><td>BB</td><td>200</td><td>32,833%</td><td>910,72</td><td>−3,70</td></tr>
<tr><td>BB</td><td>160</td><td>32,833%</td><td>917,41</td><td>−10,38</td></tr><tr><td>BBB</td><td>120</td><td>0,200%</td><td>924,17</td><td>−17,14</td></tr>
<tr><td>BBB</td><td>100</td><td>0,200%</td><td>927,58</td><td>−20,55</td></tr><tr><td>BBB</td><td>80</td><td>0,200%</td><td>931,01</td><td>−23,98</td></tr></table>
<p>A veszteségeket nagyság szerint sorba rakva: 99,9% feletti konfidenciánál a VaR 507,03 (a csőd), 99,633% és 99,9% között 44,17, 99%-on csak 2,92 dollár. A hitel-VaR tehát nagyon érzékeny a konfidenciaszintre, mert az eloszlás néhány ritka, nagy veszteségből áll.</p>
<p><b>Állandó kockázati szint.</b> Hull szerint a bankok néha feltételezik, hogy a portfóliót rendszeresen átrendezik (például havonta eladják a leminősült BBB-s kötvényeket, és újabb BBB-seket vesznek). Ekkor a havi mátrixot 12-szer alkalmazzuk egy BBB-s sorra: a csőd valószínűsége kisebb (0,12% az évi 0,17% helyett), egy kisebb leminősülésé viszont nagyobb (4,4% a 3,78% helyett). A VaR és az ES így általában kisebb.</p>
</section>

<section class="sec" id="t11-bazel">
<h2><span class="num">8</span>A hitelkockázati tőkekövetelmény módszerei a Bázel II-ben</h2>
<p>A Bázel II (8. tétel részletesen) a hitelkockázatra három módszert enged. A belső minősítésen alapuló módszerek tőkefüggvénye éppen a Vasicek-féle hitel-VaR: egyéves horizont, 99,9%-os konfidencia, egyetlen közös tényező, végtelenül granulált portfólió, és a várható veszteség levonva (azt az értékvesztés fedezi).</p>
<table class="t"><tr><th>Módszer</th><th>Kockázati súly forrása</th><th>Saját becslés</th><th>Kapcsolat a hitel-VaR modellekkel</th></tr>
<tr><td>Sztenderd</td><td>külső minősítés → szabályozói súly (0–150%)</td><td>nincs</td><td>minősítésalapú, de nem modell: a súlyok rögzítettek</td></tr>
<tr><td>Alap IRB (F-IRB)</td><td>tőkefüggvény</td><td>PD</td><td>Vasicek-VaR 99,9%-on, felügyeleti LGD (45%), EAD és M (2,5 év)</td></tr>
<tr><td>Fejlett IRB (A-IRB)</td><td>tőkefüggvény</td><td>PD, LGD, EAD, M</td><td>Vasicek-VaR, a lejárati korrekció a leminősülés (CreditMetrics-jellegű) kockázatát pótolja</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">IRB tőkekövetelmény</span>$$K = \text{LGD}\cdot\big[\text{WCDR}(1\text{ év}, 99{,}9\%) - \text{PD}\big]\cdot\text{MA}$$<p>A Vasicek-képlet, korrelációval a szabályozó képletéből (vállalatnál 12–24%). Hull szerint a lejárati korrekció azt kezeli, hogy egy egy évnél hosszabb hitel csőd nélkül is romolhat.</p></div>
  <div class="fcard"><span class="flabel">RWA és tőke</span>$$\text{RWA} = 12{,}5\cdot K\cdot\text{EAD}, \qquad \text{tőke} = 8\%\cdot\text{RWA}$$<p>A $12{,}5 = 1/8\%$ szorzó miatt a minimális tőke éppen $K\cdot\text{EAD}$, vagyis a nem várt veszteség.</p></div>
  <div class="fcard"><span class="flabel">Miért nem CreditMetrics?</span>$$\text{portfólióinvariancia}$$<p>A szabályozó olyan képletet akart, amelyben egy hitel tőkéje csak a saját paramétereitől függ (összeadható, ellenőrizhető). A CreditMetrics-féle teljes portfóliómodell a gazdasági tőkéhez (2. pillér, ICAAP) marad.</p></div>
</div>
</section>

<section class="sec" id="t11-osszevet">
<h2><span class="num">9</span>A három modell összevetése</h2>
<p>Hull 19.1. kérdése: miben különbözik a Vasicek-modell, a CreditRisk+ és a CreditMetrics abban, (a) mikor ismeri el a hitelveszteséget, és (b) hogyan modellezi a csődkorrelációt?</p>
<table class="t"><tr><th></th><th>Vasicek (Bázel IRB)</th><th>CreditRisk+</th><th>CreditMetrics</th></tr>
<tr><td>Mikor van veszteség?</td><td>csődkor (a lejárati korrekció pótolja a leminősülést)</td><td>csak csődkor</td><td>csődkor és leminősüléskor (piaci értéken)</td></tr>
<tr><td>Korreláció</td><td>egyfaktoros Gauss-kopula, $\rho$</td><td>a közös, véletlen csődráta (a PD szórása)</td><td>Gauss-kopula a minősítésváltozásokra, részvénykorrelációból</td></tr>
<tr><td>Számítás</td><td>zárt képlet</td><td>analitikus (rekurzív) vagy Monte Carlo</td><td>Monte Carlo szimuláció</td></tr>
<tr><td>Adatigény</td><td>PD, LGD, EAD, $\rho$</td><td>PD és szórása, kitettségsávok</td><td>átmenetmátrix, határidős görbék minősítésenként, megtérülés, korrelációk</td></tr>
<tr><td>Szemlélet</td><td>kombinált</td><td>aktuáriusi</td><td>strukturális, mark-to-market</td></tr></table>
<p>Hull érdekes megjegyzése: ha a CreditMetrics és a CreditRisk+ ugyanazokra a feltevésekre épülne, hosszú távon ugyanazt a veszteségeloszlást adnák, csak a veszteségek időzítése különbözne. Ha egy hitel az 1. évben A-ról BBB-re, a 2. évben B-re minősül le, és a 3. évben csődbe megy, a CreditRisk+ csak a 3. évben lát veszteséget, a CreditMetrics viszont mindhárom évben elszámolja az átértékelési veszteséget; a kettő összege elméletben ugyanaz.</p>
</section>

<section class="sec" id="t11-folyamat">
<h2><span class="num">10</span>Hogyan számol egy bank hitel-VaR-t?</h2>
<div class="deal" data-deal="cm"></div>
<ol class="steps">
  <li><span class="who">Kockázatkezelés</span><b>Kitettségek összegyűjtése.</b> Partnerenként a hitelek, kötvények, garanciák és a derivatívák várható kitettsége (EAD), a fedezetek és a rangsor (megtérülés).</li>
  <li><span class="who">Kockázatkezelés, minősítő modell</span><b>Minősítés és átmenetmátrix.</b> Minden partner belső (vagy külső) minősítése; a bank saját történeti adataiból vagy a minősítők táblájából becsült egyéves átmenetmátrix.</li>
  <li><span class="who">Piaci adatok</span><b>Felárgörbék.</b> Minősítésenként a mai hozamgörbék, ebből az egy év múlvai határidős görbék az újraértékeléshez.</li>
  <li><span class="who">Kockázatkezelés</span><b>Korreláció.</b> A partnerek részvényhozamaiból (vagy iparági, országos faktorokból) a minősítésváltozások korrelációja.</li>
  <li><span class="who">Modell</span><b>Szimuláció.</b> Sok ezer forgatókönyv: minden partner új minősítése, csődnél a megtérülés mintavételezése, a portfólió újraértékelése. A szimulált értékek eloszlásából a várható érték, a VaR és az ES.</li>
  <li><span class="who">Vezetés, felügyelet</span><b>Felhasználás.</b> Gazdasági tőke (ICAAP, 2. pillér), RAROC és limitek üzletágakra, koncentrációk azonosítása. A szabályozói minimumot ettől függetlenül a Bázel-képlet adja (1. pillér).</li>
</ol>
</section>

<section class="sec" id="t11-hibak">
<h2><span class="num">11</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az ötéves átmenetmátrix az egyéves ötszöröse.</b><p class="ok">✓ Az ötödik hatványa ($P^5$, mátrixszorzással), Markov-feltevés mellett.</p></div>
  <div class="bad"><b>✗ A CreditMetrics csak a csődből eredő veszteséget méri.</b><p class="ok">✓ A leminősülés miatti értékvesztést is; a CreditRisk+ és a (lejárati korrekció nélküli) Vasicek-modell méri csak a csődöt.</p></div>
  <div class="bad"><b>✗ A hitel-VaR normális eloszlással számolható (2,33σ).</b><p class="ok">✓ A hitelveszteség eloszlása erősen ferde: a CreditMetrics-példában a 99%-os percentilis alapján a VaR 8,99, a normális közelítés csak 6,97.</p></div>
  <div class="bad"><b>✗ A diverzifikáció korlátlanul csökkenti a hitelkockázatot.</b><p class="ok">✓ Csak az egyedi részt; a közös tényező (korreláció) miatti kockázat végtelenül nagy portfólióban is megmarad: ezt méri a Vasicek-WCDR.</p></div>
  <div class="bad"><b>✗ A CreditRisk+-ban a csődök függetlenek, ezért nincs korreláció.</b><p class="ok">✓ A közös, véletlen csődráta (a PD szórása) hozza létre a korrelációt: ettől lesz a negatív binomiális farka vastag.</p></div>
  <div class="bad"><b>✗ Hitel-VaR-hoz kockázatsemleges PD kell.</b><p class="ok">✓ A VaR forgatókönyv-elemzés: a forgatókönyvekhez valós PD kell; a horizonton a portfólió értékeléséhez viszont kockázatsemleges (Hull 19. fejezet eleje).</p></div>
</div>
</section>

<section class="sec" id="t11-quiz">
<h2><span class="num">12</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>A CreditMetrics-példában a BBB-kötvény értéke 107,55, csődkor 51,13, a BBB egyéves PD-je 0,18%. Mennyi a 99,82%-os VaR, és miért éppen ez a szint?</summary>
<div class="ans">$107{,}55 - 51{,}13 = 56{,}42$. A 0,18%-os farok éppen a csőd valószínűsége; egy BBB minősítésű bank a minősítésének megfelelő (0,18%-os éves csődesélyű) biztonsági szintet tartaná.</div></details>
<details><summary>Hull 19.1. táblázata alapján mennyi annak a valószínűsége, hogy egy AAA cég két év múlva is AAA? (Csak az AAA → AAA → AAA és AAA → AA → AAA utakat érdemes számolni.)</summary>
<div class="ans">$0{,}8985^2 + 0{,}0935\cdot 0{,}0050 + 0{,}0055\cdot 0{,}0003 \approx 0{,}8073 + 0{,}0005 = 80{,}78\%$ (a többi út elhanyagolható).</div></details>
<details><summary>Egy banknak 100 egyéves hitele van, mindegyik 1% csődvalószínűséggel. Mennyi a 6 vagy több csőd valószínűsége függetlenség esetén (Poisson-közelítéssel)?</summary>
<div class="ans">$\mu = 1$, $P(m \ge 6) = 1 - e^{-1}(1 + 1 + \tfrac{1}{2} + \tfrac{1}{6} + \tfrac{1}{24} + \tfrac{1}{120}) \approx 0{,}06\%$. (Binomiálisan kb. 0,05%.)</div></details>
<details><summary>Hull 19.10: 10 millió dollárnyi kis kitettség, PD 1%, megtérülés 40%, ρ = 0,2. Mennyi a 99,5%-os egyéves hitel-VaR a Vasicek-modellel?</summary>
<div class="ans">$\text{WCDR} = N\big((N^{-1}(0{,}01) + \sqrt{0{,}2}\,N^{-1}(0{,}995))/\sqrt{0{,}8}\big) = N((-2{,}326 + 0{,}447\cdot 2{,}576)/0{,}894) = N(-1{,}313) = 9{,}46\%$. $\text{VaR} = 10\cdot 0{,}6\cdot 0{,}0946 \approx 0{,}57$ millió dollár (a várható veszteség, 0,06 millió nélkül kb. 0,51 millió a nem várt rész).</div></details>
<details><summary>Hull 19.1. kérdése: miben különbözik a három modell a veszteség elismerésében és a korrelációban?</summary>
<div class="ans">Vasicek: csődkor, egyfaktoros Gauss-kopula. CreditRisk+: csak csődkor, a korrelációt a közös, bizonytalan csődráta adja. CreditMetrics: csőd és leminősülés (piaci érték), Gauss-kopula a minősítésváltozásokra, részvénykorrelációval.</div></details>
<details><summary>Mit jelent a minősítési lendület, és melyik feltevést sérti?</summary>
<div class="ans">A nemrég leminősített cég nagyobb eséllyel minősül le újra. A Markov-feltevést sérti (a múltbeli változás is számít), ezért a hatványozott mátrix alábecsüli a nagy leminősülések és csődök esélyét.</div></details>
<details><summary>Miért használja a Bázel II a Vasicek-modellt és nem a CreditMetrics-et?</summary>
<div class="ans">Mert az egyfaktoros, granulált Vasicek-modellben a hitelenkénti tőke összeadható (portfólióinvariáns), zárt képlettel, kevés paraméterből (PD, LGD, EAD, M) számolható és ellenőrizhető. A teljes portfóliómodell a gazdasági tőkéhez (2. pillér) való.</div></details>
</div>
</section>
`;

  // ---------- 1. Átmenetmátrix ----------
  function vizMat(root) {
    const f = frame(root, 'Átmenetmátrix és hatványai', 'A táblázat az n éves átmenetmátrix (az egyéves n-edik hatványa), százalékban; a sötétebb cella nagyobb valószínűség. Alatta a kiválasztott minősítés kumulatív csődvalószínűsége: a mátrixból (Markov) és a tényleges kohorsz-statisztikából.');
    let src = 0, ri = 3;
    modeButtons(f, MAT.map(m => m.nm), i => { src = i; upd(); }, 0);
    modeButtons(f, ['Aaa / AAA', 'Aa / AA', 'A', 'Baa / BBB', 'Ba / BB', 'B', 'Caa / CCC'], i => { ri = i; upd(); }, 3);
    const yn = slider(f.ctr, { label: 'Évek száma (n)', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const M = MAT[src], n = yn.value, P = mpow(M.P, n), k = M.st.length, D = k - 1, cr = M.cum, nm = M.st[ri];
      const cell = (v, i, j) => `<td style="background:color-mix(in srgb, var(--series-1) ${Math.round(Math.min(1, Math.sqrt(v)) * 75)}%, transparent)${i === ri ? ';outline:1px solid var(--neon-amber)' : ''}">${v < 0.00005 ? '0' : (v * 100).toFixed(2).replace('.', ',')}</td>`;
      const tbl = `<div class="scgw"><table class="t mat"><tr><th>${n} év</th>${M.st.map(s => `<th>${s}</th>`).join('')}</tr>${P.slice(0, D).map((r, i) => `<tr><th>${M.st[i]}</th>${r.map((v, j) => cell(v, i, j)).join('')}</tr>`).join('')}</table></div>`;
      const mk = []; let Q = M.P; for (let t = 1; t <= 10; t++) { if (t > 1) Q = mmul(Q, M.P); mk.push([t, Q[ri][D] * 100]); }
      const hist = cr.yrs.filter(t => t <= 10).map((t, i) => [t, cr.q[ri][i]]), ym = Math.max(...mk.map(p => p[1]), ...hist.map(p => p[1]), 0.05) * 1.15;
      f.plot.innerHTML = tbl + '<div class="matchart"></div>';
      draw(f.plot.querySelector('.matchart'), {
        width: 760, height: 280, autoFit: false, x: { domain: [0, 10.3], label: 'Év', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, ym], label: 'Kumulatív PD (%)', format: v => n2(v) },
        legend: [{ label: `Mátrixból (Pⁿ), ${nm}`, color: C1 }, { label: 'Tényleges kohorsz-statisztika', color: C4, point: true }],
        series: [{ type: 'line', data: [[0, 0]].concat(mk), color: C1, width: 2.4, name: 'Mátrixból' }, { type: 'points', data: mk, color: C1, r: 3.5, name: 'Mátrixból' }, { type: 'points', data: hist, color: C4, r: 5.5, name: 'Tényleges' },
          { type: 'vline', value: n, color: MUTED, dash: '3 4' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])} év: ${n3(p[1])}%`,
      });
      const row = M.P[ri], P2 = mmul(M.P, M.P), j = ri;
      const terms = row.map((v, k2) => [v, M.P[k2][D]]).filter(t => t[0] > 0 && t[1] > 0).sort((a, b) => b[0] * b[1] - a[0] * a[1]).slice(0, 3);
      f.out.innerHTML = `<span>${nm} → ${nm} ${n} év alatt: <b>${p2(P[ri][ri])}</b></span><span>${nm} → csőd ${n} év alatt: <b>${p3(P[ri][D])}</b></span><span>Tényleges ${cr.yrs.includes(n) ? n + ' éves: ' + n3(cr.q[ri][cr.yrs.indexOf(n)]) + '%' : '(erre az évre nincs adat)'}</span>`;
      explain(f.calc, null, [
        [`<b>Egyéves mátrix</b>: a(z) ${nm} sor a táblázat ${n === 1 ? 'első' : 'egyéves'} sora; a sorösszeg 100% (kerekítés miatt a sorokat 100%-ra normáltuk).`, String.raw`\text{${nm}} \to \text{${nm}}: ${Pc(row[j], 2)}, \qquad \text{${nm}} \to \text{csőd}: ${Pc(row[D], 2)}`],
        ['<b>Két év</b>: minden lehetséges közbülső minősítésen át összegzünk; a csődbe jutás legnagyobb tagjai:', String.raw`p^{(2)}_{i,\text{D}} = \sum_k p_{ik}\,p_{k\text{D}} = ${terms.map(t => F(t[0], 4) + String.raw`\cdot ` + F(t[1], 4)).join(' + ')} + \ldots = ${Pc(P2[ri][D], 3)}`],
        [`<b>${n} év</b>: a mátrix ${n}-edik hatványa; a(z) ${nm} cég ${p2(P[ri][ri])} eséllyel marad ${nm}, ${p3(P[ri][D])} eséllyel megy csődbe.`, String.raw`P^{(${n})} = P^{${n}}`],
        [`<b>Összevetés</b>: a mátrixból számolt kumulatív PD ${n} évre ${p3(P[ri][D])}${cr.yrs.includes(n) ? `, a tényleges kohorsz-statisztika ${n3(cr.q[ri][cr.yrs.indexOf(n)])}%` : ''}. Az eltérés oka a Markov-feltevés megsértése (minősítési lendület), és hogy a két tábla kissé eltérően kezeli a minősítésüket visszavont cégeket.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. CreditMetrics egy kötvényre ----------
  function vizCM(root) {
    const f = frame(root, 'CreditMetrics: a kötvény értékének eloszlása egy év múlva', 'Lollipop-ábra: az év végi érték (vízszintes) és valószínűsége (függőleges, logaritmikus skálán). A kötvény: 5 éves, 6% kupon, elsőbbségi fedezetlen.');
    let ri = 3;
    modeButtons(f, CM.st.slice(0, 7).map(s => 'Kiinduló: ' + s), i => { ri = i; upd(); }, 3);
    const cf = slider(f.ctr, { label: 'Konfidenciaszint', min: 0.9, max: 0.9995, step: 0.0001, value: 0.9982, format: v => n2(v * 100) + '%' }, upd);
    function upd() {
      const p = CM.m[ri].map(x => x / 100), v = CM.v, q = cf.value, mean = p.reduce((s, x, i) => s + x * v[i], 0), sd = Math.sqrt(p.reduce((s, x, i) => s + x * (v[i] - mean) ** 2, 0));
      const ord = v.map((x, i) => i).sort((a, b) => v[a] - v[b]); let cum = 0, qi = ord[ord.length - 1];
      for (const i of ord) { cum += p[i]; if (cum >= 1 - q - 1e-9) { qi = i; break; } }
      const qv = v[qi], start = v[ri], varM = mean - qv, varS = start - qv, z = normInv(q), varN = z * sd;
      const lg = x => Math.log10(Math.max(x, 1e-6) * 100);
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [45, 113], label: 'A kötvény értéke 1 év múlva', format: n0 },
        y: { domain: [-3, 2.1], label: 'Valószínűség (%, log)', format: v2 => (Math.abs(v2 - Math.round(v2)) < 1e-9 ? (v2 >= 0 ? n0(Math.pow(10, v2)) : Math.pow(10, v2).toFixed(-v2).replace('.', ',')) : '') },
        legend: [{ label: 'Év végi állapotok', color: C1, point: true }, { label: 'Várható érték', color: C3 }, { label: `${n2(q * 100)}%-os kvantilis`, color: C2 }],
        series: v.map((x, i) => ({ type: 'segment', from: [x, -3], to: [x, lg(p[i])], color: i === qi ? C2 : C1, width: 2 }))
          .concat([{ type: 'points', data: v.map((x, i) => [x, lg(p[i])]).filter((_, i) => p[i] > 0), color: C1, r: 6, name: 'Állapot' }, { type: 'vline', value: mean, color: C3, dash: '6 4' }, { type: 'vline', value: qv, color: C2, dash: '4 3', width: 1.8 }]),
        labels: v.map((x, i) => (p[i] > 0 ? { x, y: lg(p[i]), text: CM.st[i], dy: -12 } : null)).filter(Boolean),
        tooltip: (pt) => `érték ${n2(pt[0])}<br>valószínűség ${n3(Math.pow(10, pt[1]))}%`,
      });
      f.out.innerHTML = `<span>Várható érték: <b>${n2(mean)}</b></span><span>Szórás: <b>${n2(sd)}</b></span><span>Kvantilis: <b>${n2(qv)}</b> (${CM.st[qi]})</span><span>VaR a várhatóhoz: <b>${n2(varM)}</b></span><span>VaR a változatlan (${CM.st[ri]}) értékhez: <b>${n2(varS)}</b></span><span>Normális közelítés: ${n2(varN)}</span>`;
      const bv = 6 + 6 / 1.041 + 6 / Math.pow(1.0467, 2) + 6 / Math.pow(1.0525, 3) + 106 / Math.pow(1.0563, 4);
      explain(f.calc, null, [
        ['<b>Újraértékelés</b> egy év múlva, például BBB minősítés esetén: az első kupon plusz a hátralévő pénzáramok a BBB határidős görbével diszkontálva:', String.raw`V_{\text{BBB}} = 6 + \frac{6}{1{,}041} + \frac{6}{1{,}0467^2} + \frac{6}{1{,}0525^3} + \frac{106}{1{,}0563^4} = ${F(bv, 2)} \approx 107{,}55`],
        [`<b>Várható érték</b> a(z) ${CM.st[ri]} sor valószínűségeivel:`, String.raw`E[V_1] = \sum_j p_j V_j = ${p.map((x, i) => (x > 0 ? F(x, 4) + String.raw`\cdot ` + F(v[i], 2) : null)).filter(Boolean).slice(0, 4).join(' + ')} + \ldots = ${F(mean, 2)}`],
        ['<b>Szórás</b>:', String.raw`\sigma = \sqrt{\sum_j p_j (V_j - ${F(mean, 2)})^2} = ${F(sd, 2)}`],
        [`<b>Kvantilis</b>: az állapotokat érték szerint sorba rakva addig összegezzük a valószínűségeket, amíg elérjük a ${n2((1 - q) * 100)}%-ot. Ez a(z) ${CM.st[qi]} állapotnál következik be:`, String.raw`V_1^{(${F((1 - q) * 100, 2)}\%)} = ${F(qv, 2)}`],
        ['<b>Hitel-VaR</b> a várható értékhez és a változatlan minősítés értékéhez képest:', String.raw`\text{VaR} = ${F(mean, 2)} - ${F(qv, 2)} = ${F(varM, 2)}, \qquad ${F(start, 2)} - ${F(qv, 2)} = ${F(varS, 2)}`],
        [`<b>Normális közelítés</b>: \\(${F(z, 3)}\\cdot\\sigma = ${F(varN, 2)}\\). ${varN < varM ? 'Kisebb a valódi percentilis-VaR-nál: a ferde eloszlás farkát a normális eloszlás alábecsüli.' : 'Itt nagyobb a percentilis-VaR-nál, mert a diszkrét eloszlás kvantilise éppen egy kedvező állapotra esik; magasabb szinteken a normális közelítés alábecsül.'} Az előadás alapbeállítása (BBB, 99,82%) 56,42-t ad a változatlan értékhez képest.`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Kopula ----------
  function vizCop(root) {
    const f = frame(root, 'A CreditMetrics korrelációs modellje: egy A és egy B minősítésű cég (Hull 19.2. ábra)', 'Minden pont egy szimulált év: (x_A, x_B) korrelált standard normális pár. A függőleges vonalak az A-s cég, a vízszintesek a B-s cég küszöbei (Hull 19.1. táblázata). Piros: legalább az egyik csődbe megy; sárga: legalább egyik leminősül.');
    const rr = slider(f.ctr, { label: 'Korreláció ρ (részvényhozamok)', min: -0.5, max: 0.95, step: 0.05, value: 0.2, format: n2 }, upd);
    const M = MAT[1], rowA = M.P[2], rowB = M.P[5];
    const cuts = row => { const c = []; let s = 0; for (let j = 0; j < row.length - 1; j++) { s += row[j]; c.push(normInv(Math.min(Math.max(s, 1e-12), 1 - 1e-12))); } return c; };
    const cA = cuts(rowA), cB = cuts(rowB), state = (x, c) => { let j = 0; while (j < c.length && x > c[j]) j++; return j; };
    function upd() {
      const r = rr.value, g = rng(11), pts = [], NS = 100000; let dA = 0, dB = 0, dAB = 0, dnA = 0, dnB = 0, dnAB = 0;
      const col = { ok: [], dn: [], df: [] };
      for (let k = 0; k < NS; k++) {
        const z1 = normal(g), z2 = normal(g), xa = z1, xb = r * z1 + Math.sqrt(1 - r * r) * z2, sa = state(xa, cA), sb = state(xb, cB);
        const da = sa === 7, db = sb === 7, wa = sa > 2, wb = sb > 5;
        if (da) dA++; if (db) dB++; if (da && db) dAB++; if (wa) dnA++; if (wb) dnB++; if (wa && wb) dnAB++;
        if (k < 1500) (da || db ? col.df : wa || wb ? col.dn : col.ok).push([xa, xb]);
      }
      draw(f.plot, {
        width: 760, height: 380, autoFit: false, x: { domain: [-4, 4], label: 'x_A (az A minősítésű cég)', format: n0 }, y: { domain: [-4, 4], label: 'x_B (a B minősítésű cég)', format: n0 },
        legend: [{ label: 'Nincs leminősülés', color: MUTED, point: true }, { label: 'Leminősülés', color: C4, point: true }, { label: 'Csőd', color: C2, point: true }],
        series: cA.filter(c => Math.abs(c) < 4).map(c => ({ type: 'vline', value: c, color: C1, dash: '4 4' })).concat(cB.filter(c => Math.abs(c) < 4).map(c => ({ type: 'hline', value: c, color: C3, dash: '4 4' })))
          .concat([{ type: 'points', data: col.ok, color: MUTED, r: 2, ring: false, opacity: 0.5, hover: false }, { type: 'points', data: col.dn, color: C4, r: 2.6, ring: false, hover: false }, { type: 'points', data: col.df, color: C2, r: 3.2, ring: false, hover: false }]),
      });
      const pa = dnA / NS, pb = dnB / NS, pab = dnAB / NS;
      f.out.innerHTML = `<span>P(A leminősül) = <b>${p2(pa)}</b></span><span>P(B leminősül) = <b>${p2(pb)}</b></span><span>P(mindkettő) = <b>${p3(pab)}</b> (függetlenül ${p3(pa * pb)})</span><span>P(B csőd) = ${p2(dB / NS)}</span>`;
      explain(f.calc, null, [
        ['<b>Küszöbök az A sorból</b> (Hull 19.1): a felminősülés, a változatlan és a leminősülés tartományai:', String.raw`N^{-1}(0{,}0003) = ${F(cA[0], 4)}, \quad N^{-1}(0{,}0003 + 0{,}0167) = ${F(cA[1], 4)}, \quad N^{-1}(0{,}0003 + 0{,}0167 + 0{,}9261) = ${F(cA[2], 4)}`],
        ['<b>A csőd küszöbei</b>: az A-s cég akkor megy csődbe, ha \\(x_A\\) nagyobb a sor csőd előtti kumulatív valószínűségének kvantilisénél, a B-s ugyanígy:', String.raw`x_A > N^{-1}(0{,}9995) = ${F(cA[6], 4)}, \qquad x_B > N^{-1}(0{,}9619) = ${F(cB[6], 4)}`],
        ['<b>Korrelált pár</b> két független standard normálisból (\\(z_1, z_2\\)):', String.raw`x_A = z_1, \qquad x_B = ${F(r, 2)}\,z_1 + \sqrt{1 - ${F(r, 2)}^2}\,z_2`],
        [`<b>Együttes leminősülés</b> 100 000 szimulált évből: ${p3(pab)}, függetlenség esetén \\(${F(pa * 100, 2)}\\% \\cdot ${F(pb * 100, 2)}\\% = ${F(pa * pb * 100, 3)}\\%\\). ${r > 0 ? 'Pozitív korrelációnál a rossz évek együtt jönnek: a két cég egyszerre romlik.' : r < 0 ? 'Negatív korrelációnál ritkábban romlanak együtt (a valóságban ritka).' : 'Korreláció nélkül az együttes valószínűség a szorzat.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Portfólió-VaR ----------
  function vizPort(root) {
    const f = frame(root, 'Portfólió hitel-VaR: n egyforma kötvény, egyfaktoros korreláció', 'A CreditMetrics-példa kötvénye n különböző kibocsátótól, egyenlő súllyal. 20 000 szimulált év; a görbe a portfólió kötvényenkénti értékének eloszlása, a szaggatott vonalak a 99% és 99,9% kvantilisek. A vízszintes tengely a ritka, legrosszabb 0,02%-ot a bal szélre gyűjti, hogy a görbe ne nyomódjon össze.');
    let ri = 3;
    modeButtons(f, CM.st.slice(0, 7), i => { ri = i; upd(); }, 3);
    const nn = slider(f.ctr, { label: 'Kötvények száma n', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const rr = slider(f.ctr, { label: 'Eszközkorreláció ρ', min: 0, max: 0.8, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const n = nn.value, r = rr.value, p = CM.m[ri].map(x => x / 100), v = CM.v, g = rng(2024), NT = 20000, cut = [], cum = [];
      let s = 0; for (let j = 0; j < 7; j++) { s += p[j]; cum.push(s); cut.push(s >= 1 ? Infinity : s <= 0 ? -Infinity : normInv(s)); }
      const vals = new Float64Array(NT), a = Math.sqrt(r), b = Math.sqrt(1 - r);
      for (let t = 0; t < NT; t++) { const Z = normal(g); let tot = 0; for (let i = 0; i < n; i++) { const x = a * Z + b * normal(g); let j = 0; while (j < 7 && x > cut[j]) j++; tot += v[j]; } vals[t] = tot / n; }
      const sorted = Array.from(vals).sort((x, y) => x - y), mean = sorted.reduce((x, y) => x + y, 0) / NT, q99 = sorted[Math.floor(0.01 * NT)], q999 = sorted[Math.floor(0.001 * NT)];
      const lo = Math.floor(Math.min(q999, sorted[Math.floor(0.0002 * NT)]) - 1), hi = 110, nb = 70, h = new Array(nb).fill(0), w = (hi - lo) / nb;
      sorted.forEach(x => { const k = Math.min(nb - 1, Math.max(0, Math.floor((x - lo) / w))); h[k]++; });
      const dens = h.map((c, k) => [lo + (k + 0.5) * w, c / NT * 100]);
      const ym = Math.max(...dens.map(d => d[1])) * 1.1;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Kötvényenkénti portfólióérték 1 év múlva', format: n0 }, y: { domain: [0, ym], label: 'Gyakoriság (%)', format: v2 => n1(v2) },
        legend: [{ label: 'Szimulált eloszlás', color: C1 }, { label: 'Várható érték', color: C3 }, { label: '99% / 99,9% kvantilis', color: C2 }],
        series: [{ type: 'area', data: dens, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: dens, color: C1, width: 1.8, name: 'Gyakoriság' }, { type: 'vline', value: mean, color: C3, dash: '6 4' },
          { type: 'vline', value: q99, color: C2, dash: '5 4' }, { type: 'vline', value: q999, color: C2, dash: '2 3' }],
        tooltip: (pt) => `érték ${n1(pt[0])}<br>${n2(pt[1])}%`,
      });
      const pp = CM.m[ri].map(x => x / 100), m1 = pp.reduce((x, y, i) => x + y * v[i], 0);
      f.out.innerHTML = `<span>Várható érték: <b>${n2(mean)}</b></span><span>99% VaR: <b>${n2(mean - q99)}</b></span><span>99,9% VaR: <b>${n2(mean - q999)}</b></span><span>(kötvényenként, 100-as névértékre)</span>`;
      explain(f.calc, null, [
        ['<b>Rejtett változó</b> minden kötvényre: közös tényező (\\(Z\\)) és egyedi rész (\\(\\varepsilon_i\\)):', String.raw`x_i = \sqrt{${F(r, 2)}}\,Z + \sqrt{1 - ${F(r, 2)}}\,\varepsilon_i`],
        [`<b>Minősítés a küszöbökből</b>: a(z) ${CM.st[ri]} sor kumulált valószínűségeinek normális kvantilisei:`, String.raw`${cut.map((c, k) => [c, cum[k]]).filter(([c, u]) => isFinite(c) && u > 1e-6).slice(-4).map(([c, u]) => String.raw`N^{-1}(${F(u, 4)}) = ${F(c, 3)}`).join(',\\ ')}`],
        [`<b>Újraértékelés és átlag</b>: minden szimulált évben a ${n} kötvény év végi értékének átlaga. A várható érték (${n2(mean)}) egyezik az egy kötvényre számolttal (${n2(m1)}), a diverzifikáció a várható értéket nem változtatja.`, null],
        ['<b>VaR</b> a szimulált eloszlás kvantiliseiből:', String.raw`\text{VaR}_{99\%} = ${F(mean, 2)} - ${F(q99, 2)} = ${F(mean - q99, 2)}, \qquad \text{VaR}_{99{,}9\%} = ${F(mean, 2)} - ${F(q999, 2)} = ${F(mean - q999, 2)}`],
        [`Próbáld ki: ρ = 0 mellett n növelésével a VaR erősen csökken (a csődök kidiverzifikálódnak); ρ = 0,5 mellett n = 100-nál is nagy marad, mert a közös tényező rossz évében sok kötvény egyszerre romlik. Ezt a „maradék” kockázatot méri a Vasicek-WCDR (6. szakasz).`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. CreditRisk+ ----------
  function vizCRP(root) {
    const f = frame(root, 'CreditRisk+: a csődök számának eloszlása (Hull 19.4. táblázat)', 'Szürke: Poisson (a csődráta ismert); színes: negatív binomiális (a csődráta szórása σ). A függőleges vonal a 99,9%-os percentilis.');
    const mu = slider(f.ctr, { label: 'Csődök várható száma μ', min: 1, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const sg = slider(f.ctr, { label: 'A csődök várható számának szórása σ', min: 0, max: 10, step: 0.1, value: 2, format: n1 }, upd);
    const ls = slider(f.ctr, { label: 'Veszteség csődönként (millió)', min: 0.1, max: 10, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const m = mu.value, s = sg.value, L = ls.value, M = 400;
      const pois = k => Math.exp(k * Math.log(m) - m - lgamma(k + 1));
      const nb = s < 1e-6 ? pois : (k => { const al = m * m / (s * s), pp = s * s / (m + s * s); return Math.exp(lgamma(k + al) - lgamma(k + 1) - lgamma(al) + k * Math.log(pp) + al * Math.log(1 - pp)); });
      const P = [], Q = []; let cP = 0, cN = 0, q99P = null, q99N = null, q999N = null;
      for (let k = 0; k <= M; k++) { const a = pois(k), b = nb(k); P.push([k, a * 100]); Q.push([k, b * 100]); cP += a; cN += b; if (q99P === null && cP >= 0.999) q99P = k; if (q99N === null && cN >= 0.99) q99N = k; if (q999N === null && cN >= 0.999) q999N = k; }
      const xm = Math.max(q999N + 3, m * 2.5, 12), ym = Math.max(...P.slice(0, xm + 1).map(p => p[1]), ...Q.slice(0, xm + 1).map(p => p[1])) * 1.12;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [-0.5, xm + 0.5], label: 'Csődök száma', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, ym], label: 'Valószínűség (%)', format: v => n1(v) },
        legend: [{ label: 'Poisson (σ = 0)', color: MUTED }, { label: `Negatív binomiális (σ = ${n1(s)})`, color: C1 }, { label: '99,9%-os percentilis', color: C2 }],
        series: Q.slice(0, xm + 1).map(p => ({ type: 'segment', from: [p[0] + 0.12, 0], to: [p[0] + 0.12, p[1]], color: C1, width: Math.max(2, Math.min(8, 300 / xm)) }))
          .concat(P.slice(0, xm + 1).map(p => ({ type: 'segment', from: [p[0] - 0.12, 0], to: [p[0] - 0.12, p[1]], color: MUTED, width: Math.max(1.5, Math.min(5, 200 / xm)) })))
          .concat([{ type: 'points', data: Q.slice(0, xm + 1).map(p => [p[0] + 0.12, p[1]]), color: C1, r: 2.5, ring: false, name: 'Negatív binomiális' }, { type: 'vline', value: q999N, color: C2, dash: '5 4' }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])} csőd: ${n3(p[1])}%`,
      });
      const al = s > 0 ? m * m / (s * s) : Infinity, pp = s > 0 ? s * s / (m + s * s) : 0;
      f.out.innerHTML = `<span>99,9%-os percentilis: Poisson <b>${q99P}</b>, negatív binomiális <b>${q999N}</b> csőd</span><span>99,9% VaR: <b>${n1(q999N * L)} millió</b> (Poisson: ${n1(q99P * L)})</span><span>Várható veszteség: ${n1(m * L)} millió</span>`;
      explain(f.calc, null, [
        ['<b>Poisson</b> (független csődök, ismert ráta), például 0 csőd:', String.raw`P(0) = e^{-${F(m, 1)}} = ${F(Math.exp(-m), 4)}`],
        s > 0 ? ['<b>A negatív binomiális paraméterei</b>:', String.raw`\alpha = \frac{\mu^2}{\sigma^2} = \frac{${F(m, 1)}^2}{${F(s, 1)}^2} = ${F(al, 3)}, \qquad p = \frac{\sigma^2}{\mu + \sigma^2} = \frac{${F(s * s, 2)}}{${F(m + s * s, 2)}} = ${F(pp, 4)}`]
          : ['<b>σ = 0</b>: nincs bizonytalanság a csődrátában, a két eloszlás azonos (Poisson).', null],
        s > 0 ? ['<b>0 csőd valószínűsége</b> a negatív binomiálisban:', String.raw`P(0) = (1 - p)^\alpha = ${F(1 - pp, 4)}^{${F(al, 3)}} = ${F(Math.pow(1 - pp, al), 4)}`] : ['', null],
        ['<b>99,9%-os percentilis</b>: a legkisebb csődszám, amelynél a kumulált valószínűség eléri a 99,9%-ot; a VaR ennyi csőd vesztesége:', String.raw`m_{99{,}9\%} = ${q999N} \;\Rightarrow\; \text{VaR} = ${q999N}\cdot ${F(L, 1)} = ${F(q999N * L, 1)}`],
        [`Hull táblázata (μ = 4): σ = 0-nál 11, σ = 1-nél 13, σ = 2-nél 17, σ = 5-nél 39, σ = 10-nél 98 csőd. A csődráta bizonytalansága (amely a csődök közötti korrelációt jelenti) a farkat drámaian megnöveli, miközben a várható érték változatlan.`, null],
      ].filter(s2 => s2[0]));
    }
    upd();
  }

  // ---------- 6. Vasicek ----------
  function vizVas(root) {
    const f = frame(root, 'Vasicek hitel-VaR (Hull 19.10. feladat)', 'A veszteség kvantilise a konfidenciaszint függvényében. A kiválasztott szinten a VaR és a várható veszteség feletti rész (a tőke).');
    const ex = slider(f.ctr, { label: 'Kitettség (millió $)', min: 1, max: 100, step: 1, value: 10, format: n0 }, upd);
    const pd = slider(f.ctr, { label: 'PD', min: 0.001, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    const rc = slider(f.ctr, { label: 'Megtérülés R', min: 0, max: 0.9, step: 0.05, value: 0.4, format: p0 }, upd);
    const ro = slider(f.ctr, { label: 'Korreláció ρ', min: 0.01, max: 0.6, step: 0.01, value: 0.2, format: n2 }, upd);
    const cl = slider(f.ctr, { label: 'Konfidenciaszint X', min: 0.9, max: 0.9995, step: 0.0005, value: 0.995, format: v => n2(v * 100) + '%' }, upd);
    function upd() {
      const E = ex.value, P = pd.value, L = 1 - rc.value, r = ro.value, X = cl.value;
      const w = x => normCdf((normInv(P) + Math.sqrt(r) * normInv(x)) / Math.sqrt(1 - r)), W = w(X), VaR = E * L * W, EL = E * L * P;
      const xs = []; for (let i = 0; i <= 200; i++) xs.push(0.9 + 0.0995 * i / 200);
      const curve = xs.map(x => [x * 100, E * L * w(x)]), ym = Math.max(E * L * w(0.9995), VaR) * 1.12;
      draw(f.plot, {
        width: 760, height: 300, autoFit: false, x: { domain: [90, 100], label: 'Konfidenciaszint (%)', format: n0 }, y: { domain: [0, ym], label: 'Veszteség (millió $)', format: v => n2(v) },
        legend: [{ label: 'VaR(X)', color: C1 }, { label: 'Várható veszteség', color: C4 }, { label: 'Kiválasztott', color: C2, point: true }],
        series: [{ type: 'line', data: curve, color: C1, width: 2.6, name: 'VaR' }, { type: 'hline', value: EL, color: C4, dash: '6 4' }, { type: 'points', data: [[X * 100, VaR]], color: C2, r: 6, name: 'Kiválasztott' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n2(p[0])}%: ${n3(p[1])} millió`,
      });
      f.out.innerHTML = `<span>WCDR = <b>${p2(W)}</b></span><span>VaR = <b>${n3(VaR)} millió</b></span><span>Várható veszteség: ${n3(EL)}</span><span>Nem várt veszteség (tőke): <b>${n3(VaR - EL)}</b></span>`;
      explain(f.calc, null, [
        ['<b>Kvantilisek</b>:', String.raw`N^{-1}(${F(P, 3)}) = ${F(normInv(P), 3)}, \qquad N^{-1}(${F(X, 4)}) = ${F(normInv(X), 3)}`],
        ['<b>Legrosszabb esetbeli csődráta</b>:', String.raw`\text{WCDR} = N\Big(\frac{${F(normInv(P), 3)} + \sqrt{${F(r, 2)}}\cdot ${F(normInv(X), 3)}}{\sqrt{1 - ${F(r, 2)}}}\Big) = N(${F((normInv(P) + Math.sqrt(r) * normInv(X)) / Math.sqrt(1 - r), 4)}) = ${Pc(W, 2)}`],
        ['<b>VaR</b> (kitettség × LGD × WCDR):', String.raw`\text{VaR} = ${F(E, 0)}\cdot ${F(L, 2)}\cdot ${F(W, 4)} = ${F(VaR, 3)}`],
        ['<b>Nem várt veszteség</b> (a Bázel-logika szerinti tőke, lejárati korrekció nélkül):', String.raw`${F(VaR, 3)} - ${F(E, 0)}\cdot ${F(L, 2)}\cdot ${F(P, 3)} = ${F(VaR - EL, 3)}`],
        ['A Bázel II IRB ugyanez 99,9%-on, egyéves horizonttal, a szabályozó által adott korrelációval (vállalatnál 12–24%), lejárati korrekcióval és 12,5-ös szorzóval RWA-vá alakítva (8. tétel).', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t11'] = {
    glossary: {
      defs: {
        P: ['Átmenetmátrix (P)', 'Az egyéves minősítésváltozási valószínűségek mátrixa; Pⁿ az n éves.'], pij: ['p_ij', 'Annak valószínűsége, hogy az i minősítésű cég egy év múlva j minősítésű.'],
        VaR: ['Hitel-VaR', 'Az a hitelveszteség, amelyet adott időtávon adott valószínűséggel nem lépünk túl.'], WCDR: ['WCDR', 'Legrosszabb esetbeli csődráta: a csődráta eloszlásának X-edik percentilise.'],
        PD: ['PD', 'Csődvalószínűség.'], LGD: ['LGD', 'Veszteségráta csődkor.'], EAD: ['EAD', 'Kitettség csődkor.'], rho: ['Korreláció (ρ)', 'A cégek rejtett (eszköz-) változóinak korrelációja; közelítőleg a részvényhozamok korrelációja.'],
        Ninv: ['N⁻¹(·)', 'A standard normális eloszlás kvantilisfüggvénye.'], N: ['N(·)', 'A standard normális eloszlásfüggvény.'], V1: ['V₁', 'A kötvény (portfólió) értéke egy év múlva.'],
        mu: ['μ', 'A csődök várható száma (CreditRisk+).'], sig: ['σ', 'Szórás: CreditRisk+-ban a csődök várható számának szórása, CreditMetrics-ben a kötvényérték szórása.'],
        al: ['α', 'A negatív binomiális (gamma) alakparamétere: μ²/σ².'], pp: ['p', 'A negatív binomiális paramétere: σ²/(μ + σ²).'], Gam: ['Γ(·)', 'A gammafüggvény; egész számokra Γ(n) = (n − 1)!.'],
        x: ['Rejtett változó (x)', 'A cég standardizált eszközhozama; küszöbei határozzák meg az új minősítést.'], Z: ['Közös tényező (Z)', 'A gazdaság állapota, standard normális.'], eps: ['Egyedi tényező (ε)', 'A cég saját, független kockázata.'],
        K: ['Tőkekövetelmény (K)', 'LGD · (WCDR − PD) · MA.'], MA: ['MA', 'Lejárati korrekció.'], RWA: ['RWA', 'Kockázattal súlyozott eszközérték: 12,5 · K · EAD.'], m: ['m', 'A csődök száma.'],
      },
      symbols: [
        [String.raw`P\^\{\(\d+\)\}|P\^\{?n\}?|P\^\{\d+\}|P\^\{\(n\)\}`, 'P'], [String.raw`p\^\{\(2\)\}_\{(?:[^{}]|\{[^{}]*\})*\}|p_\{(?:[^{}]|\{[^{}]*\})*\}|p_j`, 'pij'], [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'VaR'], [String.raw`\\text\{WCDR\}(?:_i)?`, 'WCDR'],
        [String.raw`\\text\{PD\}`, 'PD'], [String.raw`\\text\{LGD\}(?:_i)?`, 'LGD'], [String.raw`\\text\{EAD\}(?:_i)?`, 'EAD'], [String.raw`\\rho`, 'rho'], [String.raw`N\^\{-1\}`, 'Ninv'], [String.raw`(?<![A-Za-z\\{_])N(?=\\Big|\\!|\()`, 'N'],
        [String.raw`V_1(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?|V_\{\\text\{BBB\}\}`, 'V1'], [String.raw`\\mu`, 'mu'], [String.raw`\\sigma`, 'sig'], [String.raw`\\alpha`, 'al'], [String.raw`\\Gamma`, 'Gam'],
        [String.raw`x_(?:A|B|i)`, 'x'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`\\varepsilon_i`, 'eps'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\text\{MA\}`, 'MA'], [String.raw`\\text\{RWA\}`, 'RWA'],
        [String.raw`(?<![A-Za-z\\{_])m(?=\)|_\{)`, 'm'],
      ],
      terms: [
        ['átmenetmátrix', 'Átmenetmátrix', 'A minősítésváltozások valószínűségeinek táblázata.'], ['CreditMetrics', 'CreditMetrics', 'J.P. Morgan (1997): minősítésváltozás + újraértékelés + Gauss-kopula, Monte Carlo hitel-VaR.'],
        ['CreditRisk+', 'CreditRisk+', 'Credit Suisse (1997): aktuáriusi modell, a csődök száma Poisson / negatív binomiális.'], ['Vasicek', 'Vasicek-modell', 'Egyfaktoros Gauss-kopula a nagy portfólió csődrátájára.'],
        ['Markov', 'Markov-tulajdonság', 'A jövő csak a jelen állapottól függ, a múlttól nem.'], ['minősítési lendület', 'Minősítési lendület', 'A leminősült cég nagyobb eséllyel minősül le ismét.'],
        ['határidős hozamgörbe', 'Határidős hozamgörbe', 'A ma rögzíthető jövőbeli zérókupon-hozamok.'], ['kopula', 'Kopula', 'Egyedi eloszlásokat összekapcsoló függvény; a Gauss-kopula korrelált normálisokon keresztül.'],
        ['gazdasági tőke', 'Gazdasági tőke', 'A bank saját becslése a kockázataihoz szükséges tőkére.'], ['szabályozói tőke', 'Szabályozói tőke', 'A jogszabály szerinti minimális tőke.'],
        ['negatív binomiális', 'Negatív binomiális eloszlás', 'Poisson-eloszlás gamma-eloszlású intenzitással; vastagabb farok.'], ['Poisson', 'Poisson-eloszlás', 'Sok ritka, független esemény számának eloszlása.'],
        ['granulált', 'Granulált portfólió', 'Sok, egyenként kis kitettség.'], ['állandó kockázati szint', 'Állandó kockázati szint', 'A portfóliót rendszeresen visszaállítják az eredeti minősítési összetételre.'],
        ['percentilis', 'Percentilis', 'Az az érték, amely alá az eloszlás adott hányada esik.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizMat(c.querySelector('#viz-mat')); vizCM(c.querySelector('#viz-cm')); vizCop(c.querySelector('#viz-cop')); vizPort(c.querySelector('#viz-port')); vizCRP(c.querySelector('#viz-crp')); vizVas(c.querySelector('#viz-vas'));
      wireJumps(c);
    },
  };
})();
