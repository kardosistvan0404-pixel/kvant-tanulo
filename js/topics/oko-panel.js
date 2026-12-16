/* Pénzügyi ökonometria · 3. fejezet: Panel adatok és a fixed effect modell. Simpson-paradoxon, within transzformáció,
   idődummyk és első differenciák, klaszterezett standard hibák.
   A kifejtés, a példák és az ábrák sajátok; az adatok szimuláltak. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normal, normCdf, normInv, normPdf } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const sg = (v, d = 3) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    (f._lastBox || f.ctr).after(box); f._lastBox = box; return out;
  }
  function choice(f, list, init, cb) {
    let cur = init; const bs = buttons(f, list.map(([k, label]) => [label, () => { cur = k; mark(); cb(k); }]));
    const mark = () => bs.forEach((b, i) => b.classList.toggle('on', list[i][0] === cur)); mark();
    return () => cur;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const later = fn => { let tm = 0; return () => { clearTimeout(tm); tm = setTimeout(fn, 60); }; };
  // tengelyfelirat annyi tizedessel, amennyi a pontos értékhez kell
  const fa = v => { for (let d = 1; d <= 4; d++) if (Math.abs(v * 10 ** d - Math.round(v * 10 ** d)) < 1e-7) return num(d)(v); return n3(v); };
  const sdev = a => { const m = mean(a); return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); };
  // hisztogram sűrűségként (lépcsős görbe), a tartományon kívüli értékek száma külön
  function hist(vals, x0, x1, nb, norm) {
    const c = new Array(nb).fill(0), w = (x1 - x0) / nb; let out = 0;
    vals.forEach(v => { const k = Math.floor((v - x0) / w); if (k >= 0 && k < nb) c[k]++; else if (v === x1) c[nb - 1]++; else out++; });
    const pts = []; c.forEach((k, i) => { const y = k / (norm * w); pts.push([x0 + i * w, y], [x0 + (i + 1) * w, y]); });
    return { pts, out, max: Math.max(...c) / (norm * w) };
  }
  function hbarsHTML(caption, rows, max) {
    return `<div style="font-size:13px;color:var(--text-secondary);margin-top:6px">${caption}</div><div class="hbars">` + rows.map(([l, v, col, txt]) =>
      `<div class="hbar"><span class="hb-l">${l}</span><span class="hb-t"><i style="width:${Math.max(0, Math.min(100, 100 * v / (max || 1))).toFixed(1)}%;background:${col}"></i></span><span class="hb-v">${txt}</span></div>`).join('') + '</div>';
  }
  const logistic = v => 1 / (1 + Math.exp(-v));
  const bern = (g, p) => (g() < p ? 1 : 0);
  // kis lineáris rendszer: Gauss–Jordan inverz (k ≤ 8)
  function inv(A) { const k = A.length, M = A.map((r, i) => r.concat(Array.from({ length: k }, (_, j) => (i === j ? 1 : 0))));
    for (let c = 0; c < k; c++) { let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
      const d = M[c][c]; if (Math.abs(d) < 1e-14) return null; for (let j = 0; j < 2 * k; j++) M[c][j] /= d;
      for (let r = 0; r < k; r++) if (r !== c) { const f = M[r][c]; if (f) for (let j = 0; j < 2 * k; j++) M[r][j] -= f * M[c][j]; } }
    return M.map(r => r.slice(k)); }
  // OLS konstanssal: X sorai a magyarázó változók (konstans nélkül); visszaad: b, se, s2
  function ols(X, y) {
    const n = y.length, k = X[0].length + 1, XtX = Array.from({ length: k }, () => new Array(k).fill(0)), Xty = new Array(k).fill(0);
    for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); for (let a = 0; a < k; a++) { Xty[a] += r[a] * y[i]; for (let b = 0; b < k; b++) XtX[a][b] += r[a] * r[b]; } }
    const Q = inv(XtX); if (!Q) return null; const b = Q.map(row => row.reduce((s, v, j) => s + v * Xty[j], 0));
    let rss = 0; for (let i = 0; i < n; i++) { const r = [1].concat(X[i]); const e = y[i] - r.reduce((s, v, j) => s + v * b[j], 0); rss += e * e; }
    const s2 = rss / (n - k); return { b, se: Q.map((row, j) => Math.sqrt(s2 * row[j])), s2 };
  }
  // logisztikus regresszió (Newton–Raphson / IRLS) konstanssal
  function logit(X, y, it = 25) {
    const n = y.length, k = X[0].length + 1; let b = new Array(k).fill(0);
    for (let t = 0; t < it; t++) {
      const H = Array.from({ length: k }, () => new Array(k).fill(0)), gr = new Array(k).fill(0);
      for (let i = 0; i < n; i++) { const r = [1].concat(X[i]), p = logistic(r.reduce((s, v, j) => s + v * b[j], 0)), w = p * (1 - p);
        for (let a = 0; a < k; a++) { gr[a] += r[a] * (y[i] - p); for (let c = 0; c < k; c++) H[a][c] += w * r[a] * r[c]; } }
      const Q = inv(H); if (!Q) break; const step = Q.map(row => row.reduce((s, v, j) => s + v * gr[j], 0)); b = b.map((v, j) => v + step[j]);
      if (Math.max(...step.map(Math.abs)) < 1e-9) break;
    }
    return b;
  }
function dag(el, spec) { el.innerHTML = '<div data-deal="g"></div>'; KTPlot.deals(el, { g: spec }); }
  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 3. fejezet</p>
  <h1>Panel adatok és a fixed effect modell</h1>
  <p class="hero-lead">Ha ugyanazokat a vállalatokat, bankfiókokat vagy országokat több időpontban is megfigyeljük, egy alanyt önmagával is összehasonlíthatunk. Ez a panel adatok legnagyobb ereje: a fixed effect modell kiszűri mindazt, ami egy alanyra jellemző és időben nem változik, akkor is, ha nem tudjuk megmérni. A fejezet bemutatja, miért fordulhat meg egy összefüggés előjele az összevonás miatt (Simpson-paradoxon), mit szűr ki és mit nem a fixed effect, és miért kell panelben klaszterezett standard hibát használni.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}} \qquad \htmlClass{c-prem}{\hat\beta_{FE} = \frac{\sum_{i,t}(x_{it} - \bar x_i)(y_{it} - \bar y_i)}{\sum_{i,t}(x_{it} - \bar x_i)^2}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a panelregresszió: egyedi konstans (fixed effect), időszaki konstans és a közös meredekség</span><span><i class="c-prem-bg"></i>a fixed effect becslés: csak az alanyokon belüli eltéréseket használja</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-simpson"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 52 L110 12" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/><path d="M12 30 L40 44 M46 22 L74 36 M80 14 L108 28" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>1. Simpson-paradoxon</b><span>az összevonás megfordíthatja az előjelet</span></a></li>
    <li><a href="#c-fe"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="30" cy="20" r="5" fill="var(--hero-accent)"/><circle cx="60" cy="34" r="5" fill="var(--hero-accent)"/><circle cx="90" cy="46" r="5" fill="var(--hero-accent)"/><path d="M10 32 H110 M60 6 V58" stroke="currentColor" opacity=".5"/></svg><b>2. Fixed effect</b><span>within transzformáció</span></a></li>
    <li><a href="#c-trend"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 30 10, 50 60, 70 30 S 100 20, 112 26" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>3. Idődummyk, FD</b><span>mit szűr ki és mit nem?</span></a></li>
    <li><a href="#c-cluster"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="28" height="36" rx="6" fill="none" stroke="var(--hero-accent)" stroke-width="2"/><rect x="46" y="14" width="28" height="36" rx="6" fill="none" stroke="currentColor" opacity=".6" stroke-width="2"/><rect x="82" y="14" width="28" height="36" rx="6" fill="none" stroke="var(--hero-accent)" stroke-width="2"/></svg><b>4. Klaszterezett SE</b><span>sorosan korrelált hibák</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-simpson">Simpson-paradoxon</a><a href="#c-fe">Fixed effect</a><a href="#c-trend">Idődummyk, első differencia</a><a href="#c-cluster">Klaszterezett SE</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A confounder és a kihagyott változó torzításának fogalma a <a href="#/oko/kauzalitas">Kauzalitás-elemzés</a> fejezetben van; a klaszteres sorsolás és a tervhatás (DEFF) a <a href="#/oko/kiserlet">Kísérlettervezés</a> fejezetben.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Panel adat</b><i>panel data, xt data</i><p>Ugyanazokat a megfigyelési egységeket (vállalatokat, ügyfeleket, országokat) több időpontban is megfigyeljük. Az egységeket i, az időpontokat t indexeli, így minden változó két indexet kap: $x_{it}$ az i. egység értéke a t. időszakban. Az „xt” jelölés a keresztmetszeti (cross-section, x) és az idő (time, t) dimenzióra utal.</p></div>
  <div><b>Kiegyensúlyozott és kiegyensúlyozatlan panel</b><i>balanced, unbalanced</i><p>Kiegyensúlyozott panelben minden egységet minden időszakban megfigyelünk (N egység × T időszak = NT sor). Ha egyes egységek hiányoznak bizonyos időszakokból (új cég, csőd, adathiány), a panel kiegyensúlyozatlan; ez gond nélkül kezelhető, ha a hiány nem függ a kimenettől.</p></div>
  <div><b>Hosszú (long) formátum</b><i>egy sor = egy egység egy időszakban</i><p>A panelregresszióhoz az adatot úgy rendezzük, hogy minden sor egy (i, t) pár legyen: azonosító, időszak, x, y. Az egységenkénti átlagokat ($\bar x_i$, $\bar y_i$) ebből egy csoportosítással számoljuk. A „széles” (wide) formátumban egy egység egy sor, az évek oszlopok.</p></div>
  <div><b>Összevont (pooled) OLS</b><i>pooled regression</i><p>Az összes (i, t) megfigyelésre egyetlen regressziót futtatunk, közös konstanssal, mintha keresztmetszeti adat volna. Figyelmen kívül hagyja, hogy ugyanaz az egység többször szerepel; ha az egységek között nem mért különbségek vannak, torzít.</p></div>
  <div><b>Fixed effect (egyedi hatás)</b><i>αᵢ, cross-sectional fixed effect</i><p>Egységenként külön konstans a regresszióban. Minden olyan tényezőt összefoglal, amely az adott egységre jellemző és időben nem változik: egy bankfiók forgalma, egy vállalat vezetésének minősége, egy ország intézményei. Nem kell megmérni, mert a becslés kiszűri.</p></div>
  <div><b>Within transzformáció</b><i>demeaning, átlagtól való eltérés</i><p>Minden változóból kivonjuk az adott egység időbeli átlagát: $x_{it} - \bar x_i$. Ami egy egységen belül állandó, annak az eltérése nulla, így a fixed effect eltűnik. A FE becslés a transzformált változókon futtatott OLS.</p></div>
  <div><b>Within és between variáció</b><i>egységen belüli és egységek közötti</i><p>x teljes szóródása két részre bomlik: az egységeken belüli ingadozásra (mennyire tér el $x_{it}$ a saját átlagától) és az egységek közötti különbségre (mennyire térnek el az egységátlagok egymástól). A FE csak az elsőt használja, a „between” becslés csak a másodikat.</p></div>
  <div><b>LSDV</b><i>least squares dummy variables</i><p>A fixed effect modell másik felírása: egységenként egy-egy bináris (dummy) változót teszünk a regresszióba. Ugyanazt a β-t adja, mint a within transzformáció, de az R²-e a dummyk magyarázó erejét is tartalmazza, ezért félrevezetően magas.</p></div>
  <div><b>Idődummyk</b><i>time dummies, θₜ, time fixed effects</i><p>Időszakonként egy-egy bináris változó (egy referenciaidőszak kivételével). Elnyelik az összes egységre közös időbeli hatást (konjunktúra, kamatkörnyezet, szabályozás), bármilyen alakú legyen is ez az aggregált trend.</p></div>
  <div><b>Első differencia (FD)</b><i>first difference</i><p>A változók előző időszakhoz képesti változása: $\Delta x_{it} = x_{it} - x_{i,t-1}$. Az FD regresszió ezen futtatott OLS; ugyanúgy kiszűri az időben állandó egyedi hatást, mint a FE, mert az állandó rész változása nulla.</p></div>
  <div><b>Simpson-paradoxon</b><i>aggregációs paradoxon</i><p>Egy összefüggés iránya csoportonként egy, összevonva az ellenkezője. Akkor fordul elő, ha a csoportok összetétele (vagy szintje) összefügg a vizsgált változóval: a csoportok közötti különbség „felülírja” a csoporton belüli összefüggést.</p></div>
  <div><b>Sorosan korrelált hibatag</b><i>serial correlation, autokorreláció</i><p>Ugyanannak az egységnek a hibatagjai időben korrelálnak: egy jó év után nagyobb eséllyel jön egy újabb jó év. Ilyenkor a T megfigyelés nem T független információ, és a szokásos standard hiba alábecsüli a bizonytalanságot.</p></div>
  <div><b>Heteroszkedaszticitás</b><i>nem állandó szórás</i><p>A hibatag szórása megfigyelésenként eltér (például a nagy vállalatoknál nagyobb). A szokásos OLS standard hiba állandó szórást tételez fel; a robusztus és a klaszterezett változat nem.</p></div>
  <div><b>Klaszterezett standard hiba</b><i>cluster-robust standard error</i><p>Olyan standard hiba, amely megengedi, hogy egy klaszteren (itt: egy egységen) belül a hibatagok tetszőlegesen korreláljanak és szórásuk eltérjen; csak a klaszterek közötti függetlenséget követeli meg. Panelben az egység szintjén klaszterezünk.</p></div>
</div>
<p>Egy panel adatbázis hosszú formátumban (kitalált számokkal), a within transzformáció oszlopaival:</p>
<table class="t"><thead><tr><th>fiók (i)</th><th>hét (t)</th><th>ügyintéző (x)</th><th>várakozás (y)</th><th>fiókátlag (x)</th><th>x − fiókátlag</th><th>y − fiókátlag</th></tr></thead><tbody>
<tr><td>kis fiók</td><td>1</td><td>3</td><td>16</td><td>4</td><td>−1</td><td>+2</td></tr>
<tr><td>kis fiók</td><td>2</td><td>5</td><td>12</td><td>4</td><td>+1</td><td>−2</td></tr>
<tr><td>központi fiók</td><td>1</td><td>11</td><td>31</td><td>12</td><td>−1</td><td>+2</td></tr>
<tr><td>központi fiók</td><td>2</td><td>13</td><td>27</td><td>12</td><td>+1</td><td>−2</td></tr>
</tbody></table>
<p>A nyers számokban a több ügyintéző hosszabb várakozással jár együtt (a központi fiókban mindkettő nagyobb), az átlagtól való eltérésekben viszont minden fiókban fordítva: ha egy héten eggyel több ügyintéző dolgozik, 2 perccel rövidebb a sor. A fixed effect becslés az utolsó két oszlopot használja.</p>

<h3>Egy kis történet</h3>
<p>Az összevonás paradoxonát George Udny Yule írta le 1903-ban, Edward Simpson 1951-ben fogalmazta meg általánosan; a név Colin Blyth-tól (1972) származik. Leghíresebb példája a Berkeley Egyetem 1973-as felvételi adataiból készült elemzés (Bickel, Hammel és O’Connell, 1975): összesítve a nők felvételi aránya jóval alacsonyabb volt, karonként viszont a legtöbb helyen nem, mert a nők a nehezebben bejutható karokra jelentkeztek gyakrabban. A közgazdaságtanban Yair Mundlak (1961) használta először a fixed effect gondolatát: mezőgazdasági termelési függvények becslésénél a farmerek nem mért „vezetői képességét” egyedi konstanssal szűrte ki. Balestra és Nerlove (1966) a random effects modellt vezette be, Jerry Hausman (1978) pedig próbát adott a kettő közötti választásra.</p>
<p>A klaszterezett standard hiba Kung-Yee Liang és Scott Zeger (1986) általánosított becslőegyenleteiből, illetve Halbert White (1980) heteroszkedaszticitás-robusztus becslőjéből nőtt ki; panelre Manuel Arellano (1987) alkalmazta. Brent Moulton (1990) mutatta meg, mennyire alábecsülhetők a standard hibák, ha a csoporton belüli korrelációt figyelmen kívül hagyjuk, Bertrand, Duflo és Mullainathan (2004) pedig azt, hogy sorosan korrelált panelekben a naiv t-próba sokszor 40–50%-ban utasít el egy igaz nullhipotézist. A fejezet a Békés–Kézdi tankönyv 23. fejezetét és a kurzus tematikáját követi.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Az egység önmaga kontrollja</strong><p>A fixed effect becslés minden egységet csak a saját átlagához hasonlít. Ami egy egységre jellemző és nem változik, az nem torzíthat, akár mértük, akár nem.</p></div>
  <div class="tile t2"><strong>Az összevonás megtévesztő lehet</strong><p>Ha az egységek szintjei összefüggnek x-szel, az összevont regresszió a csoportok közötti különbséget is a hatásnak tulajdonítja, és akár az előjel is megfordulhat.</p></div>
  <div class="tile t3"><strong>A T év nem T független megfigyelés</strong><p>Egy egység hibatagjai időben korrelálnak, ezért a standard hibát egységszinten klaszterezni kell; enélkül a szignifikancia illúzió lehet.</p></div>
</div>

<h3>A fixed effect becslés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A nem mért confounderek időben állandók, és csak a változók szintjére hatnak.</b> A FE csak az egységenként állandó részt szűri ki. Ha egy nem mért tényező időben változik (például a kereslet), vagy a változók változásának ütemét befolyásolja (eltérő egyéni trendek), a becslés továbbra is torzít; ezt a 3. alfejezet ábrája mutatja.</p>
<p><b>2. Szigorú exogenitás: a hibatag egyik időszakban sem függ x egyik időszaki értékétől sem.</b> Formálisan: $$E(\varepsilon_{it} \mid x_{i1}, \dots, x_{iT}, \alpha_i) = 0.$$ A within transzformáció minden időszak átlagát használja, ezért ha egy mai sokk a jövőbeli x-et befolyásolja (visszacsatolás, például egy rossz év után a vállalat növeli a K+F-et), a becslés torzít. Késleltetett függő változó FE regresszióban emiatt torzít rövid panelben (Nickell-torzítás).</p>
<p><b>3. x egységen belül is változik.</b> Ha egy változó egy egységen belül állandó (például a cég székhelye), a within transzformáció után nulla lesz, így a hatása FE-vel nem becsülhető. A FE ára tehát, hogy az időben állandó magyarázó változók hatásáról nem mond semmit, és ha x alig változik egységen belül, a becslés pontatlan.</p>
<p><b>4. Az egységek egymástól függetlenek, és elég sok van belőlük.</b> A klaszterezett standard hiba az egységek közötti függetlenségre és a klaszterek nagy számára épül (ökölszabály: legalább 30–50). Ha minden egységre közös sokkok hatnak, idődummyk kellenek; ha kevés a klaszter, a klaszterezett standard hiba is alábecsül.</p>
<p><b>5. A meredekség minden egységre azonos (vagy az átlaga érdekel).</b> A modell egyetlen β-t becsül. Ha a hatás egységenként eltér, a FE becslés az egységen belüli x-szórással súlyozott átlagot adja, amely nem feltétlenül egyezik az egyszerű átlaggal.</p>
</div>
</section>

<section class="sec" id="c-simpson">
<h2><span class="num">1</span>A Simpson-paradoxon</h2>
<p>Mielőtt a panelregresszióra térünk, nézzük meg a problémát a legegyszerűbb formájában. Egy összesített arány (vagy egy összevont regresszió) két dolgot kever össze: a csoportokon belüli összefüggést és a csoportok összetételét. Ha az összetétel összefügg azzal, amit összehasonlítunk, az összesített eredmény akár az ellenkező irányt is mutathatja, mint minden egyes csoport.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Összesített ráta</span>$$r_A = (1 - w_A)\,g_A + w_A\,b_A$$<p>A kategóriánkénti ráták (jó adósok: g, gyenge adósok: b) súlyozott átlaga; a súly a gyenge adósok aránya, w.</p></div>
  <div class="fcard"><span class="flabel">A paradoxon feltétele</span>$$g_A \lt g_B,\ b_A \lt b_B, \ \text{de}\ r_A \gt r_B$$<p>Lehetséges, ha $w_A$ sokkal nagyobb, mint $w_B$, és a két kategória rátája nagyon eltér.</p></div>
  <div class="fcard"><span class="flabel">A megoldás: közös súlyok</span>$$\tilde r_A = (1 - \bar w)\,g_A + \bar w\,b_A$$<p>Közvetlen standardizálás: ugyanazzal az összetétellel összevetve a kategórián belüli különbség látszik. Ez a kategóriára való kontrollálás.</p></div>
</div>
<p>A Berkeley-példában a „kategória” a kar volt, az „összetétel” az, hogy melyik nem melyik karra jelentkezett. Pénzügyi példák: két alapkezelő hozama (melyik eszközosztályba fektettek), két hitelező csődrátája (milyen ügyfélkörük van), két fiók ügyfélelégedettsége (milyen ügyfelek járnak oda). Az ábrán állítsd a két bank portfólió-összetételét, és figyeld, mikor fordul meg az összesített sorrend.</p>
<div class="viz" id="viz-agg"></div>
<p>A tanulság: a csoportosító változó (itt a kockázati kategória) confounder, mert összefügg a vizsgált tényezővel (melyik bank) és a kimenettel (csőd) is. Panel adatoknál a csoportok maguk az egységek, és a fixed effect ugyanezt a kontrollálást végzi el automatikusan, akkor is, ha a csoportot jellemző tényezőket nem ismerjük.</p>
</section>

<section class="sec" id="c-fe">
<h2><span class="num">2</span>A fixed effect modell</h2>
<p>Tegyük fel, hogy minden egységnek van egy saját, időben állandó szintje, amely y-ra hat, és összefügg x-szel is. Ha ezt nem mérjük, a pooled regresszióban a hibatagba kerül, és kihagyott változóként torzít. A fixed effect modell minden egységnek saját konstanst ad:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Összevont (pooled) modell</span>$$y_{it} = \alpha + \beta x_{it} + \underbrace{(\alpha_i - \alpha) + \varepsilon_{it}}_{\text{hibatag}}$$<p>Ha $\alpha_i$ korrelál x-szel, $\hat\beta_{\text{pooled}}$ torzított.</p></div>
  <div class="fcard"><span class="flabel">Fixed effect modell</span>$$y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}$$<p>Egységenként külön konstans: ez az egységre jellemző, időben állandó tényezők (mértek és nem mértek) összes hatása.</p></div>
  <div class="fcard"><span class="flabel">Within transzformáció</span>$$y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + (\varepsilon_{it} - \bar\varepsilon_i)$$<p>Az egység időbeli átlagát kivonva $\alpha_i$ kiesik. β értelmezése: ha x eggyel nagyobb a saját átlagánál, y átlagosan β-val nagyobb a saját átlagánál.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért ugyanaz a within becslés és a dummy változós (LSDV) regresszió?</summary>
<p><b>1. Az LSDV regresszió.</b> Írjuk fel a FE modellt N dummy változóval: $y_{it} = \sum_j \alpha_j d_{j,it} + \beta x_{it} + \varepsilon_{it}$, ahol $d_{j,it} = 1$, ha $i = j$.</p>
<p><b>2. Frisch–Waugh–Lovell-tétel.</b> Egy többváltozós regresszióban β becslése megegyezik azzal, amit akkor kapunk, ha y-t és x-et is „megtisztítjuk” a többi regresszortól (azokra regresszálva a reziduumot vesszük), és a két reziduumot regresszáljuk egymásra.</p>
<p><b>3. A dummykra regresszálás reziduuma.</b> Ha egy változót az egység-dummykra regresszálunk, a becsült érték az egység átlaga ($\bar x_i$), a reziduum $x_{it} - \bar x_i$. Ugyanez y-ra.</p>
<p><b>4. Következmény.</b> Az LSDV β-ja a demeaned változók regressziója, vagyis a within becslés: $\hat\beta_{FE} = \sum(x_{it} - \bar x_i)(y_{it} - \bar y_i)/\sum(x_{it} - \bar x_i)^2$. Az egyedi konstansok becslése utólag $\hat\alpha_i = \bar y_i - \hat\beta\bar x_i$.</p>
<p><b>5. A felbontás.</b> A teljes szóródás $\sum(x_{it} - \bar x)^2 = \sum(x_{it} - \bar x_i)^2 + T\sum_i(\bar x_i - \bar x)^2$ (within + between), és ugyanez a keresztszorzatokra. Ebből következik, hogy a pooled becslés a within és a between becslés súlyozott átlaga, $w$ súllyal, ahol $w$ az x within szóródásának aránya. A Simpson-paradoxon akkor jelenik meg, ha a két meredekség ellentétes előjelű, és a between rész dominál.</p>
</details>
<p>Az ábrán négy bankfiók heti adatai láthatók. A forgalmasabb fiókokban több az ügyintéző, és a forgalom miatt hosszabb a sor is, ezért összevonva a több ügyintéző hosszabb várakozással jár együtt. Fiókon belül viszont minden plusz ügyintéző rövidíti a sort. Kapcsolj át az „eltérések” nézetre: a within transzformáció után minden fiók az origó köré kerül, és a közös meredekség látszik.</p>
<div class="viz" id="viz-branch"></div>
<p>Két technikai megjegyzés. A FE regresszió R²-ét kétféleképpen lehet számolni: a within R² a demeaned változókon mért magyarázó erő, az LSDV R² a dummyk hatását is tartalmazza. A statisztikai programok gyakran az utóbbit közlik, ami félrevezető; a tankönyv a within R² közlését javasolja. Továbbá a FE regressziónak nincs egyetlen konstansa: ha egy program mégis közöl egyet, az az egyedi konstansok átlaga.</p>
<p>A fixed effect mellett létezik a random effects (véletlen hatású) modell is, amely $\alpha_i$-t a hibatag részének tekinti, és feltételezi, hogy nem korrelál x-szel. Ha ez igaz, a random effects pontosabb; ha nem, torzít. A két becslés eltérését a Hausman-próba teszteli. Okozati elemzésben jellemzően épp azért használunk panelt, mert az egyedi hatás korrelálhat x-szel, ezért a fixed effect az alapeset.</p>
</section>

<section class="sec" id="c-trend">
<h2><span class="num">3</span>Idődummyk, első differencia, és a FE korlátai</h2>
<p>A fixed effect az egységekre jellemző állandó különbségeket szűri ki. Panelben azonban van egy másik dimenzió is: az idő. Ha minden egységre közös sokkok hatnak (konjunktúra, kamatkörnyezet, szabályozás), és ezek x-et és y-t is mozgatják, az összevont időbeli együttmozgás hamis összefüggést hoz létre. Ezt idődummykkal szűrjük ki:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kétirányú fixed effect</span>$$y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}$$<p>$\theta_t$ az időszaki dummyk együtthatója (egy referenciaidőszak kimarad). Bármilyen alakú közös trendet elnyel, ciklusokat is.</p></div>
  <div class="fcard"><span class="flabel">Első differenciás (FD) modell</span>$$\Delta y_{it} = \alpha + \beta\Delta x_{it} + \Delta\varepsilon_{it}$$<p>Az időben állandó $\alpha_i$ a differenciálással esik ki; a konstans a közös lineáris trendet szűri ki. Idődummyk itt is tehetők a modellbe.</p></div>
  <div class="fcard"><span class="flabel">FD egyedi konstanssal</span>$$\Delta y_{it} = \alpha_i + \theta_t + \beta\Delta x_{it} + \Delta\varepsilon_{it}$$<p>Az FD-be tett egyedi konstans egyedi lineáris trendet jelent a szintekben: így szűrhetők ki az egységenként eltérő növekedési pályák.</p></div>
</div>
<p><b>FE vagy FD?</b> Mindkettő kiszűri az időben állandó, a szintekre ható confoundereket. Az FD előnye, hogy átláthatóan mutatja, hogyan változik y, amikor x változik, és késleltetett tagokkal ($\Delta x_{i,t-1}, \dots$) a hatás időbeli lefutása is becsülhető; hátránya, hogy késleltetések nélkül csak az azonnali hatást látja. A FE egyszerűen a rövid és hosszú távú hatások átlagát adja. Két időszak esetén a kettő ugyanaz. Ha a hibatag véletlen bolyongás jellegű, az FD hatékonyabb; ha független, a FE.</p>
<p>A fixed effect nem csodaszer. Nem szűri ki az időben változó, nem mért confoundereket, és azokat az állandó tényezőket sem, amelyek a változók változását (növekedési ütemét) befolyásolják; ez utóbbi a párhuzamos trendek feltevésének megsértése, amely a különbségek különbsége (difference-in-differences) módszerben is kulcsszerepet játszik. Az ábrán négy forgatókönyvet hasonlíthatsz össze.</p>
<div class="viz" id="viz-scen"></div>
<h3>Hogyan készül egy panelregressziós elemzés?</h3>
<ol class="steps">
  <li><span class="who">Adat</span><b>Hosszú formátum és azonosítók.</b> Az adatot (egység, időszak) párokba rendezzük, ellenőrizzük, hogy egy pár csak egyszer szerepel, és hogy a panel kiegyensúlyozott-e. Ha nem, megnézzük, miért hiányoznak megfigyelések (csőd, összeolvadás, adathiány), mert a nem véletlen kiesés torzíthat.</li>
  <li><span class="who">Elemző</span><b>Okozati térkép.</b> Végiggondoljuk, milyen confounderek lehetnek: melyek állandók egységen belül (ezeket a FE kiszűri), melyek közösek minden egységre (idődummyk), melyek egyedi trendek (FD egyedi konstanssal), és melyek változnak időben egyedileg (ezeket mérni és kontrollként szerepeltetni kell).</li>
  <li><span class="who">Elemző</span><b>Becslés.</b> Futtatjuk a pooled, a FE és az FD becslést idődummykkal; késleltetett tagokkal a hatás időbeli lefutását is megnézzük. A pooled és a FE becslés eltérése maga is információ: mekkora a nem mért egyedi különbségek szerepe.</li>
  <li><span class="who">Elemző</span><b>Standard hibák.</b> Egységszinten klaszterezett standard hibát számolunk (vagy több dimenzió mentén, ha közös sokkok is vannak), és ellenőrizzük, hogy a klaszterek száma elég nagy-e.</li>
  <li><span class="who">Elemző</span><b>Robusztusság és értelmezés.</b> Ellenőrizzük, hogy a késleltetett x-ek és a „jövőbeli” x-ek (leads) hogyan viselkednek: ha y már x változása előtt elmozdul, az fordított okságra vagy eltérő trendekre utal. Közöljük a within R²-et, és megfogalmazzuk, milyen confounderek ellen véd és mi ellen nem a választott modell.</li>
</ol>
</section>

<section class="sec" id="c-cluster">
<h2><span class="num">4</span>Klaszterezett standard hibák</h2>
<p>Panelben ugyanazt az egységet többször figyeljük meg, és az egység hibatagjai jellemzően időben korrelálnak: egy vállalat, amelyiknek egy év „jól sikerült”, nagyobb eséllyel fog a következő évben is jól teljesíteni, mint amit x indokolna. A szokásos OLS standard hiba úgy kezeli a T megfigyelést, mintha mind független volna, ezért alábecsüli a becslés bizonytalanságát. A t-statisztika túl nagy lesz, és a nullhipotézist sokkal gyakrabban utasítjuk el, mint amit a szignifikanciaszint ígér.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Naiv (OLS) variancia</span>$$\widehat{\mathrm{Var}}(\hat\beta) = \frac{s^2}{\sum_{i,t}\tilde x_{it}^2}$$<p>Független, azonos szórású hibákat feltételez.</p></div>
  <div class="fcard"><span class="flabel">Klaszterezett (szendvics) variancia</span>$$\widehat{\mathrm{Var}}_{\text{kl}}(\hat\beta) = \frac{\sum_{i}\big(\sum_t \tilde x_{it}\hat u_{it}\big)^2}{\big(\sum_{i,t}\tilde x_{it}^2\big)^2}$$<p>A „kenyér” a nevező, a „hús” az egységenkénti összegek négyzetösszege; egységen belül bármilyen korreláció és szórás megengedett. A gyakorlatban egy $G/(G - 1)$ kis mintás korrekcióval szorozzuk.</p></div>
  <div class="fcard"><span class="flabel">Mennyit téved a naiv SE?</span>$$\frac{\mathrm{Var}_{\text{valódi}}}{\mathrm{Var}_{\text{naiv}}} \approx \frac{1 + \rho_x\rho_e}{1 - \rho_x\rho_e}$$<p>Hosszú idősornál, ha x és a hibatag is AR(1) folyamat. $\rho_x = \rho_e = 0{,}8$ mellett a variancia 4,6-szeres, a standard hiba 2,1-szeres.</p></div>
</div>
<p>A klaszterezett standard hiba kétféle szempontból is robusztus: helyes sorosan korrelált és korrelálatlan hibák mellett, valamint heteroszkedaszticitás és állandó szórás mellett is. Az ára, hogy sok klaszterre van szükség, mert a hibák egységen belüli mintázatát az egységek közötti ismétlésekből becsüli; az ökölszabály legalább 30 klaszter. A tankönyv egyik példájában a klaszterezett standard hiba több mint ötszöröse volt a naivnak. Kísérletben ugyanez a logika: ha klasztereket sorsolunk, a klaszterek szintjén kell klaszterezni.</p>
<div class="viz" id="viz-clust"></div>
<p>Melyik szinten klaszterezzünk? Azon a szinten, amelyen belül a hibák korrelálhatnak, és amely között függetlennek tekinthetők; panelben ez az egység. Ha ugyanabban az időszakban minden egységet közös sokk ér, idődummyk kellenek, vagy két dimenzió (egység és idő) mentén klaszterezünk. Ha a kezelést magasabb szinten osztották ki (például régiónként), a régió szintjén kell klaszterezni. Kétség esetén a magasabb szint a biztonságosabb, feltéve hogy elég klaszter marad.</p>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">5</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az összesített (pooled) összefüggés megmutatja, mi történik egy egységen belül.</b><p class="ok">✓ Az összevont regresszió a within és a between összefüggés keveréke. Ha az egységek szintjei összefüggnek x-szel, akár az előjel is megfordulhat (Simpson-paradoxon).</p></div>
  <div class="bad"><b>✗ A fixed effect minden nem mért confoundert kiszűr.</b><p class="ok">✓ Csak azokat, amelyek egységen belül időben állandók, és a változók szintjére hatnak. Az időben változó confoundereket és az eltérő egyéni trendeket nem.</p></div>
  <div class="bad"><b>✗ A FE regresszió magas R²-e azt mutatja, hogy x sokat magyaráz.</b><p class="ok">✓ Az LSDV R² a dummyk magyarázó erejét is tartalmazza. A within R² mutatja, mennyit magyaráz x az egységen belüli ingadozásból.</p></div>
  <div class="bad"><b>✗ FE regresszióval megbecsülhető a székhely vagy az alapítás évének hatása is.</b><p class="ok">✓ Az egységen belül állandó változók a within transzformáció után nullává válnak, a hatásuk nem azonosítható (beolvadnak a fixed effectbe).</p></div>
  <div class="bad"><b>✗ Panelben elég a szokásos (vagy a heteroszkedaszticitás-robusztus) standard hiba.</b><p class="ok">✓ Sorosan korrelált hibák mellett ezek alábecsülnek. Az egység szintjén klaszterezett standard hiba kell; a heteroszkedaszticitás-robusztus (White) változat a soros korrelációt nem kezeli.</p></div>
  <div class="bad"><b>✗ A klaszterezett standard hiba mindig helyes.</b><p class="ok">✓ Kevés klaszter (5–20) mellett maga is alábecsül. Legalább 30 klaszter kell; kevesebbnél további korrekciók (például wild cluster bootstrap) szükségesek.</p></div>
  <div class="bad"><b>✗ Az idődummyk feleslegesek, ha van fixed effect.</b><p class="ok">✓ A fixed effect az egységek közötti állandó különbségeket szűri ki, az idődummyk a minden egységre közös időbeli sokkokat. A két hatás különböző, és mindkettőre szükség lehet.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">6</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mi a panel adat, és miben különbözik a keresztmetszeti adattól?</summary>
<div class="ans">Ugyanazokat az egységeket (i) több időpontban (t) is megfigyeljük. Így egy egységet önmagával is összehasonlíthatunk, ami lehetővé teszi az időben állandó, nem mért egyedi különbségek kiszűrését. Keresztmetszeti adatnál minden egység egyszer szerepel, az egyedi különbségek és a vizsgált hatás nem választhatók szét.</div></details>
<details><summary>Írd fel a fixed effect modellt! Hogyan becsüljük, és mit jelent β?</summary>
<div class="ans">$y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}$, egységenkénti konstanssal. Becslés: within transzformáció (a változókból kivonjuk az egység időbeli átlagát) és OLS a demeaned változókon, vagy ekvivalensen LSDV (egység-dummyk). β: ha x eggyel nagyobb a saját egységátlagánál, y átlagosan β-val nagyobb a saját egységátlagánál.</div></details>
<details><summary>Mi a Simpson-paradoxon? Adj egy pénzügyi példát, és magyarázd meg a fixed effect szerepét!</summary>
<div class="ans">Egy összefüggés iránya minden csoportban egy, összevonva az ellenkezője, mert a csoportok összetétele vagy szintje összefügg a vizsgált változóval. Példa: A bank minden kockázati kategóriában kisebb csődrátával hitelez, mint B, de összesítve rosszabb, mert sokkal több gyenge adósa van. Panelben: forgalmas fiókokban több az ügyintéző és hosszabb a sor, fiókon belül viszont a több ügyintéző rövidebb sort jelent. A fixed effect a csoportokon (egységeken) belüli összefüggést becsüli, így a paradoxon nem jelentkezik.</div></details>
<details><summary>Milyen confoundereket szűr ki a FE, a FE idődummykkal, és az FD egyedi konstanssal? Mi az, amit egyik sem?</summary>
<div class="ans">FE (és FD): az egységenként időben állandó, a szintekre ható confoundereket. Idődummyk: a minden egységre közös, bármilyen alakú időbeli sokkokat. FD egyedi konstanssal: az egységenként eltérő lineáris trendeket. Egyik sem szűri ki az időben és egységenként is változó, nem mért confoundereket; ezeket mérni kell.</div></details>
<details><summary>Miért és mikor kell klaszterezett standard hibát használni? Mi a feltétele?</summary>
<div class="ans">Ha egy egység hibatagjai időben (vagy egy csoport tagjainak hibatagjai egymással) korrelálnak, a naiv standard hiba alábecsül, a t-próba túl gyakran utasít el. A klaszterezett SE megengedi a klaszteren belüli tetszőleges korrelációt és heteroszkedaszticitást. Feltétele, hogy a klaszterek egymástól függetlenek legyenek, és elég sok (legalább kb. 30) klaszter legyen. Panelben az egység szintjén klaszterezünk, több időszaknál mindig.</div></details>
<details><summary>Mi a within és az LSDV R² közötti különbség? Melyiket érdemes közölni?</summary>
<div class="ans">A within R² a demeaned változókon mért magyarázó erő: mennyit magyaráz x az egységen belüli ingadozásból. Az LSDV R² a dummyk hatását is tartalmazza, ezért jellemzően sokkal nagyobb, és félrevezető lehet. A within R² közlése a javasolt.</div></details>
<details><summary>Mikor választanánk FD-t FE helyett?</summary>
<div class="ans">Ha a hatás időbeli lefutása érdekel (késleltetett Δx tagokkal), ha egyedi trendeket akarunk kiszűrni (FD egyedi konstanssal), vagy ha a hibatag erősen perzisztens (véletlen bolyongás jellegű). A FE egyszerűbben adja a hosszú és rövid távú hatások átlagát; két időszak esetén a kettő egybeesik.</div></details>
</div>
</section>
`;

  const sgn = (v, f = n3) => (v < 0 ? '−' : '+') + f(Math.abs(v));
  const pc = (v, d = 1) => num(d)(100 * v) + '%';
  // panel segédfüggvények: a megfigyelések sorrendje i*T + t (kiegyensúlyozott panel)
  const slope = (x, y) => { const mx = mean(x), my = mean(y); let sxy = 0, sxx = 0; for (let k = 0; k < x.length; k++) { sxy += (x[k] - mx) * (y[k] - my); sxx += (x[k] - mx) ** 2; } return sxy / sxx; };
  function demean(a, N, T, mode) {
    const r = a.slice(), mi = new Array(N).fill(0), mt = new Array(T).fill(0); let m = 0;
    for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const v = a[i * T + t]; mi[i] += v / T; mt[t] += v / N; m += v / (N * T); }
    for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const k = i * T + t; r[k] = a[k] - (mode !== 'time' ? mi[i] : 0) - (mode !== 'unit' ? mt[t] : 0) + (mode === 'two' ? m : 0); }
    return r;
  }
  const diff = (a, N, T) => { const r = []; for (let i = 0; i < N; i++) for (let t = 1; t < T; t++) r.push(a[i * T + t] - a[i * T + t - 1]); return r; };

  // ---------- 1. Simpson-paradoxon: két bank csődrátája ----------
  function vizAgg(root) {
    const f = frame(root, 'Simpson-paradoxon: melyik bank hitelez jobban?', 'Két bank hitelportfóliója két kockázati kategóriából áll: jó és gyenge adósokból. A bank minden kategórián belül kevesebb csődöt produkál, mint B bank. Mégis lehet, hogy összesítve A rosszabbnak látszik, ha a portfóliójában sokkal több a gyenge adós. Bal oldalon a teljes csődráta a gyenge adósok arányának függvényében, jobb oldalon a kategóriánkénti és az összesített ráták.');
    const sA = slider(f.ctr, { label: 'gyenge adósok aránya, A bank', min: 0, max: 1, step: 0.05, value: 0.7, format: pc0 }, upd);
    const sB = slider(f.ctr, { label: 'gyenge adósok aránya, B bank', min: 0, max: 1, step: 0.05, value: 0.2, format: pc0 }, upd);
    const sE = slider(f.ctr, { label: 'A bank előnye kategórián belül (B rátájának hányada)', min: 0.5, max: 1.2, step: 0.05, value: 0.7, format: n2 }, upd);
    function pc0(v) { return num(0)(100 * v) + '%'; }
    const [Lp, Rp] = twin(f), GB = 0.015, WB = 0.10;
    function upd() {
      const wA = sA.value, wB = sB.value, k = sE.value, GA = GB * k, WA = WB * k;
      const tot = (w, g, b) => (1 - w) * g + w * b, rA = tot(wA, GA, WA), rB = tot(wB, GB, WB), wS = (wA + wB) / 2, sAstd = tot(wS, GA, WA), sBstd = tot(wS, GB, WB);
      const lineA = [[0, GA], [1, WA]], lineB = [[0, GB], [1, WB]], ymax = Math.max(WA, WB) * 1.1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'a gyenge adósok aránya a portfólióban', format: v => num(0)(100 * v) + '%', ticks: 5 }, y: { domain: [0, ymax], label: 'teljes csődráta', format: v => num(0)(100 * v) + '%' },
        legend: [{ label: 'A bank', color: C1 }, { label: 'B bank', color: C2 }, { label: 'közös összetétel', color: MUTED }],
        series: [{ type: 'line', data: lineA, color: C1, width: 2.4, name: 'A bank' }, { type: 'line', data: lineB, color: C2, width: 2.4, name: 'B bank' }, { type: 'vline', value: wS, color: MUTED, dash: '3 3', width: 1 },
          { type: 'points', data: [[wA, rA]], color: C1, r: 7, name: 'A tényleges' }, { type: 'points', data: [[wB, rB]], color: C2, r: 7, name: 'B tényleges' }],
        tooltip: q => `gyenge arány ${num(0)(100 * q[0])}%<br>csődráta ${pc(q[1], 2)}` });
      const mx = Math.max(WA, WB, rA, rB);
      Rp.innerHTML = hbarsHTML('Csődráta kategóriánként', [['jó adósok: A', GA, C1, pc(GA, 2)], ['jó adósok: B', GB, C2, pc(GB, 2)], ['gyenge adósok: A', WA, C1, pc(WA, 2)], ['gyenge adósok: B', WB, C2, pc(WB, 2)]], mx)
        + hbarsHTML('Összesítve (a saját portfólióval)', [['A bank', rA, C1, pc(rA, 2)], ['B bank', rB, C2, pc(rB, 2)]], mx)
        + hbarsHTML(`Közös összetétellel (${num(0)(100 * wS)}% gyenge)`, [['A bank', sAstd, C1, pc(sAstd, 2)], ['B bank', sBstd, C2, pc(sBstd, 2)]], mx);
      const paradox = (k < 1 && rA > rB) || (k > 1 && rA < rB);
      f.out.innerHTML = `<span>összesített: A <b>${pc(rA, 2)}</b>, B <b>${pc(rB, 2)}</b></span><span>közös összetétellel: A <b>${pc(sAstd, 2)}</b>, B <b>${pc(sBstd, 2)}</b></span><span>${paradox ? '<b>Simpson-paradoxon</b>: az összesített sorrend fordított' : 'most nincs megfordulás'}</span>`;
      explain(f.calc, null, [
        ['A teljes csődráta a kategóriánkénti ráták portfóliósúlyokkal vett átlaga. A bank:', String.raw`r_A = (1 - w_A)\,g_A + w_A\,b_A = ${F(1 - wA, 2)}\cdot ${F(GA * 100, 2)}\% + ${F(wA, 2)}\cdot ${F(WA * 100, 2)}\% = ${F(rA * 100, 2)}\%`],
        ['B bank ugyanígy:', String.raw`r_B = (1 - w_B)\,g_B + w_B\,b_B = ${F(1 - wB, 2)}\cdot ${F(GB * 100, 2)}\% + ${F(wB, 2)}\cdot ${F(WB * 100, 2)}\% = ${F(rB * 100, 2)}\%`],
        [k < 1 ? `Kategórián belül A mindig jobb (B rátájának ${n2(k)}-szerese). ${paradox ? 'Az összesített rátában mégis A a rosszabb, mert a portfóliója sokkal több gyenge adóst tartalmaz: a különbség az összetételből jön, nem a hitelezés minőségéből.' : 'Most az összesített ráta is A-t mutatja jobbnak, mert az összetételek nem térnek el annyira, hogy megfordítsák a sorrendet.'}` : k > 1 ? `Most kategórián belül B a jobb. ${paradox ? 'Összesítve mégis A látszik jobbnak, mert több jó adósa van.' : 'Összesítve is B a jobb.'}` : 'Most a két bank kategórián belül egyforma; az összesített különbség teljes egészében az összetételből jön.', String.raw`r_A - r_B = \underbrace{(1 - w_A)(g_A - g_B) + w_A(b_A - b_B)}_{\text{hitelezési minőség}} + \underbrace{(w_A - w_B)(b_B - g_B)}_{\text{összetétel}} = ${F((1 - wA) * (GA - GB) * 100 + wA * (WA - WB) * 100, 2)}\% + ${sg((wA - wB) * (WB - GB) * 100, 2)}\%`],
        ['A tisztességes összehasonlítás közös összetétellel számol (közvetlen standardizálás): mindkét bank kategóriánkénti rátáit ugyanazokkal a súlyokkal átlagoljuk. Ez a kategóriára való kontrollálás; panelben a fixed effect ugyanezt teszi a csoportokkal:', String.raw`\tilde r_A = ${F(1 - wS, 3)}\cdot ${F(GA * 100, 2)}\% + ${F(wS, 3)}\cdot ${F(WA * 100, 2)}\% = ${F(sAstd * 100, 2)}\%, \qquad \tilde r_B = ${F(sBstd * 100, 2)}\%`],
      ]);
    }
    upd();
  }

  // ---------- 2. Simpson-paradoxon panelben: bankfiókok, fixed effect ----------
  function vizBranch(root) {
    const f = frame(root, 'Fixed effect: négy bankfiók, sok hét', 'Négy bankfiókot figyelünk meg T héten át. x az egy napra beosztott ügyintézők átlagos száma, y az átlagos várakozási idő (perc). A forgalmasabb fiókokban több az ügyintéző, de a forgalom miatt hosszabb is a sor. Egy fiókon belül viszont minden plusz ügyintéző β perccel rövidíti a várakozást. A színek a fiókokat jelölik; a fehér egyenes az összevont (pooled) OLS, a színes egyenesek a fixed effect becslés.');
    const sB = slider(f.ctr, { label: 'valódi hatás fiókon belül β', min: -3, max: 1, step: 0.1, value: -1.5, format: n1 }, go);
    const sC = slider(f.ctr, { label: 'a forgalom hatása a sorra (fiókok közötti) c', min: 0, max: 6, step: 0.5, value: 4, format: n1 }, go);
    const sT = slider(f.ctr, { label: 'hetek száma T', min: 3, max: 30, step: 1, value: 10, format: n0 }, go);
    const sS = slider(f.ctr, { label: 'zaj szórása σ', min: 0.5, max: 5, step: 0.5, value: 2, format: n1 }, go);
    let seed = 1, view = 'raw';
    const getV = choice(f, [['raw', 'eredeti adatok'], ['dm', 'fiókátlagtól való eltérések']], 'raw', v => { view = v; upd(); });
    buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const N = 4, XB = [4, 6.5, 9, 11.5], COL = [C1, C2, C3, C4], NAME = ['kis fiók', 'közepes fiók', 'nagy fiók', 'központi fiók'];
    function go() { upd(); }
    function upd() {
      const beta = sB.value, c = sC.value, T = sT.value, s = sS.value, g = rng(11 + seed * 31);
      const x = [], y = [], al = XB.map(v => 5 + c * (v - 4));
      for (let i = 0; i < N; i++) for (let t = 0; t < T; t++) { const xv = Math.max(1, XB[i] + 1.3 * normal(g)); x.push(xv); y.push(al[i] + beta * (xv - 7.75) + 20 + s * normal(g)); }
      const bP = slope(x, y), xd = demean(x, N, T, 'unit'), yd = demean(y, N, T, 'unit'), bW = xd.reduce((a, v, k) => a + v * yd[k], 0) / xd.reduce((a, v) => a + v * v, 0);
      const xm = [], ym = []; for (let i = 0; i < N; i++) { xm.push(mean(x.slice(i * T, i * T + T))); ym.push(mean(y.slice(i * T, i * T + T))); }
      const bB = slope(xm, ym), mx = mean(x), my = mean(y);
      const SW = xd.reduce((a, v) => a + v * v, 0), ST = x.reduce((a, v) => a + (v - mx) ** 2, 0), w = SW / ST;
      const res = yd.map((v, k) => v - bW * xd[k]), SSR = res.reduce((a, v) => a + v * v, 0), SSTw = yd.reduce((a, v) => a + v * v, 0), SSTt = y.reduce((a, v) => a + (v - my) ** 2, 0);
      const R2w = 1 - SSR / SSTw, R2l = 1 - SSR / SSTt;
      const ser = [], leg = NAME.map((nm, i) => ({ label: nm, color: COL[i], point: true }));
      if (getV() === 'raw') {
        const xs = x.slice().sort((a, b) => a - b), x0 = Math.min(0, xs[0]), x1 = xs[xs.length - 1] + 0.5;
        for (let i = 0; i < N; i++) {
          ser.push({ type: 'points', data: x.slice(i * T, i * T + T).map((v, k) => [v, y[i * T + k]]), color: COL[i], r: 4, name: NAME[i] });
          const lo = Math.min(...x.slice(i * T, i * T + T)) - 0.3, hi = Math.max(...x.slice(i * T, i * T + T)) + 0.3;
          ser.push({ type: 'line', data: [[lo, ym[i] + bW * (lo - xm[i])], [hi, ym[i] + bW * (hi - xm[i])]], color: COL[i], width: 2.2 });
        }
        ser.push({ type: 'line', data: [[xs[0] - 0.3, my + bP * (xs[0] - 0.3 - mx)], [x1, my + bP * (x1 - mx)]], color: 'var(--text-primary)', width: 2.4, name: 'pooled OLS' });
        ser.push({ type: 'points', data: xm.map((v, i) => [v, ym[i]]), color: 'var(--text-primary)', r: 5, ring: false, name: 'fiókátlag' });
        leg.push({ label: `pooled: ${n2(bP)}`, color: 'var(--text-primary)' }, { label: `FE (színes egyenesek): ${n2(bW)}`, color: MUTED });
        const allY = y.concat(ser.filter(q => q.type === 'line').flatMap(q => q.data.map(p => p[1]))), yl = Math.min(...allY), yh = Math.max(...allY), pad = (yh - yl) * 0.06;
        draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [Math.max(0, xs[0] - 0.6), x1], label: 'ügyintézők száma x', format: n0, ticks: 8 }, y: { domain: [yl - pad, yh + pad], label: 'várakozási idő y (perc)', format: n0 }, legend: leg, series: ser,
          tooltip: q => `x = ${n2(q[0])}<br>y = ${n1(q[1])}` });
      } else {
        for (let i = 0; i < N; i++) ser.push({ type: 'points', data: xd.slice(i * T, i * T + T).map((v, k) => [v, yd[i * T + k]]), color: COL[i], r: 4, name: NAME[i] });
        const xa = Math.max(...xd.map(Math.abs)) * 1.1, ya = Math.max(...yd.map(Math.abs), Math.abs(bW * xa)) * 1.1;
        ser.push({ type: 'line', data: [[-xa, -bW * xa], [xa, bW * xa]], color: 'var(--text-primary)', width: 2.4, name: 'FE' });
        leg.push({ label: `közös meredekség (FE): ${n2(bW)}`, color: 'var(--text-primary)' });
        draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-xa, xa], label: 'x − fiókátlag', format: n1, ticks: 8 }, y: { domain: [-ya, ya], label: 'y − fiókátlag', format: n0 }, legend: leg, series: ser,
          tooltip: q => `x − x̄ = ${n2(q[0])}<br>y − ȳ = ${n2(q[1])}` });
      }
      f.out.innerHTML = `<span>pooled OLS: <b>${n2(bP)}</b></span><span>fixed effect: <b>${n2(bW)}</b> (valódi ${n1(beta)})</span><span>fiókok közötti (between): <b>${n2(bB)}</b></span><span>within R²: <b>${n2(R2w)}</b>, LSDV R²: <b>${n2(R2l)}</b></span>`;
      explain(f.calc, null, [
        ['A valódi modell: minden fióknak saját konstansa van (αᵢ, a forgalomtól függ), a meredekség közös. A forgalmasabb fiókokban nagyobb az átlagos létszám is, így αᵢ korrelál x-szel:', String.raw`y_{it} = \alpha_i + \beta x_{it} + \varepsilon_{it}, \qquad \alpha_i = \text{áll.} + c\,(\bar x_i - 4) \ \Rightarrow\ \mathrm{Cov}(\alpha_i, x_{it}) \gt 0 \ \text{ha } c \gt 0`],
        ['Az összevont (pooled) OLS egyetlen konstanst becsül; αᵢ a hibatagba kerül, és kihagyott változóként torzít. Az eredmény:', String.raw`\hat\beta_{\text{pooled}} = ${F(bP, 3)} \quad (\text{valódi } \beta = ${F(beta, 1)})`],
        ['A fixed effect becslés minden változóból kivonja a saját fiókátlagát (within transzformáció). Az αᵢ ettől eltűnik, mert időben állandó, és a demeaned adatokon futtatott OLS adja β becslését:', String.raw`y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + (\varepsilon_{it} - \bar\varepsilon_i), \qquad \hat\beta_{FE} = \frac{\sum_{i,t}(x_{it} - \bar x_i)(y_{it} - \bar y_i)}{\sum_{i,t}(x_{it} - \bar x_i)^2} = ${F(bW, 3)}`],
        ['A pooled becslés a fiókon belüli és a fiókok közötti meredekség súlyozott átlaga; a súly az x szóródásának fiókon belüli hányada. Ha a két meredekség ellentétes előjelű, és a fiókok közötti szóródás dominál, a pooled becslés előjele megfordul: ez a Simpson-paradoxon.', String.raw`\hat\beta_{\text{pooled}} = w\,\hat\beta_{FE} + (1 - w)\,\hat\beta_{B} = ${F(w, 3)}\cdot ${sg(bW, 3)} + ${F(1 - w, 3)}\cdot ${sg(bB, 3)} = ${F(bP, 3)}`],
        ['Ugyanezt kapnánk, ha fiókonként egy-egy dummy változót tennénk a regresszióba (LSDV, least squares dummy variables). Az R² viszont kétféle: a within R² azt méri, mennyit magyaráz x a fiókon belüli ingadozásból, az LSDV R² a fiókdummyk magyarázó erejét is tartalmazza, ezért félrevezetően nagy lehet:', String.raw`R^2_{\text{within}} = 1 - \frac{\text{SSR}}{\sum(y_{it} - \bar y_i)^2} = ${F(R2w, 3)}, \qquad R^2_{\text{LSDV}} = 1 - \frac{\text{SSR}}{\sum(y_{it} - \bar y)^2} = ${F(R2l, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Mit szűr ki a fixed effect, és mit nem? ----------
  function vizScen(root) {
    const f = frame(root, 'Pooled, FE, idődummyk, első differenciák: mikor melyik torzítatlan?', 'Szimulált panel: 200 vállalat, 8 év. A valódi hatás β = 1. A gombokkal választható, milyen confounder torzítja az összefüggést; a csúszka a confounder erősségét állítja. Bal oldalon a különböző becslések (a zöld sáv a valódi értéktől legfeljebb 0,1-re esik), jobb oldalon a feltételezett okozati térkép.');
    const sK = slider(f.ctr, { label: 'a confounder erőssége k', min: 0, max: 3, step: 0.25, value: 2, format: n2 }, upd);
    let sc = 'fix', seed = 2;
    const getS = choice(f, [['fix', 'állandó confounder'], ['trend', '+ közös ciklus'], ['tv', 'időben változó confounder'], ['indt', 'eltérő egyéni trendek']], 'fix', v => { sc = v; upd(); });
    buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), N = 200, T = 8, BETA = 1;
    const DG = {
      fix: { nodes: { Z: party(235, 45, 'zᵢ: vezetői minőség', 'nem mért, időben állandó', 'cp', 230), X: party(95, 200, 'x: K+F kiadás', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      trend: { nodes: { Z: party(130, 45, 'zᵢ: állandó', 'nem mért', 'cp', 150), G: party(360, 45, 'θₜ: konjunktúra', 'minden cégre közös', 'cp', 180), X: party(95, 200, 'x: K+F kiadás', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'G', to: 'X', label: 'k', color: 'c1' }, { from: 'G', to: 'Y', label: 'k', color: 'c1' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      tv: { nodes: { Z: party(235, 45, 'wᵢₜ: kereslet', 'nem mért, évről évre változik', 'cp', 250), X: party(95, 200, 'x: K+F kiadás', '', 'me', 150), Y: party(375, 200, 'y: profit', '', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
      indt: { nodes: { Z: party(235, 45, 'zᵢ: növekedési pálya', 'állandó, de a változást befolyásolja', 'cp', 270), X: party(95, 200, 'x: K+F kiadás', 'zᵢ·t trend', 'me', 150), Y: party(375, 200, 'y: profit', 'zᵢ·t trend', 'bank', 150) }, edges: [{ from: 'Z', to: 'X', label: 'k·t', color: 'c2' }, { from: 'Z', to: 'Y', label: 'k·t', color: 'c2' }, { from: 'X', to: 'Y', label: 'β = 1', color: 'c4' }] },
    };
    function upd() {
      const k = sK.value, g = rng(5 + seed * 101), x = [], y = [], ctl = [];
      const th = Array.from({ length: T }, (_, t) => 1.2 * Math.sin(1.3 * t) + 0.15 * t);
      for (let i = 0; i < N; i++) {
        const z = normal(g); let w = normal(g);
        for (let t = 0; t < T; t++) {
          if (t > 0) w = 0.5 * w + Math.sqrt(0.75) * normal(g);
          let xv = normal(g), yv = normal(g);
          if (sc === 'fix' || sc === 'trend') { xv += k * z; yv += k * z; }
          if (sc === 'trend') { xv += k * th[t]; yv += k * th[t]; }
          if (sc === 'tv') { xv += 0.5 * k * z + k * w; yv += 0.5 * k * z + k * w; }
          if (sc === 'indt') { xv += z + 0.5 * k * z * t; yv += z + 0.5 * k * z * t; }
          x.push(xv); y.push(BETA * xv + yv); ctl.push(sc === 'trend' ? [z, th[t]] : sc === 'tv' ? [z, w] : sc === 'indt' ? [z, z * t] : [z]);
        }
      }
      // becslések
      const fe = (a, b) => a.reduce((s, v, q) => s + v * b[q], 0) / a.reduce((s, v) => s + v * v, 0);
      const bP = slope(x, y), bFE = fe(demean(x, N, T, 'unit'), demean(y, N, T, 'unit')), bTW = fe(demean(x, N, T, 'two'), demean(y, N, T, 'two'));
      const dx = diff(x, N, T), dy = diff(y, N, T), bFD = slope(dx, dy), bFDT = fe(demean(dx, N, T - 1, 'time'), demean(dy, N, T - 1, 'time')), bFDI = fe(demean(dx, N, T - 1, 'two'), demean(dy, N, T - 1, 'two'));
      // ha a confoundert ismernénk: y = b x + c z (pooled, két regresszor)
      const o = ols(x.map((v, q) => [v].concat(ctl[q])), y), bZ = o.b[1];
      const E = [['pooled OLS', bP], ['pooled OLS + a confounderek (ha mérnénk őket)', bZ], ['fixed effect (FE)', bFE], ['FE + idődummyk', bTW], ['első differencia (FD)', bFD], ['FD + idődummyk', bFDT], ['FD + egyedi konstans + idődummyk (egyéni trend)', bFDI]];
      const mx = Math.max(2, ...E.map(e => Math.abs(e[1])));
      Lp.innerHTML = hbarsHTML(`Becsült β (valódi érték: 1; a sáv hossza az abszolút érték)`, E.map(([l, v]) => [l, Math.abs(v), Math.abs(v - BETA) < 0.1 ? C3 : C2, sgn(v, n3)]), mx);
      dag(Rp, Object.assign({ w: 470, h: 255, minScale: 0.7, aria: 'A forgatókönyv okozati térképe' }, DG[sc]));
      const ok = E.filter(e => Math.abs(e[1] - BETA) < 0.1).map(e => e[0]);
      f.out.innerHTML = `<span>torzítatlan (±0,1): <b>${ok.length ? ok.join('; ') : 'egyik sem'}</b></span>`;
      const st = {
        fix: ['A vállalat nem mért, időben állandó tulajdonsága (zᵢ, például a vezetés minősége) a K+F kiadást és a profitot is növeli. A pooled OLS ezt x hatásának tulajdonítja. A FE és az FD a cégen belüli változásokat nézi, ezért zᵢ kiesik:', String.raw`y_{it} = \beta x_{it} + k z_i + \varepsilon_{it} \ \Rightarrow\ y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + \underbrace{k(z_i - \bar z_i)}_{=\,0} + \dots`],
        trend: ['Most egy minden cégre közös ciklus (θₜ, konjunktúra) is mozgatja a két változót. A FE ezt nem szűri ki, mert cégenként nem állandó; az idődummyk viszont bármilyen alakú közös trendet elnyelnek. Az FD konstanssal csak a lineáris részt szűri ki, a ciklust nem:', String.raw`y_{it} = \alpha_i + \theta_t + \beta x_{it} + \varepsilon_{it}: \quad \text{idődummyk} \Rightarrow \theta_t \text{ kiesik}`],
        tv: ['Az időben változó, nem mért confounder (wᵢₜ, például a kereslet) ellen sem a FE, sem az FD nem véd: ezek csak az állandó részt szűrik ki. Ilyen confoundert mérni és kontrollként a regresszióba tenni kell, vagy más azonosítási stratégia kell.', String.raw`y_{it} - \bar y_i = \beta(x_{it} - \bar x_i) + k(w_{it} - \bar w_i) + \dots, \qquad w_{it} - \bar w_i \ne 0`],
        indt: ['Itt zᵢ nem a szintet, hanem a változás ütemét befolyásolja (cégenként eltérő trend). Ez megsérti a párhuzamos trendek feltevését: FE és FD is torzít. Az FD regresszióba tett egyedi konstans viszont pont a cégenkénti trendet szűri ki, mert a differenciált trend állandó:', String.raw`\Delta y_{it} = \beta\Delta x_{it} + \underbrace{0{,}5k z_i}_{\text{cégenként állandó}} + \Delta\varepsilon_{it}`],
      }[sc];
      explain(f.calc, null, [
        st,
        ['A becslések most:', String.raw`\hat\beta_{\text{pooled}} = ${F(bP, 3)}, \quad \hat\beta_{FE} = ${F(bFE, 3)}, \quad \hat\beta_{FE+\theta} = ${F(bTW, 3)}, \quad \hat\beta_{FD} = ${F(bFD, 3)}, \quad \hat\beta_{FD+\alpha+\theta} = ${F(bFDI, 3)}`],
        ['A FE és az FD becslés technikailag egy-egy transzformált változón futtatott OLS. FE: az egyedi átlagtól, idődummykkal az időszaki átlagtól is vett eltérés; FD: az előző évhez képesti változás:', String.raw`\tilde x_{it} = x_{it} - \bar x_i - \bar x_t + \bar x, \qquad \Delta x_{it} = x_{it} - x_{i,t-1}`],
        [k === 0 ? 'k = 0 mellett nincs confounder, és minden becslés torzítatlan; a különbségek csak a mintavételi zajból jönnek.' : 'Szabály: a FE és az FD a nem mért, időben állandó és csak a szintekre ható confoundereket szűri ki. Az idődummyk a közös időbeli sokkokat, az FD-be tett egyedi konstans az egyéni lineáris trendeket. Az időben változó confoundert csak mérni lehet.', String.raw`k = ${F(k, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Klaszterezett standard hiba ----------
  function vizClust(root) {
    const f = frame(root, 'Klaszterezett standard hiba: mennyire bízhatunk a t-próbában?', 'Monte Carlo-szimuláció: 400-szor generálunk egy G vállalatból és T évből álló panelt, amelyben x-nek nincs hatása (β = 0), de x és a hibatag is sorosan korrelált (AR(1), ρₓ és ρₑ). Minden mintán FE becslést futtatunk, és kétféle standard hibát számolunk. Bal oldalon a 400 becslés eloszlása és a kétféle standard hibából adódó normális eloszlás, jobb oldalon az átlagos standard hibák és az, hogy 5%-os szinten milyen gyakran vetjük el a (helyes) H₀: β = 0 hipotézist.');
    const go = later(() => upd());
    const sRe = slider(f.ctr, { label: 'a hibatag autokorrelációja ρₑ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, () => go());
    const sRx = slider(f.ctr, { label: 'x autokorrelációja ρₓ', min: 0, max: 0.95, step: 0.05, value: 0.7, format: n2 }, () => go());
    const sG = slider(f.ctr, { label: 'klaszterek (vállalatok) száma G', min: 5, max: 100, step: 5, value: 50, format: n0 }, () => go());
    const sT = slider(f.ctr, { label: 'évek száma T', min: 2, max: 30, step: 1, value: 10, format: n0 }, () => go());
    let seed = 1; buttons(f, [['Új szimuláció', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f), R = 400;
    const ar = (g, T, rho) => { const a = []; let v = normal(g); for (let t = 0; t < T; t++) { if (t > 0) v = rho * v + Math.sqrt(1 - rho * rho) * normal(g); a.push(v); } return a; };
    function upd() {
      const re = sRe.value, rx = sRx.value, G = sG.value, T = sT.value, g = rng(77 + seed * 13), B = [], SN = [], SC = [];
      let rejN = 0, rejC = 0;
      for (let r = 0; r < R; r++) {
        const xd = [], ed = [];
        for (let i = 0; i < G; i++) { const xi = ar(g, T, rx), ei = ar(g, T, re), mxi = mean(xi), mei = mean(ei); for (let t = 0; t < T; t++) { xd.push(xi[t] - mxi); ed.push(ei[t] - mei); } }
        let sxx = 0, sxe = 0; for (let k = 0; k < xd.length; k++) { sxx += xd[k] * xd[k]; sxe += xd[k] * ed[k]; }
        const b = sxe / sxx; let ssr = 0, meat = 0;
        for (let i = 0; i < G; i++) { let sc = 0; for (let t = 0; t < T; t++) { const k = i * T + t, u = ed[k] - b * xd[k]; ssr += u * u; sc += xd[k] * u; } meat += sc * sc; }
        const NT = G * T, seN = Math.sqrt(ssr / (NT - G - 1) / sxx), seC = Math.sqrt(G / (G - 1) * (NT - 1) / (NT - 2) * meat) / sxx;
        B.push(b); SN.push(seN); SC.push(seC); if (Math.abs(b / seN) > 1.96) rejN++; if (Math.abs(b / seC) > 1.96) rejC++;
      }
      const sdB = sdev(B), mN = Math.sqrt(mean(SN.map(v => v * v))), mC = Math.sqrt(mean(SC.map(v => v * v))), lim = Math.max(4 * sdB, 3.5 * mN);
      const H = hist(B, -lim, lim, 30, R), dens = s => { const p = []; for (let q = 0; q <= 120; q++) { const v = -lim + 2 * lim * q / 120; p.push([v, normPdf(v / s) / s]); } return p; };
      const ymax = Math.max(H.max, normPdf(0) / mN, normPdf(0) / mC) * 1.08;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-lim, lim], label: 'a 400 FE becslés (valódi β = 0)', format: fa, ticks: 5 }, y: { domain: [0, ymax], label: 'sűrűség', format: () => '' },
        legend: [{ label: 'szimulált eloszlás', color: C1 }, { label: 'naiv SE szerint', color: C2 }, { label: 'klaszterezett SE szerint', color: C3 }],
        series: [{ type: 'area', data: H.pts, color: C1, opacity: 0.35, base: 0 }, { type: 'line', data: H.pts, color: C1, width: 1.4 }, { type: 'line', data: dens(mN), color: C2, width: 2.2, name: 'naiv' }, { type: 'line', data: dens(mC), color: C3, width: 2.2, dash: '6 4', name: 'klaszterezett' }],
        tooltip: q => `becsült β = ${n3(q[0])}` });
      const mx = Math.max(sdB, mN, mC);
      Rp.innerHTML = hbarsHTML('A becslés szórása és az átlagos standard hibák', [['valódi szórás (a 400 becslésből)', sdB, C1, n3(sdB)], ['átlagos naiv SE', mN, C2, n3(mN)], ['átlagos klaszterezett SE', mC, C3, n3(mC)]], mx)
        + hbarsHTML('Elutasítási arány 5%-os szinten (helyes H₀ mellett)', [['naiv SE-vel', rejN / R, C2, pc(rejN / R)], ['klaszterezett SE-vel', rejC / R, C3, pc(rejC / R)], ['elvárt', 0.05, MUTED, '5,0%']], Math.max(0.3, rejN / R, rejC / R));
      const appx = (1 + rx * re) / (1 - rx * re);
      f.out.innerHTML = `<span>valódi szórás <b>${n3(sdB)}</b>, naiv SE <b>${n3(mN)}</b>, klaszterezett SE <b>${n3(mC)}</b></span><span>elutasítás: naiv <b>${pc(rejN / R)}</b>, klaszterezett <b>${pc(rejC / R)}</b></span>`;
      explain(f.calc, null, [
        ['A naiv (szokásos OLS) standard hiba azt feltételezi, hogy a hibatagok függetlenek és azonos szórásúak. A FE becslés varianciája ekkor:', String.raw`\widehat{\mathrm{Var}}_{\text{naiv}}(\hat\beta) = \frac{s^2}{\sum_{i,t}\tilde x_{it}^2}, \qquad s^2 = \frac{\sum_{i,t}\hat u_{it}^2}{GT - G - 1}`],
        ['A klaszterezett (szendvics) becslő megengedi, hogy egy vállalaton belül a hibatagok tetszőlegesen korreláljanak (és szórásuk eltérjen); csak a vállalatok közötti függetlenséget tételezi fel. A „hús” a vállalatonkénti összegek négyzete:', String.raw`\widehat{\mathrm{Var}}_{\text{kl}}(\hat\beta) = \frac{G}{G - 1}\cdot\frac{GT - 1}{GT - 2}\cdot\frac{\sum_{i=1}^{G}\big(\sum_{t}\tilde x_{it}\hat u_{it}\big)^2}{\big(\sum_{i,t}\tilde x_{it}^2\big)^2}`],
        [`A szimulációban a becslések valódi szórása ${n3(sdB)}, a naiv SE átlagosan ${n3(mN)}, a klaszterezett ${n3(mC)}. Ha x és a hibatag is pozitívan autokorrelált, a naiv SE alábecsül, ezért a t-próba túl gyakran utasít el. Hosszú idősornál a variancia torzításának közelítő szorzója az alábbi; rövid panelnél (kis T) a within transzformáció miatt a tényleges szorzó ennél kisebb:`, String.raw`\frac{\mathrm{Var}_{\text{valódi}}}{\mathrm{Var}_{\text{naiv}}} \approx \frac{1 + \rho_x\rho_e}{1 - \rho_x\rho_e} = \frac{1 + ${F(rx * re, 3)}}{1 - ${F(rx * re, 3)}} = ${F(appx, 2)}, \qquad \text{szimulált: } \Big(\frac{${F(sdB, 3)}}{${F(mN, 3)}}\Big)^2 = ${F((sdB / mN) ** 2, 2)}`],
        [`Elutasítási arány 5%-os szinten: naiv SE-vel ${pc(rejN / R)}, klaszterezett SE-vel ${pc(rejC / R)}. ${G < 30 ? `Kevés (${G}) klaszternél a klaszterezett SE maga is nagyon bizonytalan (kevés klaszterből becsüljük, és jellemzően alábecsül), ezért ±1,96-os határral a próba túl gyakran utasít el. Ökölszabály: legalább 30 klaszter; kevesebbnél t(G − 1) eloszlású kritikus értékkel vagy wild cluster bootstrappal kell dolgozni.` : 'Elég klaszter mellett a klaszterezett SE közel helyes elutasítási arányt ad.'} ${rx === 0 || re === 0 ? 'Ha x vagy a hibatag nem autokorrelált, a naiv SE is nagyjából rendben van.' : ''}`, String.raw`\frac{${rejN}}{${R}} = ${F(rejN / R, 3)}, \qquad \frac{${rejC}}{${R}} = ${F(rejC / R, 3)}`],
      ]);
    }
    upd();
  }

  KT.topics['oko/panel'] = {
    glossary: {
      defs: {
        y: ['yᵢₜ (kimenet)', 'Az i. egység kimenete a t. időszakban (például egy fiók várakozási ideje egy adott héten).'],
        x: ['xᵢₜ (magyarázó változó)', 'Az i. egység magyarázó változója a t. időszakban; ennek a hatását (β) keressük.'],
        alphai: ['αᵢ (fixed effect, egyedi konstans)', 'Az i. egység saját konstansa: minden olyan tényező együttes hatása, amely az egységre jellemző és időben nem változik.'],
        alpha: ['α (közös konstans)', 'Az összevont (pooled) vagy az FD regresszió egyetlen konstansa.'],
        theta: ['θₜ (időszaki hatás)', 'Az idődummyk együtthatója: a t. időszakban minden egységet egyformán érintő hatás (konjunktúra, kamatkörnyezet).'],
        beta: ['β (a keresett hatás)', 'Mennyivel változik y, ha x egy egységgel nő, egységen belül, minden más változatlansága mellett.'],
        betahat: ['becsült β', 'A különböző becslők eredménye: pooled (összevont), FE (fixed effect, within), B (between, egységátlagokon), FD (első differenciás).'],
        eps: ['ε (hibatag)', 'Az i. egység t. időszaki, a modellben nem szereplő egyéb hatásai.'],
        xbar: ['x̄ᵢ, x̄ₜ, x̄ (átlagok)', 'x̄ᵢ az i. egység időbeli átlaga, x̄ₜ a t. időszak egységek közötti átlaga, x̄ a teljes átlag.'],
        ybar: ['ȳᵢ, ȳ (átlagok)', 'ȳᵢ az i. egység időbeli átlaga, ȳ a teljes átlag.'],
        epsbar: ['ε̄ᵢ', 'A hibatag időbeli átlaga az i. egységben.'],
        xt: ['x̃ᵢₜ (transzformált x)', 'A within (és idődummyk esetén az időszaki átlagtól is) demeaned x: ezen fut a FE regresszió.'],
        uhat: ['ûᵢₜ (reziduum)', 'A FE regresszió reziduuma: a demeaned y és a becsült β·x̃ különbsége.'],
        ssq: ['s² (hibavariancia becslése)', 'A reziduumok négyzetösszege osztva a szabadságfokkal (GT − G − 1).'],
        G: ['G (klaszterek száma)', 'Az egymástól függetlennek tekintett klaszterek (itt: vállalatok, egységek) száma.'],
        rho: ['ρₓ, ρₑ (autokorreláció)', 'x, illetve a hibatag elsőrendű autokorrelációja egy egységen belül (AR(1) folyamat).'],
        dx: ['Δxᵢₜ (első differencia)', 'xᵢₜ − xᵢ,ₜ₋₁: az előző időszakhoz képesti változás.'],
        dy: ['Δyᵢₜ (első differencia)', 'yᵢₜ − yᵢ,ₜ₋₁: a kimenet változása az előző időszakhoz képest.'],
        r: ['r_A, r_B (összesített csődráta)', 'A bank teljes portfóliójának csődrátája: a kategóriánkénti ráták súlyozott átlaga.'],
        rt: ['standardizált ráta', 'A bank rátája közös portfólió-összetétellel számolva (közvetlen standardizálás).'],
        g: ['g_A, g_B (csődráta a jó adósoknál)', 'A jó kockázati kategóriába tartozó adósok csődrátája az adott banknál.'],
        b: ['b_A, b_B (csődráta a gyenge adósoknál)', 'A gyenge kockázati kategóriába tartozó adósok csődrátája az adott banknál.'],
        wA: ['w_A, w_B (portfólió-összetétel)', 'A gyenge adósok aránya a bank portfóliójában.'],
        wbar: ['w̄ (közös összetétel)', 'A két bank összetételének átlaga; ezzel a közös súllyal standardizálunk.'],
        w: ['w (within súly)', 'x teljes szóródásából az egységeken belüli rész aránya: Σ(xᵢₜ − x̄ᵢ)² / Σ(xᵢₜ − x̄)².'],
        wit: ['wᵢₜ (időben változó confounder)', 'Nem mért, egységenként és időszakonként is változó tényező (például a kereslet); a FE nem szűri ki.'],
        z: ['zᵢ (állandó confounder)', 'Nem mért, egységenként eltérő, de időben állandó tényező (például a vezetés minősége).'],
        k: ['k (confounder erőssége)', 'A szimulációban a confounder hatása x-re és y-ra.'],
        c: ['c (a forgalom hatása)', 'A szimulációban: mennyivel nagyobb egy fiók átlagos várakozási ideje, ha az átlagos létszáma egy fővel nagyobb (mert forgalmasabb).'],
        d: ['d_{j,it} (egység-dummy)', '1, ha az (i, t) megfigyelés a j. egységhez tartozik, különben 0.'],
        r2w: ['R² within / LSDV', 'Within: a demeaned y szóródásából magyarázott rész. LSDV: a teljes y szóródásából, az egység-dummyk hatásával együtt.'],
        ssr: ['SSR', 'A reziduumok négyzetösszege.'],
        var: ['Variancia', 'A becslés szórásnégyzete.'],
        cov: ['Kovariancia', 'Két változó együttmozgásának mértéke.'],
      },
      symbols: [
        [String.raw`\\hat\\beta(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_B)?`, 'betahat'], [String.raw`\\beta(?![A-Za-z])`, 'beta'], [String.raw`\\alpha_[ij]`, 'alphai'], [String.raw`\\alpha(?![A-Za-z_])`, 'alpha'], [String.raw`\\theta_t`, 'theta'],
        [String.raw`\\bar\\varepsilon_i`, 'epsbar'], [String.raw`\\Delta\\varepsilon_\{it\}|\\varepsilon(?:_\{it\})?`, 'eps'], [String.raw`\\bar x(?:_[it])?`, 'xbar'], [String.raw`\\bar y(?:_i)?`, 'ybar'], [String.raw`\\tilde x_\{it\}`, 'xt'], [String.raw`\\hat u_\{it\}`, 'uhat'],
        [String.raw`\\Delta x_\{i[^{}]*\}`, 'dx'], [String.raw`\\Delta y_\{i[^{}]*\}`, 'dy'], [String.raw`(?<![A-Za-z\\])x_\{i[^{}]*\}`, 'x'], [String.raw`(?<![A-Za-z\\])y_\{i[^{}]*\}`, 'y'],
        [String.raw`(?<![A-Za-z\\])s(?=\^2)`, 'ssq'], [String.raw`(?<![A-Za-z\\{_^])G(?![A-Za-z])`, 'G'], [String.raw`\\rho_[xe]`, 'rho'],
        [String.raw`\\tilde r_[AB]`, 'rt'], [String.raw`(?<![A-Za-z\\])r_[AB]`, 'r'], [String.raw`(?<![A-Za-z\\])g_[AB]`, 'g'], [String.raw`(?<![A-Za-z\\])b_[AB]`, 'b'], [String.raw`(?<![A-Za-z\\])w_[AB]`, 'wA'],
        [String.raw`\\bar w_i|(?<![A-Za-z\\])w_\{it\}`, 'wit'], [String.raw`\\bar w`, 'wbar'], [String.raw`(?<![A-Za-z\\{_^])w(?![A-Za-z_])`, 'w'], [String.raw`(?<![A-Za-z\\])z_i`, 'z'], [String.raw`(?<![A-Za-z\\{_^])k(?![A-Za-z_])`, 'k'], [String.raw`(?<![A-Za-z\\{_^])c(?![A-Za-z_])`, 'c'],
        [String.raw`(?<![A-Za-z\\])d_\{j,it\}`, 'd'], [String.raw`R\^2_\{\\text\{(?:within|LSDV)\}\}`, 'r2w'], [String.raw`\\text\{SSR\}`, 'ssr'], [String.raw`\\mathrm\{Var\}(?:_\{\\text\{[^{}]*\}\})?`, 'var'], [String.raw`\\mathrm\{Cov\}`, 'cov'],
      ],
      terms: [
        ['panel adat', 'Panel adat', 'Ugyanazon egységek (vállalatok, fiókok, országok) megfigyelése több időpontban; jelölése xᵢₜ.'],
        ['fixed effect', 'Fixed effect (egyedi hatás)', 'Egységenkénti konstans a regresszióban; az egységre jellemző, időben állandó tényezők összes hatását szűri ki.'],
        ['within transzformáció', 'Within transzformáció', 'A változókból az egység időbeli átlagát vonjuk ki; így a fixed effect eltűnik.'],
        ['pooled', 'Pooled (összevont) OLS', 'Egyetlen regresszió az összes (i, t) megfigyelésen, közös konstanssal; nem kezeli az egyedi különbségeket.'],
        ['LSDV', 'LSDV (least squares dummy variables)', 'A FE modell egység-dummykkal felírva; ugyanazt a β-t adja, mint a within becslés.'],
        ['idődummy', 'Idődummyk', 'Időszakonkénti bináris változók; elnyelik a minden egységre közös időbeli hatást.'],
        ['első differencia', 'Első differencia (FD)', 'A változó változása az előző időszakhoz képest; az időben állandó egyedi hatás kiesik belőle.'],
        ['Simpson-paradoxon', 'Simpson-paradoxon', 'Egy összefüggés iránya minden csoportban egy, összevonva az ellenkezője, mert a csoportok összetétele összefügg a vizsgált változóval.'],
        ['klaszterezett', 'Klaszterezett standard hiba', 'Megengedi a klaszteren belüli tetszőleges korrelációt és heteroszkedaszticitást; sok független klasztert igényel.'],
        ['heteroszkedaszticitás', 'Heteroszkedaszticitás', 'A hibatag szórása megfigyelésenként eltér.'],
        ['sorosan korrelált', 'Soros korreláció (autokorreláció)', 'Ugyanannak az egységnek a hibatagjai időben korrelálnak.'],
        ['autokorrel', 'Autokorreláció', 'Egy idősor korrelációja a saját késleltetett értékeivel.'],
        ['random effects', 'Random effects modell', 'Az egyedi hatást a hibatag részének tekinti, és feltételezi, hogy nem korrelál x-szel; ha ez nem igaz, torzít.'],
        ['Hausman', 'Hausman-próba', 'A fixed és a random effects becslés eltérésének tesztje; szignifikáns eltérés esetén a FE a megbízható.'],
        ['kiegyensúlyozott', 'Kiegyensúlyozott panel', 'Minden egység minden időszakban megfigyelt.'],
        ['párhuzamos trend', 'Párhuzamos trendek feltevése', 'x hatásán túl y ugyanúgy változna minden egységben; ha nem, a FE és az FD is torzít.'],
        ['szigorú exogenitás', 'Szigorú exogenitás', 'A hibatag egyik időszakban sem függ x egyik időszaki értékétől sem; a FE becslés torzítatlanságának feltétele.'],
        ['Nickell', 'Nickell-torzítás', 'A késleltetett függő változó együtthatójának torzítása FE regresszióban rövid panelnél (kb. −(1 + ρ)/(T − 1)).'],
        ['Frisch–Waugh', 'Frisch–Waugh–Lovell-tétel', 'Egy regresszor együtthatója megkapható úgy is, hogy y-t és a regresszort is megtisztítjuk a többi regresszortól, és a reziduumokat regresszáljuk egymásra.'],
        ['standardizálás', 'Közvetlen standardizálás', 'Csoportok rátáinak összevetése közös összetétellel súlyozva, hogy az összetétel eltérése ne torzítson.'],
        ['between', 'Between becslés', 'Regresszió az egységátlagokon (ȳᵢ-t x̄ᵢ-re): csak az egységek közötti különbségeket használja.'],
        ['confounder', 'Confounder (zavaró változó)', 'Olyan változó, amely x-re és y-ra is hat, így hamis összefüggést okoz.'],
        ['kihagyott változó', 'Kihagyott változó torzítása', 'Ha egy confounder kimarad a regresszióból, a hatása x együtthatójába kerül.'],
        ['aggregált trend', 'Aggregált trend', 'Minden egységre közös időbeli mozgás (trend, ciklus); idődummyk szűrik ki.'],
        ['difference-in-differences', 'Különbségek különbsége (DiD)', 'A kezelt és a kontrollcsoport változásának különbsége; a párhuzamos trendek feltevésére épül.'],
        ['wild cluster bootstrap', 'Wild cluster bootstrap', 'Bootstrap eljárás kevés klaszter esetére, amely klaszterenként előjelet vált a reziduumokon.'],
        ['szendvics', 'Szendvics-becslő', 'A robusztus varianciabecslő alakja: (X′X)⁻¹ · (hibák szerinti „hús”) · (X′X)⁻¹.'],
        ['Monte Carlo', 'Monte Carlo-szimuláció', 'Egy eljárás tulajdonságainak vizsgálata sok, ismert modellből generált mintán.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizAgg(c.querySelector('#viz-agg')); vizBranch(c.querySelector('#viz-branch')); vizScen(c.querySelector('#viz-scen')); vizClust(c.querySelector('#viz-clust'));
      wireJumps(c);
    },
  };
})();
