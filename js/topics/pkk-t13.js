/* PKK · 13. tétel: a működési kockázat bemutatása, a működési kockázatra képzendő tőke számításának lehetőségei
   a Bázel II-ben, a fejlett módszer alkalmazásának feltételei, az AMA modell, szabályozói változások.
   Források: PKK szóbeli tételsor (2024), PKK 12. előadás (Bázel III/CRR3 változások: a működési kockázat új
   számítási módszere, „extrém működési kockázati eseményeket nem lehet modellezni”), Hull: Risk Management and
   Financial Institutions, 20. fejezet (definíció, 7 eseménytípus, gyakoriság és súlyosság, 20.1. ábra: λ = 3,
   lognormális súlyosság, belső és külső adatok, Shih et al. skálázás, forgatókönyvek, SMA, KRI-k, biztosítás,
   hatványtörvény) és 25.9. szakasz (Bázel II: alapmutató, sztenderd és fejlett mérési módszer). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normInv, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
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
  function poisson(g, lam) { if (lam > 30) return Math.max(0, Math.round(lam + Math.sqrt(lam) * normal(g))); const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= g(); } while (p > L); return k - 1; }

  // Bázel II üzletágak és béták (sztenderd módszer), példabank bruttó jövedelme (millió euró, 3 év)
  const BL = [
    ['Vállalati pénzügyek', 0.18, [40, 45, 50]], ['Kereskedés és értékesítés', 0.18, [120, -60, 90]], ['Lakossági banki tevékenység', 0.12, [300, 320, 340]],
    ['Kereskedelmi banki tevékenység', 0.15, [250, 260, 270]], ['Pénzforgalom és elszámolás', 0.18, [60, 65, 70]], ['Ügynöki szolgáltatások', 0.15, [20, 22, 24]],
    ['Vagyonkezelés', 0.12, [30, 32, 35]], ['Lakossági brókertevékenység', 0.12, [15, 14, 16]]];

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    lda: { w: 900, h: 330, aria: 'Az AMA veszteségeloszlás-módszere',
      nodes: { B: party(115, 45, 'Üzleti környezet, kontrollok', 'KRI-k, BEICF', 'mkt', 210), I: party(115, 125, 'Belső adatok', 'min. 5 év (kezdetben 3)', 'mkt', 190), S: party(115, 205, 'Forgatókönyvek', 'szakértői becslés', 'mkt', 190), X: party(115, 285, 'Külső adatok', 'konzorcium, skálázva', 'mkt', 190),
        Fq: party(430, 85, 'Gyakoriság', 'Poisson(λ) cellánként', 'bank', 200), Sv: party(430, 205, 'Súlyosság', 'lognormális, vastag farok', 'bank', 200),
        M: party(700, 145, 'Monte Carlo', 'éves összveszteség', 'me', 170), K: party(700, 270, 'Tőke', '99,9% − EL, −biztosítás', 'ccp', 190) },
      edges: [{ from: 'I', to: 'Fq', color: 'c1' }, { from: 'I', to: 'Sv', color: 'c1' }, { from: 'X', to: 'Sv', color: 'c1' }, { from: 'S', to: 'Sv', color: 'c1' }, { from: 'S', to: 'Fq', color: 'c1' }, { from: 'B', to: 'Fq', color: 'c4', dash: '5 4' },
        { from: 'Fq', to: 'M', color: 'c3' }, { from: 'Sv', to: 'M', color: 'c3' }, { from: 'M', to: 'K', color: 'c2' }],
      caption: 'A fejlett mérési módszer (AMA) legelterjedtebb formája, a veszteségeloszlás-módszer (LDA). A négy kötelező adatforrásból (belső és külső veszteségadatok, forgatókönyv-elemzés, üzleti környezet és belső kontrollok) üzletág × eseménytípus cellánként becsülik a veszteségek gyakoriságát és súlyosságát, Monte Carlo szimulációval előállítják az éves összveszteség eloszlását, és ennek 99,9%-os percentilisét veszik.' },
    ins: { w: 900, h: 240, aria: 'Működési kockázat biztosítása',
      nodes: { Bk: party(200, 120, 'Bank', 'biztosított', 'bank', 180), In: party(700, 120, 'Biztosító', 'kockázatvállaló', 'mkt', 180) },
      edges: [{ from: 'Bk', to: 'In', label: 'díj (évente)', color: 'c2', lane: -1 }, { from: 'In', to: 'Bk', label: 'kártérítés: c · (L − önrészesedés), legfeljebb a limit', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 225, text: 'erkölcsi kockázat → önrészesedés, együttbiztosítás, limit; kontraszelekció → egyedi díj, ellenőrzés' }],
      caption: 'Sok működési kockázat biztosítható (tűz, rablás, csalás, sőt a szélhámos kereskedő is). A biztosító két problémával küzd: az erkölcsi kockázattal (a biztosított bank lazábban védekezik) és a kontraszelekcióval (a rosszabb kontrollú bankok vesznek inkább biztosítást). Ezért van önrészesedés, együttbiztosítás és felső limit, és ezért ellenőrzi a biztosító a bank kontrolljait.' },
    lod: { w: 900, h: 280, aria: 'A három védelmi vonal',
      nodes: { Bd: party(450, 40, 'Igazgatóság, vezetés', 'kockázati étvágy, jóváhagyás', 'ccp', 250), L1: party(130, 170, '1. vonal: üzletágak', 'kockázatgazdák, kontrollok', 'bank', 220),
        L2: party(450, 170, '2. vonal: kockázatkezelés', 'KRI, RCSA, tőke, compliance', 'me', 240), L3: party(770, 170, '3. vonal: belső ellenőrzés', 'független felülvizsgálat', 'mkt', 220), Ex: party(450, 255, 'Külső könyvvizsgáló, felügyelet', '', 'mkt', 280) },
      edges: [{ from: 'L1', to: 'Bd', color: 'c1' }, { from: 'L2', to: 'Bd', color: 'c3' }, { from: 'L3', to: 'Bd', color: 'c4' }, { from: 'L2', to: 'L1', label: 'módszertan', color: 'c3', side: 1 }, { from: 'L3', to: 'L2', label: 'audit', color: 'c4', side: 1 }, { from: 'Ex', to: 'L2', color: 'muted', dash: '4 4' }],
      caption: 'A működési kockázat kezelésének szervezeti kerete a „három védelmi vonal” (a Bázeli Bizottság 2021-es elvei is erre épülnek). Az üzletágak felelnek a saját kockázataikért és kontrolljaikért; a független kockázatkezelési funkció adja a módszertant (adatgyűjtés, önértékelés, KRI-k, tőkeszámítás) és felügyeli az első vonalat; a belső ellenőrzés mindkettőt vizsgálja. Az AMA engedélyének is feltétele ez a felépítés.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 13. tétel</p>
  <h1>Működési kockázat: Bázel II tőkemódszerek, AMA és az új sztenderd módszer</h1>
  <p class="hero-lead">A csalás, a rendszerhiba, a rossz folyamat vagy egy tűz is pénzbe kerül, és a bankok legnagyobb veszteségei közül sok ilyen volt. A működési kockázatot nehéz mérni, mert ritka, de óriási eseményekből áll. A tétel bemutatja a definíciót és a kategóriákat, a Bázel II három tőkemódszerét (alapmutató, sztenderd, fejlett), az AMA veszteségeloszlás-modelljét a feltételeivel együtt, és a szabályozás változását az új sztenderd módszerig.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{K_{\text{BIA}}} = \alpha\cdot\overline{\text{GI}}, \qquad K_{\text{TSA}} = \frac{1}{3}\sum_{\text{év}}\max\Big(\sum_{j} \beta_j\,\text{GI}_j,\ 0\Big), \qquad \htmlClass{c-prem}{K_{\text{AMA}}} = \text{VaR}_{99{,}9\%}(L) - \text{EL}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>egyszerű: a bruttó jövedelem 15%-a</span><span><i class="c-prem-bg"></i>fejlett: az éves veszteség 99,9%-os percentilise</span></div>
  </div>
  <ol class="story">
    <li><a href="#t13-def"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><rect x="10" y="10" width="14" height="14"/><rect x="28" y="10" width="14" height="14"/><rect x="46" y="28" width="14" height="14"/><rect x="64" y="46" width="14" height="14"/></g><rect x="28" y="28" width="14" height="14" fill="var(--hero-accent)"/></svg><b>1. Definíció</b><span>7 eseménytípus</span></a></li>
    <li><a href="#t13-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="16" y="34" width="18" height="22"/><rect x="50" y="24" width="18" height="32"/><rect x="84" y="14" width="18" height="42"/></g></svg><b>2. Bázel II</b><span>BIA, TSA, AMA</span></a></li>
    <li><a href="#t13-lda"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 18 14, 30 10, 44 34 C 58 54, 86 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M96 10 V56" stroke="currentColor" stroke-dasharray="3 3"/></svg><b>3. AMA</b><span>gyakoriság × súlyosság</span></a></li>
    <li><a href="#t13-uj"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L40 44 L80 30 L110 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="40" cy="44" r="3" fill="currentColor"/><circle cx="80" cy="30" r="3" fill="currentColor"/></svg><b>4. Új módszer</b><span>BI, BIC, ILM</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t13-hatter">Elmélet</a><a href="#t13-def">Definíció, kategóriák</a><a href="#t13-bazel">Bázel II módszerek</a><a href="#t13-feltetel">AMA feltételei</a><a href="#t13-lda">Veszteségeloszlás</a>
  <a href="#t13-adat">Adatok, forgatókönyvek</a><a href="#t13-biztositas">Biztosítás</a><a href="#t13-uj">Szabályozói változások</a><a href="#t13-kezeles">Megelőzés</a><a href="#t13-folyamat">Folyamat</a><a href="#t13-hibak">Hibák</a><a href="#t13-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t13-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Működési kockázat</b><i>operational risk</i><p>A Bázeli Bizottság (2001) definíciója: a nem megfelelő vagy hibás belső folyamatokból, emberekből és rendszerekből, illetve külső eseményekből eredő veszteség kockázata. Tartalmazza a jogi kockázatot, de nem tartalmazza a hírnévkockázatot és a stratégiai döntések kockázatát.</p></div>
  <div><b>Bruttó jövedelem</b><i>gross income, GI</i><p>A Bázel II egyszerű módszereinek mérete: nettó kamatbevétel plusz nem kamatjellegű bevételek (díjak, jutalékok, kereskedési eredmény). A bank méretének és tevékenységének durva mérőszáma; Hull szerint a negatív jövedelmű éveket kihagyják.</p></div>
  <div><b>Üzletág és eseménytípus</b><i>business line, event type</i><p>A szabályozás 8 üzletágat (például lakossági banki tevékenység, kereskedés és értékesítés) és 7 eseménytípust (például belső csalás, rendszerhiba) különböztet meg. A kettő 56 cellás mátrixot ad; a veszteségadatokat és a modelleket cellánként kezelik.</p></div>
  <div><b>Gyakoriság és súlyosság</b><i>loss frequency, loss severity</i><p>A gyakorisági eloszlás az egy év alatti veszteségesemények számáé, a súlyossági eloszlás egy esemény veszteségéé, feltéve hogy bekövetkezett. A kettő együtt adja az éves összveszteség eloszlását.</p></div>
  <div><b>Poisson- és lognormális eloszlás</b><i>Poisson, lognormal</i><p>A Poisson-eloszlás független, véletlen időpontú események számáé: várható értéke és szórásnégyzete egyaránt $\lambda$. A lognormális eloszlású változó logaritmusa normális; jobbra ferde, csak pozitív értékű, ezért a veszteség nagyságára jó első közelítés.</p></div>
  <div><b>Várható és nem várt veszteség</b><i>expected / unexpected loss</i><p>A várható veszteség (EL) a veszteségeloszlás átlaga; ezt az üzleti költségek és céltartalékok fedezik. A nem várt veszteség a magas percentilis és az EL különbsége; erre kell tőke.</p></div>
  <div><b>Forgatókönyv-elemzés</b><i>scenario analysis</i><p>Szakértői becslés olyan ritka, súlyos eseményekre, amelyek a bank saját adataiban nem fordultak elő (például egy nagy kibertámadás). A bizottság megbecsüli a gyakoriságot (hányévente egyszer) és a súlyosságot (átlagos és 99%-os veszteség).</p></div>
  <div><b>Kulcs kockázati mutató</b><i>key risk indicator, KRI</i><p>Előre jelző mutató, amely a működési kockázat szintjét követi (például a munkaerő-fluktuáció vagy a sikertelen tranzakciók száma). Az AMA-ban az „üzleti környezet és belső kontrollok” (BEICF) adatforrás része.</p></div>
  <div><b>Kockázati és kontroll-önértékelés</b><i>risk control self-assessment, RCSA</i><p>Az üzletági vezetők maguk azonosítják és értékelik a működési kockázataikat és a kontrolljaikat, kérdőívek és pontozókártyák segítségével.</p></div>
  <div><b>Erkölcsi kockázat és kontraszelekció</b><i>moral hazard, adverse selection</i><p>Erkölcsi kockázat: a biztosítás miatt a biztosított lazábban védekezik. Kontraszelekció: a biztosító nem tudja megkülönböztetni a jó és rossz kockázatokat, és egységes díjnál a rosszak vásárolnak inkább.</p></div>
  <div><b>Hatványtörvény</b><i>power law</i><p>$P(v > x) = Kx^{-\alpha}$ nagy $x$-re: a farok csak polinomiálisan, nem exponenciálisan cseng le. Hull szerint a bankok nagy működési veszteségeire jól illeszkedik; minél kisebb $\alpha$, annál vastagabb a farok (8. és 12. fejezet, szélsőérték-elmélet).</p></div>
</div>

<h3>Egy kis történet</h3>
<p>1999-ben a bankfelügyeletek bejelentették, hogy a működési kockázatra is tőkét kell tartani. Hull szerint egy nagy nemzetközi bank elnök-vezérigazgatója ezt „a legostobább dolognak” nevezte, amit valaha látott. A felügyeletek nem hátráltak meg, mert az előző évtized nagy banki veszteségei közül sok működési kockázati volt: 1995-ben a Barings Bankot egyetlen szingapúri kereskedő, Nick Leeson eltitkolt pozíciói döntötték be. A bejelentés óta is sok példa volt: a Société Générale 2008-as szélhámos kereskedési vesztesége (Jérôme Kerviel fiktív ügyletekkel takarta el a fogadásait), hasonló eset a UBS-nél 2011-ben, a JPMorgan „londoni bálnája” 2012-ben, a BNP Paribas 9 milliárd dolláros (nagyjából egyéves nyereségnyi) büntetése 2014-ben szankciók megsértése miatt.</p>
<p>Hull fontos megjegyzése a SocGen-esetről: a veszteséget a piac mozgása okozta, mégis működési kockázatnak számít, mert csalás és a kontrollok összeomlása állt mögötte. Ha a bank politikája engedte volna a nagy fogadásokat, piaci kockázat lenne. Ha a piac Kerviel javára mozdul, a csalás talán sosem derült volna ki: a működési veszteségek gyakran a piaci mozgásoktól is függenek. A biztosítókhoz hasonlóan a bankok is kis valószínűségű, nagy veszteségekkel néznek szembe; a különbség, hogy egy nagy működési veszteség általában csak egy bankot sújt, ezért a bank nem tudja a következő évben az árait emelni, mint a biztosítók egy hurrikán után.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Nem vállalt, hanem elkerülhetetlen kockázat</strong><p>A hitel- és piaci kockázatot a bank tudatosan vállalja, és sok termékkel fedezheti. A működési kockázat az üzletmenet velejárója; a fő feladat az azonosítás, a megelőzés és a biztosítás.</p></div>
  <div class="tile t2"><strong>Gyakoriság × súlyosság</strong><p>Az éves veszteség sok kis és néhány óriási eseményből áll. A tőkét a ritka, nagy események határozzák meg, ezekről viszont kevés az adat: ezért kellenek külső adatok és forgatókönyvek.</p></div>
  <div class="tile t3"><strong>Egyszerűtől a modellig és vissza</strong><p>A Bázel II a jövedelem-arányos módszerektől a belső modellig (AMA) terjedt; az AMA-k annyira eltértek egymástól, hogy a szabályozó 2017-ben egyetlen új sztenderd módszerre cserélte őket.</p></div>
</div>

<details class="derive"><summary>Levezetés: az összetett Poisson-eloszlás momentumai, a lognormális súlyosság és a tőke</summary>
<p><b>1. Az éves összveszteség.</b> Legyen $n$ a veszteségesemények száma egy évben, Poisson-eloszlású $\lambda$ paraméterrel, és $X_1, X_2, \dots$ az egyes veszteségek, egymástól és $n$-től független, azonos eloszlású változók. Az éves összveszteség $L = X_1 + \dots + X_n$ (összetett Poisson-eloszlás). A teljes várható érték tétele szerint</p>
$$\mathbb{E}[L] = \mathbb{E}\big[\mathbb{E}[L \mid n]\big] = \mathbb{E}[n\,\mathbb{E}X] = \lambda\,\mathbb{E}X$$
<p>a szórásnégyzet pedig a teljes szórásnégyzet tételéből, a Poisson-eloszlás $\text{Var}(n) = \mathbb{E}n = \lambda$ tulajdonságával:</p>
$$\text{Var}(L) = \mathbb{E}[n]\,\text{Var}(X) + \text{Var}(n)\,(\mathbb{E}X)^2 = \lambda\,\mathbb{E}[X^2]$$
<p><b>2. Lognormális súlyosság.</b> Ha $\ln X \sim \mathcal{N}(\mu, \sigma^2)$, akkor $\mathbb{E}X = e^{\mu + \sigma^2/2}$ és $\mathbb{E}[X^2] = e^{2\mu + 2\sigma^2}$. Hull 20.1. ábrájának paramétereivel ($\lambda = 3$, $\mu = 0$, $\sigma = 0{,}4$): $\text{EL} = 3e^{0{,}08} = 3{,}25$ millió dollár, a szórás $\sqrt{3e^{0{,}32}} = 2{,}03$ millió.</p>
<p><b>3. Miért nem elég a normális közelítés?</b> Az összveszteség jobbra ferde; minél nagyobb $\sigma$ (vastagabb farkú súlyosság) és minél kisebb $\lambda$ (ritka események), annál inkább. A 99,9%-os percentilist ezért szimulációval (vagy a biztosítási matematikából ismert Panjer-rekurzióval, gyors Fourier-transzformációval) számolják, nem $\text{EL} + 3{,}09\,\sigma_L$ formában.</p>
<p><b>4. A tőke.</b> Az AMA-ban a tőke az éves összveszteség 99,9%-os percentilise mínusz a várható veszteség, ha a bank igazolja, hogy az EL-t az árazás és a céltartalékok fedezik:</p>
$$K = \text{VaR}_{99{,}9\%}(L) - \text{EL}$$
<p><b>5. Cellák összegzése.</b> Az 56 cella percentiliseit a szabályozó alapesetben összeadja (ez tökéletes korrelációnak felel meg). Kisebb, a diverzifikációt figyelembe vevő tőkét csak igazolt korrelációs feltevésekkel lehet használni. Hull megfigyelése: összegzéskor a legvastagabb farkú (legkisebb $\alpha$ hatványkitevőjű) eloszlás uralja a szélső farkat, így a teljes 99,9%-os percentilishez néha elég egy-két cellát pontosan modellezni.</p>
</details>

<h3>A mérés feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A gyakoriság és a súlyosság független.</b> Így a kettő külön becsülhető (a gyakoriság a belső adatokból, a súlyosság a külső adatokkal kiegészítve), és a szimuláció egyszerű. Valójában rossz időszakokban több és nagyobb veszteség is lehet egyszerre (például egy válságban a csalások és a peres ügyek is szaporodnak).</p>
<p><b>2. Az események Poisson-folyamat szerint, egymástól függetlenül következnek be.</b> Ettől elég egyetlen paraméter, $\lambda$, amely egyszerűen az évenkénti átlagos eseményszám (Hull: 10 év alatt 12 esemény, $\lambda = 1{,}2$). Ha a szórásnégyzet nagyobb az átlagnál (az események csoportosulnak), negatív binomiális, ha kisebb, binomiális eloszlás illik jobban.</p>
<p><b>3. Az egyes veszteségek azonos eloszlásúak, és az eloszlás (lognormális vagy hatványfarkú) ismert alakú.</b> Csak így lehet kevés adatból is becsülni a szélső percentiliseket. Ha a valódi farok vastagabb a lognormálisnál, a tőke alulbecsült lesz; ezért használnak a nagy veszteségekre szélsőérték-elméletet.</p>
<p><b>4. A működési kockázati környezet lassan változik.</b> Ezért használhatók a több éves (akár 10 éves) adatok, és ezért nem kell a forgatókönyveket olyan gyakran frissíteni, mint a piaci forgatókönyveket. Egy új rendszer, termék vagy felvásárlás viszont hirtelen megváltoztathatja a kockázatot.</p>
<p><b>5. A külső adatok a bank méretéhez skálázhatók.</b> Ettől lehet a más bankoknál történt veszteségeket a saját adatokhoz adni. A skálázás nem lineáris (Shih és társai: a veszteség a bevétel 0,23-adik hatványával nő), és a nyilvános adatok torzítottak, mert csak a nagy veszteségek kerülnek az újságba.</p>
<p><b>6. Az egyszerű módszereknél a bruttó jövedelem arányos a működési kockázattal.</b> Ez teszi lehetővé, hogy modell nélkül, egyetlen szorzóval számoljanak. A gyenge pont: egy rosszabb kontrollú, de ugyanakkora bevételű bank ugyanannyi tőkét tart, és a bevétel visszaesése (például válságban) csökkenti a tőkét, holott a kockázat nem csökkent.</p>
</div>
</section>

<section class="sec" id="t13-def">
<h2><span class="num">1</span>A működési kockázat definíciója és kategóriái</h2>
<p>Hull több lehetséges definíciót végiggondol. „Minden, ami nem piaci és nem hitelkockázat”: túl tág, mert benne lenne az új piacokra lépés, a termékfejlesztés és a gazdasági környezet kockázata is. „A műveletekből (tranzakciófeldolgozás, fizetések) eredő kockázat”: túl szűk, mert kimaradna a szélhámos kereskedő. „Minden belső kockázat” (amit a cég maga irányít: kit vesz fel, milyen rendszert épít, milyen kontrollokat tart): ez már a csalást is tartalmazza. A szabályozók ennél is tovább mennek, és a külső eseményeket (természeti katasztrófák, politikai és szabályozói kockázat, biztonsági incidensek) is ide sorolják: ez a bázeli definíció.</p>
<table class="t"><tr><th>Eseménytípus</th><th>Példák (Hull)</th></tr>
<tr><td>1. Belső csalás</td><td>szándékosan hamis pozíciójelentés, alkalmazotti lopás, bennfentes kereskedés saját számlára, szélhámos kereskedés</td></tr>
<tr><td>2. Külső csalás</td><td>rablás, hamisítás, csekkcsalás, számítógépes betörés okozta kár</td></tr>
<tr><td>3. Munkáltatói gyakorlat és munkahelyi biztonság</td><td>munkavállalói kártérítés, egészségvédelmi szabályok megsértése, diszkriminációs perek, egy ügyfél elesik a fiókban</td></tr>
<tr><td>4. Ügyfelek, termékek és üzleti gyakorlat</td><td>bizalmi kötelesség megszegése, ügyféladatokkal való visszaélés, pénzmosás, nem engedélyezett termékek értékesítése</td></tr>
<tr><td>5. Tárgyi eszközökben keletkezett kár</td><td>terrorizmus, vandalizmus, földrengés, tűz, árvíz</td></tr>
<tr><td>6. Üzletmenet megszakadása és rendszerhibák</td><td>hardver- és szoftverhiba, távközlési zavar, áramkimaradás</td></tr>
<tr><td>7. Végrehajtás, teljesítés és folyamatkezelés</td><td>adatbeviteli hiba, biztosítékkezelési hiba, hiányos jogi dokumentáció, szállítói vita</td></tr></table>
<p>A működési kockázat gyakran összefonódik a hitel- és piaci kockázattal: egy hiányos hitelszerződés csak akkor okoz veszteséget, ha az adós csődbe megy; egy limitet túllépő és a pozícióit eltitkoló kereskedő csak akkor, ha a piac ellene mozdul. Egyre fontosabb a <b>kiberkockázat</b>: Hull szerint a támadások egyre kifinomultabbak, a bankok egyre több internetes csatornát használnak, és a bankrabló Willie Sutton szavaival a bankokat azért támadják, mert „ott van a pénz”. Az amerikai OCC vezetője 2012-ben a működési kockázatot a hitelkockázatnál is fontosabbnak nevezte.</p>
</section>

<section class="sec" id="t13-bazel">
<h2><span class="num">2</span>A tőkekövetelmény számítása a Bázel II-ben</h2>
<p>A Bázel II (az EU-ban a CRR 2025 előtti szövege) három, egyre kifinomultabb módszert engedett. A bank a fejlettségének megfelelőt választhatta; az egyszerűbbről a fejlettebbre lépéshez feltételeket kellett teljesíteni, visszalépni csak a felügyelet engedélyével lehetett.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Alapmutató-módszer (BIA)</span>$$K_{\text{BIA}} = \alpha\cdot\frac{1}{n}\sum_{t=1}^{3}\max(\text{GI}_t, 0), \quad \alpha = 15\%$$<p>Az elmúlt három év pozitív bruttó jövedelmének átlaga szorozva 15%-kal; $n$ a pozitív jövedelmű évek száma. Nincs belépési feltétel.</p></div>
  <div class="fcard"><span class="flabel">Sztenderd módszer (TSA)</span>$$K_{\text{TSA}} = \frac{1}{3}\sum_{t=1}^{3}\max\Big(\sum_{j=1}^{8}\beta_j\,\text{GI}_{j,t},\ 0\Big)$$<p>Üzletáganként más szorzó (12%, 15% vagy 18%). Egy évben az egyik üzletág negatív jövedelme csökkentheti a többiek tőkéjét, de egy év összege nem lehet negatív.</p></div>
  <div class="fcard"><span class="flabel">Fejlett mérési módszer (AMA)</span>$$K_{\text{AMA}} = \text{VaR}_{99{,}9\%,\ 1\text{ év}} - \text{EL}$$<p>Belső modell, a hitelkockázati IRB-hez hasonló biztonsági szinten. A biztosítás kockázatcsökkentő hatása legfeljebb a tőke 20%-áig ismerhető el. Felügyeleti engedély kell.</p></div>
</div>
<table class="t"><tr><th>Üzletág</th><th>$\beta$</th><th>Üzletág</th><th>$\beta$</th></tr>
<tr><td>Vállalati pénzügyek</td><td>18%</td><td>Pénzforgalom és elszámolás</td><td>18%</td></tr>
<tr><td>Kereskedés és értékesítés</td><td>18%</td><td>Ügynöki szolgáltatások</td><td>15%</td></tr>
<tr><td>Lakossági banki tevékenység</td><td>12%</td><td>Vagyonkezelés</td><td>12%</td></tr>
<tr><td>Kereskedelmi banki tevékenység</td><td>15%</td><td>Lakossági brókertevékenység</td><td>12%</td></tr></table>
<p>Létezett egy <b>alternatív sztenderd módszer</b> (ASA) is: a lakossági és a kereskedelmi banki üzletágban a bruttó jövedelem helyett a hitelállomány 3,5%-át szorozzák a bétával, mert ezekben a magas kamatmarzs (például feltörekvő piacokon) torzítaná a mérést. Az alábbi példabank lakossági súlyú, ezért a sztenderd módszer kevesebb tőkét ad, mint az alapmutató-módszer; ha a kereskedési üzletág nő, a különbség eltűnik.</p>
<div class="viz" id="viz-cap"></div>
</section>

<section class="sec" id="t13-feltetel">
<h2><span class="num">3</span>A fejlettebb módszerek alkalmazásának feltételei</h2>
<p>A <b>sztenderd módszerhez</b> a banknak igazolnia kell, hogy (1) az igazgatóság és a felső vezetés aktívan részt vesz a működési kockázatkezelés felügyeletében, (2) megbízható, a gyakorlatban működő kockázatkezelési rendszere van, (3) elegendő erőforrást fordít rá minden üzletágban és a kontrollfunkciókban, és (4) dokumentált szabályok szerint sorolja a bruttó jövedelmét a 8 üzletágba.</p>
<p>Az <b>AMA-hoz</b> felügyeleti engedély kell, és minőségi és mennyiségi feltételeket is teljesíteni kell.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Minőségi feltételek</span>$$\text{szervezet} + \text{integráció} + \text{ellenőrzés}$$<p>Független működési kockázatkezelési funkció; a mérés beépül a napi kockázatkezelésbe (a tőkét az üzletágakra allokálják, ösztönzőként); rendszeres jelentés a vezetésnek és az igazgatóságnak; dokumentált rendszer; a belső ellenőrzés és a külső könyvvizsgáló rendszeresen felülvizsgálja, a modellt validálják.</p></div>
  <div class="fcard"><span class="flabel">Mennyiségi feltételek</span>$$99{,}9\%,\ 1\text{ év},\ \text{a definícióval összhangban}$$<p>A modellnek a ritka, súlyos eseményeket is meg kell fognia; a várható veszteség csak akkor hagyható el, ha azt az árazás és a céltartalék fedezi; a cellák közti korrelációt igazolni kell, különben a cellák tőkéje összeadódik.</p></div>
  <div class="fcard"><span class="flabel">A négy kötelező adatforrás</span>$$\text{belső} + \text{külső} + \text{forgatókönyv} + \text{BEICF}$$<p>Belső veszteségadat legalább 5 évre (az első alkalmazáskor 3 év elég), külső adatok a ritka, nagy veszteségekre, szakértői forgatókönyvek, és az üzleti környezet és a belső kontrollok tényezői (KRI-k, önértékelés), amelyek előre jelzik a kockázat változását.</p></div>
</div>
<div class="deal" data-deal="lod"></div>
</section>

<section class="sec" id="t13-lda">
<h2><span class="num">4</span>Az AMA veszteségeloszlás-modellje</h2>
<p>Az AMA nem egy konkrét modell, hanem keret: a bank saját modellt használ, ha teljesíti a feltételeket. A legelterjedtebb a <b>veszteségeloszlás-módszer</b> (loss distribution approach, LDA), amelyet Hull is bemutat. Minden üzletág × eseménytípus cellára: (1) a gyakorisági eloszlásból mintavételezzük, hány esemény lesz egy évben ($n$); (2) $n$-szer mintavételezünk a súlyossági eloszlásból ($L_1, \dots, L_n$); (3) összeadjuk őket. Sok ismétlés után megkapjuk az éves összveszteség eloszlását, és meghatározzuk a 99,9%-os percentilisét. Hull 20.1. ábrájának beállítása: évente átlagosan 3 esemény, a veszteség logaritmusa (millió dollárban) 0 átlagú, 0,4 szórású normális.</p>
<div class="deal" data-deal="lda"></div>
<div class="viz" id="viz-lda"></div>
</section>

<section class="sec" id="t13-adat">
<h2><span class="num">5</span>Belső és külső adatok, forgatókönyv-elemzés, hatványtörvény</h2>
<p><b>Belső adatok.</b> Hull szerint a bankok sokáig nem gyűjtötték rendszeresen a működési veszteségeiket (a hitelveszteségeiket sokkal jobban dokumentálták), és a minősítőkhöz hasonló nyilvános adatforrás sincs. A belső adatokat inflációval korrigálni kell.</p>
<p><b>Külső adatok</b> két forrásból jönnek: adatkonzorciumokból (a bankok anonim módon megosztják a veszteségeiket, ahogy a biztosítók régóta teszik) és adatszolgáltatóktól (nyilvános források, például újságcikkek alapján). A külső adat olyan veszteségtípusokra is felhívja a figyelmet, amilyen a banknál még nem fordult elő. A konzorciumi adatot a bank méretéhez kell skálázni; Shih és társai (2000) szerint nem arányosan:</p>
$$\text{becsült veszteség}_A = \text{megfigyelt veszteség}_B\cdot\Big(\frac{\text{bevétel}_A}{\text{bevétel}_B}\Big)^{0{,}23}$$
<p>Hull példája: egy 10 milliárd dollár bevételű bank 8 milliós veszteségét egy 5 milliárdos bankra $8\cdot 0{,}5^{0{,}23} = 6{,}82$ millióra skálázzuk (és nem 4-re). Az adatszolgáltatói adatok torzítottak, mert a nagyobb veszteség nagyobb eséllyel kerül nyilvánosságra; ezeket Hull szerint a <b>relatív</b> súlyosság becslésére érdemes használni. Ha a bank belső csalási súlyossága a vállalati pénzügyekben 50 millió átlag, 30 millió szórás, és a külső adatok szerint a külső csalás átlaga ennek kétszerese, szórása 1,5-szerese, akkor a bank a saját külső csalási súlyosságára $2\cdot 50 = 100$ millió átlagot és $1{,}5\cdot 30 = 45$ millió szórást feltételezhet.</p>
<p><b>Forgatókönyv-elemzés.</b> Egy kockázatkezelőkből és felső vezetőkből álló bizottság forgatókönyvenként megbecsüli a gyakoriságot (Hull kategóriái: ezerévente, százévente, ötvenévente, tízévente, ötévente egyszer, vagyis $\lambda$ = 0,001; 0,01; 0,02; 0,1; 0,2) és a súlyosságot: egy átlagos veszteséget és egy olyan nagy veszteséget, amelyet 99%-os biztonsággal nem lép túl. Erre lognormális eloszlás illeszthető. A szakértői forgatókönyv előnye, hogy olyan veszteségeket is tartalmaz, amelyeket a bank még nem élt át, és a vezetést aktív, kreatív gondolkodásra készteti: gyakran már a megbeszélés során kiderül, hogyan lehetne a valószínűséget vagy a hatást csökkenteni.</p>
<div class="viz" id="viz-scen"></div>
<p><b>Hatványtörvény.</b> De Fontnouvelle és társai (2003) szerint a bankok nagy működési veszteségeire jól illeszkedik a hatványtörvény, $P(v > x) = Kx^{-\alpha}$. A paramétereket (belső és külső adatokból és forgatókönyvekből) maximum likelihood módszerrel becsülik, és a 99,9%-os percentilis ebből már egyszerűen adódik.</p>
</section>

<section class="sec" id="t13-biztositas">
<h2><span class="num">6</span>Biztosítás: erkölcsi kockázat és kontraszelekció</h2>
<div class="deal" data-deal="ins"></div>
<p>A biztosító az <b>erkölcsi kockázatot</b> önrészesedéssel (a veszteség első részét a bank viseli), együttbiztosítással (az önrészesedés feletti rész csak egy hányadát fizeti) és felső limittel kezeli. Hull példája a szélhámos kereskedői biztosítás: egy gátlástalan bank biztosítást köthetne, majd lazán kezelhetné a kereskedési limiteket; ha a kereskedő nyer, a bank jól jár, ha veszít, a biztosító fizet. Ezért az ilyen biztosítók pontosan előírják a limitek kezelését, megtiltják, hogy a kereskedőterem tudjon a biztosításról, és fenntartják a jogot a vizsgálatra. A <b>kontraszelekciót</b> a biztosító úgy kezeli, mint egy autóbiztosító: a szerződés előtt minél többet megtud a bank kontrolljairól és veszteségeiről, eltérő díjat kér, és a díjat a tapasztalat alapján módosítja.</p>
<div class="viz" id="viz-ins"></div>
</section>

<section class="sec" id="t13-uj">
<h2><span class="num">7</span>Szabályozói változások: az új sztenderd módszer</h2>
<p>Hull szerint az AMA-t azért cserélték le, mert a bankok számításai között nagyon kevés volt az összhang. Az előadás a Bázel III véglegesítésének (Bázel IV) indokait sorolja: a belső modellekkel számolt tőkekövetelmények jelentősen eltérnek, ami aláássa a tőkemegfelelési mutatók megbízhatóságát és összehasonlíthatóságát; a sztenderd módszerek nem elég kockázatérzékenyek; és „extrém működési kockázati eseményeket nem lehet modellezni”. A Bázeli Bizottság 2017 decemberében véglegesítette az új <b>sztenderd mérési módszert</b> (SMA), amely a három régi módszer helyére lépett (Bázelben 2023-tól; az EU-ban a CRR3 szerint 2025. január 1-jétől).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Üzleti mutató (BI)</span>$$\text{BI} = \text{ILDC} + \text{SC} + \text{FC}$$<p>ILDC: kamat-, lízing- és osztalékkomponens, $\min(|\text{kamatbevétel} - \text{kamatráfordítás}|;\ 2{,}25\%\cdot\text{kamatozó eszközök}) + \text{osztalék}$. SC: szolgáltatási komponens, a díjbevétel és -ráfordítás, illetve az egyéb működési bevétel és ráfordítás nagyobbika. FC: pénzügyi komponens, a kereskedési és a banki könyv nettó eredményének abszolút értéke. Mind háromévi átlag.</p></div>
  <div class="fcard"><span class="flabel">Üzleti mutató komponens (BIC)</span>$$\text{BIC} = 12\%\cdot\text{BI}_{\le 1} + 15\%\cdot\text{BI}_{1\text{–}30} + 18\%\cdot\text{BI}_{>30}$$<p>Sávos (határ-) szorzók milliárd euróban: a nagyobb bank a többlet-BI-je után magasabb arányt fizet, mert a működési kockázat a mérettel több mint arányosan nő.</p></div>
  <div class="fcard"><span class="flabel">Belső veszteségszorzó (ILM)</span>$$\text{ILM} = \ln\Big(e - 1 + \Big(\frac{\text{LC}}{\text{BIC}}\Big)^{0{,}8}\Big), \quad \text{LC} = 15\cdot\overline{\text{veszteség}}_{10\text{ év}}$$<p>Ha $\text{LC} = \text{BIC}$, akkor $\text{ILM} = \ln e = 1$ (átlagos bank). Nagyobb múltbeli veszteség nagyobb tőkét ad. Tőke: kis banknál (BI &lt; 1 milliárd euró) BIC, egyébként $\text{BIC}\cdot\text{ILM}$; az EU a CRR3-ban élt a nemzeti mozgástérrel, és $\text{ILM} = 1$-et ír elő, így a tőke a BIC.</p></div>
</div>
<p>A példabank (az első ábra) új sztenderd módszer szerinti tőkéje is a kalkulátorban látható: a BI-t a bank kamat-, díj- és kereskedési eredményéből számoljuk, a veszteségkomponenst a csúszkával állíthatod. <b>Egyéb változások</b>: a Bázeli Bizottság 2021-ben megújította a működési kockázat megbízható kezelésének elveit, és külön elveket adott ki a működési rezilienciáról (a kritikus szolgáltatások zavar esetén is működjenek); az EU-ban a DORA rendelet (2022/2554, alkalmazandó 2025. január 17-től) egységes digitális működési rezilienciát ír elő az ikt-kockázatokra, a kiberincidensek jelentésére és a külső ikt-szolgáltatók felügyeletére. Az USA-ban a Sarbanes–Oxley-törvény (2002, az Enron-csőd után) az igazgatóságot tette felelőssé a belső kontrollokért: a vezérigazgató és a pénzügyi igazgató igazolja a beszámoló pontosságát, és újramegállapításkor vissza kell fizetniük a bónuszukat.</p>
</section>

<section class="sec" id="t13-kezeles">
<h2><span class="num">8</span>A működési veszteségek megelőzése és a tőke allokálása</h2>
<p>Hull szerint a működési kockázat kezelőjének legfontosabb feladata a megelőzés. Néhány eszköz:</p>
<div class="tiles">
  <div class="tile t1"><strong>Tanulni mások hibáiból</strong><p>Az Allied Irish Bank 700 milliós szélhámos kereskedési vesztesége (2002) után a kockázatkezelők világszerte feltették a kérdést: „Megtörténhet ez nálunk is?” A Hammersmith and Fulham-ügy után (egy londoni kerület önkormányzata 600 spekulatív kamatcserét kötött, majd a bíróság semmisnek mondta ki őket, mert nem volt rá jogköre) minden bank ellenőrizni kezdte a partnerei jogosultságát.</p></div>
  <div class="tile t2"><strong>Ok-okozati kapcsolatok</strong><p>Csökkenti-e a hibákat a háttérirodai munkatársak képzettsége? Csökkenti-e a rendszerhibákat egy új számítógépes rendszer? Statisztikai elemzés (például 12 telephely összevetése) és költség–haszon elemzés.</p></div>
  <div class="tile t3"><strong>RCSA és KRI-k</strong><p>Kulcs kockázati mutatók (Hull): munkaerő-fluktuáció, sikertelen tranzakciók száma, ideiglenes munkatársak aránya, vezetők és beosztottak aránya, betöltetlen pozíciók, és azok aránya, akik az elmúlt 12 hónapban nem vettek ki 10 egymást követő nap szabadságot (a csalások gyakran a kötelező távollét alatt derülnek ki).</p></div>
</div>
<p><b>E-mailek és telefonhívások.</b> Per vagy hatósági vizsgálat esetén a bank minden belső kommunikációt köteles kiadni. Hull tanácsa: e-mail vagy rögzített hívás előtt mindenki gondolja végig, mennyit ártana a munkáltatójának, ha nyilvánosságra kerülne.</p>
<p><b>Tőkeallokáció.</b> A működési kockázati tőkét úgy kell az üzletágakra osztani, hogy ösztönözze a kockázatkezelést: ha egy üzletág bizonyítja, hogy csökkentette egy kockázat gyakoriságát vagy súlyosságát, kevesebb tőkét kap, ami javítja a tőkearányos megtérülését (és a vezető bónuszát). Nem mindig optimális minden kockázatot csökkenteni: ha a csökkentés költsége nagyobb, mint a tőkemegtakarítás haszna, a tőkearányos megtérülés romlik.</p>
</section>

<section class="sec" id="t13-folyamat">
<h2><span class="num">9</span>A működési kockázatkezelés folyamata egy bankban</h2>
<ol class="steps">
  <li><span class="who">Üzletágak, kockázatkezelés</span><b>Azonosítás.</b> Kockázati és kontroll-önértékelés (RCSA), folyamattérképek, új termékek és rendszerek jóváhagyásakor kötelező működési kockázati értékelés.</li>
  <li><span class="who">Minden szervezeti egység</span><b>Veszteségadat-gyűjtés.</b> Minden küszöb feletti eseményt rögzítenek (dátum, összeg, üzletág, eseménytípus, megtérülés, biztosítási kártérítés), a 8 × 7-es mátrixba sorolva.</li>
  <li><span class="who">Kockázatkezelés</span><b>Mérés.</b> KRI-k figyelése küszöbökkel; forgatókönyv-bizottság; tőkeszámítás (régen BIA/TSA/AMA, ma az új sztenderd módszer, a 2. pillérben gyakran saját modellel is).</li>
  <li><span class="who">Üzletágak, vezetés</span><b>Kezelés.</b> Kontrollok erősítése (feladatok szétválasztása, négy szem elve, kötelező szabadság), üzletmenet-folytonossági és katasztrófa-helyreállítási terv, biztosítás, kiszervezés felügyelete.</li>
  <li><span class="who">Kockázatkezelés, igazgatóság</span><b>Jelentés és ösztönzés.</b> Rendszeres jelentés a vezetésnek és az igazgatóságnak, tőkeallokáció az üzletágakra, a kockázati étvágy és a limitek felülvizsgálata.</li>
  <li><span class="who">Belső ellenőrzés, könyvvizsgáló, felügyelet</span><b>Független felülvizsgálat.</b> A keretrendszer és a modellek rendszeres ellenőrzése, validálás, felügyeleti felülvizsgálat (SREP).</li>
</ol>
</section>

<section class="sec" id="t13-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Ami nem hitel- és nem piaci kockázat, az működési kockázat.</b><p class="ok">✓ A bázeli definíció a folyamatokból, emberekből, rendszerekből és külső eseményekből eredő veszteség; a jogi kockázat benne van, a hírnév- és stratégiai kockázat nincs.</p></div>
  <div class="bad"><b>✗ A SocGen-veszteség piaci kockázat volt, hiszen a piac mozgása okozta.</b><p class="ok">✓ Csalás és kontrollhiba állt mögötte, ezért működési kockázati veszteség (Hull).</p></div>
  <div class="bad"><b>✗ A sztenderd módszerben minden üzletág tőkéje külön nem lehet negatív.</b><p class="ok">✓ Egy éven belül az üzletágak béta-súlyozott jövedelme összeadódik, így egy negatív üzletág csökkentheti a többiekét; csak az év összege nem lehet negatív.</p></div>
  <div class="bad"><b>✗ Az AMA egy konkrét képlet.</b><p class="ok">✓ Keretrendszer: a bank saját modellje (jellemzően LDA), amely teljesíti a minőségi és mennyiségi feltételeket (99,9%, 1 év, négy adatforrás).</p></div>
  <div class="bad"><b>✗ A biztosítás tetszőlegesen csökkentheti az AMA-tőkét.</b><p class="ok">✓ Legfeljebb 20%-kal, és csak megfelelő feltételekkel (minősített biztosító, megfelelő futamidő és felmondási feltételek).</p></div>
  <div class="bad"><b>✗ A külső veszteségadat arányosan skálázható a bank méretére.</b><p class="ok">✓ A skálázás nem lineáris (Shih: 0,23-as kitevő), és a nyilvános adatok a nagy veszteségek felé torzítanak.</p></div>
  <div class="bad"><b>✗ Az új sztenderd módszer a bruttó jövedelem 15%-a.</b><p class="ok">✓ Az üzleti mutató (BI) sávos, 12/15/18%-os szorzóval (BIC), Bázelben a múltbeli veszteségekkel korrigálva (ILM); az EU-ban ILM = 1.</p></div>
</div>
</section>

<section class="sec" id="t13-quiz">
<h2><span class="num">11</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy bank bruttó jövedelme az elmúlt három évben 100, −20 és 140 millió. Mennyi az alapmutató-módszer szerinti tőke?</summary>
<div class="ans">A negatív évet kihagyjuk: $0{,}15\cdot(100 + 140)/2 = 18$ millió.</div></details>
<details><summary>Egy évben a kereskedés és értékesítés jövedelme −60, a lakossági banki tevékenységé 320 millió (más üzletág nincs). Mennyi az adott évi TSA-tőketag?</summary>
<div class="ans">$\max(0{,}18\cdot(-60) + 0{,}12\cdot 320,\ 0) = \max(-10{,}8 + 38{,}4,\ 0) = 27{,}6$ millió. A negatív üzletág csökkenti a többiekét.</div></details>
<details><summary>Hull: 10 év alatt 12 veszteségesemény történt. Mennyi λ, és mennyi a valószínűsége, hogy jövőre egyetlen esemény sem lesz?</summary>
<div class="ans">$\lambda = 1{,}2$ évente; $P(0) = e^{-1{,}2} = 30{,}1\%$.</div></details>
<details><summary>λ = 3, a veszteség logaritmusa N(0; 0,4²) millió dollárban. Mennyi a várható éves veszteség?</summary>
<div class="ans">$\text{EL} = \lambda e^{\mu + \sigma^2/2} = 3e^{0{,}08} = 3{,}25$ millió dollár.</div></details>
<details><summary>Egy 10 milliárd bevételű bank 8 millió dolláros veszteséget jelentett. Mekkora veszteségre számítson egy 5 milliárd bevételű bank (Shih et al.)?</summary>
<div class="ans">$8\cdot(5/10)^{0{,}23} = 6{,}82$ millió dollár.</div></details>
<details><summary>Mik az AMA mennyiségi feltételei és a négy kötelező adatforrás?</summary>
<div class="ans">99,9%-os, egyéves percentilis, a definícióval összhangban, a farokesemények megragadása, EL levonása csak fedezettség esetén, igazolt korrelációk; adatok: belső (min. 5 év, kezdetben 3), külső, forgatókönyv-elemzés, üzleti környezet és belső kontrollok (BEICF).</div></details>
<details><summary>Az új sztenderd módszerben BIC = 0,5 milliárd, LC = 1 milliárd euró. Mennyi az ILM?</summary>
<div class="ans">$\text{ILM} = \ln(e - 1 + 2^{0{,}8}) = \ln(1{,}718 + 1{,}741) = \ln 3{,}459 = 1{,}241$. (Ha a BI 1 milliárd euró alatt van, a tőke a BIC; az EU-ban mindig a BIC.)</div></details>
<details><summary>Miért cserélték le az AMA-t?</summary>
<div class="ans">Mert a bankok modelljei között nagyon kevés volt az összhang (azonos kockázatra nagyon eltérő tőke), a tőkemutatók nem voltak összehasonlíthatók, és az extrém működési eseményeket nem lehet megbízhatóan modellezni.</div></details>
<details><summary>Mi az erkölcsi kockázat és a kontraszelekció a működési kockázat biztosításában, és hogyan kezeli a biztosító?</summary>
<div class="ans">Erkölcsi kockázat: a biztosított bank lazábban védekezik (önrészesedés, együttbiztosítás, limit, előírt kontrollok). Kontraszelekció: a rosszabb kontrollú bankok vesznek inkább biztosítást (előzetes vizsgálat, egyedi és tapasztalat alapján módosított díj).</div></details>
</div>
</section>
`;

  // ---------- 2. Tőke: BIA, TSA, új sztenderd módszer ----------
  function vizCap(root) {
    const f = frame(root, 'Működési kockázati tőke egy példabankra: alapmutató, sztenderd és az új sztenderd módszer', 'Saját példabank (millió euró): üzletáganként három év bruttó jövedelme. A kereskedés második éve veszteséges. Az új módszerhez az üzleti mutatót a bank kamat-, díj- és kereskedési eredményéből számoljuk.');
    const sT = slider(f.ctr, { label: 'A kereskedés és értékesítés jövedelmének szorzója', min: 0, max: 4, step: 0.1, value: 1, format: n1 }, upd);
    const sS = slider(f.ctr, { label: 'A bank mérete (szorzó)', min: 0.5, max: 40, step: 0.5, value: 1, format: n1 }, upd);
    const sL = slider(f.ctr, { label: 'Átlagos éves működési veszteség (10 év, millió euró)', min: 0, max: 30, step: 0.5, value: 7, format: n1 }, upd);
    function upd() {
      const kT = sT.value, sz = sS.value, Lv = sL.value * sz;
      const gi = BL.map(([nm, b, g], j) => g.map(x => x * sz * (j === 1 ? kT : 1)));
      const tot = [0, 1, 2].map(t => gi.reduce((a, r) => a + r[t], 0));
      const pos = tot.filter(x => x > 0), bia = pos.length ? 0.15 * pos.reduce((a, b) => a + b, 0) / pos.length : 0;
      const tsaY = [0, 1, 2].map(t => Math.max(gi.reduce((a, r, j) => a + BL[j][1] * r[t], 0), 0)), tsa = tsaY.reduce((a, b) => a + b, 0) / 3;
      // új módszer: BI komponensek (háromévi átlag), millió euró
      const tr = [0, 1, 2].map(t => gi[1][t]), trAvg = tr.reduce((a, b) => a + Math.abs(b), 0) / 3;
      const ILDC = Math.min(560 * sz, 0.0225 * 30000 * sz) + 5 * sz, SC = Math.max(40, 55) * sz + Math.max(260, 90) * sz, FC = 0.5 * trAvg + 10 * sz, BI = ILDC + SC + FC;
      const b = BI / 1000, bic = 1000 * (0.12 * Math.min(b, 1) + 0.15 * Math.max(Math.min(b, 30) - 1, 0) + 0.18 * Math.max(b - 30, 0));
      const LC = 15 * Lv, ilm = Math.log(Math.E - 1 + Math.pow(LC / bic, 0.8)), sma = b < 1 ? bic : bic * ilm;
      const mx = Math.max(bia, tsa, bic, sma);
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Alapmutató (BIA)', bia, mx, n1(bia))}${pbar('Sztenderd (TSA)', tsa, mx, n1(tsa))}${pbar('Új módszer: BIC (EU, ILM = 1)', bic, mx, n1(bic), false, 'mut')}${pbar('Új módszer: BIC · ILM (Bázel)', sma, mx, n1(sma), true, 'neg')}</div>`;
      f.out.innerHTML = `<span>Bruttó jövedelem évente: <b>${tot.map(x => n0(x)).join(' / ')}</b></span><span>BI: <b>${n0(BI)}</b> millió euró</span><span>ILM: <b>${n3(ilm)}</b>${b < 1 ? ' (BI &lt; 1 milliárd: nem alkalmazzák)' : ''}</span>`;
      explain(f.calc, null, [
        ['<b>Alapmutató-módszer</b>: a pozitív évek bruttó jövedelmének átlaga × 15%.', String.raw`K_{\text{BIA}} = 0{,}15\cdot\frac{${pos.map(x => F(x, 1)).join(' + ')}}{${pos.length}} = ${F(bia, 2)}`],
        ['<b>Sztenderd módszer</b>: évente az üzletágak béta-súlyozott jövedelmének összege (legalább 0), majd a három év átlaga.', String.raw`\sum_j \beta_j\,\text{GI}_{j,t}:\ ${tsaY.map(x => F(x, 2)).join(';\\ ')} \quad\Rightarrow\quad K_{\text{TSA}} = ${F(tsa, 2)}`],
        [`<b>Miért kisebb vagy nagyobb a TSA?</b> A példabank jövedelmének nagy része 12–15%-os bétájú lakossági és kereskedelmi banki üzletágból jön, ezért a TSA ${tsa < bia ? 'kisebb' : 'nagyobb'}, mint a BIA. A második évi kereskedési veszteség (\\(0{,}18\\cdot ${F(gi[1][1], 1)} = ${F(0.18 * gi[1][1], 2)}\\)) a TSA-ban csökkenti a többi üzletág tőkéjét.`, null],
        ['<b>Új módszer, üzleti mutató</b>: a kamatkomponens (a 2,25%-os plafonnal), a szolgáltatási és a pénzügyi komponens összege.', String.raw`\text{BI} = ${F(ILDC, 1)} + ${F(SC, 1)} + ${F(FC, 1)} = ${F(BI, 1)}, \qquad \text{BIC} = ${b <= 1 ? String.raw`0{,}12\cdot ${F(BI, 1)}` : String.raw`120 + 0{,}15\cdot(${F(Math.min(BI, 30000), 0)} - 1000)${b > 30 ? String.raw` + 0{,}18\cdot(${F(BI - 30000, 0)})` : ''}`} = ${F(bic, 2)}`],
        ['<b>Veszteségkomponens és ILM</b>: a 10 éves átlagos veszteség 15-szöröse a BIC-hez mérve.', String.raw`\text{LC} = 15\cdot ${F(Lv, 2)} = ${F(LC, 1)}, \qquad \text{ILM} = \ln\Big(e - 1 + \Big(\frac{${F(LC, 1)}}{${F(bic, 1)}}\Big)^{0{,}8}\Big) = ${F(ilm, 3)}`],
        [`Próbáld ki: ha az átlagos veszteség \\(\\text{BIC}/15 = ${F(bic / 15, 2)}\\), akkor ILM = 1. Növeld a bank méretét 1 milliárd euró BI fölé: ekkor a Bázel szerint már a BIC · ILM a tőke, és a BI 1 milliárd feletti része 15%-kal (30 milliárd felett 18%-kal) számít.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Veszteségeloszlás (LDA) ----------
  function vizLDA(root) {
    const f = frame(root, 'Veszteségeloszlás-módszer: gyakoriság × súlyosság → éves összveszteség', 'Felül balra: a gyakoriság (Poisson), jobbra: a súlyosság (lognormális sűrűség). Alul: 40 000 szimulált év összvesztesége, a várható veszteséggel (EL) és a 99,9%-os percentilissel. Hull 20.1. ábra: λ = 3, μ = 0, σ = 0,4 (millió dollár).');
    const sL = slider(f.ctr, { label: 'Évente várható eseményszám λ', min: 0.2, max: 20, step: 0.1, value: 3, format: n1 }, upd);
    const sM = slider(f.ctr, { label: 'A veszteség logaritmusának átlaga μ', min: -1, max: 2, step: 0.1, value: 0, format: n1 }, upd);
    const sS = slider(f.ctr, { label: 'A veszteség logaritmusának szórása σ', min: 0.1, max: 2.2, step: 0.05, value: 0.4, format: n2 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const big = document.createElement('div'); big.className = 'plot'; f.plot.after(big);
    function upd() {
      const lam = sL.value, mu = sM.value, sg = sS.value, g = rng(2013), T = 40000, Ls = new Float64Array(T);
      for (let t = 0; t < T; t++) { const n = poisson(g, lam); let s = 0; for (let i = 0; i < n; i++) s += Math.exp(mu + sg * normal(g)); Ls[t] = s; }
      Ls.sort(); const q = p => Ls[Math.min(T - 1, Math.floor(p * T))], v999 = q(0.999), el = lam * Math.exp(mu + sg * sg / 2), sdL = Math.sqrt(lam * Math.exp(2 * mu + 2 * sg * sg)), p0z = Math.exp(-lam);
      const [a, bq] = f.plot.children, km = Math.max(6, Math.ceil(lam + 4 * Math.sqrt(lam))), pm = []; let pk = Math.exp(-lam); for (let k = 0; k <= km; k++) { pm.push([k, pk]); pk *= lam / (k + 1); }
      draw(a, { width: 380, height: 230, autoFit: false, x: { domain: [-0.6, km + 0.6], label: 'Események száma egy évben', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, Math.max(...pm.map(p => p[1])) * 1.15], label: 'Valószínűség', format: n2 },
        series: pm.map(p => ({ type: 'segment', from: [p[0], 0], to: [p[0], p[1]], color: C1, width: Math.max(3, Math.min(14, 200 / km)) })).concat([{ type: 'points', data: pm, color: C1, r: 0.1, name: 'P(n)' }]), tooltip: p => `${n0(p[0])} esemény: ${p1(p[1])}` });
      const xm = Math.exp(mu + 2.6 * sg), dens = Array.from({ length: 121 }, (_, i) => { const x = 1e-6 + i * xm / 120; return [x, Math.exp(-Math.pow(Math.log(x) - mu, 2) / (2 * sg * sg)) / (x * sg * Math.sqrt(2 * Math.PI))]; });
      draw(bq, { width: 380, height: 230, autoFit: false, x: { domain: [0, xm], label: 'Egy esemény vesztesége (millió)', format: v => n1(v) }, y: { domain: [0, Math.max(...dens.map(d => d[1])) * 1.12], label: 'Sűrűség', format: n2 },
        series: [{ type: 'area', data: dens, color: C3, opacity: 0.25, base: 0 }, { type: 'line', data: dens, color: C3, width: 2.2, name: 'Súlyosság' }], tooltip: p => `${n2(p[0])} millió: ${n3(p[1])}` });
      const hi = Math.max(v999 * 1.12, el * 2), nb = 70, w = hi / nb, h = new Array(nb).fill(0); let z = 0;
      for (let t = 0; t < T; t++) { if (Ls[t] === 0) { z++; continue; } const k = Math.min(nb - 1, Math.floor(Ls[t] / w)); h[k]++; }
      const hd = h.map((c, k) => [(k + 0.5) * w, c / T / w]), ym = Math.max(...hd.map(d => d[1])) * 1.15;
      draw(big, { width: 760, height: 300, autoFit: false, x: { domain: [0, hi], label: 'Éves összveszteség (millió)', format: v => n1(v) }, y: { domain: [0, ym], label: 'Sűrűség (szimulált)', format: n2 },
        legend: [{ label: 'Éves összveszteség', color: C1 }, { label: 'EL', color: C3 }, { label: '99,9%-os percentilis', color: C2 }],
        series: [{ type: 'area', data: hd, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: hd, color: C1, width: 1.8, name: 'Sűrűség' }, { type: 'vline', value: el, color: C3, dash: '6 4' }, { type: 'vline', value: v999, color: C2, dash: '6 4' }],
        tooltip: p => `${n2(p[0])} millió: ${n3(p[1])}` });
      f.out.innerHTML = `<span>EL: <b>${n2(el)}</b></span><span>99,9%-os percentilis: <b>${n2(v999)}</b></span><span>Tőke (VaR − EL): <b>${n2(v999 - el)}</b></span><span>Normális közelítés: ${n2(el + 3.09 * sdL)}</span>`;
      explain(f.calc, null, [
        ['<b>Egy szimulált év</b> (Hull három lépése): az eseményszám a Poisson-eloszlásból, minden eseményhez egy lognormális veszteség, majd az összeg.', String.raw`n \sim \text{Poisson}(${F(lam, 1)}), \qquad L_i = e^{${F(mu, 1)} + ${F(sg, 2)}\,Z_i}, \qquad L = \sum_{i=1}^{n} L_i`],
        ['<b>Várható veszteség és szórás</b> zárt képlettel (összetett Poisson):', String.raw`\text{EL} = \lambda e^{\mu + \sigma^2/2} = ${F(lam, 1)}\cdot e^{${F(mu + sg * sg / 2, 4)}} = ${F(el, 3)}, \qquad \sigma_L = \sqrt{\lambda e^{2\mu + 2\sigma^2}} = ${F(sdL, 3)}`],
        [`<b>A 99,9%-os percentilis</b> a 40 000 rendezett szimulált évből a 39 960. érték. Annak a valószínűsége, hogy egy évben egyáltalán nincs esemény: \\(e^{-\\lambda} = ${F(p0z * 100, 2)}\\%\\).`, String.raw`\text{VaR}_{99{,}9\%} = ${F(v999, 3)}, \qquad K = \text{VaR} - \text{EL} = ${F(v999, 3)} - ${F(el, 3)} = ${F(v999 - el, 3)}`],
        ['<b>Összevetés a normális közelítéssel</b>: a 99,9%-os normális kvantilis 3,09 szórásnyira van az átlagtól.', String.raw`\text{EL} + 3{,}09\,\sigma_L = ${F(el + 3.09 * sdL, 3)} \quad\text{vs.}\quad ${F(v999, 3)}`],
        [`Próbáld ki: növeld σ-t 1,5 fölé, és csökkentsd λ-t 1 alá. A veszteséget néhány ritka, óriási esemény uralja, a normális közelítés ${v999 > el + 3.09 * sdL ? 'itt is alábecsül' : 'itt még közel van'}; a tőke sokszorosa lesz a várható veszteségnek. Ez a működési kockázat tipikus képe.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Forgatókönyv-elemzés ----------
  function vizScen(root) {
    const f = frame(root, 'Forgatókönyv-elemzés: lognormális súlyosság két szakértői becslésből', 'A bizottság megad egy átlagos és egy 99%-os („nagy”) veszteséget, és egy gyakorisági kategóriát. Ebből lognormális súlyosságot illesztünk, és kiszámoljuk annak valószínűségét, hogy az éves veszteség egy adott szintet meghalad (log–log skálán).');
    let lamI = 1; const LAMS = [[0.2, 'ötévente'], [0.1, 'tízévente'], [0.02, 'ötvenévente'], [0.01, 'százévente'], [0.001, 'ezerévente']];
    modeButtons(f, LAMS.map(l => 'Egyszer ' + l[1]), i => { lamI = i; upd(); }, 1);
    const sA = slider(f.ctr, { label: 'Átlagos veszteség (millió)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const sQ = slider(f.ctr, { label: 'A 99%-os veszteség az átlag hányszorosa', min: 1.5, max: 14, step: 0.5, value: 6, format: n1 }, upd);
    function upd() {
      const m = sA.value, r = sQ.value, z = normInv(0.99), lam = LAMS[lamI][0];
      const sg = z - Math.sqrt(z * z - 2 * Math.log(r)), mu = Math.log(m) - sg * sg / 2;
      const ex = x => 1 - Math.exp(-lam * (1 - N((Math.log(x) - mu) / sg)));
      const S = -Math.log(0.999) / lam, var999 = S >= 1 ? 0 : Math.exp(mu + sg * normInv(1 - S));
      const lo = Math.log10(m) - 1.5, hi = Math.log10(m * r) + 1.3, pts = [];
      for (let i = 0; i <= 120; i++) { const lx = lo + (hi - lo) * i / 120, p = ex(Math.pow(10, lx)); if (p > 1e-7) pts.push([lx, Math.log10(p)]); }
      const ylo = Math.max(-6.5, Math.floor(Math.min(...pts.map(p => p[1]))) - 0.2);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'Éves veszteség x (millió, log skála)', format: v => { const y = Math.pow(10, v); return y >= 10 ? n0(y) : y >= 1 ? n1(y) : n2(y); } },
        y: { domain: [ylo, Math.log10(lam) + 0.4], label: 'P(L > x), log', format: v => { const y = Math.pow(10, v) * 100, d = Math.max(0, Math.ceil(-Math.log10(y) - 1e-9)); return y.toFixed(d).replace('.', ',') + '%'; } },
        legend: [{ label: 'Túllépési valószínűség', color: C1 }, { label: '0,1% (99,9%-os szint)', color: C2 }],
        series: [{ type: 'line', data: pts, color: C1, width: 2.6, name: 'P(L > x)' }, { type: 'hline', value: -3, color: C2, dash: '6 4' }].concat(var999 > 0 ? [{ type: 'vline', value: Math.log10(var999), color: C2, dash: '3 3' }, { type: 'points', data: [[Math.log10(var999), -3]], color: C2, r: 5 }] : []),
        tooltip: p => `x = ${n2(Math.pow(10, p[0]))} millió: ${n3(Math.pow(10, p[1]) * 100)}%` });
      f.out.innerHTML = `<span>μ = <b>${n3(mu)}</b>, σ = <b>${n3(sg)}</b></span><span>λ = <b>${String(lam).replace('.', ',')}</b></span><span>99,9%-os éves veszteség: <b>${var999 > 0 ? n1(var999) + ' millió' : '0 (ritkább, mint ezerévente)'}</b></span>`;
      explain(f.calc, null, [
        ['<b>Illesztés</b>: a lognormális átlaga és 99%-os kvantilise adott; a második egyenletből az elsőt kivonva \\(\\sigma\\)-ra másodfokú egyenletet kapunk (a kisebb gyököt vesszük).', String.raw`e^{\mu + \sigma^2/2} = ${F(m, 0)}, \quad e^{\mu + 2{,}326\sigma} = ${F(m * r, 1)} \;\Rightarrow\; \tfrac{\sigma^2}{2} - 2{,}326\sigma + \ln ${F(r, 1)} = 0 \;\Rightarrow\; \sigma = ${F(sg, 4)},\ \mu = ${F(mu, 4)}`],
        ['<b>Éves túllépési valószínűség</b>: az \\(x\\)-nél nagyobb események száma Poisson-eloszlású \\(\\lambda\\,P(X > x)\\) paraméterrel, ritka eseményeknél ez adja az éves összveszteség farkát.', String.raw`P(L > x) \approx 1 - e^{-\lambda\,(1 - N((\ln x - \mu)/\sigma))}`],
        ['<b>99,9%-os szint</b>: ahol a túllépési valószínűség 0,1%.', S >= 1 ? String.raw`\lambda = ${F(lam, 3)} < -\ln 0{,}999 = 0{,}0010 \;\Rightarrow\; \text{a 99,9\%-os éves veszteség } 0` : String.raw`P(X > x) = \frac{-\ln 0{,}999}{${F(lam, 3)}} = ${F(S, 5)} \;\Rightarrow\; x = e^{\mu + \sigma N^{-1}(${F(1 - S, 5)})} = ${F(var999, 2)}`],
        ['<b>Értelmezés</b>: a gyakoribb forgatókönyv a súlyossági eloszlás mélyebb farkát „hozza be” a 99,9%-os szintre, a ritkábbnál (például ötvenévente egyszer) egy kevésbé szélső rész is elég. Ezerévente egyszeri eseménynél az éves 99,9%-os szint éppen a határon van: a tőke nagyon érzékeny a szakértők gyakorisági becslésére. Hull szerint ezért kell a gyakoriságot mindig a bank saját kontrolljaihoz és üzletéhez igazítani.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Biztosítás ----------
  function vizIns(root) {
    const f = frame(root, 'Biztosítás: önrészesedés, együttbiztosítás, limit, és a hatás a 99,9%-os veszteségre', 'Bal: egy esemény vesztesége és megoszlása a bank és a biztosító között. Jobb: az éves összveszteség 99,9%-os percentilise biztosítás nélkül és vele (λ = 2, a veszteség logaritmusa N(1,5; 1,2²), 40 000 szimulált év). Az AMA legfeljebb 20%-os tőkecsökkentést enged.');
    const sD = slider(f.ctr, { label: 'Önrészesedés (millió)', min: 0, max: 30, step: 1, value: 5, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'A biztosító által fizetett hányad', min: 0.5, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    const sM = slider(f.ctr, { label: 'Kártérítési limit (millió)', min: 5, max: 200, step: 5, value: 50, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const D = sD.value, c = sC.value, Lm = sM.value, pay = x => Math.min(c * Math.max(x - D, 0), Lm), xs = Array.from({ length: 101 }, (_, i) => i * 2);
      const [a, b] = f.plot.children;
      draw(a, { width: 380, height: 280, autoFit: false, x: { domain: [0, 200], label: 'Egy esemény vesztesége (millió)', format: n0 }, y: { domain: [0, 210], label: 'Millió', format: n0 },
        legend: [{ label: 'Biztosító fizet', color: C3 }, { label: 'Bank viseli', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1, dash: '3 3', hover: false }, { type: 'line', data: xs.map(x => [x, pay(x)]), color: C3, width: 2.4, name: 'Biztosító' }, { type: 'line', data: xs.map(x => [x, x - pay(x)]), color: C2, width: 2.4, name: 'Bank' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])} millió veszteségből: ${n1(p[1])}` });
      const g = rng(77), T = 40000, gross = new Float64Array(T), net = new Float64Array(T);
      for (let t = 0; t < T; t++) { const n = poisson(g, 2); let s = 0, s2 = 0; for (let i = 0; i < n; i++) { const x = Math.exp(1.5 + 1.2 * normal(g)); s += x; s2 += x - pay(x); } gross[t] = s; net[t] = s2; }
      gross.sort(); net.sort(); const G = gross[Math.floor(0.999 * T)], Nn = net[Math.floor(0.999 * T)], el = 2 * Math.exp(1.5 + 0.72), elN = net.reduce((u, v) => u + v, 0) / T;
      const KG = G - el, KN = Nn - elN, red = Math.min(0.2, Math.max(0, 1 - KN / KG)), KA = KG * (1 - red);
      draw(b, { width: 380, height: 280, autoFit: false, x: { domain: [0, 4], label: '', format: v => ['', 'Bruttó', 'Nettó', 'Elismert', ''][Math.round(v)] || '', ticks: 4 }, y: { domain: [0, KG * 1.2], label: 'Tőke: VaR₉₉,₉ − EL (millió)', format: n0 },
        series: [{ type: 'segment', from: [1, 0], to: [1, KG], color: C2, width: 40 }, { type: 'segment', from: [2, 0], to: [2, Math.max(KN, 0)], color: C3, width: 40 }, { type: 'segment', from: [3, 0], to: [3, KA], color: C1, width: 40 },
          { type: 'points', data: [[1, KG], [2, Math.max(KN, 0)], [3, KA]], color: MUTED, r: 0.1, name: 'Tőke' }], tooltip: p => `${n1(p[1])} millió` });
      f.out.innerHTML = `<span>Tőke biztosítás nélkül: <b>${n1(KG)}</b></span><span>a biztosítás után: <b>${n1(KN)}</b> (−${p0(1 - KN / KG)})</span><span>elismerhető: <b>${n1(KA)}</b> (legfeljebb −20%)</span>`;
      const x0 = 60;
      explain(f.calc, null, [
        [`<b>Egy esemény</b>: például ${x0} millió veszteségnél a biztosító az önrészesedés feletti rész ${p0(c)}-át fizeti, legfeljebb a limitig.`, String.raw`\min\big(${F(c, 2)}\cdot(${x0} - ${D}),\ ${Lm}\big) = ${F(pay(x0), 1)}, \qquad \text{a bank viseli: } ${F(x0 - pay(x0), 1)}`],
        ['<b>Bruttó tőke</b> (biztosítás nélkül) a szimulált éves veszteségekből:', String.raw`\text{VaR}_{99{,}9\%} - \text{EL} = ${F(G, 1)} - ${F(el, 1)} = ${F(KG, 1)}`],
        ['<b>Nettó tőke</b> (a kártérítések levonása után, eseményenként):', String.raw`${F(Nn, 1)} - ${F(elN, 1)} = ${F(KN, 1)} \quad (${F(100 * (1 - KN / KG), 1)}\%\text{-os csökkenés})`],
        [`<b>Elismert hatás</b>: az AMA a biztosítás kockázatcsökkentő hatását legfeljebb 20%-ig engedte elismerni. A limit miatt a legnagyobb (tőkét meghatározó) eseményeknél a bank viseli a limit feletti részt: ${KN / KG > 0.9 ? 'itt ezért a biztosítás alig csökkenti a farkat.' : 'növeld vagy csökkentsd a limitet, és figyeld, mennyire mozdul a 99,9%-os percentilis.'}`, null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t13'] = {
    glossary: {
      defs: {
        K: ['Tőkekövetelmény (K)', 'A működési kockázatra tartandó szavatoló tőke.'], al: ['α (BIA)', 'Az alapmutató-módszer szorzója: 15%.'], GI: ['Bruttó jövedelem (GI)', 'Nettó kamatbevétel + nem kamatjellegű bevételek.'],
        beta: ['β (TSA)', 'Az üzletág szorzója a sztenderd módszerben: 12%, 15% vagy 18%.'], VaR: ['VaR₉₉,₉', 'Az éves összveszteség 99,9%-os percentilise.'], EL: ['EL', 'Várható (éves) veszteség.'],
        L: ['Éves összveszteség (L)', 'Az egy év alatti működési veszteségek összege.'], lam: ['λ', 'Évente várható eseményszám (Poisson-paraméter).'], mu: ['μ', 'A veszteség logaritmusának átlaga.'], sig: ['σ', 'A veszteség logaritmusának szórása.'],
        X: ['X', 'Egy veszteségesemény nagysága (súlyosság).'], n: ['n', 'A veszteségesemények száma egy évben.'], BI: ['BI', 'Üzleti mutató: ILDC + SC + FC.'], BIC: ['BIC', 'Üzleti mutató komponens: a BI sávos, 12/15/18%-os szorzata.'],
        ILM: ['ILM', 'Belső veszteségszorzó: ln(e − 1 + (LC/BIC)^0,8).'], LC: ['LC', 'Veszteségkomponens: a 10 éves átlagos éves veszteség 15-szöröse.'], ILDC: ['ILDC', 'Kamat-, lízing- és osztalékkomponens.'], SC: ['SC', 'Szolgáltatási komponens.'], FC: ['FC', 'Pénzügyi komponens.'],
        Nf: ['N(·), N⁻¹(·)', 'A standard normális eloszlásfüggvény és inverze.'], Z: ['Z', 'Standard normális változó.'], E: ['𝔼', 'Várható érték.'],
      },
      symbols: [
        [String.raw`K_\{\\text\{(?:BIA|TSA|AMA)\}\}|(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\alpha`, 'al'], [String.raw`\\overline\{\\text\{GI\}\}|\\text\{GI\}(?:_\{(?:[^{}]|\{[^{}]*\})*\}|_t)?`, 'GI'], [String.raw`\\beta(?:_j)?`, 'beta'],
        [String.raw`\\text\{VaR\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'VaR'], [String.raw`\\text\{EL\}`, 'EL'], [String.raw`\\lambda`, 'lam'], [String.raw`\\mu`, 'mu'], [String.raw`\\sigma(?:_L)?`, 'sig'],
        [String.raw`\\text\{BIC\}`, 'BIC'], [String.raw`\\text\{BI\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'BI'], [String.raw`\\text\{ILM\}`, 'ILM'], [String.raw`\\text\{LC\}`, 'LC'], [String.raw`\\text\{ILDC\}`, 'ILDC'], [String.raw`\\text\{SC\}`, 'SC'], [String.raw`\\text\{FC\}`, 'FC'],
        [String.raw`(?<![A-Za-z\\{_])L(?:_i)?(?![A-Za-z_])`, 'L'], [String.raw`(?<![A-Za-z\\{_])X(?:_i)?(?![A-Za-z_])`, 'X'], [String.raw`N\^\{-1\}|(?<![A-Za-z\\{_])N(?=\()`, 'Nf'], [String.raw`Z_i`, 'Z'], [String.raw`\\mathbb\{E\}`, 'E'],
      ],
      terms: [
        ['működési kockázat', 'Működési kockázat', 'A nem megfelelő vagy hibás belső folyamatokból, emberekből, rendszerekből vagy külső eseményekből eredő veszteség kockázata.'],
        ['bruttó jövedelem', 'Bruttó jövedelem', 'Nettó kamatbevétel + nem kamatjellegű bevételek.'], ['alapmutató-módszer', 'Alapmutató-módszer (BIA)', 'A tőke a háromévi átlagos pozitív bruttó jövedelem 15%-a.'],
        ['sztenderd módszer', 'Sztenderd módszer (TSA)', 'Üzletáganként eltérő (12/15/18%-os) szorzó a bruttó jövedelemre.'], ['fejlett mérési módszer', 'Fejlett mérési módszer (AMA)', 'Belső modell, 99,9%-os egyéves veszteségpercentilis, felügyeleti engedéllyel.'],
        ['veszteségeloszlás-módszer', 'Veszteségeloszlás-módszer (LDA)', 'Gyakorisági és súlyossági eloszlás kombinálása Monte Carlo szimulációval.'], ['forgatókönyv-elemzés', 'Forgatókönyv-elemzés', 'Szakértői becslés ritka, súlyos eseményekre.'],
        ['kulcs kockázati mutató', 'Kulcs kockázati mutató (KRI)', 'Előre jelző mutató a működési kockázat szintjére.'], ['erkölcsi kockázat', 'Erkölcsi kockázat', 'A biztosítás miatt a biztosított lazábban védekezik.'],
        ['kontraszelekció', 'Kontraszelekció', 'Egységes díjnál a rossz kockázatok vásárolnak inkább biztosítást.'], ['önrészesedés', 'Önrészesedés', 'A veszteségnek az a része, amelyet a biztosított maga visel.'],
        ['együttbiztosítás', 'Együttbiztosítás', 'Az önrészesedés feletti veszteségnek csak egy hányadát fizeti a biztosító.'], ['hatványtörvény', 'Hatványtörvény', 'P(v > x) = K·x^(−α): vastag farkú eloszlás.'],
        ['üzleti mutató', 'Üzleti mutató (BI)', 'Az új sztenderd módszer méretmutatója: ILDC + SC + FC.'], ['szélhámos kereskedő', 'Szélhámos kereskedő', 'Engedély nélküli, eltitkolt pozíciókat felvevő kereskedő (Leeson, Kerviel).'],
        ['DORA', 'DORA', 'Az EU digitális működési rezilienciáról szóló rendelete (2022/2554), 2025. január 17-től.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizCap(c.querySelector('#viz-cap')); vizLDA(c.querySelector('#viz-lda')); vizScen(c.querySelector('#viz-scen')); vizIns(c.querySelector('#viz-ins'));
      wireJumps(c);
    },
  };
})();
