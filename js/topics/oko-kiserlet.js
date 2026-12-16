/* Pénzügyi ökonometria · 2. fejezet: Kísérlettervezés. Mintaelemszám és erő, optimális kezelési arány és
   optimális rétegzés, covariate balance, spillover, adathiány, Hawthorne-, placebo- és John Henry-hatás.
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
  const DEALS = {
    exp: { w: 960, h: 330, aria: 'Egy randomizált kísérlet menete', minScale: 0.6,
      nodes: { K: party(120, 70, 'Kutató / bank', 'előre regisztrált terv', 'me', 200), P: party(120, 250, 'Alanyok (n)', 'jelentkezők vagy ügyfelek', 'bank', 200),
        R: party(430, 160, 'Sorsolás', 'p arányban, rétegenként', 'ccp', 190), T: party(760, 70, 'Kezelt csoport', 'pn alany: kapja a kezelést', 'cp', 230), C: party(760, 250, 'Kontrollcsoport', '(1 − p)n alany: nem kapja', 'mkt', 230) },
      edges: [{ from: 'K', to: 'R', label: 'mintaméret, arány, rétegek', color: 'c2', at: 0.38 }, { from: 'P', to: 'R', label: 'háttérváltozók mérése', color: 'muted', dash: '3 3', at: 0.38 },
        { from: 'R', to: 'T', label: 'x = 1', color: 'c1' }, { from: 'R', to: 'C', label: 'x = 0', color: 'c4' }, { from: 'T', to: 'C', label: 'spillover?', color: 'muted', dash: '5 4' }],
      caption: 'Egy randomizált kísérlet szereplői. A kutató előre rögzíti a tervet (mit mér, hány alanyt von be, milyen arányban sorsol), az alanyok háttérváltozóit a sorsolás előtt megméri, majd a sorsolás dönti el, ki kerül a kezelt és ki a kontrollcsoportba. A szaggatott nyíl jelzi azt, amit a tervnek ki kell zárnia vagy mérnie kell: hogy a kezelés a kontrollcsoportra is átterjed.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi ökonometria · 2. fejezet</p>
  <h1>Kísérlettervezés: hány alany kell, hogyan sorsoljunk, és mi ronthatja el?</h1>
  <p class="hero-lead">Az előző fejezet szerint a véletlen hozzárendelés a legtisztább út az okozati hatáshoz. Egy jó kísérlet azonban nem csak sorsolásból áll: előre el kell dönteni, hány alanyt vonunk be, milyen arányban kapjanak kezelést, hogyan ellenőrizzük, hogy a sorsolás sikerült, és mit teszünk, ha a kezelés átterjed a kontrollcsoportra, ha alanyok kiesnek, vagy ha már maga a megfigyelés megváltoztatja a viselkedésüket.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{n = \frac{\sigma^2\big(z_{1-\alpha/2} + z_{1-\beta}\big)^2}{p(1 - p)\,\Delta^2}} \qquad \htmlClass{c-prem}{\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a Δ hatás kimutatásához szükséges összes alany</span><span><i class="c-prem-bg"></i>a kezelt és a kontroll alanyok optimális aránya, ha a költségek és a szórások eltérnek</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-power"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 58 C 40 56, 50 10, 112 8" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M8 18 H112" stroke="currentColor" stroke-dasharray="4 4" opacity=".6"/></svg><b>1. Mintaelemszám</b><span>erő, szignifikancia, hatásméret</span></a></li>
    <li><a href="#c-arany"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="34" height="40" fill="var(--hero-accent)"/><rect x="50" y="30" width="60" height="24" fill="currentColor" opacity=".45"/></svg><b>2. Kezelési arány</b><span>optimális arány és rétegzés</span></a></li>
    <li><a href="#c-balance"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M60 10 V54 M20 24 H100" stroke="currentColor" stroke-width="2" opacity=".7"/><circle cx="24" cy="38" r="12" fill="var(--hero-accent)"/><circle cx="96" cy="38" r="12" fill="currentColor" opacity=".5"/></svg><b>3. Covariate balance</b><span>sikerült-e a sorsolás?</span></a></li>
    <li><a href="#c-spillover"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="34" cy="32" r="14" fill="var(--hero-accent)"/><circle cx="34" cy="32" r="24" fill="none" stroke="var(--hero-accent)" stroke-dasharray="3 4" opacity=".7"/><circle cx="92" cy="32" r="14" fill="currentColor" opacity=".5"/><path d="M58 32 H76" stroke="currentColor" stroke-width="2"/></svg><b>4. Spillover, adathiány</b><span>a kísérlet buktatói</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-menet">A kísérlet menete</a><a href="#c-power">Mintaelemszám</a><a href="#c-arany">Kezelési arány, rétegzés</a><a href="#c-balance">Covariate balance</a><a href="#c-spillover">Spillover</a><a href="#c-hiany">Adathiány</a><a href="#c-hatasok">Hawthorne, placebo, John Henry</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A potenciális kimenetek modellje és az ATE, ATET fogalma a <a href="#/oko/kauzalitas">Kauzalitás-elemzés</a> fejezetben van; a sok párhuzamos próba problémája (miért lesz 20 változóból egy „szignifikáns”) a <a href="#/oko/phacking">p-hacking</a> fejezetben folytatódik.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kísérlet</b><i>experiment, randomized controlled trial</i><p>Olyan vizsgálat, amelyben a kutató (vagy a cég, a hatóság) maga dönti el, ki kap kezelést, és ezt véletlenszerűen teszi. Fajtái: laboratóriumi kísérlet (mesterséges környezetben, például egy döntési játék), terepkísérlet (valós környezetben, például egy bank valódi ügyfelein), és az online cégeknél bevett A/B teszt, amelyben a weboldal két változatát (A és B) véletlenszerűen mutatják a látogatóknak.</p></div>
  <div><b>Kezelt és kontrollcsoport</b><i>treatment and control group</i><p>A kezelt csoport kapja a beavatkozást ($x = 1$), a kontrollcsoport nem ($x = 0$); a kontrollcsoport mutatja meg, mi történt volna a kezeltekkel kezelés nélkül. A kezeltek arányát p jelöli, a csoportlétszámokat $n_1 = pn$ és $n_0 = (1 - p)n$.</p></div>
  <div><b>Hipotézisvizsgálat a kísérlet végén</b><i>H₀: nincs hatás</i><p>A kísérlet után azt teszteljük, hogy a két csoport átlaga eltér-e. A nullhipotézis (H₀) az, hogy a hatás nulla; ha az adatok ennek nagyon ellentmondanak, elvetjük. Két hibát követhetünk el: elvetjük H₀-t, pedig igaz (első fajú hiba, hamis pozitív), vagy nem vetjük el, pedig hamis (másodfajú hiba, hamis negatív).</p></div>
  <div><b>Szignifikanciaszint</b><i>α, significance level</i><p>Az első fajú hiba megengedett valószínűsége: ha nincs hatás, legfeljebb α eséllyel mondjuk mégis, hogy van. A szokásos választás 5% vagy 1%. A kétoldali próba miatt a kritikus érték $z_{1-\alpha/2}$, 5%-nál 1,96.</p></div>
  <div><b>Statisztikai erő</b><i>power, 1 − β</i><p>Annak a valószínűsége, hogy egy valóban létező, Δ nagyságú hatást a kísérlet ki is mutat (elveti H₀-t). β a másodfajú hiba valószínűsége. A szokásos cél 80% vagy 90%; az ehhez tartozó $z_{1-\beta}$ 0,84, illetve 1,28.</p></div>
  <div><b>Kimutatandó hatás</b><i>minimum detectable effect, Δ</i><p>A legkisebb hatás, amelyet a kísérlettel még meg akarunk találni. Nem a valódi hatás (azt nem ismerjük), hanem a mi döntésünk: mekkora hatásnak volna üzleti vagy szakpolitikai jelentősége. Kisebb Δ több alanyt kíván.</p></div>
  <div><b>Standard hiba</b><i>standard error, SE</i><p>A becslés szórása: mennyire ingadozna a becsült hatás, ha a kísérletet sokszor megismételnénk új alanyokkal. Két csoportátlag különbségénél $\mathrm{SE} = \sqrt{\sigma_1^2/n_1 + \sigma_0^2/n_0}$. A mintanagyság és az arány tervezése ennek a minimalizálása.</p></div>
  <div><b>Háttérváltozó, kovariáns</b><i>covariate</i><p>Az alany kezelés előtt mért jellemzője (életkor, jövedelem, ügyfélkor, korábbi kimenet). A kezelés nem hathat rá, mert előtte mértük; ezért használható a sorsolás ellenőrzésére (covariate balance) és rétegzésre.</p></div>
  <div><b>Rétegzés, blokkolás</b><i>stratification, blocking</i><p>Az alanyokat egy fontos háttérváltozó szerint csoportokba (rétegekbe, blokkokba) osztjuk, és minden rétegen belül külön sorsolunk. Így abban a változóban a két csoport biztosan hasonló lesz, és a hatásbecslés is pontosabb.</p></div>
  <div><b>Megfelelés, szándék szerinti hatás</b><i>compliance, intent-to-treat (ITT)</i><p>Megfelelés: az alany valóban azt kapja-e, amit a sorsolás kijelölt (a tréningre beosztott el is megy-e). Ha nem mindenki felel meg, a sorsolás szerinti csoportok összevetése a szándék szerinti hatást (AITTE) méri: mit ér a kezelés felajánlása.</p></div>
  <div><b>Spillover</b><i>extraneous effect, átterjedés</i><p>A kezelés más alanyokra is hat, nem csak a kezeltre: egy oltás a környezetet is védi, egy tréningen tanultakat a résztvevő elmondja a szomszédjának. Megsérti az előző fejezet SUTVA-feltevését, mert az alany kimenete mások kezelésétől is függ.</p></div>
  <div><b>Klaszter, klaszteres sorsolás</b><i>cluster randomisation</i><p>A klaszter alanyok természetes csoportja (falu, bankfiók, iskolai osztály). Klaszteres sorsolásnál egész klasztereket sorsolunk kezelésre. A klaszteren belüli korreláció (ICC, jele ρ) azt méri, a kimenet szórásának mekkora része a klaszterek közötti különbségekből jön.</p></div>
  <div><b>Lemorzsolódás, adathiány</b><i>attrition, missing data</i><p>Egyes alanyok kimenetét nem tudjuk megmérni: elköltöztek, nem válaszoltak a kérdőívre, kiléptek a programból. A hiány típusai: teljesen véletlen (MCAR: semmivel sem függ össze), véletlen a megfigyelt változókra feltételesen (MAR), és nem véletlen (MNAR: maga a kimenet befolyásolja, hiányzik-e).</p></div>
  <div><b>Kísérleti hatások</b><i>Hawthorne, placebo, John Henry</i><p>Olyan viselkedésváltozások, amelyeket nem a kezelés, hanem a kísérletben való részvétel tudata okoz. Placebo: a kezeltek tudják, hogy kezelést kapnak; John Henry: a kontrollok tudják, hogy nem kapnak; Hawthorne: mindenki tudja, hogy megfigyelik.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A randomizált kísérlet módszertanát Ronald Fisher alapozta meg „The Design of Experiments” című könyvében (1935). Híres példája egy hölgy, aki azt állította, megkülönbözteti, hogy a teába vagy a tejbe öntötték-e előbb a másikat. Fisher nyolc csészét készített (négyet így, négyet úgy), véletlen sorrendben, és megmutatta, hogy a sorsolás teszi lehetővé annak kiszámítását, mennyire valószínű a hölgy eredménye puszta tippeléssel. Jerzy Neyman egy évvel korábban (1934) írta le, hogyan kell a rétegzett minta elemszámát a rétegek között elosztani: ez a Neyman-allokáció, a fejezet optimális rétegzési szabálya.</p>
<p>A „Hawthorne-hatás” a Western Electric chicagói Hawthorne-gyárában 1924 és 1932 között végzett vizsgálatokról kapta nevét, ahol a munkások teljesítménye a világítás minden változtatására (még a sötétítésre is) javult; a kifejezést Henry Landsberger alkotta meg 1958-ban. A „John Henry-hatás” Gary Saretsky (1972) nevéhez fűződik: a legenda szerint John Henry vasúti munkás versenyre kelt a gőzkalapáccsal, hogy bebizonyítsa, ő a jobb. A statisztikai erő tervezését Jacob Cohen tette a társadalomtudományokban rutinná (1988). A közgazdaságtanban a terepkísérletek az ezredforduló után terjedtek el: Abhijit Banerjee, Esther Duflo és Michael Kremer 2019-ben kapott közgazdasági Nobel-emlékdíjat a szegénység elleni beavatkozások kísérleti vizsgálatáért; a falvankénti (klaszteres) sorsolás és a spillover mérése az ő munkáikból ismert. Az online cégek ma évente több ezer A/B tesztet futtatnak. A fejezet a Békés–Kézdi tankönyv 20. fejezetét és a kurzus tematikáját követi.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A kísérletet a végéről kell tervezni</strong><p>Előbb azt kell eldönteni, mekkora hatást akarunk milyen biztonsággal kimutatni, és ebből következik a mintanagyság. Egy túl kicsi kísérlet nagy valószínűséggel „nincs hatás” eredményt ad akkor is, ha van hatás, és ez pénz- és időpocsékolás.</p></div>
  <div class="tile t2"><strong>Az 50–50% csak alapeset</strong><p>Azonos költség és szórás mellett a fele-fele arány a legpontosabb. Ha a kezelés drága, vagy a kezeltek kimenete jobban szóródik, az optimum eltolódik; ugyanez a logika osztja el a mintát a rétegek között is.</p></div>
  <div class="tile t3"><strong>A sorsolás csak a kezdet</strong><p>A véletlen hozzárendelés akkor ér valamit, ha a csoportok a kísérlet végéig összehasonlíthatók maradnak. A spillover, a lemorzsolódás és a „megfigyeltem, tehát másként viselkedem” hatások mind ezt rontják, és a tervezéskor kell rájuk felkészülni.</p></div>
</div>

<h3>A kísérleti becslés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A hozzárendelés valóban véletlen, és senki nem tudja befolyásolni.</b> Ha az ügyintéző dönthet arról, kit sorol a kezelt csoportba (például a „reménybeli” ügyfeleket), a szelekciós torzítás visszatér. Ezért a sorsolást gépi véletlenszám-generátorral, előre rögzített szabály szerint végezzük, és a kiosztást dokumentáljuk.</p>
<p><b>2. Nincs spillover: egy alany kimenete csak a saját kezelésétől függ.</b> Ha a kezelés a kontrollokra is hat, a kontrollcsoport nem mutatja meg, mi lett volna kezelés nélkül, és a becsült különbség a valódi hatástól eltér. Ahol a spillover valószínű, a tervezésnek kell kizárnia (klaszteres sorsolás) vagy mérhetővé tennie (kétlépcsős terv).</p>
<p><b>3. A megfelelés teljes, vagy ha nem, a szándék szerinti hatást becsüljük.</b> Ha nem mindenki kapja meg, amire kisorsolták, a ténylegesen kezeltek és nem kezeltek összevetése már nem véletlen csoportokat hasonlít össze, mert a megfelelés önkéntes döntés. A sorsolás szerinti csoportok összevetése ekkor is torzítatlan, de a kezelés felajánlásának hatását méri.</p>
<p><b>4. A kimenet minden alanynál mérhető, vagy a hiány független a potenciális kimenetektől.</b> Ha a hiányzó alanyok mások (például a kontrollcsoportból azok esnek ki, akiknek rosszabbul megy), a megmaradt csoportok már nem véletlen részhalmazok, és a becslés torzít. Ezt a hiány arányának és összetételének vizsgálatával ellenőrizzük.</p>
<p><b>5. A kísérletben való részvétel önmagában nem változtatja meg a viselkedést.</b> Ha a kezeltek attól jobbak, hogy tudják, kezelést kapnak, vagy a kontrollok attól, hogy bizonyítani akarnak, a különbség nem a beavatkozás hatása. Vakítással (az alany nem tudja, melyik csoportban van) és placebo-kezeléssel csökkenthető.</p>
<p><b>6. A mintaméret-számítás feltevései (normalitás, ismert szórás) közelítőleg teljesülnek.</b> A képlet a centrális határeloszlás-tételre épül: elég nagy csoportoknál a csoportátlagok különbsége közelítőleg normális. A szórást előzetes adatokból vagy egy kisebb pilot vizsgálatból becsüljük; ha alábecsüljük, a kísérlet gyengébb lesz a tervezettnél.</p>
</div>
</section>

<section class="sec" id="c-menet">
<h2><span class="num">1</span>Hogyan zajlik egy kísérlet?</h2>
<p>A fejezet témái egy kísérlet lépéseit követik. Az ábra a szereplőket, a lépéssor a tényleges menetet mutatja; minden lépésnél jelezzük, melyik alfejezet foglalkozik vele.</p>
<div class="deal" data-deal="exp"></div>
<h3>Egy randomizált kísérlet lépései</h3>
<ol class="steps">
  <li><span class="who">Kutató</span><b>A kérdés és a kimenet rögzítése.</b> Pontosan definiáljuk a beavatkozást (mit kap a kezelt csoport, és mit a kontroll), a kimenetet (mit, mikor, hogyan mérünk), és azt a hatásméretet, amelynek már jelentősége van. Egy bank például azt kérdezi: növeli-e a havi kártyás költést egy új alkalmazásfunkció, és 5 ezer forintos növekedést már érdemesnek tart.</li>
  <li><span class="who">Kutató</span><b>Mintaelemszám és kezelési arány.</b> Az előzetes adatokból becsült szórással, a választott α-val és erővel kiszámítjuk a szükséges alanyszámot (2. alfejezet), és a költségek, szórások alapján az optimális kezelési arányt és rétegenkénti elosztást (3. alfejezet).</li>
  <li><span class="who">Kutató</span><b>Előzetes regisztráció.</b> A tervet (hipotézisek, kimenetek, elemzési módszer) a kísérlet előtt nyilvánosan vagy belsőleg rögzítjük. Ez megakadályozza, hogy utólag, az eredmények ismeretében válasszuk ki a „legjobban kijövő” kimenetet; erről a p-hacking fejezet szól.</li>
  <li><span class="who">Alanyok</span><b>Toborzás és háttérváltozók mérése.</b> Az alanyok beleegyeznek a részvételbe (ha szükséges), és még a sorsolás előtt megmérjük a háttérváltozóikat: ezekkel ellenőrizzük majd a sorsolást, és ezek szerint rétegzünk.</li>
  <li><span class="who">Sorsolás</span><b>Véletlen hozzárendelés.</b> Rétegenként (blokkonként), gépi véletlenszámmal sorsolunk; ha spillover várható, egész klasztereket (falvakat, fiókokat) sorsolunk (5. alfejezet).</li>
  <li><span class="who">Kutató</span><b>Covariate balance ellenőrzése.</b> Összevetjük a két csoport háttérváltozóinak átlagát. Néhány „szignifikáns” eltérés sok változónál természetes; sok vagy nagy eltérés a sorsolás hibájára utal (4. alfejezet).</li>
  <li><span class="who">Kezelt csoport</span><b>A beavatkozás végrehajtása.</b> A kezelt csoport megkapja a kezelést, a kontroll nem (vagy placebót kap). Rögzítjük, ki kapta meg ténylegesen (megfelelés), és ha lehet, a résztvevők nem tudják, melyik csoportban vannak (6. és 7. alfejezet).</li>
  <li><span class="who">Kutató</span><b>A kimenet mérése, adathiány kezelése.</b> Megmérjük a kimenetet, megnézzük a hiány arányát a két csoportban, és ha jelentős, korlátokat számolunk (6. alfejezet).</li>
  <li><span class="who">Kutató</span><b>Elemzés az előre rögzített terv szerint.</b> A sorsolás szerinti csoportok átlagát hasonlítjuk össze (szükség esetén klaszterezett standard hibával, lásd a Panel adatok fejezetet); a háttérváltozók regresszióba vonása a pontosságot javíthatja, de a becslést nem változtathatja meg lényegesen.</li>
</ol>
</section>

<section class="sec" id="c-power">
<h2><span class="num">2</span>A szükséges mintaelemszám</h2>
<p>A kísérlet végén a két csoport átlagának különbségével becsüljük a hatást, és t-próbával döntünk arról, hogy az nullától különbözik-e. A becslés ingadozik: ha a kísérletet újra elvégeznénk más alanyokkal, kicsit más különbséget kapnánk. A mintaméret-számítás (power calculation) azt mondja meg, hány alany kell ahhoz, hogy egy Δ nagyságú valódi hatást kellően nagy eséllyel ki is mutassunk.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A hatásbecslés standard hibája</span>$$\mathrm{SE} = \sqrt{\frac{\sigma^2}{pn} + \frac{\sigma^2}{(1 - p)n}} = \frac{\sigma}{\sqrt{np(1 - p)}}$$<p>Mindkét csoportban azonos σ szórást feltételezve; pn a kezeltek, (1 − p)n a kontrollok száma.</p></div>
  <div class="fcard"><span class="flabel">A szükséges összes alany</span>$$n = \frac{\sigma^2\big(z_{1-\alpha/2} + z_{1-\beta}\big)^2}{p(1 - p)\Delta^2}$$<p>p = 0,5, α = 5% és 80% erő mellett ez $n = 4\sigma^2(1{,}96 + 0{,}84)^2/\Delta^2 \approx 31{,}4\,\sigma^2/\Delta^2$.</p></div>
  <div class="fcard"><span class="flabel">Bináris kimenetnél</span>$$\sigma^2 = \bar r(1 - \bar r)$$<p>Ha a kimenet 0 vagy 1 (vásárolt-e, van-e állása), a szórásnégyzet a két csoport várható arányainak átlagából, $\bar r$-ből számolható. Ritka eseménynél (kis $\bar r$) nagyon sok alany kell.</p></div>
</div>
<p>A képletből leolvasható, milyen paraméterek növelik a szükséges mintát: a kisebb kimutatandó hatás (négyzetesen: fele akkora hatáshoz négyszer annyi alany), a nagyobb szórás (szintén négyzetesen), a szigorúbb szignifikanciaszint, a nagyobb kívánt erő, és az 50%-tól eltérő kezelési arány. Az ábrán mindegyiket külön is megnézheted.</p>
<details class="derive"><summary>Levezetés: honnan jön a mintaméret-képlet?</summary>
<p><b>1. A próba.</b> A becsült hatás $\hat\tau = \bar y_1 - \bar y_0$, a t-statisztika $\hat\tau/\mathrm{SE}$. Nagy mintánál ez közelítőleg normális; kétoldali próbánál akkor vetjük el H₀-t, ha $|\hat\tau| \gt z_{1-\alpha/2}\,\mathrm{SE}$.</p>
<p><b>2. Az erő.</b> Ha a valódi hatás Δ, akkor $\hat\tau \sim N(\Delta, \mathrm{SE}^2)$. Az elvetés valószínűsége (a másik oldali, elhanyagolható tagot elhagyva) $P(\hat\tau \gt z_{1-\alpha/2}\mathrm{SE}) = \Phi\big(\Delta/\mathrm{SE} - z_{1-\alpha/2}\big)$.</p>
<p><b>3. Az erőfeltétel.</b> Azt akarjuk, hogy ez legalább $1 - \beta$ legyen: $\Delta/\mathrm{SE} - z_{1-\alpha/2} \ge z_{1-\beta}$, vagyis $\Delta \ge (z_{1-\alpha/2} + z_{1-\beta})\,\mathrm{SE}$.</p>
<p><b>4. n kifejezése.</b> $\mathrm{SE} = \sigma/\sqrt{np(1 - p)}$ beírásával és négyzetre emelésével $np(1 - p)\Delta^2 \ge \sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2$, amiből a képlet adódik. Mivel n egész, felfelé kerekítünk.</p>
<p><b>5. A fordított kérdés.</b> Ha n adott (például a költségvetés miatt), ugyanebből a minimális kimutatható hatás: $\Delta_{\min} = (z_{1-\alpha/2} + z_{1-\beta})\,\sigma/\sqrt{np(1 - p)}$. Ez a gyakorlatban hasznos ellenőrzés: ha $\Delta_{\min}$ irreálisan nagy, a kísérletet nem érdemes elindítani.</p>
</details>
<div class="viz" id="viz-power"></div>
</section>

<section class="sec" id="c-arany">
<h2><span class="num">3</span>Optimális kezelési arány és optimális rétegzés</h2>
<p>A tankönyvi alapeset szerint a legpontosabb becslést a fele-fele arány adja: ha az egyik csoportot a másik rovására növeljük, az egyik átlag pontosabb lesz, a másik pontatlanabb, és a különbség varianciája összességében nő. Ez akkor igaz, ha egy kezelt és egy kontroll alany ugyanannyiba kerül, és a két csoportban a kimenet szórása azonos. A valóságban egyik sem szükségszerű: egy személyes pénzügyi tanácsadás sokkal drágább, mint egy kontroll alany megfigyelése, és a kezelés a kimenet szórását is megnövelheti (ha egyeseknek sokat használ, másoknak semmit).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A feladat</span>$$\frac{\sigma_1^2}{n_1} + \frac{\sigma_0^2}{n_0} \to \min \quad \text{f.h.}\quad c_1n_1 + c_0n_0 = B$$<p>Adott B költségvetésből a hatásbecslés varianciáját minimalizáljuk.</p></div>
  <div class="fcard"><span class="flabel">Az optimális arány</span>$$\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}$$<p>A nagyobb szórású csoportból többet, a drágább csoportból kevesebbet veszünk, mindkét hatás négyzetgyökösen érvényesül.</p></div>
  <div class="fcard"><span class="flabel">Speciális eset</span>$$c_1 = c_0,\ \sigma_1 = \sigma_0 \ \Rightarrow\ p^* = 0{,}5$$<p>Ha a kezelés négyszer drágább, de a szórások egyenlők, $n_1/n_0 = 1/2$, vagyis a kezeltek aránya 1/3.</p></div>
</div>
<details class="derive"><summary>Levezetés Lagrange-módszerrel</summary>
<p><b>1. A Lagrange-függvény.</b> $L = \sigma_1^2/n_1 + \sigma_0^2/n_0 + \lambda(c_1n_1 + c_0n_0 - B)$.</p>
<p><b>2. Elsőrendű feltételek.</b> $\partial L/\partial n_1 = -\sigma_1^2/n_1^2 + \lambda c_1 = 0$ és $\partial L/\partial n_0 = -\sigma_0^2/n_0^2 + \lambda c_0 = 0$, tehát $n_1 = \sigma_1/\sqrt{\lambda c_1}$ és $n_0 = \sigma_0/\sqrt{\lambda c_0}$.</p>
<p><b>3. A hányados.</b> $n_1/n_0 = (\sigma_1/\sigma_0)\sqrt{c_0/c_1}$; λ kiesik. A létszámokat a költségvetési korlátból kapjuk meg.</p>
<p><b>4. Költségkorlát nélkül.</b> Ha nem a költségvetés, hanem az összlétszám adott ($n_1 + n_0 = n$, vagyis $c_1 = c_0$), az arány $\sigma_1/\sigma_0$: az egyes csoportok létszáma a szórásukkal arányos.</p>
</details>
<div class="viz" id="viz-alloc"></div>

<h3>Az általánosítás: optimális rétegzés</h3>
<p>Ugyanez a gondolat a rétegzett mintavételnél. Ha a sokaság rétegekből (szegmensekből) áll, amelyek súlya $W_h$, és a kimenet szórása rétegenként $\sigma_h$, akkor a teljes átlag becslése akkor a legpontosabb, ha minden rétegből a súlyával és a szórásával arányosan veszünk mintát. Ez a Neyman-allokáció. A kezelt és kontrollcsoport közötti optimális arány ennek speciális esete, ahol a két „réteg” a két csoport.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Rétegzett becslés</span>$$\bar y_{\text{str}} = \sum_h W_h\bar y_h, \quad \mathrm{Var} = \sum_h\frac{W_h^2\sigma_h^2}{n_h}$$<p>A rétegek közötti átlagkülönbség nem kerül a varianciába, ezért a rétegzés mindig legalább olyan jó, mint az egyszerű véletlen minta.</p></div>
  <div class="fcard"><span class="flabel">Neyman-allokáció</span>$$n_h = n\,\frac{W_h\sigma_h}{\sum_k W_k\sigma_k}$$<p>A nagy és heterogén rétegekből veszünk többet. Költségekkel: $n_h \propto W_h\sigma_h/\sqrt{c_h}$.</p></div>
  <div class="fcard"><span class="flabel">Arányos elosztás</span>$$n_h = W_h\,n$$<p>Akkor optimális, ha a rétegek szórása azonos. Egyszerű és robusztus, ha a szórásokat nem ismerjük előre.</p></div>
</div>
<p>Kísérletnél a rétegzésnek kettős haszna van: a rétegeken belül külön sorsolva a csoportok összetétele a rétegzés változójában garantáltan egyezik, és a rétegek közötti szóródás kikerül a becslés varianciájából. A kurzus vizsgakérdése az „optimális kezelési arány és általánosítása: optimális rétegzés” párost kéri; a két képlet ugyanannak a Lagrange-feladatnak két alakja.</p>
<div class="viz" id="viz-strat"></div>
</section>

<section class="sec" id="c-balance">
<h2><span class="num">4</span>Covariate balance: sikerült-e a sorsolás?</h2>
<p>A véletlen hozzárendelés csak várható értékben teszi egyformává a két csoportot; egy konkrét sorsolásnál a csoportok véletlenül eltérhetnek. Ezért a sorsolás után összevetjük a háttérváltozók átlagát a két csoportban. Ez a covariate balance (kovariáns-egyensúly) ellenőrzése, és a kísérleti cikkek első táblázata szinte mindig ez.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Próbánként</span>$$t_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{s_{k,1}^2/n_1 + s_{k,0}^2/n_0}}$$<p>Minden háttérváltozóra kétmintás t-próba. Sikeres sorsolásnál H₀ igaz, így a p-értékek egyenletes eloszlásúak.</p></div>
  <div class="fcard"><span class="flabel">Sok változónál</span>$$P(\ge 1\ \text{szignifikáns}) = 1 - 0{,}95^{K}$$<p>20 független változónál 64% eséllyel találunk legalább egy 5%-on szignifikáns eltérést, akkor is, ha a sorsolás tökéletes volt.</p></div>
  <div class="fcard"><span class="flabel">Standardizált különbség</span>$$d_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{(s_{k,1}^2 + s_{k,0}^2)/2}}$$<p>A mintamérettől független nagyságmérték; |d| &lt; 0,1 esetén a különbséget elhanyagolhatónak tekintjük.</p></div>
</div>
<p>Mit tegyünk, ha egy fontos változóban nagy az eltérés? Ha még a kezelés előtt vagyunk, újra lehet sorsolni (ezt előre rögzített szabály szerint kell tenni). Ha már késő, a változót kontrollként beírjuk a regresszióba: kísérleti adatnál ez nem torzít, csak a véletlen eltérés hatását veszi ki. A legjobb megelőzés a rétegzett (blokkolt) sorsolás: a legfontosabb változók szerint párokat vagy blokkokat képzünk, és azokon belül sorsolunk.</p>
<h3>Ha nem mindenki azt kapja, amire kisorsolták: megfelelés és ITT</h3>
<p>Egy terepkísérletben gyakori, hogy a kezelésre beosztottak egy része nem veszi igénybe a kezelést (nem jön el a tréningre), vagy a kontrollok egy része mégis hozzájut. Ilyenkor kétféle csoportosítás lehetséges: a sorsolás szerinti (z) és a ténylegesen kapott kezelés szerinti (x). Csak az első véletlen.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szándék szerinti hatás (AITTE)</span>$$\text{AITTE} = E(y \mid z = 1) - E(y \mid z = 0)$$<p>A kezelés felajánlásának hatása. Véletlen sorsolásnál torzítatlanul becsülhető, és szakpolitikailag gyakran ez a releváns, mert egy jövőbeli programban sem fogja mindenki igénybe venni.</p></div>
  <div class="fcard"><span class="flabel">Lokális átlagos hatás (LATE)</span>$$\text{LATE} = \frac{E(y \mid z = 1) - E(y \mid z = 0)}{E(x \mid z = 1) - E(x \mid z = 0)}$$<p>A hatás azokra, akik a sorsolás miatt kaptak kezelést (megfelelők). Ha a beosztottak 60%-a megy el, és a kontrollok közül senki, a LATE az AITTE 1/0,6-szorosa.</p></div>
  <div class="fcard"><span class="flabel">Amit nem szabad</span>$$E(y \mid x = 1) - E(y \mid x = 0)$$<p>A ténylegesen kezeltek és nem kezeltek összevetése: a megfelelés önkéntes döntés, így ez ismét szelekciós torzítást tartalmaz.</p></div>
</div>
<div class="viz" id="viz-balance"></div>
</section>

<section class="sec" id="c-spillover">
<h2><span class="num">5</span>Spillover és fajtái</h2>
<p>Spillover (más néven extraneous effect) akkor van, ha a kezelés nem csak a kezelt alanyra hat. Ilyenkor egy alany kimenete attól is függ, hogy körülötte kik kaptak kezelést, és a „kezelés nélküli” potenciális kimenet már nem egyértelmű. A fajtái:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pozitív spillover</span><p>A kezelés a nem kezelteknek is használ. Oltás: a beoltottak nem fertőznek, így a környezetük is védettebb. Pénzügyi tudatossági tréning: a résztvevő elmondja a szomszédjának, mit tanult. A teljes hatás nagyobb, mint a kezeltekre jutó egyéni hatások összege, a kontrollcsoport viszont jobban jár, mint kísérlet nélkül, ezért a hatást alulbecsüljük.</p></div>
  <div class="fcard"><span class="flabel">Negatív spillover</span><p>A kezelés a nem kezeltek kárára működik. Ha egy álláskeresési program a résztvevőket jobb jelentkezővé teszi, ugyanazokat az állásokat elveszik a kontrollok elől. A kontrollcsoport rosszabbul jár, mint kísérlet nélkül, így a hatást felülbecsüljük, a teljes körű bevezetés hatása pedig kisebb lesz.</p></div>
  <div class="fcard"><span class="flabel">Piaci (általános egyensúlyi) spillover</span><p>Ha a kezelés elég sok alanyt ér, az árak, bérek vagy kamatok is változnak. Egy kis mintás mikrohitel-kísérlet nem mutatja meg, mi történik, ha egy egész régióban mindenki hitelhez jut. Ez a külső érvényességet érinti.</p></div>
</div>
<p>A spillover a tervezéssel kezelhető. Ha a kezelés jellemzően egy közösségen belül terjed (falu, munkahely, bankfiók ügyfélköre), akkor nem egyéneket, hanem egész klasztereket sorsolunk: így a kontrollok más klaszterben vannak, ahová a kezelés nem jut el. Ha a spillover nagyságára is kíváncsiak vagyunk, kétlépcsős tervet használunk: előbb a klasztereket sorsoljuk kezelt és tiszta kontroll klaszterekre, majd a kezelt klasztereken belül az egyéneket is. A klaszteres sorsolás ára a kisebb pontosság, mert az egy klaszterbe tartozók kimenete korrelál; ezt a klaszterezett standard hiba (Panel adatok fejezet) és a tervhatás (DEFF) méri.</p>
<div class="fcard"><span class="flabel">Tervhatás (design effect)</span>$$\text{DEFF} = 1 + (m - 1)\rho, \qquad n_{\text{eff}} = \frac{n}{\text{DEFF}}$$<p>m a klaszterméret, ρ a klaszteren belüli korreláció (ICC). 20 fős klasztereknél már ρ = 0,1 is közel megháromszorozza a varianciát: 800 alany annyit ér, mint kb. 276 független megfigyelés.</p></div>
<div class="viz" id="viz-spill"></div>
</section>

<section class="sec" id="c-hiany">
<h2><span class="num">6</span>Adathiány</h2>
<p>A kimenet gyakran nem mérhető minden alanynál. Ennek két fő oka van: az adatgyűjtés hibái (nem válaszol a kérdőívre, elköltözik, elveszik a kapcsolat), és alapvető okok, amikor a kimenet csak bizonyos feltétel mellett létezik (az új állásban töltött idő csak annál mérhető, aki talált állást). A hiányzó kimenetű alanyok nem kerülnek bele az átlagokba és a regresszióba, ezért ha ők szisztematikusan mások, a megmaradt csoportok már nem a sorsolás által létrehozott összehasonlítható csoportok.</p>
<table class="t"><thead><tr><th>Típus</th><th>Mit jelent</th><th>Következmény</th></tr></thead><tbody>
<tr><td><b>MCAR</b> (teljesen véletlen hiány)</td><td>A hiány semmivel nem függ össze: sem a kezeléssel, sem a háttérváltozókkal, sem a kimenettel.</td><td>A megfigyelt esetek véletlen részminta; a becslés torzítatlan, csak kevésbé pontos.</td></tr>
<tr><td><b>MAR</b> (feltételesen véletlen hiány)</td><td>A hiány a megfigyelt háttérváltozókkal összefügg, de azok rögzítése mellett már nem a kimenettel.</td><td>A háttérváltozókra kontrollálva (súlyozással, regresszióval) a torzítás kiküszöbölhető.</td></tr>
<tr><td><b>MNAR</b> (nem véletlen hiány)</td><td>Maga a (nem megfigyelt) kimenet befolyásolja, hiányzik-e: például a sikertelenek nem válaszolnak.</td><td>A megfigyelt esetekből számolt hatás torzít; csak korlátok vagy erős modellfeltevések segítenek.</td></tr>
</tbody></table>
<p>A tankönyv javasolt eljárása három lépésből áll. Először nézzük meg a hiány nagyságát: 10% alatt, ha nincs jel a szisztematikus hiányra, a megfigyelt esetekre szorítkozhatunk. Másodszor vizsgáljuk meg, hasonlítanak-e a hiányzó kimenetű alanyok a többiekre a háttérváltozóikban (ugyanúgy, mint a covariate balance-nál), és azonos-e a hiány aránya a két csoportban: az eltérő arány nem bizonyítja, de erősen jelzi, hogy a hiány összefügg a kezeléssel. Harmadszor értsük meg a hiány okát, és ebből gondoljuk végig a torzítás irányát; ha kell, adjunk alsó és felső korlátot a hatásra, a hiányzó értékekre tett szélsőséges feltevésekkel (Manski-korlátok), vagy a kevésbé kieső csoport „levágásával” (Lee-korlátok).</p>
<div class="viz" id="viz-missing"></div>
</section>

<section class="sec" id="c-hatasok">
<h2><span class="num">7</span>Hawthorne-, placebo- és John Henry-hatás</h2>
<p>A kísérlet maga is beavatkozás: az alanyok tudják (vagy sejtik), hogy kísérletben vesznek részt, és ez megváltoztathatja a viselkedésüket. Ilyenkor a két csoport különbsége nem a vizsgált kezelés hatását méri. A három klasszikus hatás abban különbözik, kit érint:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Placebo-hatás · a kezelteket érinti</span><p><b>Mi történik:</b> már az a tudat, hogy kezelést kapnak, javítja a kimenetüket (vagy a bevallott kimenetet): az orvosi figyelem, egy tabletta bevétele, vagy egy cégnél a vezetői figyelem érzete.</p><p><b>Torzítás:</b> a hatást felülbecsüljük.</p><p><b>Védekezés:</b> placebo-kezelés a kontrollcsoportnak (hatóanyag nélküli tabletta, „üres” tréning), és vakítás: az alany nem tudja, melyik csoportban van.</p></div>
  <div class="fcard"><span class="flabel">John Henry-hatás · a kontrollokat érinti</span><p><b>Mi történik:</b> a kontrollcsoport tagjai tudják, hogy kimaradtak, és bizonyítani akarnak: többet dolgoznak, mint kísérlet nélkül tennének. Fordítottja a demoralizáció: a kimaradók elkedvetlenednek és rosszabbul teljesítenek.</p><p><b>Torzítás:</b> bizonyításnál a hatást alulbecsüljük, demoralizációnál felül.</p><p><b>Védekezés:</b> a kontrollcsoport ne tudjon a kezelésről; klaszteres sorsolás, hogy a két csoport ne lássa egymást; késleltetett kezelés ígérete.</p></div>
  <div class="fcard"><span class="flabel">Hawthorne-hatás · mindkét csoportot érinti</span><p><b>Mi történik:</b> az alanyok attól változtatnak a viselkedésükön, hogy megfigyelik őket, vagy hogy sűrűbben mérik a teljesítményüket.</p><p><b>Torzítás:</b> mindkét csoport kimenete eltolódik; a különbség torzítatlan maradhat, de a hatás nem általánosítható a megfigyelés nélküli helyzetre.</p><p><b>Védekezés:</b> kevésbé feltűnő mérés (meglévő adminisztratív adatok), hosszabb kísérlet, hogy a kezdeti újdonság kikopjon.</p></div>
</div>
<p>Pénzügyi példával: ha egy bank a fiókjai felében új ügyfélkiszolgálási folyamatot vezet be, és a dolgozók tudják, hogy most mérik őket, a kezelt fiókok dolgozói lelkesebbek lehetnek (placebo), a kontrollfiókok dolgozói pedig bizonyítani akarják, hogy a régi módszerrel is jók (John Henry). Ha a mérés maga is új és feltűnő (minden ügyfélbeszélgetést pontoznak), mindkét csoport jobban teljesít, amíg a mérés tart (Hawthorne).</p>
<div class="fcard"><span class="flabel">A három hatás a potenciális kimenetek nyelvén</span>$$\hat\tau \to \underbrace{\big(\tau + h_1 + \pi\big)}_{\text{kezelt csoport}} - \underbrace{\big(h_0 + j\big)}_{\text{kontrollcsoport}}$$<p>τ a valódi hatás, π a placebo-hatás, j a John Henry-hatás, $h_1$ és $h_0$ a megfigyelés (Hawthorne) hatása a két csoportban. Ha $h_1 = h_0$, a Hawthorne-hatás kiesik a különbségből, de a mért szintek nem lesznek érvényesek megfigyelés nélkül; π és j viszont közvetlenül torzít.</p></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Ha a kísérlet nem talált szignifikáns hatást, akkor nincs hatás.</b><p class="ok">✓ Lehet, hogy csak az erő volt kicsi. Egy 30%-os erejű kísérlet 70% eséllyel „nem talál” egy valóban létező hatást. Az eredményt a konfidenciaintervallummal és a minimális kimutatható hatással együtt kell értelmezni.</p></div>
  <div class="bad"><b>✗ A fele-fele arány mindig optimális.</b><p class="ok">✓ Csak azonos költség és szórás mellett. Drága kezelésnél kevesebb kezelt, nagyobb szórású kezelt csoportnál több kezelt adja ugyanazon költségvetésből a legpontosabb becslést.</p></div>
  <div class="bad"><b>✗ Ha a covariate balance táblában van egy szignifikáns eltérés, a sorsolás elromlott.</b><p class="ok">✓ 20 változónál átlagosan egy 5%-on szignifikáns eltérés jön ki véletlenül is. Sok vagy nagy (|d| &gt; 0,1) eltérés gyanús, egy-két kicsi nem.</p></div>
  <div class="bad"><b>✗ Ha nem mindenki vette igénybe a kezelést, hasonlítsuk össze azokat, akik igénybe vették, a többiekkel.</b><p class="ok">✓ Az igénybevétel önkéntes döntés, így ez ismét szelekciós torzítást hoz be. A sorsolás szerinti csoportokat kell összevetni (AITTE), vagy azt a megfelelési arányok különbségével felskálázni (LATE).</p></div>
  <div class="bad"><b>✗ Egyéni sorsolás mindig jobb, mert pontosabb.</b><p class="ok">✓ Ha a kezelés átterjed a kontrollokra, az egyéni sorsolás torzít, és csak a közvetlen hatást méri. Spillover esetén klaszteres vagy kétlépcsős terv kell, a pontosságvesztést a mintaméret-számításban a DEFF-fel kompenzálva.</p></div>
  <div class="bad"><b>✗ Ha a két csoportban azonos a lemorzsolódás aránya, nincs torzítás.</b><p class="ok">✓ Azonos arány mellett is torzíthat a hiány, ha a kiesők összetétele különbözik (például a kezelt csoportból a sikeresek, a kontrollból a sikertelenek esnek ki). Az azonos arány szükséges, de nem elégséges jel.</p></div>
  <div class="bad"><b>✗ A placebo-hatás csak orvosi kísérletekben fordul elő.</b><p class="ok">✓ Bármilyen kísérletben, ahol a kezeltek tudnak a kezelésről: egy új munkaszervezés, egy ügyfélprogram vagy egy tréning kezelt csoportja attól is jobban teljesíthet, hogy figyelmet kap.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">9</span>Gyakorlás</h2>
<div class="quiz">
<details><summary>Mi az optimális kezelési arány alapesetben, és mikor tér el ettől? Mi az általánosítása?</summary>
<div class="ans">Azonos költség és szórás mellett 50%, mert a különbség varianciája $\sigma^2/(np(1 - p))$, ami p = 0,5-nél minimális. Költségekkel és eltérő szórásokkal $n_1/n_0 = (\sigma_1/\sigma_0)\sqrt{c_0/c_1}$. Az általánosítás az optimális rétegzés (Neyman-allokáció): $n_h \propto W_h\sigma_h$ (költségekkel $/\sqrt{c_h}$); a kezelési arány ennek két rétegre vonatkozó speciális esete.</div></details>
<details><summary>Írd fel a szükséges minimális mintaelemszám képletét! Mely paraméterek növelik?</summary>
<div class="ans">$n = \sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2/(p(1 - p)\Delta^2)$. Nő, ha kisebb hatást akarunk kimutatni (Δ négyzetével fordítottan), ha nagyobb a kimenet szórása (σ² arányában), ha szigorúbb a szignifikanciaszint (kisebb α), ha nagyobb erőt kérünk, és ha a kezelési arány eltér 50%-tól. Bináris kimenetnél $\sigma^2 = \bar r(1 - \bar r)$, ritka eseménynél nagyon nagy n kell.</div></details>
<details><summary>Hány alany kell 80% erővel, 5%-os szinten egy 5 ezer Ft-os hatás kimutatásához, ha a szórás 25 ezer Ft és fele-fele arányban sorsolunk?</summary>
<div class="ans">$n = 4\cdot 25^2\cdot(1{,}96 + 0{,}84)^2/5^2 = 4\cdot 625\cdot 7{,}84/25 \approx 784$, vagyis kb. 392 kezelt és 392 kontroll alany. (Pontos kvantilisekkel 785.)</div></details>
<details><summary>Mit jelent a covariate balance, és hogyan ellenőrizzük? Mit jelent, ha 20 változóból egy szignifikánsan eltér?</summary>
<div class="ans">A kezelt és a kontrollcsoport háttérváltozóinak hasonlósága. A változónkénti átlagokat t-próbával vagy standardizált különbséggel vetjük össze. 20 változónál 5%-on átlagosan egy hamis szignifikáns eltérés várható ($P(\ge 1) = 1 - 0{,}95^{20} \approx 64\%$), így egy eltérés nem utal hibára; sok vagy nagy eltérés igen.</div></details>
<details><summary>Mi a spillover, milyen fajtái vannak, és hogyan kezelhető a tervezésben?</summary>
<div class="ans">A kezelés hatása más alanyokra. Pozitív (oltás, tudásátadás: alulbecsüljük a hatást), negatív (álláskeresők versenye: felülbecsüljük), piaci/általános egyensúlyi (árak, bérek változása). Kezelése: klaszteres sorsolás (a kontrollok más klaszterben vannak), kétlépcsős terv (a spillover nagysága is becsülhető), a pontosságvesztés figyelembevétele a DEFF-fel és klaszterezett standard hibával.</div></details>
<details><summary>Mikor okoz torzítást az adathiány, és mit lehet tenni?</summary>
<div class="ans">Ha a hiány összefügg a potenciális kimenetekkel (nem véletlen hiány). Teendők: a hiány nagyságának felmérése (10% alatt általában figyelmen kívül hagyható), a hiány arányának összevetése a csoportok között, a hiányzók háttérváltozóinak vizsgálata, a hiány okának megértése és a torzítás irányának végiggondolása, végül korlátok számítása szélsőséges feltevésekkel.</div></details>
<details><summary>Mi a különbség a Hawthorne-, a placebo- és a John Henry-hatás között?</summary>
<div class="ans">Placebo: a kezeltek viselkedése változik attól, hogy tudják, kezelést kapnak. John Henry: a kontrollok viselkedése változik attól, hogy tudják, kimaradtak (bizonyítani akarnak). Hawthorne: mindkét csoport viselkedése változik attól, hogy megfigyelik őket. Védekezés: vakítás, placebo-kezelés, a csoportok elkülönítése, kevésbé feltűnő mérés.</div></details>
<details><summary>Mi a különbség az AITTE és a LATE között? Melyik becsülhető torzítatlanul egyszerű csoportátlagokkal?</summary>
<div class="ans">Az AITTE a kezelés felajánlásának hatása: a sorsolás szerinti csoportok átlagának különbsége, véletlen sorsolásnál torzítatlan. A LATE a ténylegesen a sorsolás miatt kezelést kapók (megfelelők) hatása: az AITTE osztva a kezelést igénybe vevők arányának különbségével a két sorsolási csoport között.</div></details>
</div>
</section>
`;

  const sgn = (v, f = n3) => (v < 0 ? '−' : '+') + f(Math.abs(v));
  const fmtN = v => (v >= 1e6 ? num(2)(v / 1e6) + ' millió' : Math.round(v).toLocaleString('hu-HU'));

  // ---------- 1. Mintaelemszám és erő ----------
  function vizPower(root) {
    const f = frame(root, 'Hány alany kell egy adott hatás kimutatásához?', 'Példa: egy bank új mobilalkalmazás-funkciót tesztel, a kimenet az ügyfelek havi kártyás költése (ezer Ft). A kezelt és a kontrollcsoport átlagát kétoldali t-próbával vetjük össze. Bal oldalon az erő (a hatás kimutatásának valószínűsége) a mintaméret függvényében, jobb oldalon a szükséges mintaméret és az, hogyan változik, ha egy-egy paramétert módosítunk.');
    const sD = slider(f.ctr, { label: 'kimutatandó hatás Δ (ezer Ft)', min: 1, max: 20, step: 1, value: 5, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'a kimenet szórása σ (ezer Ft)', min: 5, max: 60, step: 5, value: 25, format: n0 }, upd);
    const sP = slider(f.ctr, { label: 'kívánt erő 1 − β', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: n2 }, upd);
    const sQ = slider(f.ctr, { label: 'a kezeltek aránya p', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: n2 }, upd);
    const getA = choice(f, [['0.05', 'α = 5%'], ['0.01', 'α = 1%']], '0.05', upd);
    const [Lp, Rp] = twin(f);
    const nReq = (D, s, a, pw, p) => s * s * (normInv(1 - a / 2) + normInv(pw)) ** 2 / (p * (1 - p) * D * D);
    function upd() {
      const D = sD.value, s = sS.value, pw = sP.value, p = sQ.value, a = +getA(), za = normInv(1 - a / 2), zb = normInv(pw), n = Math.ceil(nReq(D, s, a, pw, p));
      const powr = m => normCdf(D * Math.sqrt(m * p * (1 - p)) / s - za) + normCdf(-D * Math.sqrt(m * p * (1 - p)) / s - za);
      const nMax = Math.max(40, Math.ceil(n * 2.2)), pts = []; for (let k = 0; k <= 160; k++) { const m = 4 + (nMax - 4) * k / 160; pts.push([m, powr(m)]); }
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, nMax], label: 'összes alany n', format: v => fmtN(v), ticks: 5 }, y: { domain: [0, 1.02], label: 'erő', format: fa },
        legend: [{ label: 'erő', color: C1 }, { label: `cél: ${n2(pw)}`, color: C4 }, { label: `szükséges n = ${fmtN(n)}`, color: C2, point: true }, { label: 'α (erő, ha Δ = 0)', color: MUTED }],
        series: [{ type: 'line', data: pts, color: C1, width: 2.4, name: 'erő' }, { type: 'hline', value: pw, color: C4, dash: '4 4', width: 1.5 }, { type: 'hline', value: a, color: MUTED, dash: '2 4', width: 1 }, { type: 'points', data: [[n, powr(n)]], color: C2, r: 6, name: 'szükséges n' }],
        tooltip: q => `n = ${fmtN(Math.round(q[0]))}<br>erő = ${n3(q[1])}` });
      const V = [['jelenlegi beállítás', n, C2], ['fele akkora hatás (Δ/2)', nReq(D / 2, s, a, pw, p), C1], ['kétszeres szórás (2σ)', nReq(D, 2 * s, a, pw, p), C1], ['szigorúbb szint (α = 1%)', nReq(D, s, 0.01, pw, p), C3], ['nagyobb erő (90%)', nReq(D, s, a, 0.9, p), C3], p === 0.5 ? ['kiegyensúlyozatlan csoportok (p = 0,2)', nReq(D, s, a, pw, 0.2), MUTED] : ['fele-fele csoportok (p = 0,5)', nReq(D, s, a, pw, 0.5), MUTED]];
      const mx = Math.max(...V.map(v => v[1]));
      Rp.innerHTML = hbarsHTML('Szükséges összes mintaelemszám', V.map(([l, v, c]) => [l, v, c, fmtN(Math.ceil(v))]), mx);
      f.out.innerHTML = `<span>szükséges n: <b>${fmtN(n)}</b> (${fmtN(Math.round(n * p))} kezelt, ${fmtN(n - Math.round(n * p))} kontroll)</span><span>standard hiba ennél: <b>${n2(s / Math.sqrt(n * p * (1 - p)))}</b> ezer Ft</span>`;
      explain(f.calc, null, [
        ['A két csoport átlagának különbsége a hatás becslése. Szórása (a standard hiba) a csoportlétszámoktól függ; ha az összes alany n, ebből pn kezelt:', String.raw`\mathrm{SE} = \sqrt{\frac{\sigma^2}{pn} + \frac{\sigma^2}{(1 - p)n}} = \frac{\sigma}{\sqrt{np(1 - p)}}`],
        [`Két követelmény: ha nincs hatás, legfeljebb α = ${n2(a)} eséllyel utasítsuk el H₀-t (első fajú hiba), ha a hatás Δ, legalább ${n2(pw)} eséllyel utasítsuk el (erő). A becsült különbségnek ezért ${n3(za)} + ${n3(zb)} standard hibányira kell lennie a nullától:`, String.raw`\Delta = (z_{1-\alpha/2} + z_{1-\beta})\,\mathrm{SE} = (${F(za, 3)} + ${F(zb, 3)})\,\mathrm{SE}`],
        ['Ebből kifejezve n:', String.raw`n = \frac{\sigma^2(z_{1-\alpha/2} + z_{1-\beta})^2}{p(1 - p)\Delta^2} = \frac{${F(s, 0)}^2\cdot(${F(za + zb, 3)})^2}{${F(p, 2)}\cdot ${F(1 - p, 2)}\cdot ${F(D, 0)}^2} = ${F(nReq(D, s, a, pw, p), 1)} \to ${n}`],
        ['p = 0,5-nél p(1 − p) = 1/4, és visszakapjuk a tankönyvi képletet. Ha a kimenet bináris (például „vásárolt-e”), σ² helyére r̄(1 − r̄) kerül, ahol r̄ a két csoport várható arányának (m₁ és m₀) átlaga, a hatás pedig m₁ − m₀:', String.raw`n = 4\sigma^2\Big(\frac{1{,}96 + 0{,}84}{m_1 - m_0}\Big)^2, \qquad \sigma^2 = \bar r(1 - \bar r) \ \text{(bináris kimenetnél)}`],
        ['A szükséges n Δ²-tel fordítottan és σ²-tel egyenesen arányos: fele akkora hatás kimutatásához négyszer annyi alany kell. α csökkentése, az erő növelése és a 50%-tól eltérő kezelési arány is növeli n-t:', String.raw`\frac{n(\Delta/2)}{n(\Delta)} = 4, \qquad \frac{n(p = 0{,}2)}{n(p = 0{,}5)} = \frac{0{,}25}{0{,}16} = 1{,}5625`],
      ]);
    }
    upd();
  }

  // ---------- 2. Optimális kezelési arány költségekkel ----------
  function vizAlloc(root) {
    const f = frame(root, 'Optimális kezelési arány: mikor ne 50–50%?', 'Rögzített költségvetésből tervezünk kísérletet. Egy kezelt alany c₁, egy kontroll c₀ költségű (a kezelés például egy drága tanácsadás), és a kimenet szórása a két csoportban eltérhet. Bal oldalon a hatásbecslés standard hibája a kezeltek arányának függvényében; jobb oldalon az optimum és az 50%-os tervezés összevetése.');
    const sC = slider(f.ctr, { label: 'költségarány c₁/c₀', min: 1, max: 16, step: 1, value: 4, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'szórásarány σ₁/σ₀', min: 0.5, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const [Lp, Rp] = twin(f); const B = 100000, c0 = 10, s0 = 20;
    function upd() {
      const c1 = c0 * sC.value, s1 = s0 * sS.value, se = p => { const n = B / (p * c1 + (1 - p) * c0); return Math.sqrt(s1 * s1 / (p * n) + s0 * s0 / ((1 - p) * n)); };
      const k = (s1 / s0) * Math.sqrt(c0 / c1), pOpt = k / (1 + k), pts = []; for (let i = 1; i < 100; i++) pts.push([i / 100, se(i / 100)]);
      const ymax = Math.min(Math.max(...pts.map(q => q[1])), se(pOpt) * 3);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'a kezeltek aránya p', format: fa, ticks: 5 }, y: { domain: [0, ymax * 1.05], label: 'standard hiba', format: n1 },
        legend: [{ label: 'SE(p) adott költségvetés mellett', color: C1 }, { label: `optimum p* = ${n2(pOpt)}`, color: C2, point: true }, { label: 'p = 0,5', color: C4, point: true }],
        series: [{ type: 'line', data: pts.filter(q => q[1] <= ymax * 1.05), color: C1, width: 2.4, name: 'SE' }, { type: 'points', data: [[pOpt, se(pOpt)]], color: C2, r: 6.5, name: 'optimum' }, { type: 'points', data: [[0.5, se(0.5)]], color: C4, r: 5.5, name: 'p = 0,5' }],
        tooltip: q => `p = ${n2(q[0])}<br>SE = ${n2(q[1])}` });
      const nOpt = B / (pOpt * c1 + (1 - pOpt) * c0), nH = B / (0.5 * c1 + 0.5 * c0), mx = Math.max(nOpt, nH);
      Rp.innerHTML = hbarsHTML('Alanyok száma a költségvetésből', [['optimum: kezelt', pOpt * nOpt, C2, n0(pOpt * nOpt)], ['optimum: kontroll', (1 - pOpt) * nOpt, C2, n0((1 - pOpt) * nOpt)], ['50–50%: kezelt', 0.5 * nH, C4, n0(0.5 * nH)], ['50–50%: kontroll', 0.5 * nH, C4, n0(0.5 * nH)]], mx)
        + hbarsHTML('Standard hiba', [['optimum', se(pOpt), C2, n2(se(pOpt))], ['50–50%', se(0.5), C4, n2(se(0.5))]], se(0.5));
      f.out.innerHTML = `<span>p* = <b>${n2(pOpt)}</b></span><span>SE: <b>${n2(se(pOpt))}</b> az 50%-os <b>${n2(se(0.5))}</b> helyett</span><span>ugyanehhez a pontossághoz 50–50%-kal <b>${n0(100 * ((se(0.5) / se(pOpt)) ** 2 - 1))}%</b>-kal nagyobb költségvetés kellene</span>`;
      explain(f.calc, null, [
        [`A költségvetési korlát: c₁n₁ + c₀n₀ = B. Itt B = ${n0(B)}, c₀ = ${c0}, c₁ = ${n0(c1)}, σ₀ = ${s0}, σ₁ = ${n0(s1)}. A minimalizálandó variancia:`, String.raw`\mathrm{Var}(\hat\tau) = \frac{\sigma_1^2}{n_1} + \frac{\sigma_0^2}{n_0} \to \min \quad \text{f.h. } c_1n_1 + c_0n_0 = B`],
        ['Lagrange-módszerrel: a deriváltak σ₁²/n₁² = λc₁ és σ₀²/n₀² = λc₀, ezek hányadosából a csoportlétszámok aránya:', String.raw`\frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}} = ${F(s1 / s0, 2)}\cdot\sqrt{\frac{1}{${F(c1 / c0, 0)}}} = ${F(k, 3)}`],
        ['A kezeltek optimális aránya, és a kapott létszámok:', String.raw`p^* = \frac{n_1/n_0}{1 + n_1/n_0} = ${F(pOpt, 3)}, \qquad n_1 = ${F(pOpt * nOpt, 0)}, \ n_0 = ${F((1 - pOpt) * nOpt, 0)}`],
        [c1 === c0 && s1 === s0 ? 'Azonos költség és szórás mellett az optimum éppen 50%, ahogy a tankönyv mondja.' : Math.abs(k - 1) < 1e-9 ? `Itt a drágább kezelést (${n0(c1 / c0)}-szoros költség) éppen ellensúlyozza a kezeltek nagyobb szórása (${n1(s1 / s0)}-szeres), ezért az optimum mégis 50%. Általában a drágább csoportból kevesebbet, a nagyobb szórásúból többet veszünk.` : 'Speciális eset: azonos költség és szórás mellett (c₁ = c₀, σ₁ = σ₀) az optimum p* = 0,5. A drágább csoportból kevesebbet, a nagyobb szórásúból többet veszünk; a hatások négyzetgyökösen érvényesülnek.', String.raw`\mathrm{SE}(p^*) = ${F(se(pOpt), 3)} \quad \text{vs.} \quad \mathrm{SE}(0{,}5) = ${F(se(0.5), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Optimális rétegzés (Neyman-allokáció) ----------
  function vizStrat(root) {
    const f = frame(root, 'Az optimális arány általánosítása: optimális rétegzés', 'Egy bank három ügyfélszegmensen végez kísérletet (lakossági, kkv, nagyvállalati), összesen n = 300 alannyal. A szegmensek súlya a sokaságban 60%, 30% és 10%, a kimenet szórása szegmensenként állítható. Hogyan osszuk el a 300 alanyt? Bal oldalon a három elosztás szegmensenként, jobb oldalon a teljes becslés standard hibája.');
    const sS = [slider(f.ctr, { label: 'σ lakossági', min: 5, max: 100, step: 5, value: 10, format: n0 }, upd), slider(f.ctr, { label: 'σ kkv', min: 5, max: 100, step: 5, value: 30, format: n0 }, upd), slider(f.ctr, { label: 'σ nagyvállalati', min: 5, max: 100, step: 5, value: 90, format: n0 }, upd)];
    const [Lp, Rp] = twin(f); const W = [0.6, 0.3, 0.1], MU = [20, 60, 200], N = 300, NM = ['lakossági', 'kkv', 'nagyvállalati'];
    function upd() {
      const S = sS.map(s => s.value), mu = W.reduce((a, w, h) => a + w * MU[h], 0);
      const sTot2 = W.reduce((a, w, h) => a + w * S[h] * S[h], 0) + W.reduce((a, w, h) => a + w * (MU[h] - mu) ** 2, 0);
      const prop = W.map(w => w * N), ws = W.map((w, h) => w * S[h]), sw = ws.reduce((a, b) => a + b, 0), ney = ws.map(v => v / sw * N);
      const vStr = nh => W.reduce((a, w, h) => a + w * w * S[h] * S[h] / nh[h], 0);
      const seSRS = Math.sqrt(sTot2 / N), seP = Math.sqrt(vStr(prop)), seN = Math.sqrt(vStr(ney));
      const rows = []; [0, 1, 2].forEach(h => { rows.push([`${NM[h]}: arányos`, prop[h], C1, n0(prop[h])], [`${NM[h]}: Neyman`, ney[h], C2, n0(ney[h])]); });
      Lp.innerHTML = hbarsHTML('Alanyok száma szegmensenként (n = 300)', rows, N);
      Rp.innerHTML = hbarsHTML('A sokasági átlag becslésének standard hibája', [['egyszerű véletlen minta', seSRS, MUTED, n2(seSRS)], ['rétegzett, arányos elosztás', seP, C1, n2(seP)], ['rétegzett, Neyman-elosztás', seN, C2, n2(seN)]], seSRS)
        + `<p style="font-size:13px;color:var(--text-secondary);margin-top:10px">A szegmensek átlaga: ${MU.join(', ')}; a rétegzés a szegmensek közötti különbségből eredő szórást eleve kiveszi, a Neyman-elosztás a szegmenseken belüli szórásokhoz igazodik. Kísérletnél minden szegmensen belül fele-fele arányban sorsolunk kezelést.</p>`;
      f.out.innerHTML = `<span>SE: véletlen <b>${n2(seSRS)}</b>, arányos <b>${n2(seP)}</b>, Neyman <b>${n2(seN)}</b></span><span>a Neyman-elosztással <b>${n0(100 * (1 - (seN / seSRS) ** 2))}%</b>-kal kevesebb alany elég, mint egyszerű véletlen mintával</span>`;
      explain(f.calc, null, [
        ['Rétegzett becslésnél a sokasági átlag a szegmensátlagok súlyozott összege, varianciája a rétegenkénti varianciák összege:', String.raw`\bar y_{\text{str}} = \sum_h W_h\bar y_h, \qquad \mathrm{Var}(\bar y_{\text{str}}) = \sum_h\frac{W_h^2\sigma_h^2}{n_h}`],
        ['Ezt minimalizáljuk a Σnₕ = n feltétel mellett (ugyanaz a Lagrange-lépés, mint a kezelési aránynál): a rétegbeli létszám a súly és a szórás szorzatával arányos. Ez a Neyman-allokáció:', String.raw`n_h = n\cdot\frac{W_h\sigma_h}{\sum_k W_k\sigma_k}: \quad ${ney.map(v => F(v, 0)).join(',\\ ')}`],
        ['Az arányos elosztás (nₕ = Wₕn) csak akkor optimális, ha a szórások egyenlők. Mindkét rétegzett terv jobb az egyszerű véletlen mintánál, amelynek varianciájában a rétegek közötti szóródás is benne van:', String.raw`\sigma^2 = \sum_h W_h\sigma_h^2 + \sum_h W_h(\mu_h - \mu)^2 = ${F(sTot2, 0)}, \qquad \mathrm{SE}_{\text{SRS}} = \sqrt{\sigma^2/n} = ${F(seSRS, 2)}`],
        ['Költségekkel általánosítva (ha egy alany a h. rétegben cₕ-ba kerül) nₕ ∝ Wₕσₕ/√cₕ; a két csoportra vonatkozó optimális kezelési arány ennek speciális esete, ahol a „rétegek” a kezelt és a kontrollcsoport:', String.raw`n_h \propto \frac{W_h\sigma_h}{\sqrt{c_h}}, \qquad \frac{n_1}{n_0} = \frac{\sigma_1}{\sigma_0}\sqrt{\frac{c_0}{c_1}}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Covariate balance ----------
  function vizBalance(root) {
    const f = frame(root, 'Covariate balance: sikerült-e a sorsolás?', 'n alanyt sorsolunk két csoportba, és K háttérváltozó (életkor, jövedelem, ügyfélkor stb.) átlagát vetjük össze t-próbával. A változók valójában függetlenek a sorsolástól, mégis lesznek „szignifikáns” különbségek. Bal oldalon a K próba p-értéke, jobb oldalon a standardizált különbségek. Rétegzett (blokkolt) sorsolásnál az első változó szerint párokat képzünk, és a párokon belül sorsolunk.');
    const sN = slider(f.ctr, { label: 'alanyok száma n', min: 20, max: 1000, step: 20, value: 100, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'háttérváltozók száma K', min: 1, max: 40, step: 1, value: 20, format: n0 }, upd);
    let seed = 2; const getB = choice(f, [['simple', 'egyszerű sorsolás'], ['block', 'rétegzett (blokkolt) sorsolás']], 'simple', upd);
    buttons(f, [['Új sorsolás', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const n = sN.value, K = sK.value, g = rng(9 + seed * 53), X = Array.from({ length: n }, () => Array.from({ length: K }, () => normal(g)));
      let x;
      if (getB() === 'block') { const idx = X.map((r, i) => i).sort((a, b) => X[a][0] - X[b][0]); x = new Array(n).fill(0); for (let i = 0; i + 1 < n; i += 2) { const t = g() < 0.5 ? 0 : 1; x[idx[i]] = t; x[idx[i + 1]] = 1 - t; } }
      else { const perm = X.map((r, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; } x = new Array(n).fill(0); perm.slice(0, n / 2).forEach(i => { x[i] = 1; }); }
      const res = []; for (let k = 0; k < K; k++) { const a = X.filter((r, i) => x[i]).map(r => r[k]), b = X.filter((r, i) => !x[i]).map(r => r[k]);
        const d = mean(a) - mean(b), se = Math.sqrt(sdev(a) ** 2 / a.length + sdev(b) ** 2 / b.length), t = d / se, p = 2 * (1 - normCdf(Math.abs(t))), sd = d / Math.sqrt((sdev(a) ** 2 + sdev(b) ** 2) / 2); res.push({ k: k + 1, p, sd }); }
      const sig = res.filter(r => r.p < 0.05);
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'háttérváltozó', format: n0, ticks: Math.min(K, 8) }, y: { domain: [0, 1], label: 'p-érték', format: fa },
        legend: [{ label: 'p ≥ 0,05', color: C1, point: true }, { label: 'p < 0,05', color: C2, point: true }, { label: '0,05', color: C4 }],
        series: [{ type: 'hline', value: 0.05, color: C4, dash: '4 4', width: 1.5 }, { type: 'points', data: res.filter(r => r.p >= 0.05).map(r => [r.k, r.p]), color: C1, r: 5, name: 'nem szignifikáns' }, { type: 'points', data: sig.map(r => [r.k, r.p]), color: C2, r: 6, name: 'szignifikáns' }],
        tooltip: (q, s) => `${q[0]}. változó<br>p = ${n3(q[1])}` });
      const sdm = Math.max(0.25, ...res.map(r => Math.abs(r.sd)));
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, K + 1], label: 'háttérváltozó', format: n0, ticks: Math.min(K, 8) }, y: { domain: [-sdm * 1.1, sdm * 1.1], label: 'standardizált különbség', format: fa },
        legend: [{ label: 'különbség / szórás', color: C3, point: true }, { label: '±0,1 szokásos határ', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, dash: '1 0', width: 1 }, { type: 'hline', value: 0.1, color: MUTED, dash: '3 3', width: 1 }, { type: 'hline', value: -0.1, color: MUTED, dash: '3 3', width: 1 },
          { type: 'segment', from: [0, 0], to: [0, 0], color: C3, width: 0 }, ...res.map(r => ({ type: 'segment', from: [r.k, 0], to: [r.k, r.sd], color: r.k === 1 && getB() === 'block' ? C4 : C3, width: 5 }))],
        tooltip: q => `${q[0]}. változó<br>${n3(q[1])}` });
      const pAny = 1 - 0.95 ** K, d1 = Math.abs(res[0].sd) < 5e-4 ? 0 : res[0].sd;
      f.out.innerHTML = `<span>szignifikáns eltérés: <b>${sig.length}</b> / ${K} (várható ${n1(0.05 * K)})</span><span>P(legalább egy) = <b>${n0(100 * pAny)}%</b></span><span>1. változó standardizált különbsége: <b>${n3(d1)}</b></span>`;
      explain(f.calc, null, [
        ['Minden háttérváltozóra kétmintás t-próbát végzünk a csoportátlagok egyezésére. A sorsolás miatt H₀ mindegyikre igaz, így egy-egy próba 5% eséllyel mégis szignifikáns:', String.raw`t_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{s_{k,1}^2/n_1 + s_{k,0}^2/n_0}}, \qquad P(p_k \lt 0{,}05 \mid H_0) = 0{,}05`],
        [`K független próbánál a szignifikáns eltérések száma binomiális, várható értéke 0,05K. Most ${sig.length} lett. Annak a valószínűsége, hogy legalább egy „kiegyensúlyozatlan” változót találunk, ${pAny > 0.3 ? `már ${K} változónál is nagy` : `${K} változónál még kicsi, de K-val gyorsan nő (20 változónál már 64%)`}:`, String.raw`E(\#\text{szign.}) = 0{,}05\cdot ${K} = ${F(0.05 * K, 2)}, \qquad P(\ge 1) = 1 - 0{,}95^{${K}} = ${F(pAny, 3)}`],
        ['Ezért egy-két szignifikáns eltérés sok változó mellett nem baj; a sok eltérés jelez problémát. A p-érték a mintamérettől is függ, ezért a nagyságot inkább a standardizált különbséggel mérjük (a szokásos ökölszabály: |d| < 0,1):', String.raw`d_k = \frac{\bar z_{k,1} - \bar z_{k,0}}{\sqrt{(s_{k,1}^2 + s_{k,0}^2)/2}}`],
        [getB() === 'block' ? `Rétegzett sorsolásnál az első változó szerint szomszédos párokat képeztünk, és a párokon belül sorsoltunk; így az első változóban a két csoport szinte azonos (d = ${n3(d1)}). A többi változóra ez nem hat.` : 'Kapcsold be a rétegzett sorsolást: ha egy fontos változó szerint blokkokat (párokat) képzünk és azokon belül sorsolunk, abban a változóban a kiegyensúlyozottság garantált, és a hatásbecslés is pontosabb lesz.', String.raw`|d_1| = ${F(Math.abs(d1), 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. Spillover ----------
  function vizSpill(root) {
    const f = frame(root, 'Spillover: a kezelés a kontrollcsoportra is hat', '40 faluban 20–20 lakos. A kezelés (például egy pénzügyi tudatossági tréning) a résztvevőre közvetlenül τ-val hat, és a falu többi lakójára is átterjed: aki egy olyan faluban él, ahol a lakók s hányada kezelt, annak a kimenete s·γ-val változik. Három kísérleti terv: egyéni sorsolás minden faluban fele-fele arányban, falvankénti (klaszteres) sorsolás, és kétlépcsős terv.');
    const sT = slider(f.ctr, { label: 'közvetlen hatás τ', min: 0, max: 2, step: 0.1, value: 1, format: n1 }, upd);
    const sG = slider(f.ctr, { label: 'spillover γ (teljesen kezelt falunál)', min: -1, max: 1.5, step: 0.1, value: 0.8, format: n1 }, upd);
    const sR = slider(f.ctr, { label: 'falvak közötti szóródás (ICC)', min: 0, max: 0.5, step: 0.05, value: 0.1, format: n2 }, upd);
    let seed = 1; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f); const V = 40, M = 20;
    function upd() {
      const tau = sT.value, gm = sG.value, icc = sR.value, g = rng(3 + seed * 97), ve = Array.from({ length: V }, () => normal(g) * Math.sqrt(icc)), ie = Array.from({ length: V * M }, () => normal(g) * Math.sqrt(1 - icc));
      const sim = share => { const y = [], x = [], v = []; for (let j = 0; j < V; j++) { const sh = share(j); for (let i = 0; i < M; i++) { const t = i < Math.round(sh * M) ? 1 : 0; x.push(t); v.push(j); y.push(ve[j] + ie[j * M + i] + tau * t + gm * sh); } } return { y, x, v }; };
      const dm = (A, f1, f0) => { const a = [], b = []; A.y.forEach((y, i) => { if (f1(i)) a.push(y); else if (f0(i)) b.push(y); }); return mean(a) - mean(b); };
      const A = sim(() => 0.5), eA = dm(A, i => A.x[i], i => !A.x[i]);
      const B = sim(j => (j % 2 ? 1 : 0)), eB = dm(B, i => B.x[i], i => !B.x[i]);
      const Cd = sim(j => (j % 2 ? 0.5 : 0)), eCd = dm(Cd, i => Cd.x[i], i => !Cd.x[i] && Cd.v[i] % 2), eCs = dm(Cd, i => !Cd.x[i] && Cd.v[i] % 2, i => Cd.v[i] % 2 === 0);
      const deff = 1 + (M - 1) * icc;
      const vals = [['közvetlen hatás τ', tau, C4], ['teljes hatás τ + γ (mindenki kezelt)', tau + gm, C4], ['A: egyéni sorsolás', eA, C1], ['B: klaszteres sorsolás', eB, C2], ['C: kezelt vs. kontroll a kezelt falvakban', eCd, C1], ['C: kontroll a kezelt falvakban vs. tiszta kontroll falvak (γ/2)', eCs, C3]];
      const mx = Math.max(...vals.map(v => Math.abs(v[1])), 0.5);
      Lp.innerHTML = hbarsHTML('Valódi és becsült hatások (a sáv hossza az abszolút érték, az előjel a számnál)', vals.map(([l, v, c]) => [l, Math.abs(v), c, sgn(v, n2)]), mx);
      const dg = { w: 470, h: 230, minScale: 0.7, aria: 'Spillover a falun belül', nodes: { T: party(90, 60, 'kezelt lakos', 'x = 1', 'me', 140), C: party(380, 60, 'kontroll lakos', 'ugyanabban a faluban', 'cp', 170), P: party(235, 185, 'tiszta kontroll falu', 'nincs kezelt lakos', 'bank', 190) },
        edges: [{ from: 'T', to: 'C', label: `spillover: γ·s`, color: 'c4' }, { from: 'C', to: 'P', label: 'C terv: különbségük a spillover', color: 'muted', dash: '4 4' }], notes: [{ x: 100, y: 150, text: 'B és C terv: a falvakat is sorsoljuk' }] };
      dag(Rp, dg);
      f.out.innerHTML = `<span>A becsli: <b>${sgn(eA, n2)}</b></span><span>B becsli: <b>${sgn(eB, n2)}</b></span><span>C: közvetlen <b>${sgn(eCd, n2)}</b>, spillover <b>${sgn(eCs, n2)}</b></span><span>tervhatás (DEFF): <b>${n2(deff)}</b></span>`;
      explain(f.calc, null, [
        ['A modell: a kimenet a falu közös hatásából, az egyéni zajból, a saját kezelés hatásából és a faluban kezeltek arányával arányos spilloverből áll:', String.raw`y_{ij} = u_j + e_{ij} + \tau x_{ij} + \gamma s_j, \qquad s_j = \text{a kezeltek aránya a } j.\text{ faluban}`],
        ['A terv: minden faluban a lakosok fele kezelt. A kezeltek és a kontrollok ugyanabban a faluban élnek, mindkettő ugyanakkora spillovert kap (γ/2), ezért a különbség csak a közvetlen hatást méri. Ha a döntés az, hogy mindenkit kezelünk, a valódi hatás τ + γ lenne, ezt az A terv nem látja:', String.raw`E(\hat\tau_A) = (\tau + \gamma/2) - \gamma/2 = \tau = ${F(tau, 2)}, \qquad \text{becsült: } ${F(eA, 3)}`],
        ['B terv: a falvak felében mindenki kezelt, a másik felében senki. A különbség a teljes (közvetlen + spillover) hatás, ami egy teljes körű bevezetés hatása:', String.raw`E(\hat\tau_B) = (\tau + \gamma) - 0 = ${F(tau + gm, 2)}, \qquad \text{becsült: } ${F(eB, 3)}`],
        ['C (kétlépcsős) terv: a falvak felében a lakosok fele kezelt, a másik fele tiszta kontroll falu. Így a közvetlen hatás és a spillover külön is becsülhető:', String.raw`\hat\tau = \bar y_{\text{kezelt}} - \bar y_{\text{kontroll, kezelt falu}} = ${F(eCd, 3)}, \qquad \widehat{\gamma/2} = \bar y_{\text{kontroll, kezelt falu}} - \bar y_{\text{tiszta kontroll}} = ${F(eCs, 3)}`],
        ['A klaszteres sorsolás ára a pontosság: ha a falun belüli kimenetek korreláltak (ICC = ρ), m fős klasztereknél a variancia a tervhatással (design effect) nő, mintha kevesebb független megfigyelésünk volna:', String.raw`\text{DEFF} = 1 + (m - 1)\rho = 1 + 19\cdot ${F(icc, 2)} = ${F(deff, 2)}, \qquad n_{\text{eff}} = \frac{${V * M}}{${F(deff, 2)}} = ${F(V * M / deff, 0)}`],
      ]);
    }
    upd();
  }

  // ---------- 6. Adathiány (lemorzsolódás) ----------
  function vizMissing(root) {
    const f = frame(root, 'Adathiány: mikor torzít a lemorzsolódás?', 'Egy álláskeresési programban 2000 résztvevőt sorsolunk két csoportba; a kimenet, hogy egy év múlva van-e állásuk (valódi hatás: +10 százalékpont). A kimenetet nem mindenkinél tudjuk megmérni. A hiány lehet teljesen véletlen, de az is lehet, hogy a kontrollcsoportban azok morzsolódnak le gyakrabban, akiknek nincs állásuk (nem véletlen hiány).');
    const sA = slider(f.ctr, { label: 'alap lemorzsolódás', min: 0, max: 0.4, step: 0.05, value: 0.15, format: n2 }, upd);
    const sD = slider(f.ctr, { label: 'többlet-lemorzsolódás: állás nélküli kontrollok', min: 0, max: 0.5, step: 0.05, value: 0.2, format: n2 }, upd);
    const [Lp, Rp] = twin(f); const N = 2000, g = rng(4242), U = Array.from({ length: N }, () => [g(), g(), g()]);
    function upd() {
      const a = sA.value, d = sD.value, D = U.map((u, i) => { const x = i % 2, y = u[0] < (x ? 0.55 : 0.45) ? 1 : 0, miss = u[1] < a + (!x && !y ? d : 0) ? 1 : 0; return { x, y, miss }; });
      const T = D.filter(r => r.x), C = D.filter(r => !r.x), obs = A => A.filter(r => !r.miss), rate = A => mean(A.map(r => r.y));
      const full = rate(T) - rate(C), cc = rate(obs(T)) - rate(obs(C));
      const mT = mean(T.map(r => r.miss)), mC = mean(C.map(r => r.miss));
      const lo = mean(T.map(r => (r.miss ? 0 : r.y))) - mean(C.map(r => (r.miss ? 1 : r.y))), hi = mean(T.map(r => (r.miss ? 1 : r.y))) - mean(C.map(r => (r.miss ? 0 : r.y)));
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-0.6, 0.8], label: 'becsült hatás (állásarány-különbség)', format: fa, ticks: 6 }, y: { domain: [0, 4], label: '', format: () => '' },
        legend: [{ label: 'valódi hatás (teljes minta)', color: C4 }, { label: 'csak megfigyeltek', color: C2, point: true }, { label: 'Manski-korlátok', color: C1 }],
        series: [{ type: 'vline', value: full, color: C4, dash: '1 0', width: 2 }, { type: 'vline', value: 0, color: MUTED, dash: '3 3', width: 1 }, { type: 'segment', from: [lo, 1.5], to: [hi, 1.5], color: C1, width: 8 }, { type: 'points', data: [[cc, 2.6]], color: C2, r: 7, name: 'megfigyeltek' }, { type: 'points', data: [[lo, 1.5], [hi, 1.5]], color: C1, r: 5, name: 'korlát' }],
        tooltip: q => `${n3(q[0])}` });
      Rp.innerHTML = hbarsHTML('Hiányzó kimenetek aránya', [['kezelt csoport', mT, C1, n0(100 * mT) + '%'], ['kontrollcsoport', mC, C2, n0(100 * mC) + '%']], Math.max(mT, mC, 0.05))
        + hbarsHTML('Becslések (a sáv hossza az abszolút érték)', [['valódi (teljes minta)', Math.abs(full), C4, sgn(full)], ['csak a megfigyeltek', Math.abs(cc), Math.abs(cc - full) > 0.03 ? C2 : C1, sgn(cc)], ['alsó korlát', Math.abs(lo), C1, sgn(lo)], ['felső korlát', Math.abs(hi), C1, sgn(hi)]], Math.max(Math.abs(full), Math.abs(cc), Math.abs(lo), Math.abs(hi)));
      f.out.innerHTML = `<span>valódi: <b>${sgn(full)}</b></span><span>megfigyeltekből: <b>${sgn(cc)}</b></span><span>korlátok: <b>[${n3(lo)}; ${n3(hi)}]</b></span><span>hiány: kezelt ${n0(100 * mT)}%, kontroll ${n0(100 * mC)}%</span>`;
      explain(f.calc, null, [
        ['A valódi hatás a teljes mintán (ezt a szimulációban ismerjük, a valóságban nem):', String.raw`\bar y_{1} - \bar y_{0} = ${F(rate(T), 3)} - ${F(rate(C), 3)} = ${F(full, 3)}`],
        [d === 0 ? 'Most a hiány teljesen véletlen (MCAR): a lemorzsolódás független a kimenettől és a csoporttól. A megfigyeltek ilyenkor a teljes minta véletlen részmintája, a becslés torzítatlan, csak kevesebb adatból számolunk.' : `Most a kontrollcsoportban az állás nélküliek ${n0(100 * d)} százalékponttal nagyobb eséllyel esnek ki. A megfigyelt kontrollok között ezért túl sok az állásban lévő, és a hatást ${cc < full ? 'alul' : 'felül'}becsüljük (nem véletlen hiány, MNAR):`, String.raw`\bar y_{1}^{\text{megf.}} - \bar y_{0}^{\text{megf.}} = ${F(rate(obs(T)), 3)} - ${F(rate(obs(C)), 3)} = ${F(cc, 3)}`],
        ['Első ellenőrzés: azonos-e a hiány aránya a két csoportban? Ha nem, a hiány valószínűleg összefügg a kezeléssel vagy a kimenettel. (Azonos arány mellett is lehet torzítás, ha a kiesők más összetételűek.)', String.raw`P(\text{hiány} \mid x = 1) = ${F(mT, 3)}, \qquad P(\text{hiány} \mid x = 0) = ${F(mC, 3)}`],
        ['Ha a hiányról nem tehetünk fel semmit, bináris kimenetnél korlátokat adhatunk (Manski): a hiányzó értékeket a hatás szempontjából legrosszabb, illetve legjobb esetre töltjük ki. A valódi hatás biztosan e két érték közé esik; minél több a hiány, annál szélesebb az intervallum:', String.raw`[\text{alsó}; \text{felső}] = [${F(lo, 3)};\ ${F(hi, 3)}]`],
        ['Ökölszabály: 10% alatti, véletlennek tűnő hiány mellett a megfigyelt esetekre szorítkozhatunk. Ennél többnél a hiány okát kell megérteni, a hiány és a háttérváltozók kapcsolatát vizsgálni (ugyanúgy, mint a covariate balance-nál), és korlátokat vagy modellalapú pótlást használni.', String.raw`\text{MCAR} \subset \text{MAR} \subset \text{tetszőleges hiány (az MNAR is)}`],
      ]);
    }
    upd();
  }

  KT.topics['oko/kiserlet'] = {
    glossary: {
      defs: {
        n: ['n (összes alany)', 'A kísérletbe bevont alanyok száma összesen; ebből pn kezelt és (1 − p)n kontroll.'],
        ng: ['n₁, n₀, nₕ (csoport- és rétegletszámok)', 'n₁ a kezelt, n₀ a kontrollcsoport létszáma; nₕ a h. rétegből vett alanyok száma.'],
        neff: ['n_eff (effektív mintaméret)', 'Hány független megfigyelés adná ugyanazt a pontosságot, mint a klaszteres minta: n / DEFF.'],
        p: ['p (a kezeltek aránya)', 'A kezelt csoportba sorsolt alanyok aránya: n₁ = pn. p* az optimális arány.'],
        Delta: ['Δ (kimutatandó hatás)', 'Az a hatásméret, amelyet a kísérlettel adott erővel ki akarunk mutatni (minimum detectable effect). A mi döntésünk, nem a valódi hatás.'],
        sigma: ['σ (a kimenet szórása)', 'A kimenet szórása az alanyok között. σ₁ a kezelt, σ₀ a kontrollcsoportban, σₕ a h. rétegben.'],
        alpha: ['α (szignifikanciaszint)', 'Az első fajú hiba megengedett valószínűsége: ha nincs hatás, ekkora eséllyel mondjuk mégis, hogy van. Szokásosan 5% vagy 1%.'],
        beta: ['β (másodfajú hiba)', 'Annak a valószínűsége, hogy egy valóban létező Δ hatást nem mutatunk ki. 1 − β az erő.'],
        za: ['z₁₋α/₂ (kritikus érték)', 'A standard normális eloszlás 1 − α/2 kvantilise: kétoldali próbánál ennél nagyobb |t| esetén vetjük el H₀-t. α = 5%-nál 1,96.'],
        zb: ['z₁₋β', 'A standard normális eloszlás 1 − β kvantilise; 80% erőnél 0,84, 90%-nál 1,28.'],
        se: ['SE (standard hiba)', 'A hatásbecslés mintavételi szórása: √(σ₁²/n₁ + σ₀²/n₀).'],
        c: ['c₁, c₀, cₕ (egységköltség)', 'Egy kezelt (c₁), egy kontroll (c₀), illetve a h. rétegbeli (cₕ) alany bevonásának költsége.'],
        B: ['B (költségvetés)', 'A kísérletre fordítható teljes összeg: c₁n₁ + c₀n₀ = B.'],
        W: ['Wₕ (rétegsúly)', 'A h. réteg (szegmens) aránya a sokaságban; a súlyok összege 1.'],
        mu: ['μ, μₕ (átlag)', 'μₕ a kimenet átlaga a h. rétegben, μ a sokasági átlag.'],
        ybar: ['ȳ (mintaátlag)', 'A kimenet átlaga a jelzett csoportban vagy rétegben; ȳ_str a rétegzett becslés Σ Wₕȳₕ.'],
        rbar: ['r̄ (átlagos arány)', 'Bináris kimenetnél a két csoport várható arányának átlaga; a szórásnégyzet r̄(1 − r̄).'],
        mg: ['m₁, m₀ (várható arányok)', 'Bináris kimenetnél a kezelt és a kontrollcsoport várható aránya; különbségük a kimutatandó hatás.'],
        tauhat: ['becsült hatás (τ kalappal)', 'A kezelt és a kontroll átlag különbsége; az index a kísérleti tervet jelöli.'],
        tau: ['τ (közvetlen hatás)', 'A kezelés valódi hatása a kezelt alanyra, spillover nélkül.'],
        gm: ['γ (spillover)', 'A spillover nagysága: ennyivel változik egy alany kimenete, ha a faluban mindenki kezelt (arányosan kevesebbel, ha csak a lakosok s hányada).'],
        s: ['sⱼ (kezeltek aránya a klaszterben)', 'A j. falu (klaszter) lakói közül a kezeltek aránya.'],
        u: ['uⱼ (klaszterhatás)', 'A j. falu közös, minden lakóját érintő eltérése; ennek szórása adja a klaszteren belüli korrelációt.'],
        e: ['eᵢⱼ (egyéni zaj)', 'Az i. lakos egyéni, mástól független eltérése.'],
        yij: ['yᵢⱼ', 'A j. falu i. lakosának kimenete.'],
        xij: ['xᵢⱼ', 'Kapott-e kezelést a j. falu i. lakosa (1 vagy 0).'],
        rho: ['ρ (klaszteren belüli korreláció, ICC)', 'A kimenet szórásnégyzetének az a része, amely a klaszterek közötti különbségekből jön: Var(u)/(Var(u) + Var(e)).'],
        deff: ['DEFF (tervhatás)', 'Design effect: hányszorosára nő a becslés varianciája a klaszteres minta miatt egy ugyanakkora független mintához képest: 1 + (m − 1)ρ.'],
        m: ['m (klaszterméret)', 'Egy klaszter (falu, fiók) alanyainak száma.'],
        tk: ['tₖ', 'A k. háttérváltozó csoportátlagainak különbségére számolt t-statisztika.'],
        dk: ['dₖ (standardizált különbség)', 'A k. háttérváltozó csoportátlag-különbsége a két csoport átlagos szórásával osztva; |d| < 0,1 elhanyagolható.'],
        zbar: ['z̄ₖ,₁, z̄ₖ,₀', 'A k. háttérváltozó átlaga a kezelt (1) és a kontrollcsoportban (0).'],
        sk: ['sₖ,₁, sₖ,₀', 'A k. háttérváltozó mintabeli szórása a kezelt és a kontrollcsoportban.'],
        x: ['x (kapott kezelés)', 'Ténylegesen kapott-e kezelést az alany (1) vagy sem (0). Nem teljes megfelelésnél eltérhet a sorsolástól.'],
        z: ['z (sorsolás)', 'Melyik csoportba sorsolták az alanyt (1: kezelés, 0: kontroll). Ez véletlen, a ténylegesen kapott kezelés nem feltétlenül.'],
        y: ['y (kimenet)', 'A kísérletben mért kimenet, amelyre a hatást keressük.'],
        aitte: ['AITTE (szándék szerinti átlagos hatás)', 'A sorsolás szerinti csoportok átlagának különbsége: a kezelés felajánlásának hatása. Véletlen sorsolásnál torzítatlanul becsülhető.'],
        late: ['LATE (lokális átlagos hatás)', 'A hatás azokra, akik a sorsolás miatt kaptak kezelést: AITTE osztva a kezelést igénybe vevők arányának különbségével.'],
        h: ['h₁, h₀ (Hawthorne-hatás)', 'A megfigyelés miatti viselkedésváltozás a kezelt (h₁) és a kontrollcsoportban (h₀).'],
        pi: ['π (placebo-hatás)', 'A kezeltek kimenetének változása pusztán attól, hogy tudják, kezelést kapnak.'],
        j: ['j (John Henry-hatás)', 'A kontrollok kimenetének változása attól, hogy tudják, kimaradtak a kezelésből.'],
        lam: ['λ (Lagrange-szorzó)', 'A költségvetési korlát árnyékára: mennyivel csökkenne a variancia egy egységnyi többletköltségvetésből.'],
        Phi: ['Φ (standard normális eloszlásfüggvény)', 'Φ(v) = P(Z ≤ v), ahol Z standard normális.'],
        var: ['Variancia', 'A becslés szórásnégyzete; a tervezés célja ennek minimalizálása.'],
      },
      symbols: [
        [String.raw`z_\{1-\\alpha/2\}`, 'za'], [String.raw`z_\{1-\\beta\}`, 'zb'], [String.raw`\\Delta(?:_\{\\min\})?`, 'Delta'],
        [String.raw`\\sigma(?:_[01hk])?`, 'sigma'], [String.raw`\\alpha(?![A-Za-z])`, 'alpha'], [String.raw`\\beta(?![A-Za-z])`, 'beta'],
        [String.raw`n_\{\\text\{eff\}\}`, 'neff'], [String.raw`(?<![A-Za-z\\])n_[01h]`, 'ng'], [String.raw`(?<![A-Za-z\\_^])n(?![A-Za-z{_])`, 'n'],
        [String.raw`(?<![A-Za-z\\{_^])p(?:\^\*)?(?![A-Za-z_])`, 'p'], [String.raw`(?<![A-Za-z\\])c_[01hk]`, 'c'], [String.raw`(?<![A-Za-z\\{_^])B(?![A-Za-z])`, 'B'],
        [String.raw`(?<![A-Za-z\\])W_[hk]`, 'W'], [String.raw`\\mu(?:_h)?`, 'mu'], [String.raw`\\bar y_(?:\{(?:\\text\{[^{}]*\}|[01])\}|[01h])`, 'ybar'], [String.raw`\\bar r`, 'rbar'],
        [String.raw`(?<![A-Za-z\\])m_[01]`, 'mg'], [String.raw`\\hat\\tau(?:_[AB])?`, 'tauhat'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\gamma(?![A-Za-z])`, 'gm'],
        [String.raw`(?<![A-Za-z\\])s_j`, 's'], [String.raw`(?<![A-Za-z\\])u_j`, 'u'], [String.raw`(?<![A-Za-z\\])e_\{ij\}`, 'e'], [String.raw`(?<![A-Za-z\\])y_\{ij\}`, 'yij'], [String.raw`(?<![A-Za-z\\])x_\{ij\}`, 'xij'],
        [String.raw`\\rho(?![A-Za-z])`, 'rho'], [String.raw`\\text\{DEFF\}`, 'deff'], [String.raw`(?<![A-Za-z\\{_^])m(?![A-Za-z_])`, 'm'],
        [String.raw`(?<![A-Za-z\\])t_k`, 'tk'], [String.raw`(?<![A-Za-z\\])d_[k1]`, 'dk'], [String.raw`\\bar z_\{k,[01]\}`, 'zbar'], [String.raw`(?<![A-Za-z\\])s_\{k,[01]\}`, 'sk'],
        [String.raw`\\text\{AITTE\}`, 'aitte'], [String.raw`\\text\{LATE\}`, 'late'], [String.raw`(?<![A-Za-z\\])h_[01]`, 'h'], [String.raw`\\pi(?![A-Za-z])`, 'pi'], [String.raw`(?<=\+ )j(?=\\big)`, 'j'],
        [String.raw`(?<![A-Za-z\\{_^(])x(?![A-Za-z_^])`, 'x'], [String.raw`(?<![A-Za-z\\{_^])z(?![A-Za-z_^])`, 'z'], [String.raw`(?<![A-Za-z\\{_^])y(?![A-Za-z_^])`, 'y'],
        [String.raw`\\mathrm\{SE\}(?:_\{\\text\{SRS\}\})?`, 'se'], [String.raw`\\lambda`, 'lam'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\mathrm\{Var\}`, 'var'],
      ],
      terms: [
        ['statisztikai erő', 'Statisztikai erő', 'Annak a valószínűsége, hogy egy valóban létező, adott nagyságú hatást a próba kimutat (elveti H₀-t). Szokásos cél: 80% vagy 90%.'],
        ['szignifikanciaszint', 'Szignifikanciaszint', 'Az első fajú hiba megengedett valószínűsége (α).'],
        ['első fajú hiba', 'Első fajú hiba', 'Hamis pozitív: elvetjük H₀-t (hatást találunk), pedig nincs hatás. Valószínűsége α.'],
        ['másodfajú hiba', 'Másodfajú hiba', 'Hamis negatív: nem vetjük el H₀-t, pedig van hatás. Valószínűsége β.'],
        ['mintaméret-számítás', 'Mintaméret-számítás (power calculation)', 'Annak kiszámítása, hány alany kell egy adott hatás adott erővel és szignifikanciaszinten való kimutatásához.'],
        ['kimutatandó hatás', 'Kimutatandó hatás (Δ)', 'A legkisebb hatás, amelyet a kísérlettel még meg akarunk találni; a mintaméret-számítás bemenete.'],
        ['minimális kimutatható hatás', 'Minimális kimutatható hatás', 'Adott n mellett az a legkisebb hatás, amelyet a kísérlet a kívánt erővel kimutat: (z₁₋α/₂ + z₁₋β)·SE.'],
        ['Neyman-allokáció', 'Neyman-allokáció', 'Rétegzett mintánál a rétegbeli mintaelemszám a réteg súlyával és szórásával arányos: nₕ ∝ Wₕσₕ.'],
        ['optimális rétegzés', 'Optimális rétegzés', 'A minta rétegek közötti elosztása úgy, hogy a becslés varianciája minimális legyen (Neyman-allokáció).'],
        ['rétegzett', 'Rétegzett (blokkolt) sorsolás', 'Az alanyokat egy háttérváltozó szerint rétegekbe osztjuk, és rétegenként külön sorsolunk.'],
        ['covariate balance', 'Covariate balance (kovariáns-egyensúly)', 'A kezelt és a kontrollcsoport háttérváltozóinak hasonlósága; a sorsolás sikerességének ellenőrzése.'],
        ['standardizált különbség', 'Standardizált különbség', 'A csoportátlagok különbsége a szórással osztva; mintamérettől független mérőszám, |d| < 0,1 elhanyagolható.'],
        ['háttérváltozó', 'Háttérváltozó (kovariáns)', 'Az alany kezelés előtt mért jellemzője; a kezelés nem hathat rá.'],
        ['megfelelés', 'Megfelelés (compliance)', 'Az alany azt a kezelést kapja-e, amelyre kisorsolták.'],
        ['szándék szerinti', 'Szándék szerinti hatás (AITTE)', 'A sorsolás szerinti csoportok különbsége, a ténylegesen kapott kezeléstől függetlenül: a kezelés felajánlásának hatása.'],
        ['spillover', 'Spillover (extraneous effect)', 'A kezelés más, nem kezelt alanyokra is hat; megsérti a SUTVA-feltevést.'],
        ['klaszteres sorsolás', 'Klaszteres sorsolás', 'Egész csoportokat (falvakat, fiókokat, osztályokat) sorsolunk kezelésre, nem egyéneket.'],
        ['kétlépcsős terv', 'Kétlépcsős terv', 'Előbb klasztereket sorsolunk kezelt és tiszta kontroll klaszterekre, majd a kezelt klasztereken belül egyéneket; így a közvetlen hatás és a spillover is becsülhető.'],
        ['tervhatás', 'Tervhatás (design effect, DEFF)', 'A variancia növekedése a klaszteres minta miatt: 1 + (m − 1)ρ.'],
        ['klaszteren belüli korreláció', 'Klaszteren belüli korreláció (ICC)', 'Mennyire hasonlít egymásra két alany kimenete ugyanabban a klaszterben; a szórásnégyzet klaszterek közötti hányada.'],
        ['lemorzsolódás', 'Lemorzsolódás (attrition)', 'Az alanyok egy része kiesik a kísérlet során, így a kimenetük nem mérhető.'],
        ['Manski', 'Manski-korlátok', 'A hatás alsó és felső korlátja, ha a hiányzó kimeneteket a legrosszabb, illetve a legjobb lehetséges értékkel pótoljuk (Manski 1990).'],
        ['Lee-korlát', 'Lee-korlátok', 'Korlátok a hatásra, amelyeket a kevésbé lemorzsolódó csoport megfigyeléseinek levágásával kapunk (Lee 2009).'],
        ['placebo', 'Placebo-hatás', 'A kezeltek viselkedése (vagy bevallott kimenete) attól változik, hogy tudják, kezelést kapnak.'],
        ['Hawthorne', 'Hawthorne-hatás', 'Az alanyok attól változtatnak a viselkedésükön, hogy megfigyelik őket (Western Electric, 1924–1932).'],
        ['John Henry', 'John Henry-hatás', 'A kontrollcsoport tagjai bizonyítani akarnak, mert tudják, hogy kimaradtak a kezelésből (Saretsky 1972).'],
        ['vakítás', 'Vakítás', 'Az alany (kettős vakításnál a kutató is) nem tudja, melyik csoportba tartozik.'],
        ['előzetes regisztráció', 'Előzetes regisztráció (pre-registration)', 'A hipotézisek, kimenetek és elemzési módszerek rögzítése a kísérlet előtt, hogy utólag ne lehessen válogatni.'],
        ['A/B teszt', 'A/B teszt', 'Online kísérlet: a weboldal vagy alkalmazás két változatát véletlenszerűen mutatják a felhasználóknak, és összevetik például a vásárlási arányt.'],
        ['terepkísérlet', 'Terepkísérlet', 'Valós környezetben, valós szereplőkön végzett randomizált kísérlet.'],
        ['Lagrange', 'Lagrange-módszer', 'Feltételes szélsőérték keresése: a célfüggvényhez λ-szorosan hozzáadjuk a korlátot, és a deriváltakat nullává tesszük.'],
        ['szelekciós torzítás', 'Szelekciós torzítás', 'A csoportok eleve meglévő különbsége: E(y⁰ | x = 1) − E(y⁰ | x = 0).'],
        ['SUTVA', 'SUTVA (stabil egységhatás)', 'Az alany kimenete csak a saját kezelésétől függ (nincs spillover), és a kezelés egyféle.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizPower(c.querySelector('#viz-power')); vizAlloc(c.querySelector('#viz-alloc')); vizStrat(c.querySelector('#viz-strat'));
      vizBalance(c.querySelector('#viz-balance')); vizSpill(c.querySelector('#viz-spill')); vizMissing(c.querySelector('#viz-missing'));
      wireJumps(c);
    },
  };
})();
