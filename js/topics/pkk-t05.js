/* PKK · 5. tétel: piaci kockázatok, opciók kockáztatott értéke; a derivatívárazás modelljei; a derivatívokra ható
   kockázati faktorok; a derivatívok VaR-számításának módszerei; az opció lehívásának valószínűsége a BSM-modellben.
   Források: PKK szóbeli tételsor (2024), PKK 4. előadás (Barings, opciós pozíció leképezése, görög betűk, delta-normál
   opciós VaR, Hull 8.1–8.3 táblázat, lineáris modell, MC szimuláció, a VaR felhasználási területei, RORAC),
   PKK 3. előadás (forward és devizaforward leképezése), PKK képletgyűjtemény (BSM), Hull: Risk Management and Financial
   Institutions, 15. fejezet (görögök, forgatókönyv-elemzés, Cornish–Fisher-sorfejtés, Isserlis-tétel). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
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
  function histo(xs, lo, hi, bins) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0);
    xs.forEach(x => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k]++; });
    const pts = []; c.forEach((n, k) => { const h = n / (xs.length * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (xs.length * w) };
  }
  const quant = (s, p) => s[Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length)))];

  // Black–Scholes–Merton, osztalék nélkül
  function bs(S, K, r, T, s) {
    if (T <= 1e-9) { const c = Math.max(S - K, 0), p = Math.max(K - S, 0); return { c, p, d1: S > K ? 9 : -9, d2: S > K ? 9 : -9, dc: S > K ? 1 : 0, dp: S > K ? 0 : -1, g: 0, v: 0 }; }
    const sq = s * Math.sqrt(T), d1 = (Math.log(S / K) + (r + s * s / 2) * T) / sq, d2 = d1 - sq, DK = K * Math.exp(-r * T);
    return { c: S * normCdf(d1) - DK * normCdf(d2), p: DK * normCdf(-d2) - S * normCdf(-d1), d1, d2, dc: normCdf(d1), dp: normCdf(d1) - 1,
      g: normPdf(d1) / (S * sq), v: S * normPdf(d1) * Math.sqrt(T), thc: -S * normPdf(d1) * s / (2 * Math.sqrt(T)) - r * DK * normCdf(d2) };
  }
  // pozíciók: [hívás db, eladási db, részvény db]; a delta-fedezett short call részvényszámát a mai delta adja
  const POS = [
    { name: 'Long call', w: () => [1, 0, 0] }, { name: 'Short call', w: () => [-1, 0, 0] }, { name: 'Long put', w: () => [0, 1, 0] },
    { name: 'Short terpesz (Barings)', w: () => [-1, -1, 0] }, { name: 'Deltafedezett short call', w: b => [-1, 0, b.dc] }, { name: 'Long részvény (lineáris)', w: () => [0, 0, 1] },
  ];
  const ZS = (() => { const g = rng(11), a = []; for (let i = 0; i < 20000; i++) a.push(normal(g)); return a; })();

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    fwd: { type: 'cf', n: 1, w: 720, rowH: 110, left: 190, right: 120, rows: [
      { name: 'Long forward', sub: 'kötési ár K, lejárat T', flows: [{ t: 1, v: 40, text: '+S_T − K', color: 'c4' }] },
      { name: '= Long részvény', sub: 'alaptermék', flows: [{ t: 0, v: -100, text: '−S' }, { t: 1, v: 110, text: '+S_T' }] },
      { name: '+ Short kötvény', sub: 'K névértékű hitel', flows: [{ t: 0, v: 95, text: '+PV(K)' }, { t: 1, v: -100, text: '−K' }] }],
      ticks: ['ma', 'T (lejárat)'], caption: 'A forward értéke f = S − PV(K): ennyit ér ma a „részvényt kapok, K-t fizetek” ígéret. Kockázati tényezői a részvényárfolyam és a T lejáratú kamat. Devizaforwardnál f = S·Q − P·K, ahol Q a devizakötvény, P a forintkötvény ára: long alaptermék + long devizakötvény + short forintkötvény (3. előadás).' },
    repl: { w: 820, h: 210, aria: 'Az opció leképezése delta darab részvényre és hitelre',
      nodes: { O: party(130, 95, 'Long call opció', 'c = N(d₁)·S − N(d₂)·PV(K)', 'me', 230), S: party(470, 55, 'Δ = N(d₁) db részvény', 'long alaptermék', 'mkt', 210), B: party(470, 160, 'Hitel', 'N(d₂)·PV(K), short kötvény', 'bank', 210),
        R: party(730, 105, 'Kockázati tényezők', 'S, r (és σ, t)', 'ccp', 150) },
      edges: [{ from: 'O', to: 'S', label: '≈ kis árváltozásra', color: 'c1' }, { from: 'O', to: 'B', label: '+', color: 'c2' }, { from: 'S', to: 'R', label: 'S', color: 'c3' }, { from: 'B', to: 'R', label: 'r', color: 'c3' }],
      caption: 'A delta alapú leképezés az opciót a replikáló portfólióra cseréli: N(d₁) darab részvény és egy hitel. Ez csak kis árváltozásra pontos, mert a delta maga is változik (gamma); nagy mozgásnál a pozíciót újra kell árazni.' },
    barings: { w: 900, h: 280, aria: 'A Barings-csőd szereplői',
      nodes: { L: party(450, 70, 'Nick Leeson', 'BSS Szingapúr: front és back office', 'me', 240), S: party(130, 70, 'SIMEX', 'Nikkei 225 futures, opciók', 'mkt', 180), O: party(770, 70, 'OSE (Oszaka)', 'Nikkei 225 futures', 'mkt', 170),
        H: party(450, 215, '88888-as számla', 'rejtett veszteségek', '', 200), B: party(800, 215, 'Barings London', 'finanszírozza a letétet', 'bank', 180) },
      edges: [{ from: 'L', to: 'S', label: 'long futures + short terpesz', color: 'c2' }, { from: 'L', to: 'O', label: 'long futures', color: 'c2' },
        { from: 'L', to: 'H', label: 'veszteség elrejtése', color: 'muted', dash: '6 4' }, { from: 'B', to: 'L', label: 'pénz a letétre', color: 'c4', dash: '6 4' }],
      caption: 'A szabály szerint csak napon belüli arbitrázst köthetett, opciót nem. A valóságban nyitott long Nikkei futures pozíciót tartott, és a letétre pénzt short terpeszből (opciós díjakból) szerzett. A short terpesz deltája induláskor közel 0, ezért a delta alapú VaR szinte nullát mutatott.' },
    trade: { w: 880, h: 260, aria: 'Tőzsdei opció kötése és elszámolása',
      nodes: { U: party(90, 70, 'Ügyfél', 'opciót vesz', 'me', 120), B: party(320, 70, 'Befektetési szolgáltató', 'bróker, klíringtag', 'bank', 200), X: party(600, 70, 'Tőzsde', 'ajánlati könyv', 'mkt', 140),
        C: party(450, 215, 'Központi szerződő fél', 'KELER KSZF', 'ccp', 200), E: party(810, 70, 'Eladó', 'kiíró', '', 110) },
      edges: [{ from: 'U', to: 'B', label: 'megbízás', color: 'c1' }, { from: 'B', to: 'X', label: 'ajánlat', color: 'c1' }, { from: 'E', to: 'X', label: 'ajánlat', color: 'c2' },
        { from: 'X', to: 'C', label: 'párosítás, nováció', color: 'c3', at: 0.45 }, { from: 'B', to: 'C', label: 'letét', color: 'c4', dash: '6 4', at: 0.5 }, { from: 'E', to: 'C', label: 'letét (VaR alapú)', color: 'c4', dash: '6 4', at: 0.35 }],
      caption: 'A párosított ügyletben a központi szerződő fél lép mindkét fél helyére (nováció), így egyik félnek sem kell a másik fizetőképességében bíznia. Cserébe a CCP letétet szed, amelynek mértéke egy kockázati (VaR-szerű) számításból adódik.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 5. tétel</p>
  <h1>Opciók kockáztatott értéke</h1>
  <p class="hero-lead">Egy részvény vagy kötvény értéke közel lineárisan függ a kockázati tényezőjétől, egy opcióé nem: az opció ára görbe, a deltája mozog, a P/L-eloszlása ferde. A tétel bemutatja, milyen modellekkel árazzuk a derivatívokat, milyen kockázati tényezőkre képezhetők le, és hogyan számolható a VaR-juk teljes újraértékeléssel, a görög betűkkel (delta, delta–gamma), Cornish–Fisher-korrekcióval és Monte Carlo szimulációval. A végén: mekkora a valószínűsége, hogy az opciót lehívják?</p>
  <div class="hero-formula">$$\Delta P \approx \htmlClass{c-beta}{\Delta\cdot\Delta S} + \htmlClass{c-prem}{\tfrac12\,\Gamma\,(\Delta S)^2} + \nu\,\Delta\sigma + \rho\,\Delta r + \Theta\,\Delta t$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>lineáris rész: delta-normál VaR</span><span><i class="c-prem-bg"></i>görbület: ezért ferde az eloszlás</span></div>
  </div>
  <ol class="story">
    <li><a href="#t5-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 L50 56 L112 10" stroke="currentColor" stroke-width="2" fill="none" stroke-dasharray="5 4"/><path d="M8 54 C 40 50, 60 40, 112 12" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Árazás</b><span>BSM, binomiális, MC</span></a></li>
    <li><a href="#t5-faktorok"><svg viewBox="0 0 120 64" aria-hidden="true"><text x="10" y="42" font-size="30" fill="currentColor">Δ Γ</text><text x="70" y="42" font-size="30" fill="var(--hero-accent)">ν Θ</text></svg><b>2. Faktorok</b><span>Görög betűk</span></a></li>
    <li><a href="#t5-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 34 10, 52 10 C 70 10, 90 50, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><rect x="8" y="40" width="22" height="18" fill="var(--hero-accent)"/></svg><b>3. VaR</b><span>Ferde eloszlás</span></a></li>
    <li><a href="#t5-lehivas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 30 58, 40 12, 60 12 C 80 12, 90 58, 112 58" stroke="currentColor" stroke-width="2" fill="none"/><path d="M70 18 C 80 30, 90 58, 112 58 L70 58 Z" fill="var(--hero-accent)"/></svg><b>4. Lehívás</b><span>N(d₂)</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t5-hatter">Elmélet</a><a href="#t5-arazas">Árazási modellek</a><a href="#t5-faktorok">Kockázati faktorok</a><a href="#t5-linearis">Lineáris derivatívok</a>
  <a href="#t5-var">Opciós VaR</a><a href="#t5-cf">Cornish–Fisher</a><a href="#t5-barings">Barings</a><a href="#t5-lehivas">Lehívás valószínűsége</a>
  <a href="#t5-felhasznalas">A VaR felhasználása</a><a href="#t5-hibak">Hibák</a><a href="#t5-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t5-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Derivatíva</b><i>derivative</i><p>Olyan ügylet, amelynek értéke egy másik termék (az alaptermék) árától függ: határidős ügylet (forward, futures), csereügylet (swap), opció. Az értékét az alaptermék árából, a kamatból és más piaci tényezőkből számoljuk, ezért ezek a kockázati tényezői.</p></div>
  <div><b>Lineáris és nemlineáris termék</b><i>linear vs non-linear</i><p>Lineáris, ha az értékváltozása az alaptermék árváltozásának állandó többszöröse (részvény, forward, futures). Nemlineáris, ha ez a szorzó maga is változik (opciók). Lineáris terméknél a „fedezd és felejtsd el” stratégia működik, nemlineárisnál a fedezetet folyamatosan igazítani kell.</p></div>
  <div><b>Vételi és eladási opció</b><i>call, put</i><p>A call jogot ad (kötelezettséget nem) az alaptermék megvételére a $K$ kötési árfolyamon, a put az eladására. A vevő opciós díjat fizet. Európai opció csak lejáratkor hívható le, amerikai bármikor.</p></div>
  <div><b>Long és short</b><i>pozíció iránya</i><p>Long: megvettük (birtokoljuk) az opciót, a veszteségünk legfeljebb a díj. Short: kiírtuk (eladtuk), a díjat megkaptuk, cserébe a veszteségünk callnál korlátlan lehet. A kockázatkezelés szempontjából a short opció a veszélyes.</p></div>
  <div><b>Black–Scholes–Merton-modell</b><i>BSM</i><p>Az európai opció árképlete, ha az alaptermék geometriai Brown-mozgást követ (1. tétel), a volatilitás és a kamat állandó, és folyamatosan lehet kereskedni: $c = N(d_1)S - N(d_2)PV(K)$.</p></div>
  <div><b>Görög betűk</b><i>the Greeks</i><p>Az opció árának érzékenységei: delta ($\Delta = \partial c/\partial S$), gamma ($\Gamma = \partial^2 c/\partial S^2$), vega ($\nu = \partial c/\partial\sigma$), théta ($\Theta = \partial c/\partial t$), ró ($\rho = \partial c/\partial r$). Ezek a kockázati tényezőkre vett „leképezési együtthatók”.</p></div>
  <div><b>Teljes újraértékelés</b><i>full revaluation</i><p>A VaR számításánál minden forgatókönyvben (szimulált vagy historikus) újraárazzuk az opciót az árazó modellel. Pontos, de lassú: sok opció × sok forgatókönyv sok árazást jelent.</p></div>
  <div><b>Delta-normál és delta–gamma</b><i>local valuation</i><p>Helyi közelítés: az árváltozást a Taylor-sor első (delta) vagy első két (delta–gamma) tagjával számoljuk. Gyors, de csak kis árváltozásra és „szelíd” pozíciókra pontos.</p></div>
  <div><b>Ferdeség és csúcsosság</b><i>skewness, kurtosis</i><p>Az eloszlás harmadik és negyedik standardizált momentuma. Normális eloszlásnál a ferdeség 0, a csúcsosság 3. Negatív ferdeségnél a bal (veszteség-) farok hosszabb: ez a short opciók jellemzője.</p></div>
  <div><b>Cornish–Fisher-sorfejtés</b><i>Cornish–Fisher expansion</i><p>Statisztikai közelítés, amely egy eloszlás kvantilisét a momentumaiból (átlag, szórás, ferdeség, csúcsosság) becsli; a normális kvantilist korrigálja a ferdeséggel és a csúcsossággal.</p></div>
  <div><b>Kockázatsemleges valószínűség</b><i>risk-neutral measure, Q</i><p>Az a „mesterséges” valószínűség, amely szerint minden eszköz várható hozama a kockázatmentes kamat. Az árazáshoz ezt használjuk; a valódi ($P$) valószínűségtől a kockázati prémium választja el.</p></div>
  <div><b>Letét</b><i>margin</i><p>Tőzsdei derivatívánál a pozíció nyitásakor a központi szerződő félnél elhelyezett biztosíték (alapletét), amelyet a napi árváltozásoknak megfelelően kiegészítenek (változó letét). Mértéke VaR-szerű számításból adódik.</p></div>
</div>

<h3>Egy kis történet</h3>
<p><b>Fischer Black és Myron Scholes</b> 1973-ban közölte az opcióárazás képletét, <b>Robert Merton</b> ugyanabban az évben adta meg a mögötte álló folytonos idejű elméletet (Scholes és Merton 1997-ben Nobel-díjat kapott, Black addigra meghalt). A képlet azonnal elterjedt, a chicagói opciós tőzsde (CBOE) ugyanabban az évben nyílt meg.</p>
<p>A kockázatkezelés oldalán a fordulópont a 90-es évek közepe: a <b>Barings</b> bank 1995-ös csődje (Nick Leeson rejtett Nikkei-pozíciói és short opciói), az Orange County és a Metallgesellschaft veszteségei megmutatták, hogy a derivatívák kockázatát egyetlen, összevethető számmal kell mérni. <b>Sir Dennis Weatherstone</b>, a J.P. Morgan elnöke, minden nap 16:15-kor („4.15 report”) egyetlen oldalt kért arról, mennyit veszíthet a bank holnap; ebből született 1994-ben a <b>RiskMetrics</b>. A nemlineáris pozíciókra a delta–gamma közelítést és a Cornish–Fisher-korrekciót (a sorfejtés 1937-es statisztikai eredmény) a 90-es évek második felében kezdték alkalmazni, a nagy bankok pedig fokozatosan áttértek a teljes újraértékeléses Monte Carlo és historikus szimulációra.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Az opció nem lineáris</strong><p>A normális eloszlású árváltozásból az opció P/L-jére ferde eloszlás lesz. Long opciónál a bal farok rövidebb (a delta-normál VaR túl magas), short opciónál hosszabb (a delta-normál VaR túl alacsony, veszélyes).</p></div>
  <div class="tile t2"><strong>A delta lehet nulla, a kockázat nem</strong><p>Egy short terpesz vagy egy deltafedezett pozíció deltája nulla, a delta-normál VaR tehát nulla. A veszteség forrása a gamma: bármelyik irányú nagy mozgás veszteséget okoz. Ezt a Barings esete mutatja.</p></div>
  <div class="tile t3"><strong>Pontosság vagy sebesség</strong><p>A teljes újraértékelés pontos, de lassú; a görög betűs közelítés gyors, de torzít. A gyakorlat a kettő között egyensúlyoz: Monte Carlo delta–gamma közelítéssel (részleges szimuláció), vagy teljes újraárazás csak a kritikus pozíciókra.</p></div>
</div>

<details class="derive"><summary>Levezetés: a delta–gamma közelítés momentumai és a lehívás valószínűsége</summary>
<p><b>Taylor-sor.</b> Az opciós pozíció értéke az alaptermék árától ($S$), a volatilitástól ($\sigma$), a kamattól ($r$) és az időtől ($t$) függ. Kis változásokra (Hull 8.1 egyenlet):</p>
$$\Delta P = \frac{\partial P}{\partial S}\Delta S + \frac{\partial P}{\partial t}\Delta t + \frac12\frac{\partial^2 P}{\partial S^2}(\Delta S)^2 + \frac{\partial P}{\partial\sigma}\Delta\sigma + \frac{\partial P}{\partial r}\Delta r + \dots$$
<p><b>Delta–gamma momentumok.</b> Írjuk az árváltozást százalékos formában: $\Delta S = S\,x$, ahol $x \sim N(0, \sigma_h^2)$ a horizontra ($\sigma_h = \sigma\sqrt{h}$). Legyen $\delta = S\Delta$ és $\gamma = S^2\Gamma$. Ekkor $\Delta P \approx \delta x + \tfrac12\gamma x^2$, és mivel $E(x^2) = \sigma_h^2$, $E(x^3) = 0$, $E(x^4) = 3\sigma_h^4$ (Isserlis-tétel):</p>
$$E(\Delta P) = \tfrac12\gamma\sigma_h^2, \qquad E(\Delta P^2) = \delta^2\sigma_h^2 + \tfrac34\gamma^2\sigma_h^4, \qquad E(\Delta P^3) = 4{,}5\,\delta^2\gamma\,\sigma_h^4 + 1{,}875\,\gamma^3\sigma_h^6$$
<p>A variancia $E(\Delta P^2) - E(\Delta P)^2 = \delta^2\sigma_h^2 + \tfrac12\gamma^2\sigma_h^4$. Ez az előadás képlete: $\text{VaR} = z\sqrt{\Delta^2 S^2\sigma^2 + \tfrac12\Gamma^2 S^4\sigma^4}$. A ferdeség a harmadik centrált momentumból: $\xi = \big(E\Delta P^3 - 3\mu E\Delta P^2 + 2\mu^3\big)/\sigma_P^3$.</p>
<p><b>Lehívás valószínűsége.</b> A GBM szerint $\ln S_T \sim N\big(\ln S + (\mu - \sigma^2/2)T,\ \sigma^2 T\big)$. Egy call akkor hívódik le, ha $S_T > K$:</p>
$$P(S_T > K) = P\Big(Z > \frac{\ln(K/S) - (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big) = N\Big(\frac{\ln(S/K) + (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big)$$
<p>Kockázatsemleges világban $\mu = r$, és a zárójelben éppen $d_2$ áll: $Q(S_T > K) = N(d_2)$. Ezért a BSM-képlet második tagja, $N(d_2)PV(K)$, a lehíváskor fizetendő kötési ár várható jelenértéke.</p>
</details>

<h3>A módszerek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az árazó modell helyes (BSM esetén GBM, állandó volatilitás és kamat).</b> A teljes újraértékelés csak olyan pontos, amilyen az árazó modell. Ha a valóságban volatilitásmosoly van (a mélyen pénzen kívüli putok drágábbak), a BSM rosszul árazza a nagy esések forgatókönyveit, éppen ott, ahol a VaR-hoz kellene.</p>
<p><b>2. A delta alapú módszernél az árváltozás kicsi.</b> A Taylor-sor első tagja csak kis $\Delta S$-re közelít jól. Hosszabb horizonton (10 nap), lejárathoz közeli, pénzen lévő opciónál a gamma hatása már nem hanyagolható el.</p>
<p><b>3. A kockázati tényezők (közelítőleg) normálisak.</b> A delta-normál és a delta–gamma módszer ezt használja. A Monte Carlo módszerben ez feloldható (például t-eloszlással, kopulával), ezért rugalmasabb.</p>
<p><b>4. A volatilitás és a kamat a horizonton állandó (vagy külön tényezőként kezeljük).</b> Egy opciós könyvnek gyakran a vega a legnagyobb kockázata: ha a volatilitás válságban megugrik, a short opciók értéke az alaptermék mozgásától függetlenül is nő. Ezért a vega-kockázatot külön forgatókönyvvel (Hull 15.5 táblázata) vagy külön kockázati tényezőként kell mérni.</p>
<p><b>5. A pozíció a horizonton nem változik.</b> A delta-fedezett könyvet a valóságban naponta igazítják, a VaR viszont egy befagyasztott portfólióra vonatkozik. Ezért 10 napos horizonton a fedezett pozíció VaR-ja túlbecsülheti, a fedezetlené alábecsülheti a tényleges kockázatot.</p>
</div>
</section>

<section class="sec" id="t5-arazas">
<h2><span class="num">1</span>A derivatívárazás modelljei</h2>
<p>A VaR teljes újraértékeléses számításához minden forgatókönyvben árazni kell, a görög betűkhöz pedig deriválni. Ezért a kockázatkezelőnek tudnia kell, milyen modell áll a derivatív ára mögött. A BNP tárgy <a href="#/bnp/bsm">BSM</a>, <a href="#/bnp/crr">binomiális</a> és <a href="#/bnp/gorogok">görögök</a> fejezetei ezeket részletesen bemutatják; itt a kockázatkezelési szempontú összefoglaló:</p>
<table class="t"><tr><th>Modell</th><th>Hogyan számol?</th><th>Mire jó?</th><th>Kockázatkezelési szempont</th></tr>
<tr><td><b>Black–Scholes–Merton</b></td><td>Zárt képlet: $c = N(d_1)S - N(d_2)PV(K)$</td><td>Európai opciók, devizaopciók (Garman–Kohlhagen), határidős opciók (Black-76)</td><td>Gyors: millió forgatókönyv is újraárazható; a görögök is zárt képletek.</td></tr>
<tr><td><b>Binomiális fa (CRR)</b></td><td>Az árfolyam lépésenként fel vagy le mozog; visszafelé indukció</td><td>Amerikai opciók (korai lehívás), egyszerű egzotikusok</td><td>Lassabb, de még kezelhető; a görögök a fából közelíthetők.</td></tr>
<tr><td><b>Monte Carlo árazás</b></td><td>Sok kockázatsemleges pálya, a kifizetések diszkontált átlaga</td><td>Útfüggő és többtermékes egzotikus opciók</td><td>Nagyon lassú: a VaR-hoz „szimuláció a szimulációban” kellene, ezért közelítéseket (görögök, regresszió) használnak.</td></tr>
<tr><td><b>Véges differenciák</b></td><td>A BS parciális differenciálegyenlet numerikus megoldása rácson</td><td>Amerikai és korlátos opciók</td><td>Egy futás az árat sok kiinduló árfolyamra adja: kényelmes forgatókönyvekhez.</td></tr>
<tr><td><b>Sztochasztikus és lokális volatilitás</b> (Heston, Dupire)</td><td>A volatilitás maga is véletlen vagy az árfolyam függvénye</td><td>A volatilitásmosoly visszaadása</td><td>Pontosabb farokforgatókönyvek; több kockázati tényező (a volatilitás felülete).</td></tr>
<tr><td><b>Ugrásos modellek</b> (Merton, 1976)</td><td>A GBM-hez hirtelen árugrások adódnak</td><td>Csődközeli részvények, válságos piacok</td><td>A vastag farkat a modell eleve tartalmazza.</td></tr>
</table>
</section>

<section class="sec" id="t5-faktorok">
<h2><span class="num">2</span>A derivatívokra ható kockázati faktorok</h2>
<p>Az előadás ábrája: a long call arbitrázsmentes ára $c = N(d_1)S - N(d_2)PV(X)$. Mire kell leképezni az árváltozást? Két út van: (1) <b>teljes értékelés</b> a modell összes bemenetével ($S$, $r$, $\sigma$, $T$), Monte Carlo szimulációval, vagy (2) a <b>görög betűk</b> alapján ($S$, $S^2$, $r$, $\sigma$, $T$), delta-normál módszerrel.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Delta: az alaptermék ára</span>$$\Delta_c = N(d_1), \quad \Delta_p = N(d_1) - 1$$<p>A legfontosabb tényező. Long callnál 0 és 1 között, long putnál −1 és 0 között.</p></div>
  <div class="fcard"><span class="flabel">Gamma: a delta változása</span>$$\Gamma = \frac{N'(d_1)}{S\sigma\sqrt T}$$<p>Callra és putra ugyanaz. Pénzen lévő, lejárathoz közeli opcióknál a legnagyobb. Long opciónál pozitív, shortnál negatív.</p></div>
  <div class="fcard"><span class="flabel">Vega: a volatilitás</span>$$\nu = S\,N'(d_1)\sqrt T$$<p>Az implikált volatilitás 1 egységnyi változásának hatása. Válságban a volatilitás megugrik: a short opciós könyv itt veszít.</p></div>
  <div class="fcard"><span class="flabel">Ró: a kamat</span>$$\rho_c = K\,T\,e^{-rT}N(d_2)$$<p>Részvényopcióknál általában kicsi. A sztenderd tőkemódszer szerint „opcióknak nincs kamatkockázata”, belső modellben viszont mérik.</p></div>
  <div class="fcard"><span class="flabel">Théta: az idő múlása</span>$$\Theta_c = -\frac{S N'(d_1)\sigma}{2\sqrt T} - rK e^{-rT}N(d_2)$$<p>Nem véletlen tényező, de a horizonton biztosan hat: a long opció napról napra veszít az értékéből.</p></div>
  <div class="fcard"><span class="flabel">A teljes közelítés</span>$$dP = \Delta\,dS + \tfrac12\Gamma\,dS^2 + \nu\,d\sigma + \rho\,dr + \Theta\,dt$$<p>Az előadás képlete. Portfóliónál minden görög összeadódik (a pozíciók darabszámával súlyozva).</p></div>
</div>
<div class="deal" data-deal="repl"></div>
<p>Hull aranyportfóliója (8.1 táblázat) jól mutatja, mit jelent a portfólió deltája: azonnali arany, forwardok, futures, swapok, opciók és egzotikus termékek, összesen 317 000 dollár értékben. Ha az arany unciánkénti árának 0,1 dolláros emelkedése a portfólió értékét 100 dollárral csökkenti, a portfólió deltája $-100/0{,}1 = -1000$. 1000 uncia arany megvételével a portfólió <b>deltasemleges</b> lesz: kis árváltozásra nem változik az értéke. A delta azonban mozog (gamma), ezért a fedezetet újra és újra igazítani kell (Hull 8.2–8.3 táblázat: a hetente igazított fedezet 52 200 részvényről indul, és a lejáratra 100 000 vagy 0 darabra jut).</p>
</section>

<section class="sec" id="t5-linearis">
<h2><span class="num">3</span>Lineáris derivatívok leképezése</h2>
<p>A határidős ügyletek és swapok értéke lineáris a kockázati tényezőkben, ezért egyszerű pozíciók összegére bonthatók (3. előadás). A forward vevője lejáratkor $S_T$ értékű részvényt kap és $K$-t fizet, ez ugyanaz, mintha ma megvenné a részvényt és felvenne egy $K$ névértékű hitelt:</p>
<div class="deal" data-deal="fwd"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Részvényforward</span>$$f = S - P\cdot K$$<p>$P$: a $T$ lejáratú, egységnyi névértékű zérókupon kötvény ára. Kockázati tényezők: $S$ és a $T$ lejáratú kamat.</p></div>
  <div class="fcard"><span class="flabel">Devizaforward</span>$$f = S\cdot Q - P\cdot K$$<p>$Q$: a devizakötvény ára devizában. Long alaptermék (deviza) + long devizakötvény + short forintkötvény.</p></div>
  <div class="fcard"><span class="flabel">Opciók lineáris modellje (Hull)</span>$$\Delta P \approx \sum_i S_i\,\Delta_i\,x_i$$<p>$x_i$ az $i$-edik alaptermék százalékos változása, $\Delta_i$ a portfólió deltája rá. Így az opciós könyv a 3. tétel mátrixos képletével kezelhető.</p></div>
</div>
<p>Hull példája: Microsoft- és AT&T-opciókból álló portfólió, a részvényárak 120 és 30 dollár, a portfólió deltái 1 000 és 20 000. Lineáris közelítésben $\Delta P = 120\cdot 1\,000\,x_1 + 30\cdot 20\,000\,x_2 = 120\,000\,x_1 + 600\,000\,x_2$: a portfólió úgy kezelhető, mintha 120 000 dollár Microsoft- és 600 000 dollár AT&T-részvényt tartanánk.</p>
</section>

<section class="sec" id="t5-var">
<h2><span class="num">4</span>Opciók VaR-ja: a módszerek összevetése</h2>
<p>Hull 15.11–15.12 ábrája szerint a normális eloszlású árfolyamváltozás egy long call értékére jobbra ferde, egy short call értékére balra ferde eloszlássá alakul. A VaR a bal faroktól függ, ezért:</p>
<div class="tiles">
  <div class="tile t1"><strong>Pozitív gamma (long opció)</strong><p>A bal farok rövidebb, mint a normálisé. A delta-normál VaR túl magas: óvatos, de pazarló (feleslegesen sok tőkét köt le).</p></div>
  <div class="tile t2"><strong>Negatív gamma (short opció)</strong><p>A bal farok hosszabb. A delta-normál VaR túl alacsony: alábecsüli a kockázatot. Ez a veszélyes irány.</p></div>
  <div class="tile t3"><strong>Nulla delta, nagy gamma</strong><p>Short terpesz, deltafedezett könyv: a delta-normál VaR nulla, a valódi kockázat jelentős.</p></div>
</div>
<p>A Monte Carlo szimuláció lépései (Hull, 4. előadás): (1) értékeljük a portfóliót ma; (2) húzunk egy mintát a kockázati tényezők (többdimenziós) eloszlásából; (3) ebből kiszámoljuk a piaci változók értékét a horizont végén; (4) újraértékeljük a portfóliót; (5) sokszor ismételve felépül a $\Delta P$ eloszlása, és a VaR a megfelelő kvantilis. 1000 futásból az 1%-os kvantilis a 10. legrosszabb eset. Az alábbi ábrán 20 000 futással számolunk, és öt módszert vetünk össze:</p>
<div class="viz" id="viz-optvar"></div>
<details class="derive"><summary>Miért kell a teljes újraértékeléshez a théta is?</summary>
<p>A horizont végén az opció lejáratig hátralévő ideje $h$ nappal rövidebb. A teljes újraértékelés ezt automatikusan figyelembe veszi (az opciót $T - h$ hátralévő idővel árazzuk), a delta és delta–gamma közelítés viszont nem (a théta tagot elhagytuk). Long opciónál ez a közelítéseket kicsit optimistábbá, short opciónál pesszimistábbá teszi. 1 napos horizonton a hatás kicsi, 10 naposon, lejárathoz közeli opciónál számottevő.</p>
</details>
</section>

<section class="sec" id="t5-cf">
<h2><span class="num">5</span>A ferdeség korrekciója: Cornish–Fisher-sorfejtés</h2>
<p>Ha a P/L-eloszlás nem normális, de ismerjük az első momentumait (a delta–gamma közelítésből az Isserlis-tétellel kiszámolhatók), a $q$-kvantilis közelíthető:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Ferdeséggel</span>$$w_q = z_q + \tfrac16\big(z_q^2 - 1\big)\,\xi_P$$</div>
  <div class="fcard"><span class="flabel">Csúcsossággal is</span>$$w_q = z_q + \tfrac16\big(z_q^2 - 1\big)\xi_P + \tfrac1{24}\big(z_q^3 - 3z_q\big)(\kappa_P - 3)$$</div>
  <div class="fcard"><span class="flabel">A kvantilis és a VaR</span>$$\Delta P_q \approx \mu_P + w_q\,\sigma_P, \qquad \text{VaR} = -\Delta P_q$$</div>
</div>
<p>Hull 15.3 példája: $\mu_P = -0{,}2$, $\sigma_P = 2{,}2$, $\xi_P = -0{,}4$, $q = 1\%$. Normális feltevéssel az 1%-os kvantilis $-0{,}2 - 2{,}326\cdot 2{,}2 = -5{,}318$; a ferdeséggel $w_q = -2{,}620$, a kvantilis $-5{,}965$; ha a csúcsosság 3,3, akkor $w_q = -2{,}691$ és a kvantilis $-6{,}119$. A negatív ferdeség tehát 12%-kal, a csúcsosság további 3%-kal növeli a VaR-t.</p>
<div class="viz" id="viz-cf"></div>
</section>

<section class="sec" id="t5-barings">
<h2><span class="num">6</span>Egy eset: a Barings csődje (1995)</h2>
<p>A több mint 200 éves angol befektetési bank szingapúri leánya (Barings Securities Singapore) a banki szabályzat szerint csak kockázatmentes arbitrázst köthetett: a Nikkei 225 határidős ügyletek szingapúri (SIMEX) és oszakai (OSE) ára közötti eltérést használhatta ki, napon belüli pozíciókkal, opciók nélkül. Nick Leeson 1992-től egyszerre vezette a kereskedést és az elszámolást (front és back office), ezért a saját ügyleteit ő maga ellenőrizte.</p>
<div class="deal" data-deal="barings"></div>
<ol class="steps">
  <li><span class="who">1992. július</span><b>A rejtett számla.</b> Leeson létrehozza a 88888-as számú „hibaszámlát”, amelyet Londonban nem látnak; ide könyveli a veszteséges ügyleteket.</li>
  <li><span class="who">1992–1994</span><b>Nyitott pozíciók.</b> A long Nikkei futures pozíció 2 051 kontraktusról 1995 januárjára 90 000-re nő, mellette 28 000 short JGB (japán államkötvény) futures és euroyen futures.</li>
  <li><span class="who">1994</span><b>Short terpesz a letét finanszírozására.</b> Amikor kevés a likviditás, Leeson short terpeszt (short call + short put) köt a Nikkeire: a díjakból fizeti a letétet. A pozíció a piac stabilitására fogad (volatilitást ad el), és induláskor a VaR-ja közel nulla.</li>
  <li><span class="who">1995. jan. 17.</span><b>Kobe-i földrengés.</b> A Nikkei 225 több mint 1000 pontot zuhan. A long futures és a short put egyszerre veszít; a volatilitás megugrik, ami a short opciók értékét tovább rontja.</li>
  <li><span class="who">1995. február</span><b>Csőd.</b> A 88888-as számla vesztesége 1994 végén 208 millió, 1995 elején 830 millió font. A bank saját tőkéje elfogy, a Bank of England nem menti meg. Márciusban az ING 1 fontért megveszi; Leesont Szingapúrban 6,5 év börtönre ítélik.</li>
</ol>
<p>A tanulság kockázatkezelési szempontból: (1) a front és back office szétválasztása alapkövetelmény; (2) egy short terpesz kockázatát nem lehet a deltával mérni, mert a delta nulla, a veszteség a gammából és a vegából ered. Próbáld ki fent a „Short terpesz” beállítást 10 napos horizonton!</p>
</section>

<section class="sec" id="t5-lehivas">
<h2><span class="num">7</span>Az opció lehívásának valószínűsége a BSM-modellben</h2>
<p>Egy európai call akkor hívódik le, ha lejáratkor az árfolyam a kötési ár fölött van. A GBM szerint a lejárati árfolyam lognormális, ezért a valószínűség zárt alakban adódik (levezetés fent):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kockázatsemleges (Q)</span>$$Q(S_T > K) = N(d_2)$$<p>Az árazásban használt valószínűség. A digitális (bináris) opció ára: $e^{-rT}N(d_2)$.</p></div>
  <div class="fcard"><span class="flabel">Valódi (P)</span>$$P(S_T > K) = N\Big(\frac{\ln(S/K) + (\mu - \sigma^2/2)T}{\sigma\sqrt T}\Big)$$<p>$\mu$ a valódi várható hozam. Ha $\mu > r$, a lehívás valószínűbb, mint $N(d_2)$.</p></div>
  <div class="fcard"><span class="flabel">Mi az N(d₁)?</span>$$N(d_1) = \Delta_c$$<p>Szintén lehívási valószínűség, de egy olyan mérték szerint, amelyben a részvény a mértékegység. Nem a „lehívás esélye”, hanem a fedezeti arány.</p></div>
</div>
<p>Put opció esetén a lehívás valószínűsége $Q(S_T < K) = N(-d_2) = 1 - N(d_2)$. A kockázatkezelésben ez a szám például a kiírt opciók várható lehívásainak becsléséhez, a likviditástervezéshez (mennyi alaptermékre lesz szükség) és a hitelkockázati alkalmazásokhoz kell: a Merton-modellben (10. tétel) a csőd valószínűsége pontosan egy put lehívásának valószínűsége.</p>
<div class="viz" id="viz-ex"></div>
</section>

<section class="sec" id="t5-felhasznalas">
<h2><span class="num">8</span>A VaR felhasználási területei</h2>
<div class="tiles">
  <div class="tile t1"><strong>Letéti követelmény</strong><p>Tőzsdei derivatíváknál a központi szerződő fél VaR-alapú módszerrel számolja az alapletétet. A BÉT BUX határidős kontraktusánál például a bróker a KELER által meghatározott letét kétszeresét kérheti.</p></div>
  <div class="tile t2"><strong>Tőkeallokáció</strong><p>Gazdasági tőke: a bank saját modelljével számolt, a veszteségek fedezésére szükséges tőke, a belső limitek alapja. Szabályozói tőke: a CRR szerint, sztenderd vagy belső modellel (6–7. tétel), illetve az FRTB szerint.</p></div>
  <div class="tile t3"><strong>Limitrendszer</strong><p>VaR-limitek deszk, kereskedő és termék szintjén. A londoni bálna esetében (JPMorgan, 2012, legalább 6,2 milliárd dollár veszteség) a VaR- és más limiteket több mint 300-szor lépték túl, mielőtt egy engedékenyebb, a kockázatot felére becslő VaR-modellre váltottak.</p></div>
  <div class="tile t1"><strong>Hozam–kockázat elemzés (RORAC)</strong><p>A kockázattal korrigált tőkearányos eredmény: eredmény / VaR. Megmutatja, ki termel több hozamot egységnyi kockázatra.</p></div>
  <div class="tile t2"><strong>Visszatesztelés</strong><p>Negyedévente az 1 napos 99%-os VaR-t összevetik az előző 250 nap tényleges eredményével; túl sok túllépés esetén nő a szabályozói tőke szorzója (2. tétel, közlekedési lámpa).</p></div>
  <div class="tile t3"><strong>Nem kereskedési kockázatok</strong><p>Vállalati kockázatkezelés: CFaR (cash flow at risk), EaR (earnings at risk), ERM (16. tétel).</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">RORAC példa (előadás)</span><p>„A” vagyonkezelő: 2 milliárd Ft portfólió, éves eredmény 260 millió Ft, átlagos VaR (99%, 10 nap) 320 millió Ft. ROA = 13,0%, RORAC = 260/320 = <b>81,3%</b>. „B”: 200 millió Ft eredmény, VaR 225 millió Ft. ROA = 10,0%, de RORAC = 200/225 = <b>88,9%</b>. A nyers hozam alapján „A”, a kockázattal korrigált alapján „B” teljesített jobban.</p></div>
  <div class="fcard"><span class="flabel">Visszatesztelés hibái</span><p>Elsőfajú hiba: a jó modellt elutasítjuk (mérések szerint kb. 11%). Másodfajú hiba: a rossz modellt elfogadjuk (15–35%). A 250 napos minta kicsi, ezért a teszt ereje gyenge.</p></div>
</div>
<h3>Hogyan jön létre egy tőzsdei opciós ügylet, és honnan jön a letét?</h3>
<div class="deal" data-deal="trade"></div>
<ol class="steps">
  <li><span class="who">Ügyfél</span><b>Számlanyitás és keretszerződés.</b> Az ügyfél derivatív számlát nyit egy befektetési szolgáltatónál, amely klíringtag (vagy egy klíringtagon keresztül számol el). Aláírja a kockázatfeltáró nyilatkozatot.</li>
  <li><span class="who">Ügyfél, bróker</span><b>Megbízás.</b> Megadja a terméket (alaptermék, lejárat, kötési ár, call vagy put), az irányt, a mennyiséget és a limitárat. A bróker ellenőrzi, van-e elég fedezet a letétre.</li>
  <li><span class="who">Tőzsde</span><b>Párosítás.</b> A megbízás az ajánlati könyvbe kerül; ha van ellentétes ajánlat megfelelő áron, az ügylet létrejön.</li>
  <li><span class="who">KELER KSZF</span><b>Nováció és letét.</b> A központi szerződő fél mindkét fél partnerévé válik. A vevő kifizeti a díjat; a kiíró (short) alapletétet helyez el, amelyet a CCP egy VaR-szerű forgatókönyv-számításból határoz meg (mennyit veszíthet a pozíció egy-két nap alatt egy szélsőséges, de lehetséges mozgásnál).</li>
  <li><span class="who">Naponta</span><b>Árazás és változó letét.</b> A CCP minden nap újraárazza a pozíciókat; ha a kiíró pozíciója veszít, pótlólagos letétet kér (margin call). Ha nem fizet, a CCP lezárja a pozíciót.</li>
  <li><span class="who">Lejárat</span><b>Lehívás vagy elévülés.</b> Pénzben elszámolt opciónál a különbözetet fizetik ki, fizikai szállításnál az alaptermék is gazdát cserél; a letét felszabadul.</li>
</ol>
</section>

<section class="sec" id="t5-hibak">
<h2><span class="num">9</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Opciós pozícióra delta-normál VaR-t számolni, és azt pontosnak tekinteni.</b><p class="ok">✓ Csak kis mozgásra és kis gammára jó. Short gammánál alábecsül; legalább delta–gamma (Cornish–Fisher) vagy teljes újraértékelés kell.</p></div>
  <div class="bad"><b>✗ „A deltasemleges portfóliónak nincs kockázata.”</b><p class="ok">✓ Csak kis árváltozásra. A gamma és a vega megmarad; a short terpesz deltasemleges, mégis óriási veszteséget okozhat.</p></div>
  <div class="bad"><b>✗ Az N(d₂)-t a lehívás „valódi” valószínűségének nevezni.</b><p class="ok">✓ Kockázatsemleges valószínűség; a valódihoz $r$ helyett a várható hozam $\mu$ kell.</p></div>
  <div class="bad"><b>✗ Az N(d₁)-et lehívási valószínűségnek tekinteni.</b><p class="ok">✓ Az N(d₁) a delta (fedezeti arány); lehívási valószínűség csak egy másik (részvénymérték) szerint.</p></div>
  <div class="bad"><b>✗ A gamma tagot a variancián kívül a várható értékben elfelejteni.</b><p class="ok">✓ $E(\Delta P) = \tfrac12\Gamma S^2\sigma_h^2$, ami long opciónál pozitív, shortnál negatív eltolás.</p></div>
  <div class="bad"><b>✗ A vega-kockázatot figyelmen kívül hagyni.</b><p class="ok">✓ Válságban a volatilitás megugrik; a short opciós könyv akkor is veszít, ha az alaptermék nem mozdul. Forgatókönyvvel vagy külön tényezőként kell mérni.</p></div>
</div>
</section>

<section class="sec" id="t5-quiz">
<h2><span class="num">10</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Hull aranyportfóliójában az arany árának 0,1 dolláros emelkedése 100 dollárral csökkenti a portfólió értékét. Mennyi a delta, és hogyan tehető deltasemlegessé?</summary>
<div class="ans">$\Delta = -100/0{,}1 = -1000$ (uncia). 1000 uncia arany megvételével a delta 0 lesz. Mivel a portfólióban opciók is vannak, a delta változik, ezért a fedezetet rendszeresen igazítani kell.</div></details>
<details><summary>Long call: S = 100, Δ = 0,6, Γ = 0,03, napi szórás 2%. Mennyi az 1 napos 99%-os VaR delta-normál és delta–gamma (normális) közelítéssel?</summary>
<div class="ans">$\sigma_S = 100\cdot 0{,}02 = 2$. Delta-normál: $2{,}326\cdot 0{,}6\cdot 2 = 2{,}79$. Delta–gamma: $2{,}326\sqrt{0{,}6^2\cdot 4 + \tfrac12\cdot 0{,}03^2\cdot 16} = 2{,}326\sqrt{1{,}44 + 0{,}0072} = 2{,}80$. A gamma itt a szórást alig növeli; a valódi hatása az eloszlás ferdesége (long call: kisebb VaR).</div></details>
<details><summary>Microsoft- és AT&T-opciók: ΔP = 120 000·x₁ + 600 000·x₂, napi szórások 2% és 1%, korreláció 0,3. Mennyi az 1 napos 99%-os VaR?</summary>
<div class="ans">$\sigma_P^2 = 2\,400^2 + 6\,000^2 + 2\cdot 0{,}3\cdot 2\,400\cdot 6\,000 = 5{,}76 + 36 + 8{,}64 = 50{,}4$ millió, $\sigma_P = 7\,099$ dollár; $\text{VaR} = 2{,}326\cdot 7\,099 = 16\,510$ dollár.</div></details>
<details><summary>Miért mutatott közel nulla VaR-t Leeson short terpesze, és milyen módszer jelezte volna a kockázatot?</summary>
<div class="ans">A short call deltája $-N(d_1)$, a short puté $1 - N(d_1)$; pénzen lévő kötési árnál összegük közel 0, így a delta-normál VaR ≈ 0. A pozíció gammája erősen negatív (és vegája negatív), ezért nagy mozgásnál bármely irányban veszít. Delta–gamma (Cornish–Fisher), teljes újraértékeléses MC vagy historikus szimuláció, illetve stresszteszt mutatta volna.</div></details>
<details><summary>S = 100, K = 110, r = 5%, σ = 20%, T = 1, μ = 10%. Mennyi a lehívás kockázatsemleges és valódi valószínűsége?</summary>
<div class="ans">$d_2 = \frac{\ln(100/110) + (0{,}05 - 0{,}02)}{0{,}2} = \frac{-0{,}0953 + 0{,}03}{0{,}2} = -0{,}327$, $N(d_2) = 37{,}2\%$. Valódi: $\frac{-0{,}0953 + 0{,}08}{0{,}2} = -0{,}077$, $N(-0{,}077) = 46{,}9\%$.</div></details>
<details><summary>Cornish–Fisher: μ = 0, σ = 10, ferdeség −0,8. Mennyi a 99%-os VaR a normális becsléshez képest?</summary>
<div class="ans">$w = -2{,}326 + \tfrac16(5{,}410 - 1)(-0{,}8) = -2{,}326 - 0{,}588 = -2{,}914$. VaR $= 29{,}1$, a normális 23,3 helyett: 25%-kal több.</div></details>
</div>
</section>
`;

  // ---------- 4. Opciós VaR ----------
  function vizOptVaR(root) {
    const f = frame(root, 'Opciós pozíció VaR-ja öt módszerrel', 'Alaptermék ára ma 100, kamat 5%. 1000 opcióra (illetve 1000 részvényre). A Monte Carlo 20 000 szimulált árfolyamból számol, a valódi várható hozam 0.');
    let pi = 0, h = 1, conf = 0.99;
    modeButtons(f, POS.map(p => p.name), i => { pi = i; if (i === 3) Kx.value = 102; upd(); });
    const box = document.createElement('div'); box.className = 'controls';
    [['99%, 1 nap', 0.99, 1], ['99%, 10 nap', 0.99, 10], ['95%, 1 nap', 0.95, 1]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; h = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    const Kx = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sg = slider(f.ctr, { label: 'Volatilitás σ (évi)', min: 0.1, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const Tm = slider(f.ctr, { label: 'Hátralévő futamidő T (hónap)', min: 0.5, max: 24, step: 0.5, value: 3, format: v => n1(v) + ' hó' }, upd);
    const g1 = document.createElement('div'), g2 = document.createElement('div'), g3 = document.createElement('div');
    const S = 100, r = 0.05, Q = 1000;
    function upd() {
      const K = Kx.value, s = sg.value, T = Tm.value / 12, hy = h / 250, tau = Math.max(T - hy, 1e-6), z = -normInv(1 - conf);
      const b0 = bs(S, K, r, T, s), w = POS[pi].w(b0);
      const val = (St, t) => { const b = bs(St, K, r, t, s); return Q * (w[0] * b.c + w[1] * b.p + w[2] * St); };
      const V0 = val(S, T);
      const dlt = Q * (w[0] * b0.dc + w[1] * b0.dp + w[2]), gam = Q * (w[0] + w[1]) * b0.g;
      const sh = s * Math.sqrt(hy), dd = dlt * S, gg = gam * S * S;
      // teljes újraértékelés (MC)
      const xs = ZS.map(zz => Math.exp(-0.5 * sh * sh + sh * zz) - 1);
      const full = xs.map(x => val(S * (1 + x), tau) - V0).sort((a, b) => a - b);
      const dgs = xs.map(x => dd * x + 0.5 * gg * x * x).sort((a, b) => a - b);
      const vFull = -quant(full, 1 - conf), vDG = -quant(dgs, 1 - conf);
      const vDN = z * Math.abs(dd) * sh, vDGN = z * Math.sqrt(dd * dd * sh * sh + 0.5 * gg * gg * sh ** 4);
      const mu = 0.5 * gg * sh * sh, E2 = dd * dd * sh * sh + 0.75 * gg * gg * sh ** 4, E3 = 4.5 * dd * dd * gg * sh ** 4 + 1.875 * gg ** 3 * sh ** 6;
      const vr = E2 - mu * mu, sdP = Math.sqrt(Math.max(vr, 1e-12)), m3 = E3 - 3 * mu * E2 + 2 * mu ** 3, xi = m3 / sdP ** 3;
      const zq = -z, wq = zq + (zq * zq - 1) * xi / 6, vCF = -(mu + wq * sdP);
      // 1. ábra: érték a horizont végén az árfolyam függvényében
      f.plot.innerHTML = ''; f.plot.className = 'plot';
      const tw = document.createElement('div'); tw.className = 'twin'; tw.append(g1, g2); f.plot.append(tw, g3);
      const sdS = S * sh, lo = S - 4 * sdS, hi = S + 4 * sdS, grid = Array.from({ length: 121 }, (_, k) => lo + (hi - lo) * k / 120);
      const curve = grid.map(St => [St, val(St, tau) - V0]), lin = grid.map(St => [St, dlt * (St - S)]), quad = grid.map(St => [St, dlt * (St - S) + 0.5 * gam * (St - S) ** 2]);
      const ys = curve.map(p => p[1]).concat(lin.map(p => p[1])), ymin = Math.min(...ys), ymax = Math.max(...ys), pad = (ymax - ymin) * 0.08 + 1;
      const dens = grid.map(St => [St, ymin - pad + (normPdf((St - S) / sdS)) / normPdf(0) * (ymax - ymin) * 0.35]);
      draw(g1, {
        width: 420, height: 320,
        x: { domain: [lo, hi], label: `Alaptermék ára ${h} nap múlva`, format: n0 }, y: { domain: [ymin - pad, ymax + pad], label: 'A pozíció P/L-je', format: n0 },
        legend: [{ label: 'Teljes újraértékelés', color: C1 }, { label: 'Delta', color: C2 }, { label: 'Delta–gamma', color: C4 }],
        series: [{ type: 'area', data: dens, color: C3, opacity: 0.18, base: ymin - pad }, { type: 'line', data: curve, color: C1, width: 3, name: 'Teljes' },
          { type: 'line', data: lin, color: C2, width: 2, dash: '7 4', name: 'Delta' }, { type: 'line', data: quad, color: C4, width: 2, dash: '2 3', name: 'Delta–gamma' },
          { type: 'vline', value: S, color: MUTED, dash: '3 3' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>S = ${n1(p[0])}<br>P/L = ${n0(p[1])}`,
      });
      const plo = full[Math.floor(0.001 * full.length)], phi = full[Math.floor(0.999 * full.length)], span = Math.max(phi - plo, 1);
      const hs = histo(full, plo - 0.05 * span, phi + 0.05 * span, 60);
      const nd = Array.from({ length: 81 }, (_, k) => { const x = plo - 0.05 * span + 1.1 * span * k / 80; const sdn = Math.abs(dd) * sh || 1e-9; return [x, normPdf(x / sdn) / sdn]; });
      draw(g2, {
        width: 420, height: 320,
        x: { domain: [plo - 0.05 * span, phi + 0.05 * span], label: 'P/L (MC, teljes újraértékelés)', format: n0 }, y: { domain: [0, hs.max * 1.15], label: 'Sűrűség', format: v => '' },
        legend: [{ label: 'Szimulált P/L', color: C1 }, { label: 'Delta-normál', color: C2 }, { label: 'VaR (teljes)', color: C4 }],
        series: [{ type: 'area', data: hs.pts, color: C1, opacity: 0.35 }, { type: 'line', data: nd.filter(p => p[1] < hs.max * 1.6), color: C2, width: 2, dash: '6 4', name: 'Delta-normál' },
          { type: 'vline', value: -vFull, color: C4, width: 2, dash: '4 3' }, { type: 'vline', value: -vDN, color: C2, width: 1.5, dash: '2 3' }],
        tooltip: (p) => `P/L ≈ ${n0(p[0])}`,
      });
      const all = [vFull, vDG, vCF, vDGN, vDN], mx = Math.max(...all.map(Math.abs)) * 1.05 || 1;
      g3.innerHTML = `<div class="dbars">${dbar('Teljes újraértékelés (MC)', vFull, mx, ft(vFull), true)}${dbar('Delta–gamma MC (részleges szimuláció)', vDG, mx, ft(vDG))}${dbar('Delta–gamma + Cornish–Fisher', vCF, mx, ft(vCF))}${dbar('Delta–gamma normál (előadás képlete)', vDGN, mx, ft(vDGN))}${dbar('Delta-normál', vDN, mx, ft(vDN))}</div>`;
      f.out.innerHTML = `<span>Pozíció értéke: <b>${ft(V0)}</b></span><span>Delta: <b>${n1(dlt)}</b> db</span><span>Gamma: <b>${n2(gam)}</b></span><span>Ferdeség (δ–γ): <b>${n2(xi)}</b></span><span>A delta-normál ${vDN > vFull ? 'felül' : 'alá'}becsül: <b>${p0(Math.abs(vDN / vFull - 1))}</b></span>`;
      explain(f.calc, null, [
        [`<b>1. A BSM-ár és a görögök ma</b> (K = ${n0(K)}, σ = ${p0(s)}, T = ${n2(T)} év). A pozíció (${POS[pi].name}) deltája és gammája a darabszámokkal súlyozva:`,
          String.raw`d_1 = ${F(b0.d1, 3)}, \; N(d_1) = ${F(b0.dc, 3)}, \; \Gamma_1 = \frac{N'(d_1)}{S\sigma\sqrt T} = ${F(b0.g, 4)} \;\Rightarrow\; \Delta_P = ${F(dlt, 1)}, \; \Gamma_P = ${F(gam, 2)}`],
        ['<b>2. Az alaptermék változásának szórása</b> a horizontra (évi volatilitás × gyök(napok/250)):',
          String.raw`\sigma_h = ${F(s, 2)}\sqrt{${h}/250} = ${Pc(sh, 3)}, \qquad \sigma(\Delta S) = 100\cdot ${F(sh, 4)} = ${F(sdS, 3)}`],
        ['<b>3. Delta-normál VaR</b>: a pozíciót \\(\\Delta_P\\) darab részvénynek tekintjük:',
          String.raw`\text{VaR} = z\,|\Delta_P|\,S\,\sigma_h = ${F(z, 3)}\cdot ${F(Math.abs(dlt), 1)}\cdot 100\cdot ${F(sh, 4)} = ${FT(vDN)}`],
        ['<b>4. Delta–gamma normál</b> (az előadás képlete): a gamma tag a varianciát növeli, de az eloszlást továbbra is normálisnak és nulla várható értékűnek vesszük:',
          String.raw`\text{VaR} = z\sqrt{\Delta_P^2 S^2\sigma_h^2 + \tfrac12\Gamma_P^2 S^4\sigma_h^4} = ${F(z, 3)}\sqrt{${FT(dd * dd * sh * sh)} + ${FT(0.5 * gg * gg * sh ** 4)}} = ${FT(vDGN)}`],
        ['<b>5. Cornish–Fisher</b>: a delta–gamma közelítés momentumaiból (Isserlis) átlag, szórás és ferdeség, majd a korrigált kvantilis:',
          String.raw`\mu = ${FT(mu)}, \quad \sigma_P = ${FT(sdP)}, \quad \xi = ${F(xi, 3)} \\ w_q = ${F(zq, 3)} + \tfrac16(${F(zq * zq, 3)} - 1)\cdot ${FP(xi, 3)} = ${F(wq, 3)}, \quad \text{VaR} = -(\mu + w_q\sigma_P) = ${FT(vCF)}`],
        ['<b>6. Delta–gamma MC (részleges szimuláció)</b>: a szimulált árváltozásokat a másodfokú közelítésbe tesszük, és a kvantilist vesszük. Gyors, mert nem kell újraárazni:',
          String.raw`\Delta P_i = \delta x_i + \tfrac12\gamma x_i^2, \quad \delta = ${FT(dd)}, \; \gamma = ${FT(gg)} \;\Rightarrow\; \text{VaR} = ${FT(vDG)}`],
        ['<b>7. Teljes újraértékelés</b>: minden szimulált árfolyamon újraárazzuk a pozíciót BSM-mel, \\(T - h\\) hátralévő idővel, és a 20 000 P/L ' + (conf === 0.99 ? '1%-os (a 200. legrosszabb)' : '5%-os (az 1000. legrosszabb)') + ' kvantilisét vesszük:',
          String.raw`\text{VaR} = -\Delta P_{(${conf === 0.99 ? 200 : 1000})} = ${FT(vFull)}`],
        [vDN < 0.2 * vFull ? 'A delta itt közel nulla, ezért a delta-normál VaR szinte semmit nem mutat, holott a pozíció mindkét irányú nagy mozgásnál veszít. Ez a Barings-csapda.' : (gam < 0 ? 'Negatív gammánál a veszteségoldali farok hosszabb: a delta-normál módszer alábecsül, a Cornish–Fisher és a delta–gamma MC közelebb kerül a teljes újraértékeléshez.' : (gam > 0 ? 'Pozitív gammánál a veszteség korlátos (legfeljebb a díj), az eloszlás jobbra ferde: a delta-normál VaR túl magas.' : 'Lineáris pozíciónál a módszerek (a lognormális eloszlás kis ferdeségétől eltekintve) egybeesnek.')), null],
      ]);
    }
    upd();
  }

  // ---------- 5. Cornish–Fisher ----------
  function vizCF(root) {
    const f = frame(root, 'Cornish–Fisher-korrekció: mennyit számít a ferdeség és a csúcsosság?', 'Alapbeállítás: Hull 15.3 példája (μ = −0,2; σ = 2,2; ξ = −0,4; κ = 3,3).');
    const mu = slider(f.ctr, { label: 'Átlag μ_P', min: -2, max: 2, step: 0.1, value: -0.2, format: n1 }, upd);
    const sd = slider(f.ctr, { label: 'Szórás σ_P', min: 0.5, max: 5, step: 0.1, value: 2.2, format: n1 }, upd);
    const xi = slider(f.ctr, { label: 'Ferdeség ξ_P', min: -1.5, max: 1.5, step: 0.05, value: -0.4, format: n2 }, upd);
    const ku = slider(f.ctr, { label: 'Csúcsosság κ_P', min: 2, max: 6, step: 0.1, value: 3.3, format: n1 }, upd);
    let q = 0.01;
    modeButtons(f, ['q = 1% (99%)', 'q = 5% (95%)'], i => { q = i === 0 ? 0.01 : 0.05; upd(); });
    const g1 = document.createElement('div'), g2 = document.createElement('div');
    function upd() {
      const zq = normInv(q), m = mu.value, s = sd.value, x = xi.value, k = ku.value;
      const w3 = zq + (zq * zq - 1) * x / 6, w4 = w3 + (zq ** 3 - 3 * zq) * (k - 3) / 24;
      const qN = m + zq * s, q3 = m + w3 * s, q4 = m + w4 * s;
      f.plot.innerHTML = ''; f.plot.className = 'plot twin'; f.plot.append(g1, g2);
      const XS = Array.from({ length: 61 }, (_, i) => -1.5 + 3 * i / 60);
      draw(g1, {
        width: 420, height: 300,
        x: { domain: [-1.5, 1.5], label: 'Ferdeség ξ', format: n1 }, y: { domain: [-3.6, -1.2], label: `w_q (q = ${p0(q)})`, format: n1 },
        legend: [{ label: 'Csak ferdeséggel', color: C1 }, { label: `+ csúcsosság (κ = ${n1(k)})`, color: C4 }, { label: 'Normális z_q', color: MUTED }],
        series: [{ type: 'line', data: XS.map(v => [v, zq + (zq * zq - 1) * v / 6]), color: C1, width: 2.5, name: 'CF3' },
          { type: 'line', data: XS.map(v => [v, zq + (zq * zq - 1) * v / 6 + (zq ** 3 - 3 * zq) * (k - 3) / 24]), color: C4, width: 2, dash: '6 4', name: 'CF4' },
          { type: 'hline', value: zq, color: MUTED, dash: '3 3' }, { type: 'points', data: [[x, w3]], color: C1, r: 5, name: 'CF3' }, { type: 'points', data: [[x, w4]], color: C4, r: 5, name: 'CF4' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>ξ = ${n2(p[0])}<br>w = ${n3(p[1])}`,
      });
      const mx = Math.max(-qN, -q3, -q4, 0.1) * 1.05;
      g2.innerHTML = `<div class="dbars">${dbar('Normális VaR', -qN, mx, n3(-qN))}${dbar('Ferdeséggel (CF3)', -q3, mx, n3(-q3), true)}${dbar('Ferdeséggel és csúcsossággal (CF4)', -q4, mx, n3(-q4), true)}</div><p class="small">A VaR a ${p0(q)}-os kvantilis ellentettje. Negatív ferdeség (short gamma) és 3-nál nagyobb csúcsosság (vastag farok) növeli.</p>`;
      f.out.innerHTML = `<span>z_q = <b>${n3(zq)}</b></span><span>w_q (ferdeséggel) = <b>${n3(w3)}</b></span><span>w_q (+ csúcsosság) = <b>${n3(w4)}</b></span><span>VaR: <b>${n3(-qN)}</b> → <b>${n3(-q4)}</b> (${p0(-q4 / -qN - 1)})</span>`;
      explain(f.calc, null, [
        ['<b>1. Normális kvantilis</b>: átlag + z-szer szórás:', String.raw`\Delta P_q = ${F(m, 2)} + (${F(zq, 3)})\cdot ${F(s, 2)} = ${F(qN, 3)}`],
        ['<b>2. Ferdeségkorrekció.</b> Negatív ferdeségnél (\\(\\xi < 0\\)) a \\(w_q\\) negatívabb lesz, mint \\(z_q\\), a kvantilis lejjebb csúszik:',
          String.raw`w_q = ${F(zq, 3)} + \tfrac16(${F(zq * zq, 3)} - 1)\cdot ${FP(x, 2)} = ${F(w3, 3)}, \qquad \Delta P_q = ${F(m, 2)} + (${F(w3, 3)})\cdot ${F(s, 2)} = ${F(q3, 3)}`],
        ['<b>3. Csúcsosságkorrekció</b>: a többletcsúcsosság (\\(\\kappa - 3\\)) vastagítja a farkakat:',
          String.raw`w_q = ${F(w3, 3)} + \tfrac1{24}\big((${F(zq, 3)})^3 - 3\cdot(${F(zq, 3)})\big)(${F(k, 1)} - 3) = ${F(w4, 3)}, \qquad \Delta P_q = ${F(q4, 3)}`],
        ['A Cornish–Fisher-közelítés kis és közepes ferdeségnél jó; nagyon ferde eloszlásnál (például erősen short gamma pozíció 10 napra) pontatlan lehet, ott a szimuláció megbízhatóbb.', null],
      ]);
    }
    upd();
  }

  // ---------- 7. Lehívás valószínűsége ----------
  function vizEx(root) {
    const f = frame(root, 'A lehívás valószínűsége a kötési ár függvényében', 'S = 100, r = 5%. N(d₂): kockázatsemleges, a μ-vel számolt görbe: valódi valószínűség; N(d₁): a delta.');
    const sg = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const Tm = slider(f.ctr, { label: 'Futamidő T (év)', min: 0.1, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const mu = slider(f.ctr, { label: 'Valódi várható hozam μ', min: -0.05, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const Ks = slider(f.ctr, { label: 'Kiemelt kötési ár K', min: 60, max: 150, step: 1, value: 110, format: n0 }, upd);
    const S = 100, r = 0.05;
    function upd() {
      const s = sg.value, T = Tm.value, m = mu.value, K0 = Ks.value, sq = s * Math.sqrt(T);
      const d2 = K => (Math.log(S / K) + (r - s * s / 2) * T) / sq, dP = K => (Math.log(S / K) + (m - s * s / 2) * T) / sq;
      const KK = Array.from({ length: 91 }, (_, i) => 60 + i);
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [60, 150], label: 'Kötési ár K', format: n0 }, y: { domain: [0, 1], label: 'Valószínűség', format: p0 },
        legend: [{ label: 'Q(S_T > K) = N(d₂)', color: C1 }, { label: `P(S_T > K), μ = ${p1(m)}`, color: C4 }, { label: 'N(d₁) = delta', color: C2 }],
        series: [{ type: 'line', data: KK.map(K => [K, normCdf(d2(K))]), color: C1, width: 3, name: 'N(d₂)' }, { type: 'line', data: KK.map(K => [K, normCdf(dP(K))]), color: C4, width: 2.5, dash: '6 4', name: 'Valódi' },
          { type: 'line', data: KK.map(K => [K, normCdf(d2(K) + sq)]), color: C2, width: 2, dash: '2 3', name: 'N(d₁)' }, { type: 'vline', value: K0, color: MUTED, dash: '3 3' }, { type: 'vline', value: S, color: MUTED, dash: '1 4' },
          { type: 'points', data: [[K0, normCdf(d2(K0))]], color: C1, r: 5, name: 'N(d₂)' }, { type: 'points', data: [[K0, normCdf(dP(K0))]], color: C4, r: 5, name: 'Valódi' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>K = ${n0(p[0])}<br>${p1(p[1])}`,
      });
      const a = d2(K0), b = dP(K0);
      f.out.innerHTML = `<span>K = ${n0(K0)}: N(d₂) = <b>${p1(normCdf(a))}</b></span><span>valódi: <b>${p1(normCdf(b))}</b></span><span>N(d₁) = <b>${p1(normCdf(a + sq))}</b></span><span>Put lehívása: <b>${p1(1 - normCdf(a))}</b></span><span>Digitális call ára: <b>${n3(Math.exp(-r * T) * normCdf(a))}</b></span>`;
      explain(f.calc, null, [
        [`<b>1. A d₂ a kiemelt K = ${n0(K0)} kötési árra</b>: a lejárati log-árfolyam várható értéke (kockázatsemlegesen \\(r\\)-rel) és a kötési ár távolsága, szórásegységben:`,
          String.raw`d_2 = \frac{\ln(100/${F(K0, 0)}) + (0{,}05 - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(s, 2)}\sqrt{${F(T, 1)}}} = \frac{${F(Math.log(S / K0), 4)} + ${F((r - s * s / 2) * T, 4)}}{${F(sq, 4)}} = ${F(a, 4)}`],
        ['<b>2. A kockázatsemleges lehívási valószínűség</b> a standard normális eloszlásfüggvény értéke:', String.raw`Q(S_T > ${F(K0, 0)}) = N(${F(a, 4)}) = ${Pc(normCdf(a), 2)}`],
        [`<b>3. A valódi valószínűség</b> ugyanez, csak \\(r\\) helyett a várható hozam \\(\\mu = ${F(m, 3)}\\) áll a képletben:`,
          String.raw`P(S_T > ${F(K0, 0)}) = N\Big(\frac{${F(Math.log(S / K0), 4)} + (${F(m, 3)} - ${F(s * s / 2, 4)})\cdot ${F(T, 1)}}{${F(sq, 4)}}\Big) = N(${F(b, 4)}) = ${Pc(normCdf(b), 2)}`],
        ['<b>4. Az N(d₁)</b> a d₂-nél egy \\(\\sigma\\sqrt T\\)-vel nagyobb argumentumú: mindig nagyobb, mint N(d₂). Ez a call deltája, nem a lehívás valószínűsége:',
          String.raw`d_1 = d_2 + \sigma\sqrt T = ${F(a, 4)} + ${F(sq, 4)} = ${F(a + sq, 4)}, \qquad N(d_1) = ${Pc(normCdf(a + sq), 2)}`],
        ['Ha a volatilitás nő, a görbék laposodnak: a pénzen kívüli opciók lehívása valószínűbbé, a pénzen belülieké kevésbé valószínűvé válik. Hosszabb futamidőnél a kockázati prémium (\\(\\mu - r\\)) hatása is nő, ezért a valódi és a kockázatsemleges valószínűség jobban eltér.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t05'] = {
    glossary: {
      defs: {
        Delta: ['Delta (Δ)', 'Az opció árának érzékenysége az alaptermék árára: ∂c/∂S. Callnál N(d₁), putnál N(d₁) − 1.'],
        Gamma: ['Gamma (Γ)', 'A delta változása az alaptermék árával: ∂²c/∂S² = N′(d₁)/(Sσ√T). Long opciónál pozitív.'],
        nu: ['Vega (ν)', 'Az opció árának érzékenysége a volatilitásra: S·N′(d₁)·√T.'],
        Theta: ['Théta (Θ)', 'Az opció értékének változása az idő múlásával (időérték-csökkenés).'],
        rhog: ['Ró (ρ)', 'Az opció árának érzékenysége a kamatlábra; callnál K·T·e^(−rT)·N(d₂).'],
        S: ['Alaptermék ára (S)', 'A mai árfolyam; S_T a lejárati (jövőbeli) árfolyam.'], K: ['Kötési árfolyam (K, X)', 'Az az ár, amelyen az opció birtokosa vehet (call) vagy eladhat (put).'],
        d1: ['d₁', '[ln(S/K) + (r + σ²/2)T] / (σ√T). N(d₁) a call deltája.'], d2: ['d₂', 'd₁ − σ√T. N(d₂) a lehívás kockázatsemleges valószínűsége.'],
        N: ['N(·)', 'A standard normális eloszlásfüggvény; N′(·) a sűrűségfüggvény.'], T: ['Futamidő (T)', 'Az opció lejáratáig hátralévő idő években.'],
        xi: ['Ferdeség (ξ)', 'A harmadik standardizált momentum. Negatív: hosszabb bal (veszteség-) farok.'], kappa: ['Csúcsosság (κ)', 'A negyedik standardizált momentum; normálisnál 3.'],
        wq: ['w_q', 'A Cornish–Fisher-korrigált kvantilis szórásegységben.'], zq: ['z_q', 'A standard normális eloszlás q-kvantilise (q = 1%: −2,326).'],
        sigh: ['σ_h', 'Az alaptermék százalékos változásának szórása a VaR horizontján: σ·√(h/250).'],
        P: ['Pozíció értéke (P)', 'Az opciós (vagy derivatív) portfólió értéke; ΔP a változása.'],
        dl: ['δ', 'Delta forintosítva: az értékváltozás az alaptermék egységnyi százalékos változására (S·Δ).'], gl: ['γ', 'Gamma forintosítva: S²·Γ.'],
        mu: ['Várható hozam (μ)', 'A valódi (nem kockázatsemleges) várható hozam; a P/L-nél μ_P a várható értéke.'],
        f: ['A forward értéke (f)', 'f = S − P·K: long alaptermék és short zérókupon kötvény.'], Q: ['Q', 'Kockázatsemleges valószínűség; a devizaforward képletében a devizakötvény ára.'],
      },
      symbols: [
        [String.raw`\\Delta(?=_|\s*[,=)]|\\cdot|\\,)`, 'Delta'], [String.raw`\\Gamma(?![A-Za-z])`, 'Gamma'], [String.raw`\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\Theta(?![A-Za-z])`, 'Theta'],
        [String.raw`\\rho(?![A-Za-z])`, 'rhog'], [String.raw`\\xi(?:_P)?`, 'xi'], [String.raw`\\kappa(?:_P)?`, 'kappa'], [String.raw`w_q`, 'wq'], [String.raw`z_q`, 'zq'], [String.raw`\\sigma_h`, 'sigh'],
        [String.raw`d_1`, 'd1'], [String.raw`d_2`, 'd2'], [String.raw`(?<![A-Za-z\\{])S(?:_T)?(?![A-Za-z])`, 'S'], [String.raw`(?<![A-Za-z\\{])K(?![A-Za-z])`, 'K'],
        [String.raw`(?<![A-Za-z\\{])T(?![A-Za-z])`, 'T'], [String.raw`(?<![A-Za-z\\{])N(?=\()`, 'N'], [String.raw`\\delta(?![A-Za-z])`, 'dl'], [String.raw`\\gamma(?![A-Za-z])`, 'gl'],
        [String.raw`\\mu(?:_P)?(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{])P(?![A-Za-z(_]|\\cdot)`, 'P'],
      ],
      terms: [
        ['delta-normál', 'Delta-normál módszer', 'A pozíciót a deltájával lineárisan közelíti, és normális eloszlást feltételez.'], ['delta–gamma', 'Delta–gamma közelítés', 'Taylor-sor első két tagja: ΔP ≈ Δ·ΔS + ½Γ·ΔS².'],
        ['teljes újraértékelés', 'Teljes újraértékelés', 'A pozíció pontos újraárazása minden forgatókönyvben.'], ['Cornish–Fisher', 'Cornish–Fisher-sorfejtés', 'Kvantilis becslése a momentumokból (ferdeség, csúcsosság).'],
        ['deltasemleges', 'Deltasemleges', 'A portfólió deltája nulla: kis árváltozásra az értéke nem változik.'], ['terpesz', 'Terpesz (straddle)', 'Azonos kötési árú call és put együtt. A short terpesz a piac nyugalmára fogad.'],
        ['kockázatsemleges', 'Kockázatsemleges valószínűség', 'Az a mérték, amely szerint minden eszköz várható hozama a kockázatmentes kamat.'], ['lehívás', 'Lehívás', 'Az opciós jog gyakorlása: callnál vétel, putnál eladás a kötési áron.'],
        ['nemlineáris', 'Nemlineáris termék', 'Az értékváltozása nem állandó többszöröse az alaptermék árváltozásának (opciók).'], ['Monte Carlo', 'Monte Carlo szimuláció', 'Sok véletlen forgatókönyv generálása és a pozíció újraértékelése bennük.'],
        ['RORAC', 'RORAC', 'Return on Risk Adjusted Capital: eredmény / VaR (kockázati tőke).'], ['nováció', 'Nováció', 'A központi szerződő fél belép mindkét fél helyére az ügyletben.'],
        ['letét', 'Letét (margin)', 'A derivatív pozíció biztosítéka a központi szerződő félnél: alapletét és napi változó letét.'], ['ferdeség', 'Ferdeség', 'Az eloszlás aszimmetriája (harmadik standardizált momentum).'],
        ['csúcsosság', 'Csúcsosság', 'A farkak vastagsága (negyedik standardizált momentum); normálisnál 3.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizOptVaR(c.querySelector('#viz-optvar')); vizCF(c.querySelector('#viz-cf')); vizEx(c.querySelector('#viz-ex'));
      wireJumps(c);
    },
  };
})();
