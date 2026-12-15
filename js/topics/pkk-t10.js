/* PKK · 10. tétel: hitelkockázat, PD meghatározása, strukturális modellek, a Merton-modell és a KMV-modell,
   feltevések, fontos fogalmak (DD, EDF), a modell alkalmazása a gyakorlatban.
   Források: PKK szóbeli tételsor (2024), PKK 7. előadás (Öcsi B.: Merton-modell, részvény = call, kockázatos kötvény
   = PV(D) − put, Itô-lemma, DD, EDF, Hull-példa: E = 3, σE = 80%, D = 10, r = 5%, T = 1 → V0 = 12,40, σV = 21,23%,
   PD = 12,7%; Deutsche Bank EDF 2016), a „KMVszese” jegyzetrészlet (Merton-modell feltevései, implicit
   csődvalószínűség, KMV: DD, EDF, csődpont; Crouhy–Galai–Mark 2000, Crosbie–Bohn 2003), Hull: Risk Management and
   Financial Institutions, 17.8 (17.4. példa, a modell teljesítménye, valós és kockázatsemleges PD, DD). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, rng, normal } = KTPlot;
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
  function pbar(label, v, mx, txt, bold, cls) {
    const w = Math.min(100, Math.max(0, v) / (mx || 1) * 100);
    return `<div class="dbar${bold ? ' tot' : ''}"><span class="db-l">${label}</span><span class="db-t"><i class="${cls || ''}" style="left:0;width:${w.toFixed(1)}%"></i></span><span class="db-v">${txt}</span></div>`;
  }

  // ---------- Merton-modell ----------
  function bsm(V, s, D, r, T) {
    const sq = s * Math.sqrt(T), d1 = (Math.log(V / D) + (r + s * s / 2) * T) / sq, d2 = d1 - sq;
    const E = V * N(d1) - D * Math.exp(-r * T) * N(d2);
    return { d1, d2, E, B: V - E, put: D * Math.exp(-r * T) * N(-d2) - V * N(-d1) };
  }
  function bisect(f, lo, hi) { for (let k = 0; k < 120; k++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return (lo + hi) / 2; }
  // V adott σ mellett, hogy a BSM-részvényérték E0 legyen
  const vFromEq1 = (E0, s, D, r, T) => bisect(V => bsm(V, s, D, r, T).E - E0, E0, E0 + D * 3 + 1);
  // V adott σ mellett, hogy N(d1)·σV·V = σE·E0 legyen (Itô)
  const vFromEq2 = (E0, sE, s, D, r, T) => bisect(V => N(bsm(V, s, D, r, T).d1) * s * V - sE * E0, 1e-6, (E0 + D) * 60 / Math.max(s, 0.01));
  function solveMerton(E0, sE, D, r, T) {
    let s = sE * E0 / (E0 + D * Math.exp(-r * T)), V = 0, it = [];
    for (let i = 0; i < 300; i++) { V = vFromEq1(E0, s, D, r, T); const b = bsm(V, s, D, r, T), ns = sE * E0 / (N(b.d1) * V); if (i < 4) it.push([V, s, ns]); if (Math.abs(ns - s) < 1e-11) { s = ns; break; } s = ns; }
    V = vFromEq1(E0, s, D, r, T);
    return Object.assign({ V, s, it }, bsm(V, s, D, r, T));
  }
  const lnDens = (v, V0, m, s, T) => { const z = (Math.log(v) - Math.log(V0) - (m - s * s / 2) * T) / (s * Math.sqrt(T)); return Math.exp(-z * z / 2) / (v * s * Math.sqrt(2 * Math.PI * T)); };

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    bal: { w: 900, h: 280, aria: 'A vállalat mérlege opciókként',
      nodes: { V: party(130, 140, 'Eszközök (V)', 'gyár, készlet, követelés', 'mkt', 210), E: party(480, 60, 'Saját tőke (E)', 'vételi opció V-re, kötési ár D', 'me', 260), B: party(480, 220, 'Hitel (B)', 'D névértékű zérókupon, T lejárat', 'bank', 260),
        C: party(790, 60, '= call(V, D, T)', 'max(V_T − D, 0)', 'ccp', 170), P: party(790, 220, '= PV(D) − put', 'min(V_T, D)', 'ccp', 170) },
      edges: [{ from: 'V', to: 'E', color: 'c1' }, { from: 'V', to: 'B', color: 'c1' }, { from: 'E', to: 'C', color: 'c3' }, { from: 'B', to: 'P', color: 'c2' }],
      caption: 'Merton (1974) alapgondolata: a vállalat eszközeinek értéke (V) a saját tőke és a hitel között oszlik meg, V = E + B. A részvényesek korlátolt felelőssége miatt a saját tőke olyan, mint egy vételi opció az eszközökre, amelynek kötési ára a hitel névértéke. A hitelezők pozíciója egy kockázatmentes kötvény és egy kiírt eladási opció: ha az eszközök kevesebbet érnek az adósságnál, a részvényesek „eladják” (átadják) nekik a céget D-ért cserébe, vagyis a hitelezők viselik a veszteséget.' },
    cf: { type: 'cf', n: 1, w: 760, rowH: 92, left: 260, right: 150, rows: [
      { name: 'Részvényes, ha V_T ≥ D', sub: 'kifizeti a hitelt, övé a maradék', flows: [{ t: 1, v: 45, text: '+ (V_T − D)', color: 'c3' }] },
      { name: 'Hitelező, ha V_T ≥ D', sub: 'teljes visszafizetés', flows: [{ t: 1, v: 80, text: '+ D', color: 'c1' }] },
      { name: 'Részvényes, ha V_T < D', sub: 'korlátolt felelősség: nem fizet', flows: [{ t: 1, v: 16, text: '0', color: 'muted' }] },
      { name: 'Hitelező, ha V_T < D', sub: 'megkapja a céget (csőd)', flows: [{ t: 1, v: 55, text: '+ V_T  (< D)', color: 'c2' }] }],
      ticks: ['ma (t = 0)', 'a hitel lejárata (T)'], caption: 'A lejáratkori kifizetések a két esetben. Közben nincs pénzáram: a hitel egyetlen zérókupon, csőd csak a lejáratkor lehet. A részvényesek kifizetése max(V_T − D, 0), a hitelezőké min(V_T, D); a kettő összege mindig V_T.' },
    kmv: { w: 900, h: 300, aria: 'A KMV-modell lépései',
      nodes: { M: party(110, 60, 'Piaci adatok', 'részvényárfolyam, kapitalizáció', 'mkt', 200), S: party(110, 150, 'Részvényvolatilitás', 'σ_E, napi hozamokból', 'mkt', 200), L: party(110, 240, 'Mérleg', 'rövid és hosszú lejáratú adósság', 'mkt', 200),
        I: party(400, 105, 'Iteráció', 'V₀ és σ_V a Merton-egyenletekből', 'bank', 230), P: party(400, 240, 'Csődpont (DP)', 'rövid + 0,5 · hosszú adósság', 'bank', 230),
        DD: party(650, 170, 'Távolság a csődtől', 'DD = (V₀ − DP) / (σ_V · V₀)', 'me', 240), E: party(800, 60, 'EDF', 'adatbázisból: DD → PD', 'ccp', 150) },
      edges: [{ from: 'M', to: 'I', color: 'c1' }, { from: 'S', to: 'I', color: 'c1' }, { from: 'L', to: 'P', color: 'c1' }, { from: 'I', to: 'DD', color: 'c3' }, { from: 'P', to: 'DD', color: 'c3' }, { from: 'DD', to: 'E', color: 'c5' }],
      caption: 'A KMV a Merton-modellből indul, de három ponton gyakorlatias: a tőkeszerkezetet egyetlen „csődponttal” írja le (a rövid lejáratú adósság plusz a hosszú lejáratú fele), a távolságot a csődtől egyszerű szórásegységben méri, és a DD-hez nem a normális eloszlásból, hanem egy hatalmas, valódi csődöket tartalmazó adatbázisból rendel valószínűséget (EDF).' },
    gar: { w: 900, h: 240, aria: 'Hitel + put = kockázatmentes',
      nodes: { H: party(130, 120, 'Hitelező', 'kockázatos hitel: B₀', 'bank', 190), G: party(450, 50, 'Garancia, CDS', 'vett eladási opció V-re, kötési ár D', 'ccp', 260), R: party(770, 120, 'Kockázatmentes', 'D·e^(−rT) jelenérték', 'me', 200), Q: party(450, 195, 'Hitelkockázat ára', 'put = D·e^(−rT) − B₀', 'mkt', 230) },
      edges: [{ from: 'H', to: 'G', color: 'c3' }, { from: 'G', to: 'R', color: 'c3' }, { from: 'H', to: 'Q', color: 'muted', dash: '4 4' }, { from: 'Q', to: 'R', color: 'muted', dash: '4 4' }],
      caption: 'Put–call paritás a hitelezőre: kockázatos hitel + vett put = kockázatmentes kötvény. A put értéke tehát pontosan a hitelkockázat ára, ugyanaz, amit egy garancia vagy CDS díjaként fizetnénk (9. tétel). Minél nagyobb a tőkeáttétel és az eszközvolatilitás, annál többet ér a put, és annál nagyobb a kötvény hozamfelára.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 10. tétel</p>
  <h1>Strukturális modellek: a Merton- és a KMV-modell</h1>
  <p class="hero-lead">Miért megy csődbe egy vállalat? A strukturális modellek erre közgazdasági választ adnak: akkor, ha eszközeinek értéke az adóssága alá esik. Merton (1974) felismerte, hogy ekkor a részvény egy opció a vállalat eszközeire, így a tőzsdei árfolyamokból, opcióárazással kiszámolható a csődvalószínűség. A tétel végigvezet a modellen, a kalibráláson, a csődtől való távolságon (DD) és a várható nemfizetési gyakoriságon (EDF), és megmutatja, hogyan lett belőle a bankok által használt KMV-modell.</p>
  <div class="hero-formula">$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2), \qquad \htmlClass{c-beta}{\text{DD}} = \frac{\ln(V_0/D) + (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}, \qquad \htmlClass{c-prem}{\text{EDF}} = N(-\text{DD})$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>távolság a csődtől (szórásban)</span><span><i class="c-prem-bg"></i>várható nemfizetési gyakoriság</span></div>
  </div>
  <ol class="story">
    <li><a href="#t10-merleg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 54 H60 L112 10" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 58 H112" stroke="currentColor" stroke-width="1.5"/></svg><b>1. Részvény = call</b><span>korlátolt felelősség</span></a></li>
    <li><a href="#t10-kalib"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 10 C 40 40, 70 50, 110 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M10 56 C 40 40, 70 20, 110 12" stroke="currentColor" stroke-width="2" fill="none"/><circle cx="58" cy="38" r="6" fill="var(--hero-accent)"/></svg><b>2. Kalibráció</b><span>V₀, σ_V a tőzsdéből</span></a></li>
    <li><a href="#t10-dd"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 40 8, 64 8 C 88 8, 98 56, 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M30 10 V58" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M30 30 H64" stroke="var(--hero-accent)" stroke-width="1.5" stroke-dasharray="3 3"/></svg><b>3. DD</b><span>hány szórás a csődig</span></a></li>
    <li><a href="#t10-kmv"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="14" width="92" height="38" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="18" font-weight="700" fill="var(--hero-accent)">EDF</text></svg><b>4. KMV</b><span>adatbázis, gyakorlat</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t10-hatter">Elmélet</a><a href="#t10-merleg">Mérleg opciókként</a><a href="#t10-arazas">Részvény, hitel, felár</a><a href="#t10-kalib">Kalibráció</a><a href="#t10-dd">DD és EDF</a>
  <a href="#t10-sim">Szimuláció</a><a href="#t10-kmv">KMV-modell</a><a href="#t10-gyakorlat">Alkalmazás</a><a href="#t10-korlat">Korlátok</a><a href="#t10-hibak">Hibák</a><a href="#t10-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t10-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Strukturális modell</b><i>structural model</i><p>Olyan csődmodell, amely a csőd <b>okát</b> modellezi: a vállalat eszközeinek értékét véletlen folyamatként írja le, és csődöt mond, ha ez egy küszöb (az adósság) alá esik. Ellentéte a 9. tétel aktuáriusi, redukált formájú modellje, amely csak a csőd gyakoriságát méri.</p></div>
  <div><b>Eszközérték</b><i>asset value, V</i><p>A vállalat összes eszközének (gyár, készlet, követelés, márka) piaci értéke, vagyis annak jelenértéke, amit a vállalat a jövőben megtermel. Nem a könyv szerinti érték, és közvetlenül nem figyelhető meg, mert az eszközökkel nem kereskednek.</p></div>
  <div><b>Saját tőke piaci értéke</b><i>equity, E</i><p>A vállalat tőzsdei kapitalizációja: árfolyam × részvények száma. Ez megfigyelhető, és naponta változik. A modellben $E$ nem egy részvény ára, hanem a teljes saját tőke.</p></div>
  <div><b>Adósság, hitel</b><i>debt, D és B</i><p>$D$ a hitel névértéke (a lejáratkor visszafizetendő összeg, kamattal együtt), $B$ a hitel mai piaci értéke. A modell egyszerűsítése, hogy az összes adósság egyetlen, $T$-ben lejáró zérókupon kötvény.</p></div>
  <div><b>Korlátolt felelősség</b><i>limited liability</i><p>A részvényes legfeljebb a befektetését veszítheti el; a vállalat adósságáért a saját vagyonával nem felel. Ezért a részvény értéke sosem negatív, és ez teszi opció-szerűvé.</p></div>
  <div><b>Vételi és eladási opció</b><i>call, put</i><p>A vételi opció joga (de nem kötelessége) az alaptermék megvétele a kötési áron; kifizetése $\max(S_T - K, 0)$. Az eladási opció az eladás joga; kifizetése $\max(K - S_T, 0)$. A Black–Scholes–Merton-képlet árazza őket (BNP: opciók).</p></div>
  <div><b>Geometriai Brown-mozgás</b><i>geometric Brownian motion</i><p>A részvényárak klasszikus modellje: a hozamok normális eloszlásúak, a szintek lognormálisak, sosem negatívak. A Merton-modell ezt teszi fel az eszközértékre: várható hozam $\mu$, volatilitás $\sigma_V$.</p></div>
  <div><b>Eszköz- és részvényvolatilitás</b><i>σ_V és σ_E</i><p>$\sigma_V$ az eszközérték, $\sigma_E$ a részvény évesített hozamszórása. A tőkeáttétel miatt $\sigma_E$ mindig nagyobb: ha az eszközök 10%-ot esnek, egy erősen eladósodott cég részvénye sokkal többet esik.</p></div>
  <div><b>Tőkeáttétel</b><i>leverage</i><p>Az adósság aránya a finanszírozásban, például $D/V$. Nagy tőkeáttételnél kis eszközérték-csökkenés is elviszi a saját tőkét, ezért nagyobb a csőd esélye.</p></div>
  <div><b>Távolság a csődtől</b><i>distance to default, DD</i><p>Az előadás szerint: hány szórásnyira van a vállalat eszközértéke attól a ponttól, ahol csődbe megy. Minél kisebb, annál közelebb a csőd.</p></div>
  <div><b>EDF</b><i>expected default frequency</i><p>Várható nemfizetési gyakoriság: a KMV-modell által egy adott vállalatra becsült, egy éven belüli csődvalószínűség. Elméletben $N(-\text{DD})$, a gyakorlatban egy csődadatbázisból kalibrált függvénye a DD-nek.</p></div>
  <div><b>Kockázatsemleges és valós PD</b><i>risk-neutral vs real-world</i><p>Az opcióárazásban az eszközök várható hozama a kockázatmentes kamat ($r$), így $N(-d_2)$ kockázatsemleges PD. A valóságban a várható hozam $\mu > r$, ezért a valós PD kisebb.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Fischer Black és Myron Scholes 1973-as híres cikkének címe „Az opciók és a vállalati kötelezettségek árazása” (The Pricing of Options and Corporate Liabilities). Már ők észrevették, hogy egy eladósodott vállalat részvénye opció a vállalat eszközeire. Robert Merton 1974-ben ezt teljes elméletté fejlesztette: megmutatta, hogyan árazható ebből a kockázatos vállalati adósság, és mitől függ a hitelfelár (a „kamatlábak kockázati szerkezete”). Merton és Scholes 1997-ben közgazdasági Nobel-díjat kapott (Black 1995-ben meghalt). A modellt sokan bővítették: Black és Cox (1976) szerint a csőd akkor is bekövetkezhet, ha az eszközérték lejárat előtt egy küszöb alá esik (első elérési modell), Longstaff és Schwartz (1995) véletlen kamatlábakat is engedett.</p>
<p>A gyakorlati áttörést a <b>KMV</b> cég hozta: 1989-ben alapította Stephen Kealhofer, John McQuown és Oldřich Vasicek (a nevük kezdőbetűiből lett a név). Felismerték, hogy a modell rangsorolásban nagyon jó (a nagyobb Merton-PD-jű cégek tényleg gyakrabban mennek csődbe), de a normális eloszlásból számolt valószínűségek pontatlanok. Ezért egy nagy, valódi csődöket tartalmazó adatbázisból kalibrálták, hogy egy adott távolság a csődtől hány százalékos tényleges csődgyakoriságot jelent. 2002-ben a Moody's megvette a céget (Moody's KMV), a szolgáltatás ma is a Moody's kínálatában él, a nem tőzsdei cégekre pedig számviteli adatokból becslő változat készült. Az előadás példája: 2016-ban a Moody's figyelmeztetett, hogy a Deutsche Bank veszélyesen közel került a csődpontjához.</p>
<div class="deal" data-deal="bal"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A részvény opció</strong><p>A részvényesek lejáratkor csak akkor fizetik vissza a hitelt, ha megéri: ha az eszközök többet érnek az adósságnál. Különben „átadják a kulcsokat” a hitelezőknek. Ez pontosan egy vételi opció.</p></div>
  <div class="tile t2"><strong>Csőd = az opciót nem hívják le</strong><p>A csőd valószínűsége annak az esélye, hogy az eszközérték lejáratkor a kötési ár (az adósság) alatt lesz. Ehhez a lognormális eloszlás elég: $P(V_T &lt; D)$.</p></div>
  <div class="tile t3"><strong>A tőzsde naponta frissít</strong><p>A minősítés ritkán változik, a részvényárfolyam naponta. Mivel a részvény értéke az eszközértéket tükrözi, a Merton-modellel a csődvalószínűség is naponta frissíthető.</p></div>
</div>

<details class="derive"><summary>Levezetés: részvény, hitel és csődvalószínűség a Merton-modellben</summary>
<p><b>1. Az eszközérték folyamata.</b> Az eszközérték geometriai Brown-mozgás: $dV_t = \mu V_t\,dt + \sigma_V V_t\,dW_t$. Ebből a lejáratkori érték lognormális:</p>
$$V_T = V_0\exp\Big(\big(\mu - \tfrac{1}{2}\sigma_V^2\big)T + \sigma_V\sqrt{T}\,Z\Big), \qquad Z \sim N(0, 1)$$
<p><b>2. Lejáratkori kifizetések.</b> Ha $V_T \ge D$, a vállalat visszafizeti a hitelt, a részvényeseké a maradék. Ha $V_T &lt; D$, csődbe megy, a hitelezők megkapják az eszközöket (költségmentes felszámolást feltételezve), a részvényesek semmit (korlátolt felelősség):</p>
$$E_T = \max(V_T - D, 0), \qquad B_T = \min(V_T, D) = D - \max(D - V_T, 0)$$
<p><b>3. Mai értékek.</b> Ha a Black–Scholes feltevései teljesülnek (lásd lent), a részvény egy európai vételi opció, a hitel egy kockázatmentes kötvény mínusz egy európai eladási opció:</p>
$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2), \qquad B_0 = De^{-rT}N(d_2) + V_0 N(-d_1)$$
$$d_1 = \frac{\ln(V_0/D) + (r + \sigma_V^2/2)T}{\sigma_V\sqrt{T}}, \qquad d_2 = d_1 - \sigma_V\sqrt{T}$$
<p><b>4. Csődvalószínűség.</b> A csőd a $V_T &lt; D$ esemény. A logaritmus normális eloszlású, így</p>
$$P(V_T &lt; D) = N\Big(\frac{\ln D - \ln V_0 - (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}\Big) = N(-\text{DD})$$
<p>Ha $\mu$ helyére $r$-et írunk (kockázatsemleges világ), az argumentum éppen $-d_2$: a kockázatsemleges PD $N(-d_2)$. $N(d_2)$ tehát annak a kockázatsemleges valószínűsége, hogy az opciót lehívják (a hitelt visszafizetik).</p>
<p><b>5. A két volatilitás kapcsolata (Itô-lemma).</b> A részvény az eszközérték függvénye, $E = f(V, t)$. Az Itô-lemma szerint $dE$ volatilitástagja $\frac{\partial E}{\partial V}\sigma_V V\,dW$, így a részvény volatilitása</p>
$$\sigma_E E_0 = \frac{\partial E}{\partial V}\,\sigma_V V_0 = N(d_1)\,\sigma_V V_0$$
<p>mert a vételi opció deltája $N(d_1)$. Ezzel két egyenletünk van ((3) és (5)) két ismeretlenre ($V_0$, $\sigma_V$), amelyekből a megfigyelhető $E_0$ és $\sigma_E$ alapján visszaszámolhatók.</p>
<p><b>6. Hitelfelár.</b> A kötvény hozama $y = -\frac{1}{T}\ln(B_0/D)$, a felár $y - r = -\frac{1}{T}\ln\big(N(d_2) + \frac{V_0}{De^{-rT}}N(-d_1)\big)$. Csak a kvázi-tőkeáttételtől ($De^{-rT}/V_0$), a volatilitástól és a lejárattól függ.</p>
<p><b>7. Várható veszteség és megtérülés.</b> A hitel ígért jelenértéke $De^{-rT}$, a valódi értéke $B_0$; a különbség a put értéke, a (kockázatsemleges) várható veszteség jelenértéke. Az arányos várható veszteség osztva a PD-vel a veszteségráta; a megtérülés $1$ mínusz ez.</p>
</details>

<h3>A Merton-modell feltevései, és miért kellenek</h3>
<p>A jegyzet (Crouhy, Galai és Mark nyomán) öt feltételt sorol fel ahhoz, hogy a Black–Scholes-képlet így alkalmazható legyen; ezekhez jön még a tőkeszerkezet egyszerűsítése.</p>
<div class="assume">
<p><b>1. Az eszközérték geometriai Brown-mozgást követ.</b> Ettől lesz a lejáratkori eszközérték lognormális, és ettől van zárt képlet a részvényre, a hitelre és a csődvalószínűségre. A valóságban az eszközérték ugrálhat (egy vesztes per, egy csalás kiderülése), ezért a modell rövid távon alábecsüli a csőd esélyét: folytonos pályán a csőd nem jöhet „hirtelen”.</p>
<p><b>2. Az eszközérték alakulása független a tőkeszerkezettől, a hitelállomány nagyságától (Modigliani–Miller).</b> Ez kell ahhoz, hogy az eszközértéket alaptermékként kezeljük, amelyre a részvény és a hitel két „származtatott termék”. A jegyzet szerint már ez is problémás: egy nagyon eladósodott cégnél a tőkeszerkezet hat a működésre (drágább finanszírozás, elpártoló vevők és beszállítók).</p>
<p><b>3. Léteznek az eszközöket megtestesítő, kereskedett értékpapírok.</b> Az opcióárazás azon alapul, hogy az alaptermékkel kereskedve az opció lefedezhető. A jegyzet szerint ez a leginkább irreális feltevés: az eszközöknek még a piaci értéke sem állapítható meg pontosan, nemhogy kereskednének velük. Ezért kell $V_0$-t és $\sigma_V$-t a részvényárból visszaszámolni.</p>
<p><b>4. Nincsenek tranzakciós költségek, folyamatos a kereskedés.</b> Ez a Black–Scholes-féle fedezési érvelés feltétele. A valóságban a csődnek jelentős költségei vannak (jogi, felszámolási költség, értékvesztés), így a hitelezők kevesebbet kapnak, mint $V_T$.</p>
<p><b>5. A kockázatmentes kamatláb állandó.</b> Egyszerűsíti a diszkontálást. Hosszú lejáratnál a kamatkockázat is számít, és a kamatok a vállalat eszközértékével is összefügghetnek.</p>
<p><b>6. Az adósság egyetlen, T-ben lejáró zérókupon kötvény, és csőd csak a lejáratkor lehet.</b> Ettől lesz a részvény európai opció. Valójában a cégnek sok, különböző lejáratú, kamatozó adóssága van, és a lejárat előtt is csődbe mehet. A KMV ezért egyetlen „csődpontba” sűríti az adósságot, a Black–Cox-modell pedig lejárat előtti csődküszöböt használ.</p>
</div>
</section>

<section class="sec" id="t10-merleg">
<h2><span class="num">1</span>A vállalat mérlege opciókként</h2>
<p>Az előadás összefoglalása: <b>tőkeáttételes vállalat részvénye = call opció</b>, <b>kockázatos kötvény = PV(D) − put opció</b>, ahol az alaptermék a vállalati eszközérték ($V$), a kötési árfolyam a hitel névértéke ($D$), a lejárat a hitel lejárata ($T$). A jegyzet hozzáteszi: mivel osztalékfizetés nélkül a vételi opciót lejárat előtt sosem érdemes lehívni, a részvényeseknek mindig megéri kivárni a hitelek lejáratát, és sosem érdemes őket korábban visszafizetni.</p>
<div class="deal" data-deal="cf"></div>
<p>Az alábbi ábra bal oldalán a lejáratkori kifizetéseket látod az eszközérték függvényében: a részvényeseké a „hokiütő” alakú call, a hitelezőké a $D$-nél levágott vonal. A jobb oldalon a lejáratkori eszközérték eloszlása: a $D$ alatti, színezett terület a csőd valószínűsége. Növeld a volatilitást: a részvény (az opció) többet ér, a hitel kevesebbet, mert a részvényesek a felfelé mozgásból profitálnak, a lefelé mozgás kárát pedig a hitelezőkre hárítják.</p>
<div class="viz" id="viz-pay"></div>
<div class="deal" data-deal="gar"></div>
</section>

<section class="sec" id="t10-arazas">
<h2><span class="num">2</span>Részvény, hitel és hitelfelár</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Saját tőke (call)</span>$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2)$$<p>Az eszközértéktől, az adósságtól, az eszközvolatilitástól, a lejárattól és a kockázatmentes kamattól függ, pontosan úgy, mint egy részvényopció.</p></div>
  <div class="fcard"><span class="flabel">Hitel (kötvény − put)</span>$$B_0 = De^{-rT} - \big[De^{-rT}N(-d_2) - V_0 N(-d_1)\big]$$<p>A szögletes zárójelben az eladási opció értéke: a hitelezők által „kiírt” csődvédelem. Ez a hitelkockázat ára.</p></div>
  <div class="fcard"><span class="flabel">Hitelfelár</span>$$s = -\frac{1}{T}\ln\frac{B_0}{D} - r$$<p>A kockázatos kötvény hozama mínusz a kockázatmentes. Nagyobb tőkeáttétel és volatilitás nagyobb felárat jelent.</p></div>
</div>
<p>A Merton-modell egy jellegzetes, vitatott előrejelzése a felárgörbe alakja. Mivel az eszközérték folytonosan mozog, egy nem túl eladósodott cég nagyon rövid távon gyakorlatilag nem mehet csődbe, ezért a rövid lejáratú felár közel nulla. A valóságban viszont a rövid lejáratú felárak is pozitívak (hirtelen csődök, információs hiányosság), ezért a modell rövid távon alábecsüli a felárat. Erősen eladósodott cégnél a görbe púpos vagy csökkenő: ha túléli a közeljövőt, valószínűleg megerősödik.</p>
<div class="viz" id="viz-spread"></div>
</section>

<section class="sec" id="t10-kalib">
<h2><span class="num">3</span>Kalibráció: az eszközérték és -volatilitás a tőzsdei adatokból</h2>
<p>Az eszközérték ($V_0$) és volatilitása ($\sigma_V$) nem figyelhető meg, a saját tőke piaci értéke ($E_0$) és volatilitása ($\sigma_E$) viszont igen. A jegyzet hasonlata: olyan ez, mintha a piacon csak az opció hozamát és szórását látnánk, és abból akarnánk visszaszámolni az alaptermékét. Két egyenletünk van két ismeretlenre:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(1) Opcióárazás</span>$$E_0 = V_0 N(d_1) - De^{-rT}N(d_2)$$<p>A megfigyelt piaci kapitalizációnak meg kell egyeznie a call értékével.</p></div>
  <div class="fcard"><span class="flabel">(2) Itô-lemma</span>$$\sigma_E E_0 = N(d_1)\,\sigma_V V_0$$<p>A megfigyelt részvényvolatilitásnak meg kell egyeznie azzal, amit a call az eszközvolatilitásból „örököl” (delta × tőkeáttétel).</p></div>
  <div class="fcard"><span class="flabel">Megoldás</span>$$(V_0, \sigma_V) \Rightarrow d_2 \Rightarrow \text{PD} = N(-d_2)$$<p>Nemlineáris egyenletrendszer: Hull szerint Excel Solverrel (a két egyenlet négyzetes hibájának minimalizálásával), itt iterációval oldjuk meg.</p></div>
</div>
<p>Hull 17.4. példája (az előadás is ezt használja): a saját tőke 3 millió dollár, volatilitása 80%, az egy év múlva fizetendő adósság 10 millió, a kockázatmentes kamat 5%. A megoldás $V_0 = 12{,}40$ és $\sigma_V = 21{,}23\%$, $d_2 = 1{,}1408$, a csődvalószínűség $N(-d_2) = 12{,}7\%$. A hitel piaci értéke $12{,}40 - 3 = 9{,}40$, az ígért kifizetés jelenértéke $10e^{-0{,}05} = 9{,}51$, a várható veszteség kb. 1,2%. Az alábbi ábrán a két egyenlet egy-egy görbe a $(\sigma_V, V_0)$ síkon; a metszéspontjuk a megoldás.</p>
<div class="viz" id="viz-solve"></div>
</section>

<section class="sec" id="t10-dd">
<h2><span class="num">4</span>Távolság a csődtől (DD) és várható nemfizetési gyakoriság (EDF)</h2>
<p>Az előadás definíciója: a <b>DD</b> (distance to default) azt mutatja meg, hány szórásnyi eszközérték-változás kell ahhoz, hogy $T$ év múlva bekövetkezzen a csőd; az <b>EDF</b> (expected default frequency) a hozzá tartozó csődvalószínűség, $\text{EDF} = 1 - N(\text{DD}) = N(-\text{DD})$. Kockázatsemleges világban ($\mu = r$) $\text{DD} = d_2$ és $\text{EDF} = N(-d_2)$; Hull is így definiálja, és a 17.4. példában az egyéves DD 1,14 szórás.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">DD a Merton-modellben</span>$$\text{DD} = \frac{\ln(V_0/D) + (\mu - \sigma_V^2/2)T}{\sigma_V\sqrt{T}}$$<p>A várható log-eszközérték és a log-adósság távolsága, a lejáratig várható szórás egységében. Valós világban $\mu$, kockázatsemlegesben $r$ áll benne.</p></div>
  <div class="fcard"><span class="flabel">DD a KMV-ben</span>$$\text{DD} = \frac{V_0 - \text{DP}}{\sigma_V V_0}$$<p>A jegyzet szerint ez a Merton-DD egyszerű közelítése: az eszközérték és a csődpont különbsége, az eszközérték egy éves szórásában mérve. A csődpont $\text{DP} = $ rövid lejáratú adósság $+ \,0{,}5\,\cdot$ hosszú lejáratú adósság.</p></div>
  <div class="fcard"><span class="flabel">EDF</span>$$\text{EDF} = N(-\text{DD}) \;\;\text{(elmélet)}, \qquad \text{EDF} = g(\text{DD}) \;\;\text{(KMV)}$$<p>A KMV a DD és a tényleges csődgyakoriság kapcsolatát ($g$) empirikusan, a csődadatbázisából becsli: megnézi, hogy a hasonló DD-jű cégek közül hány ment ténylegesen csődbe egy éven belül.</p></div>
</div>
<p><b>Miért a csődpont a rövid adósság plusz a hosszú fele?</b> A KMV tapasztalata szerint a cégek többsége nem akkor megy csődbe, amikor az eszközei a teljes adósság alá esnek, hanem valahol a rövid lejáratú és a teljes adósság között: a rövid lejáratú adósságot most kell fizetni, a hosszú lejáratút még át lehet ütemezni, refinanszírozni. A jegyzet szerint a KMV-modell legfontosabb eleme nem a Merton-modell továbbfejlesztése, hanem a nagy, folyamatosan karbantartott nemfizetési adatbázis, amely alapján a modell empirikusan tesztelhető és kalibrálható.</p>
<div class="viz" id="viz-dd"></div>
<p><b>Valós és kockázatsemleges PD.</b> Hull 17.8.2 szerint a Merton-modell meg is magyarázza, miért nagyobb a kockázatsemleges PD a valósnál (9. tétel): kockázatsemleges világban az eszközérték várható növekedése a kockázatmentes kamat, a valóságban ennél nagyobb (a kockázati prémium miatt). Így annak valószínűsége, hogy az eszközérték az adósság alá esik, kockázatsemleges világban nagyobb.</p>
</section>

<section class="sec" id="t10-sim">
<h2><span class="num">5</span>Szimuláció: eszközérték-pályák és csődök</h2>
<p>A képletek mögött egyszerű kép van: az eszközérték véletlenszerűen bolyong, és lejáratkor vagy az adósság felett van, vagy alatta. Az alábbi szimuláció sok pályát rajzol a valós várható hozammal ($\mu$); a csődbe jutó pályák piros színűek. A nagy mintás csődarány jól közelíti az elméleti $N(-\text{DD})$-t. A szaggatott vonal a Black–Cox-féle bővítést mutatja: ha a csőd már akkor bekövetkezik, amikor a pálya lejárat előtt átlépi az adósságot, a csődvalószínűség nagyobb.</p>
<div class="viz" id="viz-sim"></div>
</section>

<section class="sec" id="t10-kmv">
<h2><span class="num">6</span>A KMV-modell</h2>
<p>A jegyzet szerint a KMV a Merton-modell gyakorlatban is alkalmazható megfelelője. A kulcsváltozó az EDF, az egy éven belüli nemfizetés vállalatspecifikus becsült valószínűsége. Ezzel a KMV <b>szembeszáll a minősítésalapú becsléssel</b>: ott azt tesszük fel, hogy az azonos minősítésű vállalatok csődvalószínűsége azonos, és hogy az aktuális nemfizetési ráta megegyezik a historikus átlaggal; a KMV-ben minden cégnek saját, naponta változó EDF-je van.</p>
<div class="deal" data-deal="kmv"></div>
<table class="t"><tr><th>Elem</th><th>Merton (1974)</th><th>KMV</th></tr>
<tr><td>Tőkeszerkezet</td><td>egyetlen zérókupon kötvény</td><td>rövid és hosszú lejáratú adósság, elsőbbségi részvény, konvertibilis is</td></tr>
<tr><td>V₀ és σ_V</td><td>két egyenlet megoldása</td><td>iteratív eljárás a részvényárak idősorán (a $\sigma_V$ becslését addig finomítják, amíg a visszaszámolt eszközhozamok szórása vele egyezik)</td></tr>
<tr><td>Csődküszöb</td><td>a hitel névértéke, D</td><td>csődpont: rövid lejáratú adósság + a hosszú lejáratú fele</td></tr>
<tr><td>Távolság</td><td>$d_2$ (vagy a valós $\mu$-vel)</td><td>$(V_0 - \text{DP})/(\sigma_V V_0)$</td></tr>
<tr><td>Valószínűség</td><td>$N(-d_2)$, normális eloszlás</td><td>empirikus leképezés a csődadatbázisból</td></tr>
<tr><td>Kimenet</td><td>kockázatsemleges PD, árazás</td><td>valós PD (EDF), egy évre és hosszabbra is</td></tr></table>
<p>Hull 17.8.1 szerint a Merton-modell és bővítései jól <b>rangsorolnak</b>: a nagyobb modell-PD-jű cégek valóban gyakrabban mennek csődbe. Ezért elég egy monoton transzformációt becsülni, amely a modell kimenetét valós (vagy kockázatsemleges) PD-vé alakítja. Ezt teszi a Moody's KMV és a Kamakura is; a kalibráció mögötti feltevés, hogy a kockázatsemleges, a valós és a modell szerinti PD-k sorrendje ugyanaz.</p>
</section>

<section class="sec" id="t10-gyakorlat">
<h2><span class="num">7</span>A modell alkalmazása a gyakorlatban</h2>
<div class="tiles">
  <div class="tile t1"><strong>Korai figyelmeztetés</strong><p>Az EDF naponta frissül, így hónapokkal a leminősítések előtt jelezheti a romlást. A bankok figyelőlistákat vezetnek: ha egy ügyfél EDF-je meredeken nő, felülvizsgálják a limitjét.</p></div>
  <div class="tile t2"><strong>Árazás és limitek</strong><p>A hitel kamatfelára a várható veszteséget fedezze: $\text{EDF}\cdot\text{LGD}$. A partnerlimitek, a fedezeti követelmények és a CDS-kereskedés is használja.</p></div>
  <div class="tile t3"><strong>Portfóliómodell és validáció</strong><p>Az eszközhozamok korrelációjával portfólió-szintű hitel-VaR számolható (11. tétel). A bankok a belső minősítésük (IRB-PD) ellenőrzésére is használják az EDF-et.</p></div>
</div>
<h3>Hogyan számol egy elemző EDF-et egy tőzsdei cégre?</h3>
<ol class="steps">
  <li><span class="who">Elemző, adatszolgáltató</span><b>Adatgyűjtés.</b> A részvényárfolyam és a darabszám (kapitalizáció), a részvényhozamok idősora (volatilitás), a legutóbbi negyedéves jelentésből a rövid és hosszú lejáratú kötelezettségek, a kockázatmentes kamat.</li>
  <li><span class="who">Modell</span><b>Eszközérték és volatilitás.</b> A két Merton-egyenlet (vagy a KMV iteratív eljárása) megoldása: $V_0$ és $\sigma_V$. A részvényárfolyam minden napi mozgása új eszközértéket ad.</li>
  <li><span class="who">Modell</span><b>Csődpont.</b> $\text{DP} = $ rövid lejáratú adósság $+ 0{,}5\,\cdot$ hosszú lejáratú adósság, az egy éves időtávra.</li>
  <li><span class="who">Modell</span><b>Távolság a csődtől.</b> $\text{DD} = (V_0 - \text{DP})/(\sigma_V V_0)$: hány szórásnyi eszközérték-csökkenés vezetne csődhöz.</li>
  <li><span class="who">Modell, adatbázis</span><b>EDF.</b> A DD-t a csődadatbázis alapján tényleges csődgyakorisággá alakítják: a hasonló DD-jű cégek egy éven belüli csődaránya.</li>
  <li><span class="who">Hitelkockázat-kezelés</span><b>Döntés.</b> Az EDF-et összevetik a minősítéssel és a CDS-felárral (9. tétel), és felhasználják a limit, az ár és a fedezet meghatározásában. A Deutsche Bank-példában 2016-ban az EDF meredek emelkedése és a csődpont közelsége volt a figyelmeztető jel.</li>
</ol>
<p>Nem tőzsdei cégekre a modell közvetlenül nem alkalmazható, mert nincs részvényár. Erre a KMV-ből számviteli adatokra épülő statisztikai változat készült, a bankok pedig saját scoring-modelleket használnak (9. tétel). Bharath és Shumway (2008) kimutatta, hogy egy egyszerűsített („naiv”) Merton-DD, amely az egyenletrendszert nem is oldja meg, csak közelítő képletet használ, majdnem ugyanolyan jól jelez előre: a modell ereje főleg a funkcionális formában (tőkeáttétel, volatilitás, időtáv) van.</p>
</section>

<section class="sec" id="t10-korlat">
<h2><span class="num">8</span>Erősségek és korlátok</h2>
<table class="t"><tr><th>Erősség</th><th>Korlát</th></tr>
<tr><td>Közgazdasági magyarázat: a csőd oka a tőkeáttétel és a volatilitás.</td><td>Az eszközérték nem figyelhető meg; a kalibráció a részvénypiac hatékonyságán múlik (buborék, pánik idején torz).</td></tr>
<tr><td>Piaci adatokból, naponta frissül, előretekintő.</td><td>Csak tőzsdei cégekre alkalmazható közvetlenül.</td></tr>
<tr><td>Egységes keret a részvény, a hitel és a felár árazására.</td><td>Rövid lejáratú felárakat alábecsüli (folytonos pálya, nincs ugrás).</td></tr>
<tr><td>Jó rangsorolás, a KMV-kalibrációval jó valós PD.</td><td>Egyszerűsített tőkeszerkezet, csőd csak lejáratkor; csődköltségek, kamatkockázat hiányzik.</td></tr>
<tr><td>Megmagyarázza a valós és kockázatsemleges PD különbségét.</td><td>Normális eloszlás: vékony farok, a közös csődöket (korrelációt) csak az eszközhozamok korrelációja kezeli.</td></tr></table>
</section>

<section class="sec" id="t10-hibak">
<h2><span class="num">9</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A részvény volatilitása az eszközök volatilitása.</b><p class="ok">✓ $\sigma_E E_0 = N(d_1)\sigma_V V_0$, így $\sigma_V = \sigma_E E_0/(N(d_1)V_0)$, jóval kisebb (Hull példájában 80% helyett 21,23%).</p></div>
  <div class="bad"><b>✗ Az eszközérték a mérleg szerinti eszközök könyv szerinti értéke.</b><p class="ok">✓ A piaci érték, amely nem figyelhető meg: a részvényárból számoljuk vissza.</p></div>
  <div class="bad"><b>✗ A hitelezők pozíciója egy vett put.</b><p class="ok">✓ Kockázatmentes kötvény és egy <b>kiírt</b> put: ők viselik a lefelé mozgás kockázatát. A vett put (garancia, CDS) teszi kockázatmentessé a pozíciójukat.</p></div>
  <div class="bad"><b>✗ N(−d₂) a tényleges csődvalószínűség.</b><p class="ok">✓ Kockázatsemleges PD (mert $\mu = r$). A valós PD-hez a valós várható eszközhozam kell, vagy a KMV-féle empirikus leképezés.</p></div>
  <div class="bad"><b>✗ Nagyobb volatilitás a részvényeseknek rossz.</b><p class="ok">✓ A részvény call opció, nagyobb volatilitásnál többet ér: a részvényesek a kockázatvállalásból profitálnak a hitelezők kárára (eszközhelyettesítési probléma). Ezért vannak kovenánsok a hitelszerződésekben.</p></div>
  <div class="bad"><b>✗ A KMV-ben a csődpont a teljes adósság.</b><p class="ok">✓ A rövid lejáratú adósság plusz a hosszú lejáratú fele; empirikus tapasztalat alapján.</p></div>
</div>
</section>

<section class="sec" id="t10-quiz">
<h2><span class="num">10</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel a részvényesek és a hitelezők lejáratkori kifizetését, és mondd meg, milyen opciónak felelnek meg!</summary>
<div class="ans">$E_T = \max(V_T - D, 0)$: vételi opció az eszközökre, kötési ár $D$. $B_T = \min(V_T, D) = D - \max(D - V_T, 0)$: kockázatmentes zérókupon mínusz egy eladási opció.</div></details>
<details><summary>Hull 17.4. példája: E₀ = 3, σE = 80%, D = 10, r = 5%, T = 1. Mi a V₀, σV, PD, a hitel értéke és a várható veszteség?</summary>
<div class="ans">$V_0 = 12{,}40$, $\sigma_V = 21{,}23\%$, $d_2 = 1{,}1408$, $\text{PD} = N(-1{,}1408) = 12{,}7\%$. Hitel: $12{,}40 - 3 = 9{,}40$, ígért jelenérték $9{,}51$, várható veszteség $(9{,}51 - 9{,}40)/9{,}51 \approx 1{,}2\%$, így a veszteségráta kb. $1{,}2/12{,}7 \approx 9{,}7\%$, a megtérülés kb. 90% (az előadás kerekítve 91%-ot ír).</div></details>
<details><summary>Egy cég eszközértéke 100, eszközvolatilitása 20%, rövid lejáratú adóssága 50, hosszú lejáratú adóssága 40. Mennyi a KMV-féle DD, és mennyi az elméleti EDF?</summary>
<div class="ans">$\text{DP} = 50 + 0{,}5\cdot 40 = 70$, $\text{DD} = (100 - 70)/(0{,}2\cdot 100) = 1{,}5$, elméleti $\text{EDF} = N(-1{,}5) = 6{,}7\%$. A KMV a valódi EDF-et adatbázisból rendelné a DD-hez.</div></details>
<details><summary>Miért nagyobb a kockázatsemleges PD a valósnál a Merton-modell szerint?</summary>
<div class="ans">Kockázatsemleges világban az eszközök várható hozama $r$, a valóságban $\mu > r$ (kockázati prémium). Kisebb várható növekedés mellett nagyobb az esély, hogy az eszközérték lejáratkor az adósság alá esik.</div></details>
<details><summary>Mit mond a jegyzet a Merton-modell feltételei közül a leginkább irreálisról?</summary>
<div class="ans">Hogy léteznek az eszközöket megtestesítő, kereskedett értékpapírok: az eszközök piaci értéke sem állapítható meg pontosan, nemhogy kereskednének velük. Ezért kell $V$-t és $\sigma_V$-t a részvényárból és -volatilitásból visszaszámolni.</div></details>
<details><summary>Miben különbözik a KMV-féle EDF a minősítésalapú PD-től?</summary>
<div class="ans">Vállalatspecifikus és naponta változik (a részvényárral), míg a minősítésalapú PD az azonos minősítésű cégekre azonos, és a historikus átlagot feltételezi aktuálisnak. Az EDF-et egy csődadatbázisból kalibrálják a DD függvényében.</div></details>
<details><summary>Miért közel nulla a Merton-modellben egy mérsékelten eladósodott cég rövid lejáratú felára, és miért probléma ez?</summary>
<div class="ans">Mert az eszközérték folytonos pályán mozog: rövid idő alatt nem tud messzire jutni, így a csőd valószínűsége rövid távon elhanyagolható. A valóságban a rövid felárak pozitívak (hirtelen csődök, csalás, információs hiány), ezért a modell itt alábecsül; az ugrásos és az aktuáriusi (intenzitás-) modellek ezt kezelik.</div></details>
</div>
</section>
`;

  // ---------- 1. Kifizetések és eszközérték-eloszlás ----------
  function vizPay(root) {
    const f = frame(root, 'Merton-modell: lejáratkori kifizetések és a csőd valószínűsége', 'Bal: a részvényesek (call) és a hitelezők (D − put) kifizetése a lejáratkori eszközérték függvényében. Jobb: a lejáratkori eszközérték eloszlása; a D alatti terület a csőd.');
    const v0 = slider(f.ctr, { label: 'Eszközérték V₀', min: 40, max: 200, step: 1, value: 100, format: n0 }, upd);
    const dd = slider(f.ctr, { label: 'Adósság névértéke D', min: 10, max: 160, step: 1, value: 80, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Eszközvolatilitás σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const tt = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.25, max: 10, step: 0.25, value: 1, format: n2 }, upd);
    const mu = slider(f.ctr, { label: 'Várható eszközhozam μ', min: 0, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes kamat r', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const V0 = v0.value, D = dd.value, s = sv.value, T = tt.value, m = mu.value, r = ir.value, b = bsm(V0, s, D, r, T);
      const ddP = (Math.log(V0 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T)), pdP = N(-ddP), pdQ = N(-b.d2), spread = -Math.log(b.B / D) / T - r;
      const xm = Math.max(V0, D) * 2.2, xs = []; for (let i = 0; i <= 240; i++) xs.push(xm * i / 240);
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Lejáratkori eszközérték V_T', format: n0 }, y: { domain: [0, xm], label: 'Kifizetés', format: n0 },
        legend: [{ label: 'Részvényes: max(V_T − D, 0)', color: C1 }, { label: 'Hitelező: min(V_T, D)', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1, dash: '3 4', name: 'V_T', hover: false }, { type: 'line', data: xs.map(x => [x, Math.max(x - D, 0)]), color: C1, width: 2.6, name: 'Részvényes' },
          { type: 'line', data: xs.map(x => [x, Math.min(x, D)]), color: C2, width: 2.6, name: 'Hitelező' }, { type: 'vline', value: D, color: C4, dash: '6 4' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>V_T = ${n1(p[0])}: ${n1(p[1])}`,
      });
      const dens = xs.slice(1).map(x => [x, lnDens(x, V0, m, s, T)]), dq = xs.slice(1).map(x => [x, lnDens(x, V0, r, s, T)]), ymax = Math.max(...dens.map(p => p[1]), ...dq.map(p => p[1])) * 1.12;
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Lejáratkori eszközérték V_T', format: n0 }, y: { domain: [0, ymax], label: 'Sűrűség', format: v => n3(v) },
        legend: [{ label: 'Valós (μ)', color: C3 }, { label: 'Kockázatsemleges (r)', color: MUTED }, { label: 'Csőd: V_T < D', color: C2 }],
        series: [{ type: 'area', data: dens.filter(p => p[0] <= D), color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: dq, color: MUTED, width: 1.6, dash: '5 4', name: 'Kockázatsemleges' },
          { type: 'line', data: dens, color: C3, width: 2.4, name: 'Valós' }, { type: 'vline', value: D, color: C4, dash: '6 4' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>V_T = ${n1(p[0])}<br>sűrűség ${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>E₀ = <b>${n2(b.E)}</b></span><span>B₀ = <b>${n2(b.B)}</b></span><span>Put = ${n2(b.put)}</span><span>PD valós: <b>${p2(pdP)}</b></span><span>PD kockázatsemleges: <b>${p2(pdQ)}</b></span><span>Felár: <b>${n0(spread * 1e4)} bp</b></span>`;
      explain(f.calc, null, [
        ['<b>Az opcióárazás paraméterei</b>:', String.raw`d_1 = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(r, 3)} + ${F(s, 2)}^2/2)\cdot ${F(T, 2)}}{${F(s, 2)}\sqrt{${F(T, 2)}}} = ${F(b.d1, 4)}, \qquad d_2 = ${F(b.d1, 4)} - ${F(s * Math.sqrt(T), 4)} = ${F(b.d2, 4)}`],
        ['<b>A saját tőke értéke</b> (call):', String.raw`E_0 = ${F(V0, 0)}\cdot N(${F(b.d1, 3)}) - ${F(D, 0)}e^{-${F(r, 3)}\cdot ${F(T, 2)}}N(${F(b.d2, 3)}) = ${F(V0 * N(b.d1), 3)} - ${F(D * Math.exp(-r * T) * N(b.d2), 3)} = ${F(b.E, 3)}`],
        ['<b>A hitel értéke</b> (kockázatmentes kötvény mínusz put), és a felár:', String.raw`B_0 = ${F(D * Math.exp(-r * T), 3)} - ${F(b.put, 3)} = ${F(b.B, 3)}, \qquad s = -\frac{1}{${F(T, 2)}}\ln\frac{${F(b.B, 3)}}{${F(D, 0)}} - ${F(r, 3)} = ${F(spread * 1e4, 1)} \text{ bp}`],
        ['<b>Kockázatsemleges PD</b> (az opció nem hívódik le):', String.raw`N(-d_2) = N(${F(-b.d2, 4)}) = ${Pc(pdQ, 2)}`],
        ['<b>Valós PD</b> a várható eszközhozammal (\\(\\mu\\) az \\(r\\) helyett):', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 2)}}{${F(s * Math.sqrt(T), 4)}} = ${F(ddP, 4)}, \qquad N(-\text{DD}) = ${Pc(pdP, 2)}`],
        [`${m > r ? 'Mivel μ > r, a valós PD kisebb a kockázatsemlegesnél.' : m < r ? 'Itt μ < r, ezért kivételesen a valós PD a nagyobb.' : 'μ = r esetén a kettő egyenlő.'} Ellenőrzés: \\(E_0 + B_0 = ${F(b.E + b.B, 2)} = V_0\\).`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Felárgörbe ----------
  function vizSpread(root) {
    const f = frame(root, 'A Merton-modell hitelfelár- és PD-görbéje', 'V₀ = 100, a lejárat függvényében. Bal: hitelfelár (bp). Jobb: kumulatív kockázatsemleges és valós PD.');
    const dd = slider(f.ctr, { label: 'Adósság névértéke D (V₀ = 100)', min: 10, max: 150, step: 1, value: 70, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Eszközvolatilitás σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes kamat r', min: 0, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    const mu = slider(f.ctr, { label: 'Várható eszközhozam μ', min: 0, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    function upd() {
      const D = dd.value, s = sv.value, r = ir.value, m = mu.value, Ts = []; for (let i = 1; i <= 200; i++) Ts.push(i * 0.05);
      const sp = Ts.map(T => { const b = bsm(100, s, D, r, T); return [T, Math.max(0, (-Math.log(b.B / D) / T - r) * 1e4)]; });
      const pq = Ts.map(T => [T, N(-bsm(100, s, D, r, T).d2) * 100]), pp = Ts.map(T => [T, N(-(Math.log(100 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T))) * 100]);
      const smax = Math.max(...sp.map(p => p[1]), 5) * 1.12, pmax = Math.max(...pq.map(p => p[1]), ...pp.map(p => p[1]), 1) * 1.1, peak = sp.reduce((a, p) => (p[1] > a[1] ? p : a), [0, 0]);
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 300, autoFit: false, x: { domain: [0, 10], label: 'Lejárat T (év)', format: n0 }, y: { domain: [0, smax], label: 'Hitelfelár (bp)', format: n0 },
        legend: [{ label: 'Felár', color: C1 }], series: [{ type: 'line', data: sp, color: C1, width: 2.6, name: 'Felár' }],
        tooltip: (p) => `T = ${n2(p[0])} év<br>felár ${n0(p[1])} bp`,
      });
      draw(f.plot.children[1], {
        width: 480, height: 300, autoFit: false, x: { domain: [0, 10], label: 'Lejárat T (év)', format: n0 }, y: { domain: [0, pmax], label: 'Kumulatív PD (%)', format: n0 },
        legend: [{ label: 'Kockázatsemleges N(−d₂)', color: C2 }, { label: 'Valós N(−DD)', color: C3 }],
        series: [{ type: 'line', data: pq, color: C2, width: 2.4, name: 'Kockázatsemleges' }, { type: 'line', data: pp, color: C3, width: 2.4, dash: '6 4', name: 'Valós' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>T = ${n2(p[0])}: ${n2(p[1])}%`,
      });
      const b1 = bsm(100, s, D, r, 1), s1 = -Math.log(b1.B / D) - r, s01 = sp[1][1];
      f.out.innerHTML = `<span>Felár 0,1 év: <b>${n0(s01)} bp</b></span><span>1 év: <b>${n0(s1 * 1e4)} bp</b></span><span>10 év: <b>${n0(sp[sp.length - 1][1])} bp</b></span><span>Csúcs: ${n0(peak[1])} bp, ${n1(peak[0])} évnél</span>`;
      const shape = peak[0] < 0.3 ? 'csökkenő: a cég már ma „bajban” van (D közel vagy V₀ fölött), ha túléli a közeljövőt, a helyzete javulhat' : peak[0] > 9.8 ? 'emelkedő: kis tőkeáttételnél a csőd csak hosszú távon válik lehetségessé' : 'púpos: rövid távon a csőd valószínűtlen, közép távon a legnagyobb a kockázat, hosszú távon az eszközök várható növekedése javítja a helyzetet';
      explain(f.calc, null, [
        ['<b>Kvázi-tőkeáttétel</b> 1 évre (az adósság jelenértéke a kockázatmentes kamattal, osztva az eszközértékkel):', String.raw`\frac{De^{-rT}}{V_0} = \frac{${F(D, 0)}\,e^{-${F(r, 3)}}}{100} = ${F(D * Math.exp(-r) / 100, 3)}`],
        ['<b>Egyéves hitel és felár</b>:', String.raw`B_0 = ${F(b1.B, 3)}, \qquad s(1) = -\ln\frac{${F(b1.B, 3)}}{${F(D, 0)}} - ${F(r, 3)} = ${F(s1 * 1e4, 1)} \text{ bp}`],
        [`<b>A görbe alakja</b>: ${shape}. A nagyon rövid (0,1 éves) felár ${n0(s01)} bp: a folytonos eszközérték-pálya miatt a modell rövid távon ${s01 < 10 ? 'szinte nulla felárat ad, ami a valóságban nem így van' : 'is felárat ad, mert a cég már most közel van a csődhöz'}.`, null],
        ['<b>Valós és kockázatsemleges PD</b>: a valós görbe azért van a kockázatsemleges alatt, mert a valós várható eszközhozam (\\(\\mu\\)) nagyobb a kockázatmentesnél; a különbség a lejárattal nő.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Kalibráció ----------
  function vizSolve(root) {
    const f = frame(root, 'Kalibráció: V₀ és σ_V a részvény értékéből és volatilitásából (Hull 17.4)', 'A két egyenlet egy-egy görbe: az (1) opcióárazási egyenletet és a (2) Itô-egyenletet kielégítő (σ_V, V₀) párok. A metszéspont a megoldás.');
    const e0 = slider(f.ctr, { label: 'Saját tőke E₀ (millió $)', min: 0.5, max: 30, step: 0.1, value: 3, format: n1 }, upd);
    const se = slider(f.ctr, { label: 'Részvényvolatilitás σ_E', min: 0.1, max: 1.5, step: 0.01, value: 0.8, format: p0 }, upd);
    const dd = slider(f.ctr, { label: 'Adósság D (millió $)', min: 1, max: 40, step: 0.5, value: 10, format: n1 }, upd);
    const ir = slider(f.ctr, { label: 'Kockázatmentes kamat r', min: 0, max: 0.1, step: 0.0025, value: 0.05, format: p2 }, upd);
    const tt = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.5, max: 5, step: 0.5, value: 1, format: n1 }, upd);
    function upd() {
      const E0 = e0.value, sE = se.value, D = dd.value, r = ir.value, T = tt.value, x = solveMerton(E0, sE, D, r, T);
      const lo = Math.max(0.01, x.s * 0.35), hi = Math.min(sE * 1.05, x.s * 2.2), sg = []; for (let i = 0; i <= 80; i++) sg.push(lo + (hi - lo) * i / 80);
      const c1 = sg.map(s => [s * 100, vFromEq1(E0, s, D, r, T)]), c2 = sg.map(s => [s * 100, vFromEq2(E0, sE, s, D, r, T)]);
      const yl = x.V * 0.8, yh = x.V * 1.25;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [lo * 100, hi * 100], label: 'Eszközvolatilitás σ_V (%)', format: n0 }, y: { domain: [yl, yh], label: 'Eszközérték V₀', format: v => n1(v) },
        legend: [{ label: '(1) E₀ = call(V₀, σ_V)', color: C1 }, { label: '(2) σ_E E₀ = N(d₁) σ_V V₀', color: C3 }, { label: 'Megoldás', color: C2, point: true }],
        series: [{ type: 'line', data: c1, color: C1, width: 2.6, name: '(1) opcióárazás' }, { type: 'line', data: c2, color: C3, width: 2.6, name: '(2) Itô' }, { type: 'points', data: [[x.s * 100, x.V]], color: C2, r: 7, name: 'Megoldás' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>σ_V = ${n1(p[0])}%<br>V₀ = ${n2(p[1])}`,
      });
      const pv = D * Math.exp(-r * T), Bv = x.V - E0, el = (pv - Bv) / pv, pd = N(-x.d2), sp = -Math.log(Bv / D) / T - r;
      f.out.innerHTML = `<span>V₀ = <b>${n2(x.V)}</b></span><span>σ_V = <b>${p2(x.s)}</b></span><span>d₂ = DD = <b>${n3(x.d2)}</b></span><span>PD = N(−d₂) = <b>${p1(pd)}</b></span><span>Hitel: ${n2(Bv)} (ígért PV ${n2(pv)})</span><span>Felár: ${n0(sp * 1e4)} bp</span>`;
      const it = x.it;
      explain(f.calc, null, [
        ['<b>Kiindulás</b>: első tippként az eszközérték a saját tőke plusz az adósság jelenértéke, a volatilitás pedig a részvényvolatilitás a tőkeáttétellel arányosítva:', String.raw`V^{(0)} \approx ${F(E0, 2)} + ${F(pv, 3)} = ${F(E0 + pv, 3)}, \qquad \sigma_V^{(0)} = ${F(sE, 2)}\cdot\frac{${F(E0, 2)}}{${F(E0 + pv, 3)}} = ${Pc(it[0][1], 2)}`],
        ['<b>Iteráció</b>: adott \\(\\sigma_V\\) mellett az (1) egyenletből \\(V_0\\), majd a (2) egyenletből új \\(\\sigma_V = \\sigma_E E_0 / (N(d_1) V_0)\\); ismételjük, amíg nem változik:', String.raw`\begin{aligned}` + it.slice(0, 3).map((q, i) => String.raw`&${i + 1}.\ \text{kör: } V_0 = ${F(q[0], 3)},\ \sigma_V: ${Pc(q[1], 2)} \to ${Pc(q[2], 2)}`).join(String.raw`\\ `) + String.raw`\end{aligned}`],
        ['<b>Megoldás</b> és a két egyenlet ellenőrzése:', String.raw`\begin{aligned} &V_0 = ${F(x.V, 3)},\ \sigma_V = ${Pc(x.s, 2)}: \\ &(1)\;\; ${F(x.V, 3)}N(${F(x.d1, 4)}) - ${F(pv, 3)}N(${F(x.d2, 4)}) = ${F(x.E, 3)} = E_0 \\ &(2)\;\; N(${F(x.d1, 4)})\cdot ${F(x.s, 4)}\cdot ${F(x.V, 3)} = ${F(N(x.d1) * x.s * x.V, 3)} = ${F(sE, 2)}\cdot ${F(E0, 2)} \end{aligned}`],
        ['<b>Csődvalószínűség</b> (kockázatsemleges) és távolság a csődtől:', String.raw`d_2 = ${F(x.d2, 4)}, \qquad \text{PD} = N(-${F(x.d2, 4)}) = ${Pc(pd, 2)}`],
        ['<b>A hitel értéke és a várható veszteség</b>:', String.raw`B_0 = V_0 - E_0 = ${F(Bv, 3)}, \quad De^{-rT} = ${F(pv, 3)}, \quad \frac{${F(pv, 3)} - ${F(Bv, 3)}}{${F(pv, 3)}} = ${Pc(el, 2)}`],
        ['<b>Veszteségráta és megtérülés</b> (várható veszteség / PD):', String.raw`\text{LGD} \approx \frac{${Pc(el, 2)}}{${Pc(pd, 2)}} = ${Pc(el / pd, 1)}, \qquad R \approx ${Pc(1 - el / pd, 1)}`],
        [`Az eszközvolatilitás (${p1(x.s)}) jóval kisebb a részvényvolatilitásnál (${p0(sE)}): a tőkeáttétel felnagyítja az eszközök ingadozását. Hull eredménye: V₀ = 12,40, σ_V = 21,23%, PD = 12,7%, a hitel 9,40, a várható veszteség kb. 1,2%.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. DD és EDF ----------
  function vizDD(root) {
    const f = frame(root, 'Távolság a csődtől és EDF (KMV-logika)', 'Bal: az eszközérték egy év múlva várható eloszlása és a csődpont; a kettő távolsága szórásban a DD. Jobb: az elméleti EDF = N(−DD) logaritmikus skálán.');
    const v0 = slider(f.ctr, { label: 'Eszközérték V₀', min: 50, max: 300, step: 1, value: 100, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Eszközvolatilitás σ_V', min: 0.03, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const st = slider(f.ctr, { label: 'Rövid lejáratú adósság', min: 0, max: 150, step: 1, value: 50, format: n0 }, upd);
    const lt = slider(f.ctr, { label: 'Hosszú lejáratú adósság', min: 0, max: 150, step: 1, value: 40, format: n0 }, upd);
    const mu = slider(f.ctr, { label: 'Várható eszközhozam μ', min: 0, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    function upd() {
      const V0 = v0.value, s = sv.value, DP = Math.max(st.value + 0.5 * lt.value, 0.01), m = mu.value;
      const ddK = (V0 - DP) / (s * V0), ddM = (Math.log(V0 / DP) + (m - s * s / 2)) / s, eK = N(-ddK), eM = N(-ddM), EV = V0 * Math.exp(m);
      const xm = Math.max(V0 * (1 + 4 * s), DP * 1.3), xs = []; for (let i = 1; i <= 300; i++) xs.push(xm * i / 300);
      const dens = xs.map(x => [x, lnDens(x, V0, m, s, 1)]), ym = Math.max(...dens.map(p => p[1])) * 1.15;
      f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
      draw(f.plot.children[0], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, xm], label: 'Eszközérték 1 év múlva', format: n0 }, y: { domain: [0, ym], label: 'Sűrűség', format: v => n3(v) },
        legend: [{ label: 'Eloszlás', color: C3 }, { label: 'Csődpont DP', color: C2 }, { label: 'Várható érték', color: C1 }],
        series: [{ type: 'area', data: dens.filter(p => p[0] <= DP), color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: dens, color: C3, width: 2.4, name: 'Sűrűség' },
          { type: 'vline', value: DP, color: C2, dash: '6 4' }, { type: 'vline', value: EV, color: C1, dash: '6 4' }, { type: 'segment', from: [DP, ym * 0.9], to: [EV, ym * 0.9], color: C4, width: 2.5 }],
        labels: [{ x: (DP + EV) / 2, y: ym * 0.9, text: `DD ≈ ${n2(ddM)} szórás`, dy: -10 }],
        tooltip: (p) => `V = ${n1(p[0])}<br>sűrűség ${n3(p[1])}`,
      });
      const dg = []; for (let i = 0; i <= 120; i++) { const d = i / 20; dg.push([d, Math.log10(Math.max(N(-d), 1e-9) * 100)]); }
      const lg = v => Math.log10(Math.max(v, 1e-9) * 100);
      draw(f.plot.children[1], {
        width: 480, height: 320, autoFit: false, x: { domain: [0, 6], label: 'Távolság a csődtől (DD)', format: n0 }, y: { domain: [-6, 2.1], label: 'EDF (%, log skála)', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? (v >= 0 ? n0(Math.pow(10, v)) : String(Math.pow(10, v).toFixed(-v)).replace('.', ',')) : '') },
        legend: [{ label: 'N(−DD)', color: C1 }, { label: 'KMV-féle DD', color: C4, point: true }, { label: 'Merton-féle DD', color: C3, point: true }],
        series: [{ type: 'line', data: dg, color: C1, width: 2.4, name: 'N(−DD)' }, { type: 'points', data: ddK >= 0 && ddK <= 6 ? [[ddK, lg(eK)]] : [], color: C4, r: 6, name: 'KMV' },
          { type: 'points', data: ddM >= 0 && ddM <= 6 ? [[ddM, lg(eM)]] : [], color: C3, r: 6, name: 'Merton' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>DD = ${n2(p[0])}<br>EDF = ${n3(Math.pow(10, p[1]))}%`,
      });
      f.out.innerHTML = `<span>DP = <b>${n1(DP)}</b></span><span>DD (KMV) = <b>${n2(ddK)}</b></span><span>EDF = N(−DD) = <b>${p3(eK)}</b></span><span>DD (Merton, μ) = ${n2(ddM)}, N(−DD) = ${p3(eM)}</span>`;
      explain(f.calc, null, [
        ['<b>Csődpont</b> (rövid lejáratú adósság plusz a hosszú lejáratú fele):', String.raw`\text{DP} = ${F(st.value, 0)} + 0{,}5\cdot ${F(lt.value, 0)} = ${F(DP, 1)}`],
        ['<b>KMV-féle távolság a csődtől</b>: az eszközérték és a csődpont különbsége, az eszközérték egyéves szórásában:', String.raw`\text{DD} = \frac{${F(V0, 0)} - ${F(DP, 1)}}{${F(s, 2)}\cdot ${F(V0, 0)}} = \frac{${F(V0 - DP, 1)}}{${F(s * V0, 1)}} = ${F(ddK, 3)}`],
        ['<b>Elméleti EDF</b> (normális eloszlással):', String.raw`\text{EDF} = N(-${par(F(ddK, 3))}) = ${Pc(eK, 3)}`],
        ['<b>Merton-féle (logaritmikus) DD</b> a várható eszközhozammal, egy évre:', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(DP, 1)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})}{${F(s, 2)}} = ${F(ddM, 3)}, \qquad N(-\text{DD}) = ${Pc(eM, 3)}`],
        ['A KMV a gyakorlatban nem a normális eloszlásból számol: a csődadatbázisában megnézi, hogy a hasonló DD-jű cégek közül hány ment ténylegesen csődbe egy éven belül. Ez a tapasztalat szerint nagy DD-nél jóval több, mint \\(N(-\\text{DD})\\), mert a valódi eszközhozamok eloszlásának vastagabb a farka.', null],
      ]);
    }
    const par = s => (s.trim().startsWith('-') ? '(' + s + ')' : s);
    upd();
  }

  // ---------- 5. Szimuláció ----------
  function vizSim(root) {
    const f = frame(root, 'Eszközérték-pályák a valós világban', '40 kirajzolt pálya és 4000 szimulált lejáratkori érték alapján. Piros: lejáratkor D alatt (Merton-csőd); szaggatott pálya: lejárat előtt átlépte D-t, de lejáratkor felette van (Black–Cox szerint csőd lenne).');
    let seed = 7;
    const v0 = slider(f.ctr, { label: 'Eszközérték V₀', min: 50, max: 200, step: 1, value: 100, format: n0 }, upd);
    const dd = slider(f.ctr, { label: 'Adósság D', min: 10, max: 150, step: 1, value: 75, format: n0 }, upd);
    const sv = slider(f.ctr, { label: 'Eszközvolatilitás σ_V', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const mu = slider(f.ctr, { label: 'Várható eszközhozam μ', min: -0.1, max: 0.2, step: 0.005, value: 0.06, format: p1 }, upd);
    const tt = slider(f.ctr, { label: 'Lejárat T (év)', min: 0.5, max: 5, step: 0.5, value: 2, format: n1 }, upd);
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új szimuláció'; btn.addEventListener('click', () => { seed += 101; upd(); });
    const box = document.createElement('div'); box.className = 'controls'; box.appendChild(btn); f.ctr.after(box);
    function upd() {
      const V0 = v0.value, D = dd.value, s = sv.value, m = mu.value, T = tt.value, steps = 60, dt = T / steps, g = rng(seed);
      const paths = [], fates = []; let defM = 0, defB = 0; const NS = 4000;
      for (let k = 0; k < NS; k++) {
        let v = V0, hit = false; const pts = k < 40 ? [[0, V0]] : null;
        for (let j = 1; j <= steps; j++) { v *= Math.exp((m - s * s / 2) * dt + s * Math.sqrt(dt) * normal(g)); if (v < D) hit = true; if (pts) pts.push([j * dt, v]); }
        if (v < D) defM++; if (hit) defB++;
        if (pts) { paths.push(pts); fates.push(v < D ? 2 : hit ? 1 : 0); }
      }
      const dd0 = (Math.log(V0 / D) + (m - s * s / 2) * T) / (s * Math.sqrt(T)), pT = N(-dd0);
      const ymax = Math.max(...paths.flat().map(p => p[1]), D) * 1.05, ymin = Math.min(...paths.flat().map(p => p[1]), D) * 0.95;
      draw(f.plot, {
        width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Idő (év)', format: v => n2(v) }, y: { domain: [Math.max(0, ymin), ymax], label: 'Eszközérték', format: n0 },
        legend: [{ label: 'Túlél', color: C1 }, { label: 'Csőd lejáratkor', color: C2 }, { label: 'Csak a küszöbmodellben csőd', color: C4 }, { label: 'Adósság D', color: MUTED }],
        series: paths.map((p, i) => ({ type: 'line', data: p, color: fates[i] === 2 ? C2 : fates[i] === 1 ? C4 : 'color-mix(in srgb, var(--series-1) 55%, transparent)', width: fates[i] ? 1.6 : 1.1, dash: fates[i] === 1 ? '4 3' : '', hover: false }))
          .concat([{ type: 'hline', value: D, color: MUTED, dash: '6 4', width: 1.6 }]),
      });
      f.out.innerHTML = `<span>Szimulált csődarány (Merton): <b>${p2(defM / NS)}</b></span><span>Elméleti N(−DD): <b>${p2(pT)}</b></span><span>Küszöbmodell (Black–Cox): <b>${p2(defB / NS)}</b></span>`;
      explain(f.calc, null, [
        ['<b>Egy lépés</b> a szimulációban (\\(\\Delta t = T/60\\)), \\(Z\\) standard normális:', String.raw`V_{t + \Delta t} = V_t\exp\Big((${F(m, 3)} - \tfrac{1}{2}\cdot ${F(s, 2)}^2)\,${F(dt, 4)} + ${F(s, 2)}\sqrt{${F(dt, 4)}}\,Z\Big)`],
        ['<b>Elméleti csődvalószínűség</b> lejáratkor:', String.raw`\text{DD} = \frac{\ln(${F(V0, 0)}/${F(D, 0)}) + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(s, 2)}\sqrt{${F(T, 1)}}} = ${F(dd0, 3)}, \qquad N(-\text{DD}) = ${Pc(pT, 2)}`],
        [`<b>Szimulált arány</b>: 4000 pályából ${defM} ért lejáratkor D alá: ${p2(defM / NS)}. A szimuláció véletlen hibája kb. \\(\\sqrt{p(1 - p)/4000} = ${F(Math.sqrt(pT * (1 - pT) / NS) * 100, 2)}\\%\\).`, null],
        [`<b>Küszöbmodell</b>: ha a csőd már akkor bekövetkezik, amikor a pálya lejárat előtt bármikor D alá esik, a csődarány ${p2(defB / NS)}, nagyobb a Merton-féle ${p2(defM / NS)}-nál. Valódi cégeknél a hitelszerződések kovenánsai és a lejáró részletek miatt a csőd lejárat előtt is bekövetkezhet, ezért a sima Merton-modell alábecsülhet.`, null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t10'] = {
    glossary: {
      defs: {
        V0: ['Eszközérték (V₀, V_t)', 'A vállalat eszközeinek mai (t időpontbeli) piaci értéke; nem figyelhető meg közvetlenül.'], VT: ['Lejáratkori eszközérték (V_T)', 'Az eszközök értéke a hitel lejáratakor; lognormális eloszlású.'],
        E0: ['Saját tőke (E₀)', 'A saját tőke mai piaci értéke (kapitalizáció); a modellben vételi opció az eszközökre.'], ET: ['Lejáratkori saját tőke (E_T)', 'max(V_T − D, 0).'],
        D: ['Adósság névértéke (D)', 'A hitel lejáratkor visszafizetendő összege (kötési ár).'], B: ['Hitel értéke (B)', 'A kockázatos hitel piaci értéke: kockázatmentes kötvény mínusz put.'],
        sV: ['Eszközvolatilitás (σ_V)', 'Az eszközérték évesített hozamszórása.'], sE: ['Részvényvolatilitás (σ_E)', 'A saját tőke évesített hozamszórása; a tőkeáttétel miatt nagyobb σ_V-nél.'],
        mu: ['Várható eszközhozam (μ)', 'Az eszközérték valós világbeli várható növekedési üteme; kockázatsemleges világban r.'], r: ['Kockázatmentes kamat (r)', 'Folytonos kamatozású kockázatmentes kamatláb.'],
        T: ['Lejárat (T)', 'A hitel lejárata években.'], d1: ['d₁', '[ln(V₀/D) + (r + σ_V²/2)T] / (σ_V√T); N(d₁) a call deltája.'], d2: ['d₂', 'd₁ − σ_V√T; N(d₂) a lehívás (visszafizetés) kockázatsemleges valószínűsége.'],
        N: ['N(·)', 'A standard normális eloszlásfüggvény.'], DD: ['Távolság a csődtől (DD)', 'Hány szórásnyira van az eszközérték a csődponttól.'], EDF: ['EDF', 'Várható nemfizetési gyakoriság: a KMV egyéves PD-becslése.'],
        DP: ['Csődpont (DP)', 'Rövid lejáratú adósság + 0,5 · hosszú lejáratú adósság (KMV).'], W: ['Wiener-folyamat (W)', 'A Brown-mozgás véletlen hajtóereje; dW normális, 0 várható értékű.'],
        Z: ['Z', 'Standard normális véletlen szám.'], s: ['Hitelfelár (s)', 'A kockázatos kötvény hozama mínusz a kockázatmentes hozam.'], PD: ['PD', 'Csődvalószínűség.'], LGD: ['LGD', 'Veszteségráta: 1 − megtérülés.'],
        R: ['Megtérülés (R)', 'Csődkor a hitelezőknek jutó hányad.'],
      },
      symbols: [
        [String.raw`V_0|V_t|V_\{t \+ \\Delta t\}`, 'V0'], [String.raw`V_T`, 'VT'], [String.raw`V\^\{\(0\)\}`, 'V0'], [String.raw`E_0`, 'E0'], [String.raw`E_T`, 'ET'], [String.raw`B_0|B_T`, 'B'],
        [String.raw`\\sigma_V(?:\^\{\(0\)\})?`, 'sV'], [String.raw`\\sigma_E`, 'sE'], [String.raw`\\mu`, 'mu'], [String.raw`(?<![A-Za-z\\{_])r(?![A-Za-z_])`, 'r'], [String.raw`(?<![A-Za-z\\{_])T(?![A-Za-z_])`, 'T'],
        [String.raw`d_1`, 'd1'], [String.raw`d_2`, 'd2'], [String.raw`(?<![A-Za-z\\{_])N(?=\(|\\Big|\\!)`, 'N'], [String.raw`\\text\{DD\}`, 'DD'], [String.raw`\\text\{EDF\}`, 'EDF'], [String.raw`\\text\{DP\}`, 'DP'],
        [String.raw`(?<![A-Za-z\\{_])D(?![A-Za-z_])`, 'D'], [String.raw`dW_t`, 'W'], [String.raw`(?<![A-Za-z\\{_])Z(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{_])s(?![A-Za-z_(])`, 's'],
        [String.raw`\\text\{PD\}`, 'PD'], [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'],
      ],
      terms: [
        ['strukturális', 'Strukturális modell', 'A csőd okát modellezi: az eszközérték az adósság alá esik.'], ['Merton', 'Merton-modell', 'A részvény vételi opció a vállalat eszközeire, kötési ár az adósság (1974).'],
        ['KMV', 'KMV-modell', 'A Merton-modell gyakorlati változata: csődpont, DD, adatbázisból kalibrált EDF (Kealhofer, McQuown, Vasicek).'],
        ['csődpont', 'Csődpont (DP)', 'Rövid lejáratú adósság + a hosszú lejáratú fele.'], ['távolság a csődtől', 'Távolság a csődtől (DD)', 'Hány szórásnyira van az eszközérték a csődponttól.'],
        ['EDF', 'EDF', 'Várható nemfizetési gyakoriság: vállalatspecifikus egyéves PD.'], ['korlátolt felelősség', 'Korlátolt felelősség', 'A részvényes legfeljebb a befektetését veszítheti el.'],
        ['Itô-lemma', 'Itô-lemma', 'A sztochasztikus analízis láncszabálya: egy folyamat függvényének változását adja meg.'], ['tőkeáttétel', 'Tőkeáttétel', 'Az adósság aránya a finanszírozásban.'],
        ['geometriai Brown-mozgás', 'Geometriai Brown-mozgás', 'Folytonos véletlen folyamat lognormális szintekkel.'], ['kockázatsemleges', 'Kockázatsemleges valószínűség', 'Az árazásban használt valószínűség, ahol minden eszköz várható hozama r.'],
        ['eszközérték', 'Eszközérték', 'A vállalat eszközeinek piaci értéke.'], ['kovenáns', 'Kovenáns', 'Hitelszerződési kikötés (például tőkeáttételi korlát), amelynek megsértése felmondást vagy csődöt válthat ki.'],
        ['Black–Cox', 'Black–Cox-modell', 'Első elérési modell: a csőd akkor következik be, amikor az eszközérték először átlép egy küszöböt.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizPay(c.querySelector('#viz-pay')); vizSpread(c.querySelector('#viz-spread')); vizSolve(c.querySelector('#viz-solve')); vizDD(c.querySelector('#viz-dd')); vizSim(c.querySelector('#viz-sim'));
      wireJumps(c);
    },
  };
})();
