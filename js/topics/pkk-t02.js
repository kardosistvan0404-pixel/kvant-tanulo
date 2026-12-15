/* PKK · 2. tétel: piaci kockázat, kockázati mértékek és tulajdonságaik, koherens kockázati mérték, egy eszköz VaR-ja,
   a VaR-számítás módszerei (delta-normál, historikus, historikus szimuláció / bootstrap, Monte Carlo), expected shortfall.
   Források: PKK szóbeli tételsor (2024), PKK 2. előadás, képletgyűjtemény (ES normális esetben), szorgalmi feladatok
   (ES levezetése, exponenciálisan súlyozott historikus VaR), Hull: Risk Management and Financial Institutions, III. rész. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv, normCdf, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);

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
  function histo(xs, lo, hi, bins, wts) {
    const w = (hi - lo) / bins, c = new Array(bins).fill(0), tot = wts ? wts.reduce((a, b) => a + b, 0) : xs.length;
    xs.forEach((x, i) => { const k = Math.floor((x - lo) / w); if (k >= 0 && k < bins) c[k] += wts ? wts[i] : 1; });
    const pts = []; c.forEach((n, k) => { const h = n / (tot * w); pts.push([lo + k * w, h], [lo + (k + 1) * w, h]); });
    return { pts: [[lo, 0]].concat(pts, [[hi, 0]]), max: Math.max(...c) / (tot * w) };
  }
  // súlyozott alsó kvantilis: a legkisebb értékektől halmozzuk a súlyt
  function wq(xs, ws, p) {
    const idx = xs.map((x, i) => i).sort((a, b) => xs[a] - xs[b]); const tot = ws.reduce((a, b) => a + b, 0); let acc = 0;
    for (const i of idx) { acc += ws[i] / tot; if (acc >= p) return xs[i]; } return xs[idx[idx.length - 1]];
  }
  const q = (arr, p) => { const s = arr.slice().sort((a, b) => a - b); return s[Math.max(0, Math.min(s.length - 1, Math.floor(p * s.length)))]; };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 2. tétel</p>
  <h1>Kockázati mértékek és a kockáztatott érték (VaR)</h1>
  <p class="hero-lead">Hogyan lehet egyetlen számba sűríteni, mennyit veszíthet egy bank egy pozíción? A tétel bemutatja, mit várunk el egy jó kockázati mértéktől, miért nem teljesíti mindezt a VaR, mit javít rajta az expected shortfall, és milyen módszerekkel számolható a VaR a gyakorlatban.</p>
  <div class="hero-formula">$$P\big(\Delta V < -\text{VaR}\big) = 1 - \htmlClass{c-beta}{\alpha} \qquad \text{VaR} = \text{Szorzó}\cdot\text{Pozícióméret}\cdot\htmlClass{c-prem}{\sigma}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>konfidenciaszint (95%, 99%)</span><span><i class="c-prem-bg"></i>a hozam szórása a τ időtávon</span></div>
  </div>
  <ol class="story">
    <li><a href="#t2-mertek"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 H110" stroke="currentColor" stroke-width="2"/><path d="M24 56 V22 M60 56 V10 M96 56 V34" stroke="var(--hero-accent)" stroke-width="6"/></svg><b>1. Kockázati mértékek</b><span>Szórás, VaR, ES</span></a></li>
    <li><a href="#t2-koherens"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="40" height="36" rx="5" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="70" y="14" width="40" height="36" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M56 32 H64" stroke="currentColor" stroke-width="2.5"/></svg><b>2. Koherencia</b><span>Szubadditivitás</span></a></li>
    <li><a href="#t2-var"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C30 56 40 8 60 8 C80 8 90 56 112 56" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 56 C18 56 22 50 28 44 V56 Z" fill="var(--hero-accent)"/></svg><b>3. Egy eszköz VaR-ja</b><span>Delta-normál</span></a></li>
    <li><a href="#t2-modszerek"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="10" y="40" width="10" height="16"/><rect x="24" y="26" width="10" height="30"/><rect x="38" y="12" width="10" height="44"/><rect x="52" y="20" width="10" height="36"/><rect x="66" y="34" width="10" height="22"/><rect x="80" y="44" width="10" height="12"/></g></svg><b>4. Módszerek</b><span>Historikus, MC</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t2-hatter">Elmélet</a><a href="#t2-mertek">Kockázati mértékek</a><a href="#t2-koherens">Koherens mérték</a><a href="#t2-var">Egy eszköz VaR-ja</a>
  <a href="#t2-modszerek">Módszerek</a><a href="#t2-folyamat">A VaR a bankban</a><a href="#t2-hibak">Hibák</a><a href="#t2-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t2-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Piaci kockázat</b><i>market risk</i><p>Annak a lehetősége, hogy egy pozíció értéke a piaci árak (részvényárfolyam, kamat, devizaárfolyam, árupiaci ár) kedvezőtlen változása miatt csökken. A bankok kereskedési könyvének fő kockázata.</p></div>
  <div><b>Kereskedési könyv</b><i>trading book</i><p>A bank azon pozíciói, amelyeket rövid távú eladás, árfolyamnyereség vagy fedezés céljából tart, és naponta piaci áron értékel. A banki könyvvel (hitelek, lejáratig tartott eszközök) szemben ezekre piaci kockázati tőkét kell képezni.</p></div>
  <div><b>Kockázati mérték</b><i>risk measure</i><p>Egy függvény, amely egy pozíció jövőbeli értékének (vagy veszteségének) eloszlásához egyetlen számot rendel: ennyi a kockázat. Ebből számolják a tőkekövetelményt és a limiteket. Példák: szórás, VaR, expected shortfall.</p></div>
  <div><b>Kvantilis</b><i>quantile</i><p>Az eloszlás $p$-kvantilise az az érték, amelynél kisebb értéket $p$ valószínűséggel kapunk. A VaR a P/L eloszlás alsó, $(1-\alpha)$-kvantilisének ellentettje.</p></div>
  <div><b>Konfidenciaszint és időtáv</b><i>α, τ</i><p>A VaR két paramétere. A konfidenciaszint ($\alpha$, például 99%) azt mondja meg, milyen valószínűséggel nem lépjük túl a VaR-t; az időtáv ($\tau$, például 10 nap) azt, mennyi idő alatt. A bázeli belső modellekben 99% és 10 nap.</p></div>
  <div><b>P/L</b><i>profit and loss</i><p>A pozíció értékváltozása a vizsgált időtáv alatt: $\Delta V = V_{t+\tau} - V_t$. Pozitív nyereség, negatív veszteség. A kockázatmérés ennek az eloszlásáról szól.</p></div>
  <div><b>Normális üzletmenet</b><i>normal market conditions</i><p>A VaR azt feltételezi, hogy a piac a megszokott módon működik: a pozíció az időtáv alatt nem változik, és likvid piacon értékelhető. Válságban, amikor ez nem teljesül, a VaR nem mond semmit; erre szolgál a stresszteszt.</p></div>
  <div><b>Expected shortfall</b><i>ES, CVaR, várható alsóági veszteség</i><p>A VaR-nál nagyobb veszteségek átlaga: ha már bekövetkezett a „rossz” $(1-\alpha)$ valószínűségű eset, mennyi a várható veszteség. A farok alakját is figyelembe veszi.</p></div>
  <div><b>Bootstrap</b><i>bootstrap</i><p>Statisztikai újramintavételezés: a megfigyelt adatokból visszatevéssel véletlenszerűen húzunk, és a húzásokból építünk új mintákat. Így a valódi (nem feltételezett) eloszlásból kapunk forgatókönyveket.</p></div>
  <div><b>Visszamérés</b><i>backtesting</i><p>Annak ellenőrzése, hogy a múltban a tényleges veszteségek hányszor lépték túl a VaR-t. 99%-os VaR-nál 250 napból átlagosan 2,5 túllépés várható; sokkal több a modell gyengeségét jelzi.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A VaR a J.P. Morgan bankban született: a legenda szerint Dennis Weatherstone vezérigazgató a 80-as évek végén egyetlen lapot kért minden nap 16:15-kor, amely megmondja, mennyit veszíthet a bank a következő 24 órában. Ebből lett a <b>„4:15-ös jelentés”</b>, majd 1994-ben a nyilvánossá tett <b>RiskMetrics</b> módszertan, amely a delta-normál VaR-t és a kovarianciamátrixok becslését iparági szabvánnyá tette. A Bázeli Bizottság 1996-ban (Market Risk Amendment) engedélyezte, hogy a bankok belső VaR-modellel (99%, 10 nap, legalább hármas szorzóval) számolják a piaci kockázat tőkekövetelményét.</p>
<p>A VaR elméleti hiányosságát <b>Artzner, Delbaen, Eber és Heath</b> 1999-es cikke (<i>Coherent Measures of Risk</i>) fogalmazta meg: megadták, milyen tulajdonságokat várunk el egy „jó” kockázati mértéktől, és megmutatták, hogy a VaR nem szubadditív. Az expected shortfallt Acerbi és Tasche (2002) tette népszerűvé mint koherens alternatívát. A 2008-as válság után a Bázeli Bizottság az <b>FRTB</b> (Fundamental Review of the Trading Book) keretében a kereskedési könyvben a 99%-os VaR helyett a 97,5%-os expected shortfallra tért át.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A VaR egy kvantilis</strong><p>„Legfeljebb mekkora lehet a holnapi veszteség 99%-os valószínűséggel?” Arról nem szól, mekkora a veszteség a maradék 1%-ban.</p></div>
  <div class="tile t2"><strong>Az ES a farok átlaga</strong><p>A VaR-nál rosszabb esetek átlagos vesztesége. Koherens, ezért a diverzifikációt mindig jutalmazza.</p></div>
  <div class="tile t3"><strong>A módszer az eloszlásról szól</strong><p>A delta-normál, a historikus és a Monte Carlo módszer abban különbözik, honnan veszi a kockázati tényezők jövőbeli eloszlását: képletből, a múltból vagy szimulációból.</p></div>
</div>

<details class="derive"><summary>Levezetés: az expected shortfall képlete normális eloszlásra (szorgalmi feladat)</summary>
<p><b>1. A VaR transzformálható a paraméterekkel.</b> Ha $X \sim N(\mu, \sigma)$, akkor $X = \mu + \sigma Z$, ahol $Z \sim N(0,1)$. Mivel $x \mapsto \mu + \sigma x$ növekvő, a kvantilisek is így transzformálódnak: $q_p(X) = \mu + \sigma\,q_p(Z) = \mu + \sigma N^{-1}(p)$. Ugyanígy a feltételes várható érték is: $E[X \mid X \le q_p(X)] = \mu + \sigma\,E[Z \mid Z \le N^{-1}(p)]$.</p>
<p><b>2. A standard normális alsó farkának átlaga.</b> Legyen $y = N^{-1}(1-\alpha)$ (negatív szám). Mivel $\varphi'(z) = -z\varphi(z)$:</p>
$$E[Z \mid Z \le y] = \frac{1}{1-\alpha}\int_{-\infty}^{y} z\,\varphi(z)\,dz = \frac{1}{1-\alpha}\Big[-\varphi(z)\Big]_{-\infty}^{y} = -\frac{\varphi(y)}{1-\alpha} = -\frac{e^{-y^2/2}}{\sqrt{2\pi}\,(1-\alpha)}$$
<p><b>3. Az általános képlet</b> (a képletgyűjtemény alakjában, a hozam skáláján, ahol a farok átlaga negatív):</p>
$$ES = \mu - \sigma\,\frac{e^{-Y^2/2}}{\sqrt{2\pi}\,(1-\alpha)}, \qquad Y = N^{-1}(1-\alpha)$$
<p>99%-on $Y = -2{,}326$, és $\varphi(Y)/(1-\alpha) = 0{,}02665/0{,}01 = 2{,}665$: a normális ES 99%-on 2,665 szórás, a VaR 2,326. 97,5%-on az ES $2{,}338$ szórás, majdnem pontosan a 99%-os VaR; ezért választották az FRTB-ben ezt a szintet.</p>
</details>

<h3>A VaR feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A pozíció az időtáv alatt nem változik.</b> A VaR egy adott, „befagyasztott” portfólió kockázatát méri. Ha a kereskedő a nap folyamán átrendezi a pozícióit, a mért kockázat már nem a valódi; ezért a hosszabb időtávú (10 napos) VaR-t is a mai pozícióra számoljuk.</p>
<p><b>2. Normális üzletmenet és likvid piac.</b> Feltesszük, hogy a pozíció a piaci áron értékelhető és szükség esetén lezárható. Illikvid piacon a tényleges veszteség nagyobb lehet, mert eladni is csak engedménnyel lehet.</p>
<p><b>3. A múlt jól jellemzi a jövőt.</b> Mindegyik módszer múltbeli adatból becsül (szórást, korrelációt vagy magát az eloszlást). Ha a piaci rezsim megváltozik, a becslés elavul; ezért kell visszamérni és stressztesztelni.</p>
<p><b>4. A delta-normál módszerben: normális hozamok és lineáris pozíció.</b> Ekkor a P/L is normális, és a VaR csak a szóráson múlik. Vastag farkú hozamoknál ez alábecsül, opcióknál (nemlineáris pozíció) pedig hibás lehet.</p>
<p><b>5. Az időbeli skálázásnál ($\sqrt{\tau}$-szabály): független, azonos eloszlású napi hozamok.</b> Csak így lesz a $\tau$ napos szórás a napi $\sqrt{\tau}$-szerese. Ha a hozamok autokorreláltak vagy a volatilitás változik, a skálázott VaR torzít; minden más esetben a $\tau$ napos hozamokat közvetlenül kell számolni.</p>
</div>
</section>

<section class="sec" id="t2-mertek">
<h2><span class="num">1</span>Kockázat, kockázati mértékek</h2>
<p>A kockázat mérésére többféle szám használható, és mindegyik mást ragad meg az eloszlásból:</p>
<div class="tiles">
  <div class="tile t1"><strong>Szórás (volatilitás)</strong><p>Az eloszlás teljes szélessége, a felfelé és lefelé mozgást egyformán bünteti. Egyszerű, de nem veszteségmérték, és vastag farknál keveset mond a szélsőséges esetekről.</p></div>
  <div class="tile t2"><strong>Kockáztatott érték (VaR)</strong><p>A P/L eloszlás alsó kvantilise: $\text{VaR}_{\alpha} = -F^{-1}(1-\alpha)$. Könnyen kommunikálható („99%-ban 10 nap alatt legfeljebb ennyi”), de a farok alakjáról nem mond semmit.</p></div>
  <div class="tile t3"><strong>Expected shortfall (ES)</strong><p>A VaR-nál nagyobb veszteségek átlaga: $ES_{\alpha} = -E[\Delta V \mid \Delta V \le -\text{VaR}_{\alpha}]$. Mindig legalább akkora, mint a VaR, és érzékeny a farok vastagságára.</p></div>
</div>
<p>Az előadás definíciója szerint a VaR egy $V_t$ értékű portfólió maximális jövőbeli vesztesége adott $\tau$ időtáv múlva, adott $\alpha$ szinten, normális üzletmenetet feltételezve. Ha $F$ a $\tau$ alatti értékváltozás ($dV_\tau$) eloszlásfüggvénye, akkor $F(dV_\tau &lt; \text{VaR}) = 1 - \alpha$, vagyis $\text{VaR} = F^{-1}(dV_\tau,\ 1 - \alpha)$ (itt a VaR negatív számként, a veszteség előjelével szerepel). Az alábbi ábrán ugyanakkora szórású, de eltérő alakú eloszlásokon hasonlíthatod össze a mértékeket:</p>
<div class="viz" id="viz-meas"></div>
</section>

<section class="sec" id="t2-koherens">
<h2><span class="num">2</span>Koherens kockázati mérték</h2>
<p>Artzner és szerzőtársai négy tulajdonságot (axiómát) írtak elő. Legyen $\rho(X)$ az $X$ jövőbeli értékű pozíció kockázata (az a tőke, amit mellé kell tenni):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">1. Monotonitás</span>$$X \le Y \;\Rightarrow\; \rho(X) \ge \rho(Y)$$<p>Ha egy pozíció minden állapotban rosszabb, a kockázata nem lehet kisebb.</p></div>
  <div class="fcard"><span class="flabel">2. Eltolás-invariancia</span>$$\rho(X + c) = \rho(X) - c$$<p>Ha $c$ biztos készpénzt teszünk a pozíció mellé, a szükséges tőke ennyivel csökken.</p></div>
  <div class="fcard"><span class="flabel">3. Pozitív homogenitás</span>$$\rho(\lambda X) = \lambda\,\rho(X),\ \lambda \ge 0$$<p>A pozíció duplázása duplázza a kockázatot (likviditási hatás nélkül).</p></div>
  <div class="fcard"><span class="flabel">4. Szubadditivitás</span>$$\rho(X + Y) \le \rho(X) + \rho(Y)$$<p>Az összevonás nem növelheti a kockázatot: a diverzifikációt jutalmazni kell.</p></div>
</div>
<p>A szubadditivitás gyakorlati jelentősége: ha nem teljesül, egy bank csökkentheti a mért kockázatát azzal, hogy egy üzletágat két részre bont, és a részlegenkénti limitek összege nem korlátozza a teljes kockázatot. A VaR normális (általánosabban elliptikus) eloszlásoknál szubadditív, de általában nem. A klasszikus ellenpélda két független, kis valószínűséggel csődbe menő kötvény:</p>
<div class="viz" id="viz-sub"></div>
</section>

<section class="sec" id="t2-var">
<h2><span class="num">3</span>Egy eszköz kockáztatott értéke (delta-normál)</h2>
<p>$N$ darab egyforma részvényből álló pozíció értéke $V = N\cdot S$. A részvény kockázati tényezője a hozama: $dV = N\cdot dS \approx V\cdot r$, ahol $r$ a $\tau$ időtávú loghozam. Ha $r \sim N(\mu_r, \sigma_r)$, akkor a pozíció értékváltozása is normális, $N(V\mu_r,\ V\sigma_r)$, és a VaR a normális eloszlás inverzével:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Százalékos VaR</span>$$\text{VaR} = \mu_r + \sigma_r\,N^{-1}(1 - \alpha)$$</div>
  <div class="fcard"><span class="flabel">Forintban, μ ≈ 0 esetén</span>$$\text{VaR} = \text{Szorzó}\cdot\text{Pozícióméret}\cdot\text{Szórás}$$<p>Szorzó: $N^{-1}(1-\alpha)$; 95%-on $-1{,}645$, 99%-on $-2{,}326$.</p></div>
  <div class="fcard"><span class="flabel">Időbeli skálázás</span>$$\sigma_\tau = \sigma_{1}\sqrt{\tau}, \quad \text{VaR}_\tau = \text{VaR}_1\sqrt{\tau}$$<p>Csak független napi hozamoknál.</p></div>
</div>
<p>Rövid időtávon a várható hozam elhanyagolható a szóráshoz képest (napi 0,05% átlag mellett 2% szórás), ezért a VaR „gyorsan, fejben számolható”. Az előadás figyelmeztet: ez kissé „békebeli”, alacsony értékeket ad, mert a maximális veszteség így alig több a szórás kétszeresénél.</p>
<p>Az előadás példája: egy egyetemistának 23 ezer forintja van, ebből 18 ezret egy hónapra befektet, 5 ezret félretesz, hó végén 20 ezer forint albérletet kell fizetnie. Egy darab OTP-részvény (17 895 Ft) 20 napos 99%-os VaR-ja 22,9%, azaz 4 098 Ft. A legrosszabb esetben $17\,895 - 4\,098 + 5\,000 = 18\,797 &lt; 20\,000$: túl kockázatos. A háromelemű portfólió 20 napos VaR-ja csak 12,9%, azaz 2 308 Ft, ekkor $17\,895 - 2\,308 + 5\,000 = 20\,587 &gt; 20\,000$. Ilyen rövid távra mégis inkább kötvény ajánlott.</p>
</section>

<section class="sec" id="t2-modszerek">
<h2><span class="num">4</span>A VaR-számítás módszerei</h2>
<p>Az előadás szerint a módszerek az eloszlás meghatározására vonatkozó feltevésekben térnek el:</p>
<table class="t"><tr><th>Módszer</th><th>Honnan jön az eloszlás?</th><th>Előny</th><th>Hátrány</th></tr>
<tr><td><b>Analitikus / delta-normál</b> (parametrikus, variancia–kovariancia)</td><td>Normális eloszlás, becsült szórás és korreláció</td><td>Gyors, átlátható, könnyen bontható tényezőkre</td><td>Vastag farkat és nemlinearitást (opciók) nem kezel</td></tr>
<tr><td><b>Historikus</b></td><td>A múltbeli $\tau$ napos hozamok tapasztalati eloszlása</td><td>Nincs eloszlás-feltevés, a vastag farok benne van</td><td>Sok adat kell; csak a múltban megtörtént esetek; az ablak hossza erősen hat</td></tr>
<tr><td><b>Historikus szimuláció</b> (bootstrapping)</td><td>Mintavétel visszatevéssel a múltbeli napi hozamokból</td><td>Hosszabb időtávot is tud kevés adatból</td><td>Feltételezi a napok függetlenségét</td></tr>
<tr><td><b>Monte Carlo szimuláció</b></td><td>Ismert vagy becsült eloszlásból generált forgatókönyvek</td><td>Bármilyen eloszlás és nemlineáris pozíció</td><td>Számításigényes, modellkockázat</td></tr>
</table>
<p>A szorgalmi feladat egy fontos változata az <b>exponenciálisan súlyozott historikus VaR</b> (Boudoukh, Richardson és Whitelaw, 1998): a $k$ nappal ezelőtti megfigyelés súlya $\lambda^{k}$-val arányos, így a friss adatok számítanak jobban, és a VaR gyorsabban reagál a volatilitás változására. Az alábbi ábrán egy <b>szimulált</b>, vastag farkú, változó volatilitású „historikus” idősoron számolhatod ki a VaR-t négy módszerrel:</p>
<div class="viz" id="viz-meth"></div>
</section>

<section class="sec" id="t2-folyamat">
<h2><span class="num">5</span>Hogyan működik a VaR a bank napi életében?</h2>
<ol class="steps">
  <li><span class="who">Front office</span><b>Napvégi pozíciók.</b> A kereskedők pozícióit a nap végén lezárják (end of day), és a back office egyezteti a kötésekkel.</li>
  <li><span class="who">Kockázatkezelés</span><b>Leképezés.</b> Minden pozíciót kockázati tényezőkre bontanak: részvény a saját árfolyamára, kötvény a hozamgörbe pontjaira, határidős ügylet alaptermék- és kamatpozíciókra (3–4. tétel).</li>
  <li><span class="who">Piaci adatok</span><b>Adatfrissítés.</b> A kockázati tényezők idősorait (záróárak, hozamgörbék) betöltik, és frissítik a szórásokat, korrelációkat vagy a historikus forgatókönyveket.</li>
  <li><span class="who">Kockázatkezelés</span><b>Számítás.</b> Kiszámolják a VaR-t és az ES-t portfólió-, deszk- és bankszinten, a hozzájárulásokkal együtt.</li>
  <li><span class="who">Kockázatkezelés, vezetés</span><b>Limitfigyelés.</b> Összevetik a VaR-limitekkel. Túllépésnél a kereskedőnek csökkentenie kell a pozíciót vagy fedeznie kell (az 1. házi feladat 4. kérdése pontosan erről szól), illetve eszkalálni kell a vezetés felé.</li>
  <li><span class="who">Kockázatkezelés, felügyelet</span><b>Visszamérés.</b> Másnap összevetik a tényleges P/L-t az előző napi VaR-ral; a túllépéseket számolják. A bázeli „közlekedési lámpa” szerint 250 napból 0–4 túllépés zöld, 5–9 sárga (nagyobb tőkeszorzó), 10 vagy több piros.</li>
</ol>
</section>

<section class="sec" id="t2-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A VaR a maximális veszteség.”</b><p class="ok">✓ Csak $\alpha$ valószínűséggel nem lépjük túl; a maradék $1-\alpha$ esetben a veszteség bármekkora lehet. Erről az ES mond valamit.</p></div>
  <div class="bad"><b>✗ „A VaR mindig szubadditív.”</b><p class="ok">✓ Normális (elliptikus) eloszlásnál igen, általában nem; a csődkötvényes példa ellenpélda. Az ES koherens.</p></div>
  <div class="bad"><b>✗ A $\sqrt{\tau}$-szabály gondolkodás nélküli alkalmazása.</b><p class="ok">✓ Csak független, azonos eloszlású napi hozamokra és delta-normál módszerre érvényes. Historikus módszernél a $\tau$ napos hozamokat kell számolni.</p></div>
  <div class="bad"><b>✗ Az egyedi VaR-ok összeadása.</b><p class="ok">✓ Csak tökéletes korrelációnál adódnak össze; egyébként a portfólió VaR kisebb (diverzifikáció).</p></div>
  <div class="bad"><b>✗ 95%-os és 99%-os szorzó felcserélése.</b><p class="ok">✓ 95%: 1,645; 99%: 2,326 (egyoldali). A kétoldali 1,96 és 2,576 itt nem használható.</p></div>
</div>
</section>

<section class="sec" id="t2-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy 10 millió forintos részvénypozíció napi szórása 1,5%. Mennyi az 1 napos és a 10 napos 99%-os delta-normál VaR?</summary>
<div class="ans">1 nap: $2{,}326\cdot 1{,}5\%\cdot 10\,000\,000 = 348\,900$ Ft. 10 nap: $348\,900\cdot\sqrt{10} = 1\,103\,300$ Ft.</div></details>
<details><summary>Mennyi a 99%-os expected shortfall ugyanerre a pozícióra (1 nap, μ = 0)?</summary>
<div class="ans">$ES = \sigma\,\varphi(2{,}326)/0{,}01 = 1{,}5\%\cdot 2{,}665 = 4{,}0\%$, azaz 399 800 Ft.</div></details>
<details><summary>Két független kötvény mindegyike 4% valószínűséggel 100 egységet veszít (egyébként 0-t). Mennyi az egyedi és a portfólió 95%-os VaR-ja?</summary>
<div class="ans">Egyenként 0 (a veszteség valószínűsége 4% &lt; 5%). Együtt annak valószínűsége, hogy legalább egy csődbe megy: $1 - 0{,}96^2 = 7{,}84\% &gt; 5\%$, így a portfólió VaR-ja 100. $100 &gt; 0 + 0$: a VaR nem szubadditív.</div></details>
<details><summary>Mi a különbség a historikus módszer és a historikus szimuláció (bootstrap) között?</summary>
<div class="ans">A historikus módszer a ténylegesen megfigyelt $\tau$ napos hozamok tapasztalati kvantilisét veszi. A bootstrap a napi hozamokból visszatevéssel húz $\tau$ darabot és összegzi őket, így sok szintetikus $\tau$ napos hozamot kap; ez rövidebb adatsorból is működik, de feltételezi a napok függetlenségét.</div></details>
<details><summary>Sorold fel a koherens kockázati mérték négy tulajdonságát, és mondd meg, melyiket nem teljesíti a VaR!</summary>
<div class="ans">Monotonitás, eltolás-invariancia, pozitív homogenitás, szubadditivitás. A VaR a szubadditivitást általában nem teljesíti.</div></details>
<details><summary>Egy 99%-os VaR-modellnél 250 napból 8 túllépés volt. Mit jelent ez?</summary>
<div class="ans">A várt érték 2,5. A 8 túllépés a bázeli közlekedési lámpa szerint sárga zóna: a modell valószínűleg alábecsüli a kockázatot (például vastag farok vagy megnőtt volatilitás miatt), és a felügyelet magasabb tőkeszorzót ír elő.</div></details>
</div>
</section>
`;

  // ---------- 1. Mértékek ----------
  function vizMeas(root) {
    const f = frame(root, 'Szórás, VaR és ES ugyanazon a szóráson', 'Az eloszlások a napi hozamot mutatják (százalékban), mindhárom 1% szórású. A satírozott terület a VaR-nál rosszabb esetek; az ES ezek átlaga.');
    let dist = 0;
    modeButtons(f, ['Normális', 'Student-t (ν = 4)', 'Balra ferde (keverék)'], i => { dist = i; upd(); });
    const al = slider(f.ctr, { label: 'Konfidenciaszint α', min: 0.9, max: 0.999, step: 0.001, value: 0.99, format: p1 }, upd);
    // sűrűségek egységnyi szórásra
    const tpdf = (x, v) => { const s = Math.sqrt(v / (v - 2)); const y = x * s; const c = Math.exp(lgam((v + 1) / 2) - lgam(v / 2)) / Math.sqrt(v * Math.PI); return c * Math.pow(1 + y * y / v, -(v + 1) / 2) * s; };
    function lgam(z) { const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const c of g) s += c / ++y; return -t + Math.log(2.5066282746310005 * s / x); }
    // keverék: 95% N(m1, s1), 5% N(m2, s2), egységnyi szórásra és 0 átlagra kalibrálva
    const P2 = 0.05, m2 = -2.6, s2 = 1.2, m1 = -P2 * m2 / (1 - P2); const v0 = (1 - P2) * (0 + m1 * m1) + P2 * (s2 * s2 + m2 * m2); const s1 = Math.sqrt((1 - v0) / (1 - P2) + 0);
    const mixpdf = x => (1 - P2) * normPdf((x - m1) / s1) / s1 + P2 * normPdf((x - m2) / s2) / s2;
    const xs = Array.from({ length: 1201 }, (_, i) => -8 + i * 0.01);
    function upd() {
      const a = al.value, pdf = dist === 0 ? (x => normPdf(x)) : dist === 1 ? (x => tpdf(x, 4)) : mixpdf;
      const ys = xs.map(pdf), dx = 0.01; let cum = 0, VaR = null, tailSum = 0, tailP = 0;
      for (let i = 0; i < xs.length; i++) { const pm = ys[i] * dx; if (VaR === null) { if (cum + pm >= 1 - a) { VaR = xs[i]; } else { cum += pm; tailSum += xs[i] * pm; tailP += pm; } } }
      const ES = tailSum / tailP, zN = normInv(1 - a), esN = -normPdf(zN) / (1 - a);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [-6, 4], label: 'Napi hozam (%), szórás = 1%', format: n0 },
        y: { domain: [0, Math.max(...ys) * 1.12], label: 'Sűrűség', format: n2 },
        legend: [{ label: 'Sűrűség', color: C1 }, { label: 'VaR', color: C2 }, { label: 'ES', color: C4 }, { label: 'Normális VaR', color: MUTED }],
        series: [{ type: 'area', data: xs.filter(x => x <= VaR).map((x, i) => [x, pdf(x)]), color: C2, opacity: 0.4 }, { type: 'line', data: xs.map((x, i) => [x, ys[i]]), color: C1, width: 2.5, name: 'Sűrűség' },
          { type: 'vline', value: VaR, color: C2, width: 2, dash: '' }, { type: 'vline', value: ES, color: C4, width: 2, dash: '6 4' }, { type: 'vline', value: zN, color: MUTED, dash: '2 3' }],
        labels: [{ x: VaR, y: Math.max(...ys) * 0.75, text: `VaR = ${n2(-VaR)}%`, bold: true, dx: 8, dy: -6, anchor: 'start' }, { x: ES, y: Math.max(...ys) * 0.45, text: `ES = ${n2(-ES)}%`, dx: -8, dy: -6, anchor: 'end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n2(p[0])}%<br>${n3(p[1])}`,
      });
      f.out.innerHTML = `<span>Szórás: <b>1,00%</b></span><span>VaR: <b>${n2(-VaR)}%</b> (normálisnál ${n2(-zN)}%)</span><span>ES: <b>${n2(-ES)}%</b> (normálisnál ${n2(-esN)}%)</span><span>ES/VaR = <b>${n2(ES / VaR)}</b></span>`;
      explain(f.calc, null, [
        ['A VaR az az érték, amelytől balra az eloszlás \\(1-\\alpha\\) valószínűsége van (a numerikus integrálás a sűrűségfüggvényen halad balról jobbra, amíg a halmozott valószínűség el nem éri ezt):', String.raw`P(r \le -\text{VaR}) = 1 - \alpha = ${F(1 - a, 3)} \;\Rightarrow\; \text{VaR} = ${F(-VaR)}\%`],
        ['Normális eloszlásnál ugyanez zárt alakban, a szorzóval:', String.raw`\text{VaR}^{N} = -\sigma\,N^{-1}(1 - \alpha) = -1\%\cdot(${F(zN, 3)}) = ${F(-zN, 3)}\%`],
        ['Az ES a satírozott farok átlaga (a farok sűrűségével súlyozva):', String.raw`ES = -E[r \mid r \le -\text{VaR}] = -\frac{1}{1-\alpha}\int_{-\infty}^{-\text{VaR}} r\,f(r)\,dr = ${F(-ES)}\%`],
        ['Normális eloszlásnál a levezetés képlete:', String.raw`ES^{N} = \sigma\,\frac{\varphi(N^{-1}(1-\alpha))}{1-\alpha} = \frac{${F(normPdf(zN), 4)}}{${F(1 - a, 3)}} = ${F(-esN, 3)}\%`],
        [dist === 0 ? 'Normális eloszlásnál a VaR és az ES ugyanazt a sorrendet adja, mint a szórás: minden a szóráson múlik.' : 'Ugyanakkora szórás mellett a vastag farkú vagy balra ferde eloszlás magas szinten nagyobb VaR-t és még nagyobb ES-t ad. A szórás ezt nem mutatja, a normális feltevésű VaR pedig alábecsüli. Figyeld meg, hogy alacsonyabb szinten (például 95%) a vastag farkú eloszlás VaR-ja kisebb is lehet a normálisénál: a vastag farok „karcsúbb vállal” jár.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Szubadditivitás ----------
  function vizSub(root) {
    const f = frame(root, 'Két független csődkötvény: a VaR nem szubadditív', 'Mindkét kötvény p valószínűséggel 100 egységet veszít, egyébként 0-t. A két kötvény független.');
    const pd = slider(f.ctr, { label: 'Csődvalószínűség p (kötvényenként)', min: 0.005, max: 0.1, step: 0.0025, value: 0.04, format: p2 }, upd);
    const al = slider(f.ctr, { label: 'Konfidenciaszint α', min: 0.9, max: 0.995, step: 0.005, value: 0.95, format: p1 }, upd);
    function measures(dist, a) { // dist: [[veszteség, valószínűség]] növekvő veszteséggel
      const s = dist.slice().sort((x, y) => y[0] - x[0]); let cum = 0, VaR = 0;
      for (const [L, p] of s) { cum += p; if (cum > 1 - a + 1e-12) { VaR = L; break; } }
      // ES: a legrosszabb (1-α) valószínűségtömeg átlaga
      let rem = 1 - a, tot = 0; for (const [L, p] of s) { const t = Math.min(p, rem); tot += t * L; rem -= t; if (rem <= 1e-12) break; }
      return { VaR, ES: tot / (1 - a) };
    }
    function upd() {
      const p = pd.value, a = al.value;
      const one = measures([[100, p], [0, 1 - p]], a), two = measures([[200, p * p], [100, 2 * p * (1 - p)], [0, (1 - p) * (1 - p)]], a);
      const mx = Math.max(200, two.ES);
      f.plot.innerHTML = `<div class="dbars">${[['VaR, A kötvény', one.VaR], ['VaR, B kötvény', one.VaR], ['VaR(A) + VaR(B)', 2 * one.VaR], ['VaR(A + B)', two.VaR], ['ES(A) + ES(B)', 2 * one.ES], ['ES(A + B)', two.ES]]
        .map(([l, v], k) => dbar(l, v, mx, n1(v), k === 3 || k === 5)).join('')}</div>`;
      const ok = two.VaR <= 2 * one.VaR + 1e-9;
      f.out.innerHTML = `<span>P(legalább egy csőd) = <b>${p2(1 - (1 - p) * (1 - p))}</b></span><span>${ok ? 'Most szubadditív.' : '<b>Nem szubadditív:</b> az összevont portfólió VaR-ja nagyobb, mint az egyedi VaR-ok összege.'}</span><span>Az ES mindig szubadditív ✓</span>`;
      explain(f.calc, null, [
        ['Egy kötvény veszteségének eloszlása: 100 a valószínűséggel \\(p\\), 0 egyébként. A VaR akkor 0, ha a veszteség valószínűsége nem éri el \\(1-\\alpha\\)-t:', String.raw`p = ${F(p, 4)} ${p < 1 - a ? '<' : '\\ge'} 1 - \alpha = ${F(1 - a, 3)} \;\Rightarrow\; \text{VaR}(A) = ${F(one.VaR, 0)}`],
        ['A portfólió vesztesége 0, 100 vagy 200. Annak valószínűsége, hogy legalább 100 a veszteség:', String.raw`P(L \ge 100) = 1 - (1 - p)^2 = 1 - ${F(1 - p, 4)}^2 = ${F(1 - (1 - p) ** 2, 4)} \;\Rightarrow\; \text{VaR}(A + B) = ${F(two.VaR, 0)}`],
        ['Az ES a legrosszabb \\(1-\\alpha\\) valószínűségtömeg átlagos vesztesége, egy kötvényre:', String.raw`ES(A) = \frac{\min(p, 1-\alpha)\cdot 100}{1 - \alpha} = ${F(one.ES, 1)}`],
        ['és a portfólióra (először a 200-as, majd a 100-as kimenet töltődik be a farokba):', String.raw`ES(A + B) = ${F(two.ES, 1)} \;\le\; ES(A) + ES(B) = ${F(2 * one.ES, 1)}`],
        ['Ha a csődvalószínűség kicsi és a szint nem túl magas, a VaR egyenként nem „látja” a csődöt, összevonva viszont igen. Ezért egy VaR-limitrendszerben a kockázatot részekre bontva el lehet rejteni.', null],
      ]);
    }
    upd();
  }

  // ---------- 4. Módszerek ----------
  function vizMeth(root) {
    const f = frame(root, 'Négy módszer ugyanazon az idősoron', 'Szimulált napi hozamok (vastag farkú, csoportosuló volatilitás), 10 millió Ft-os pozíció. A legfrissebb adat a sor végén van.');
    const al = slider(f.ctr, { label: 'Konfidenciaszint α', min: 0.9, max: 0.995, step: 0.005, value: 0.99, format: p1 }, upd);
    const tau = slider(f.ctr, { label: 'Időtáv τ (nap)', min: 1, max: 10, step: 1, value: 1, format: n0 }, upd);
    const win = slider(f.ctr, { label: 'Ablak hossza (nap)', min: 100, max: 1000, step: 50, value: 500, format: n0 }, upd);
    const lam = slider(f.ctr, { label: 'Súlyozás λ (1 = egyenlő súly)', min: 0.95, max: 1, step: 0.001, value: 0.99, format: n3 }, upd);
    const V = 1e7, N = 1000, g = rng(41), R = []; let s2 = 1, prev = 0;
    for (let t = 0; t < N; t++) { s2 = 0.06 + 0.1 * prev * prev + 0.84 * s2; let c = 0; for (let k = 0; k < 5; k++) { const z = normal(g); c += z * z; } const e = normal(g) / Math.sqrt(c / 5) * Math.sqrt(3 / 5); const x = 0.012 * Math.sqrt(s2) * e; R.push(x); prev = x / 0.012; }
    const gB = rng(99), BOOT = Array.from({ length: 4000 }, () => Array.from({ length: 10 }, () => gB()));
    const gM = rng(7), MCZ = Array.from({ length: 4000 }, () => normal(gM));
    function upd() {
      const a = al.value, T = tau.value, W = win.value, L = lam.value, r = R.slice(N - W);
      const mean = r.reduce((x, y) => x + y, 0) / W, sd = Math.sqrt(r.reduce((x, y) => x + (y - mean) ** 2, 0) / (W - 1)), z = normInv(1 - a);
      const vDN = -z * sd * Math.sqrt(T) * V;
      const hist = []; for (let i = 0; i + T <= W; i++) { let s = 0; for (let k = 0; k < T; k++) s += r[i + k]; hist.push(s); }
      const wts = hist.map((_, i) => Math.pow(L, hist.length - 1 - i));
      const vH = -q(hist, 1 - a) * V, vW = -wq(hist, wts, 1 - a) * V;
      const boot = BOOT.map(u => { let s = 0; for (let k = 0; k < T; k++) s += r[Math.floor(u[k] * W)]; return s; }), vB = -q(boot, 1 - a) * V;
      const mc = MCZ.map(e => e * sd * Math.sqrt(T)), vMC = -q(mc, 1 - a) * V;
      const lo = Math.min(...hist, -5 * sd * Math.sqrt(T)), hi = Math.max(...hist, 5 * sd * Math.sqrt(T)), H = histo(hist, lo, hi, 60);
      const xs = Array.from({ length: 201 }, (_, i) => lo + i * (hi - lo) / 200), st = sd * Math.sqrt(T);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [lo, hi], label: `${T} napos hozam`, format: p0 },
        y: { domain: [0, Math.max(H.max, normPdf(0) / st) * 1.12], label: 'Sűrűség', format: () => '' },
        legend: [{ label: 'Historikus hozamok', color: C1 }, { label: 'Normális (delta-normál)', color: C3 }, { label: 'Delta-normál VaR', color: C3 }, { label: 'Historikus VaR', color: C2 }, { label: 'Súlyozott historikus VaR', color: C4 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.4 }, { type: 'line', data: xs.map(x => [x, normPdf((x - 0) / st) / st]), color: C3, width: 2, name: 'Normális' },
          { type: 'vline', value: -vDN / V, color: C3, width: 2, dash: '6 4' }, { type: 'vline', value: -vH / V, color: C2, width: 2, dash: '' }, { type: 'vline', value: -vW / V, color: C4, width: 2, dash: '3 3' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${p2(p[0])}`,
      });
      const fm = v => n0(v / 1000).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' e Ft';
      f.out.innerHTML = `<span>Delta-normál: <b>${fm(vDN)}</b></span><span>Historikus: <b>${fm(vH)}</b></span><span>Súlyozott historikus: <b>${fm(vW)}</b></span><span>Bootstrap: <b>${fm(vB)}</b></span><span>Monte Carlo (normális): <b>${fm(vMC)}</b></span>`;
      const effN = Math.pow(wts.reduce((x, y) => x + y, 0), 2) / wts.reduce((x, y) => x + y * y, 0);
      explain(f.calc, null, [
        ['<b>Delta-normál.</b> Az ablak napi hozamaiból a szórás, majd szorzó × pozíció × szórás × \\(\\sqrt{\\tau}\\):', String.raw`\hat\sigma = ${Pc(sd, 3)}, \qquad \text{VaR} = ${F(-z, 3)}\cdot 10\,000\,000\cdot ${Pc(sd, 3)}\cdot\sqrt{${T}} = ${F(vDN, 0)}`],
        [`<b>Historikus.</b> Az ablakból ${hist.length} darab (átfedő) ${T} napos hozamot képzünk, sorba rendezzük, és a legrosszabb ${n1((1 - a) * 100)}%-ot levágó érték a VaR:`, String.raw`q_{${F(1 - a, 3)}}(r_\tau) = ${F(q(hist, 1 - a) * 100, 3)}\% \;\Rightarrow\; \text{VaR} = ${F(-q(hist, 1 - a) * 100, 3)}\%\cdot 10\,000\,000 = ${F(vH, 0)}`],
        ['<b>Exponenciálisan súlyozott historikus.</b> A \\(k\\) nappal ezelőtti megfigyelés súlya \\(\\lambda^{k}\\), normálva; a kvantilist a legrosszabb hozamoktól a súlyok halmozásával keressük. A hatásos mintaméret kisebb, a VaR a friss volatilitást követi:', String.raw`w_k = \frac{\lambda^{k}(1 - \lambda)}{1 - \lambda^{n}}, \quad \lambda = ${F(L, 3)}, \quad n_{\text{hatásos}} \approx ${F(effN, 0)}, \quad \text{VaR} = ${F(vW, 0)}`],
        ['<b>Bootstrap.</b> 4000-szer húzunk visszatevéssel \\(\\tau\\) napi hozamot az ablakból, összeadjuk, és a kapott eloszlás kvantilise a VaR. Egynapos időtávon gyakorlatilag a historikus értéket adja.', String.raw`\text{VaR}_{\text{boot}} = ${F(vB, 0)}`],
        ['<b>Monte Carlo.</b> 4000 forgatókönyv a becsült szórású normális eloszlásból. Normális eloszlást feltételezve a delta-normál eredmény körül szóródik; más eloszlással (például Student-t vagy GARCH) a vastag farkat is visszaadná.', String.raw`\text{VaR}_{\text{MC}} = ${F(vMC, 0)}`],
        ['Mivel a szimulált hozamok vastag farkúak, magas konfidenciaszinten a historikus módszerek nagyobb VaR-t adnak a normálisnál. Rövid ablakkal a becslés ingadozik, hosszúval lassan reagál; a súlyozás e kettő között egyensúlyoz.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t02'] = {
    glossary: {
      defs: {
        VaR: ['Kockáztatott érték (VaR)', 'Az a veszteség, amelyet τ idő alatt α valószínűséggel nem lépünk túl.'],
        ES: ['Expected shortfall (ES)', 'A VaR-nál nagyobb veszteségek átlaga (feltételes várható érték).'],
        alpha: ['Konfidenciaszint (α)', 'Például 99%: ekkora valószínűséggel nem nagyobb a veszteség a VaR-nál.'],
        tau: ['Időtáv (τ)', 'A VaR időhorizontja napokban (1 vagy 10 nap).'], mu: ['Várható hozam (μ)', 'A hozam várható értéke a τ időtávon.'],
        rhoM: ['Kockázati mérték ρ(X)', 'Az X pozícióhoz rendelt kockázat (szükséges tőke).'], lambda: ['λ', 'Súlyozási tényező: a k nappal ezelőtti adat súlya λᵏ-val arányos; pozitív homogenitásnál skalár szorzó.'],
        phi: ['φ', 'A standard normális sűrűségfüggvény.'], Ninv: ['N⁻¹', 'A standard normális eloszlásfüggvény inverze (kvantilisfüggvény).'],
        dV: ['Értékváltozás (ΔV, dV)', 'A pozíció értékváltozása (P/L) a vizsgált időtáv alatt.'],
      },
      symbols: [
        [String.raw`\\text\{VaR\}`, 'VaR'], [String.raw`(?<![A-Za-z\\{])ES(?![A-Za-z])`, 'ES'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\mu(?![A-Za-z])`, 'mu'],
        [String.raw`\\rho\((?=[XY])`, 'rhoM'], [String.raw`\\lambda(?![A-Za-z])`, 'lambda'], [String.raw`\\varphi`, 'phi'], [String.raw`N\^\{-1\}`, 'Ninv'],
        [String.raw`\\Delta V|dV`, 'dV'],
      ],
      terms: [
        ['kockáztatott érték', 'Kockáztatott érték (VaR)', 'Az a veszteség, amelyet adott időtávon adott valószínűséggel nem lépünk túl.'],
        ['expected shortfall', 'Expected shortfall (ES)', 'A VaR-nál nagyobb veszteségek átlaga; koherens kockázati mérték.'],
        ['koherens', 'Koherens kockázati mérték', 'Monoton, eltolás-invariáns, pozitívan homogén és szubadditív.'],
        ['szubadditív', 'Szubadditivitás', 'ρ(X + Y) ≤ ρ(X) + ρ(Y): az összevonás nem növeli a kockázatot.'],
        ['delta-normál', 'Delta-normál módszer', 'Normális hozamok és lineáris (delta) közelítés: VaR = szorzó × pozíció × szórás.'],
        ['historikus szimuláció', 'Historikus szimuláció (bootstrap)', 'Visszatevéses mintavétel a múltbeli hozamokból.'],
        ['bootstrap', 'Bootstrap', 'Visszatevéses újramintavételezés a megfigyelt adatokból.'],
        ['visszamérés', 'Visszamérés (backtesting)', 'A VaR-túllépések számának összevetése a várttal.'],
        ['kereskedési könyv', 'Kereskedési könyv', 'Rövid távú, piaci áron értékelt pozíciók; piaci kockázati tőke vonatkozik rá.'],
        ['piaci kockázat', 'Piaci kockázat', 'Veszteség lehetősége piaci árak kedvezőtlen változása miatt.'],
        ['kvantilis', 'Kvantilis', 'Az az érték, amelynél kisebbet adott valószínűséggel kapunk.'],
        ['FRTB', 'FRTB', 'Fundamental Review of the Trading Book: a kereskedési könyv új bázeli szabályai; 97,5%-os ES.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizMeas(c.querySelector('#viz-meas')); vizSub(c.querySelector('#viz-sub')); vizMeth(c.querySelector('#viz-meth'));
      wireJumps(c);
    },
  };
})();
