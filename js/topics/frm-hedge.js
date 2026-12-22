/* FRM · 8. fejezet: Fedezés határidős (futures) ügyletekkel
   Forrás: FRM Part 1, Book 3 (Financial Markets and Products), 8. fejezet tematikája és tanulási céljai.
   A magyarázatok saját megfogalmazások, a példák és a számok saját feladatok. */
(function () {
  const { draw, slider, pct, num, rng, normal, wireJumps, frame, explain, fmtTex, pTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const FP = (v, d = 2) => v < 0 ? `(${fmtTex(v, d)})` : fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const grp = (v, sep) => (v < 0 ? '−' : '') + String(Math.abs(Math.round(v))).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
  const gh = v => grp(v, '\u00a0'), gt = v => grp(v, '\\,').replace('−', '-');
  const sg = (v, f) => (v > 0 ? '+' : '') + String(f(v)).replace('-', '−');
  const linspace = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    short: { w: 720, h: 145, aria: 'Short hedge szereplői',
      nodes: { R: party(105, 80, 'Finomító', 'a fizikai olaj vevője', 'mkt', 170), V: party(360, 80, 'Olajtermelő', 'később elad', 'me'), T: party(615, 80, 'Tőzsde', 'short futures', 'bank') },
      edges: [{ from: 'V', to: 'R', label: 'olaj', color: 'muted', lane: 1, dash: '4 4' }, { from: 'R', to: 'V', label: 'piaci ár (S)', color: 'c1', lane: 1 }, { from: 'T', to: 'V', label: '72 − S', color: 'c3' }],
      caption: 'A termelő a piacon az akkori S árat kapja, a tőzsdétől pedig a (72 − S) különbözetet. Összesen: S + (72 − S) = 72 dollár hordónként. Ha S nagyobb 72-nél, a különbözet negatív, vagyis ő fizet a tőzsdének.' },
    long: { w: 720, h: 145, aria: 'Long hedge szereplői',
      nodes: { R: party(105, 80, 'Rézkereskedő', 'a fizikai réz eladója', 'mkt', 170), V: party(360, 80, 'Kábelgyár', 'később vesz', 'me'), T: party(615, 80, 'Tőzsde', 'long futures', 'bank') },
      edges: [{ from: 'R', to: 'V', label: 'réz', color: 'muted', lane: 1, dash: '4 4' }, { from: 'V', to: 'R', label: 'piaci ár (S)', color: 'c2', lane: 1 }, { from: 'T', to: 'V', label: 'S − 4,20', color: 'c3' }],
      caption: 'A gyár a piacon S árat fizet a rézért, a tőzsdétől (S − 4,20) különbözetet kap. A nettó költség: S − (S − 4,20) = 4,20 dollár fontonként.' },
    mg: { w: 720, h: 175, aria: 'Fix áras szállítás és gördített fedezet',
      nodes: { U: party(105, 80, 'Ügyfelek', '10 évre fix ár', 'mkt', 160), V: party(360, 80, 'Szállító cég', '', 'me'), T: party(615, 80, 'Tőzsde', 'long, közeli lejárat', 'bank', 165) },
      edges: [{ from: 'V', to: 'U', label: 'üzemanyag', color: 'muted', lane: 1, dash: '4 4' }, { from: 'U', to: 'V', label: 'fix ár', color: 'c3', lane: 1 }, { from: 'V', to: 'T', label: 'napi letét', color: 'c2' }],
      notes: [{ x: 360, y: 160, text: 'Áreséskor a letét ma esedékes, a fix ár haszna csak évek alatt, havonta folyik be.' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">FRM Part 1 · Pénzügyi piacok és termékek · 8. fejezet</p>
  <h1>Fedezés határidős ügyletekkel</h1>
  <p class="hero-lead">Egy termelő fél az áreséstől, egy felhasználó az áremelkedéstől. A tőzsdei határidős ügylet mindkettőnek segít: a bizonytalan jövőbeli árat egy ma ismert árra cseréli, és csak egy sokkal kisebb kockázatot hagy meg, a báziskockázatot.</p>
  <div class="hero-formula">$$\text{nettó ár} = \htmlClass{c-beta}{F_0} + \htmlClass{c-prem}{b_t}, \qquad N^{*} = \rho\,\frac{\sigma_S}{\sigma_F}\cdot\frac{Q_A}{Q_F}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a kötéskor ismert határidős ár</span><span><i class="c-prem-bg"></i>a bázis záráskor: ez marad bizonytalan</span></div>
  </div>
  <ol class="story">
    <li><a href="#fh-irany"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 52 L110 12" stroke="currentColor" stroke-width="3"/><path d="M10 12 L110 52" stroke="var(--hero-accent)" stroke-width="3"/><path d="M10 32 H110" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/></svg><b>1. Irány</b><span>Short vagy long hedge?</span></a></li>
    <li><a href="#fh-bazis"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 C 35 20, 60 44, 110 30" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8 16 C 35 6, 65 36, 110 30" fill="none" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>2. Bázis</b><span>Ami nem fedezhető le</span></a></li>
    <li><a href="#fh-arany"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M12 10 C 36 72, 72 72, 108 10" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="56" r="5" fill="var(--hero-accent)"/></svg><b>3. Mennyi?</b><span>Optimális fedezeti arány</span></a></li>
    <li><a href="#fh-roll"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="8" y="12" width="40" height="10" rx="3" fill="currentColor"/><rect x="42" y="28" width="40" height="10" rx="3" fill="var(--hero-accent)"/><rect x="76" y="44" width="36" height="10" rx="3" fill="currentColor"/></svg><b>4. Gördítés</b><span>Hosszú kitettség, rövid ügylet</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#fh-hatter">Elmélet</a><a href="#fh-irany">Short és long hedge</a><a href="#fh-miert">Érdemes-e fedezni?</a><a href="#fh-bazis">Báziskockázat</a><a href="#fh-arany">Fedezeti arány</a><a href="#fh-index">Részvényportfólió</a>
  <a href="#fh-roll">Gördítés, készpénzigény</a><a href="#fh-elm">Elméleti mintaválaszok</a><a href="#fh-szam">Kidolgozott feladatok</a><a href="#fh-teszt">Teszt</a><a href="#fh-ossz">Összefoglaló</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy képletváltozóra vagy egy pontozott aláhúzású fogalomra, és megjelenik a definíciója. A vizsga angol nyelvű, ezért a fontos fogalmaknál az angol megfelelő is szerepel.</p>

<section class="sec" id="fh-hatter">
<h2><span class="num">0</span>Elméleti háttér: mit jelent fedezni?</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Kitettség</b><i>exposure</i><p>Az a mennyiség, amelynek az értéke egy piaci ártól függ. Ha egy cég három hónap múlva 500 000 hordó olajat ad el, akkor minden 1 dolláros áresés 500 000 dollárjába kerül. Fedezni csak azt lehet, amit előbb számszerűen megmértünk.</p></div>
  <div><b>Határidős ügylet</b><i>futures contract</i><p>Tőzsdei megállapodás arról, hogy egy szabványos mennyiséget egy későbbi hónapban, a ma rögzített áron adnak-vesznek. A <i>long</i> fél vállalja a vételt (áremelkedésnél nyer), a <i>short</i> fél az eladást (áresésnél nyer). Kötéskor az értéke nulla, csak letétet kell adni.</p></div>
  <div><b>Napi elszámolás</b><i>daily settlement, marking to market</i><p>A tőzsde minden este elszámolja az aznapi árváltozást: a vesztes letétjéről a nyertesére utal. Ezért a futures nyeresége és vesztesége nem a végén, hanem naponta, készpénzben jelenik meg. Ennek a fejezet végén nagy szerepe lesz.</p></div>
  <div><b>Azonnali ár</b><i>spot price</i><p>Az az ár, amelyen az árut most, azonnali szállítással meg lehet venni. A fedező a tényleges adásvételt majdnem mindig az azonnali piacon bonyolítja, a futures ügylet csak pénzügyi kiegészítés mellette.</p></div>
  <div><b>Konvergencia</b><i>convergence</i><p>A szállítási hónapban a határidős ár és az azonnali ár összeér. Ha nem így lenne, az olcsóbbikat megvéve és a drágábbikat eladva kockázat nélkül lehetne keresni. Ez az arbitrázs húzza össze a két árat.</p></div>
  <div><b>Fedezés</b><i>hedging</i><p>Olyan pozíció felvétele, amelynek az eredménye a meglévő kitettséggel ellentétesen mozog. A célja a <b>bizonytalanság csökkentése, nem a nyereség növelése</b>. Ugyanaz a futures kitettség nélkül spekuláció, kitettséggel fedezés.</p></div>
  <div><b>Bázis</b><i>basis</i><p>A fedezni kívánt eszköz azonnali ára mínusz a használt határidős ügylet ára. A könyv végig ezt az előjelet használja. Pénzügyi termékeknél néha fordítva (futures mínusz spot) definiálják, ezért a feladat szövegét mindig nézd meg.</p></div>
  <div><b>Zárás</b><i>closing out</i><p>Az eredetivel ellentétes ügylet megkötése, amellyel a pozíció megszűnik. A futures ügyletek nagy többségét a szállítás előtt lezárják, tényleges szállítás ritkán történik.</p></div>
</div>

<h3>Honnan jön a gondolat?</h3>
<p>A 19. század közepén a chicagói gabonakereskedelem adta az első ösztönzést: a farmer aratáskor alacsony áron adott el, a malom tavasszal drágán vett, és mindkettő szívesen rögzítette volna előre az árat. A Chicago Board of Trade 1848-ban alakult, a szabványosított határidős szerződések az 1860-as években jelentek meg. A korai felfogás szerint a fedező egyszerűen átadja a kockázatot a spekulánsnak, és a két pozíció kioltja egymást.</p>
<p>A 20. században ezt kétszer is finomították. <b>Holbrook Working</b> az 1950-es években azt hangsúlyozta, hogy a fedező valójában nem tünteti el a kockázatot, hanem kicseréli: az árszint kockázata helyett a bázis kockázatát viseli. <b>Leland Johnson</b> (1960) és <b>Jerome Stein</b> (1961) pedig a portfólióelméletet alkalmazta: a fizikai áru és a futures együtt egy kételemű portfólió, és azt a futures-mennyiséget kell választani, amelynél a portfólió varianciája a legkisebb. <b>Louis Ederington</b> 1979-ben ebből vezette be a fedezés hatékonyságának mérőszámát. A fejezet két fő képlete (nettó ár = $F_0 + b_t$, illetve az optimális arány) pontosan ez a két gondolat. <span class="small">(Ez a történeti rész kiegészítés, nem vizsgaanyag.)</span></p>

<h3>A legfontosabb gondolat: két összeg, amelyek kioltják egymást</h3>
<p>A fedezett pozíció mindig két részből áll. Az egyik az eredeti ügylet, amelynek eredménye $S_t$-től függ. A másik a futures, amelynek eredménye $F_0$ és $F_t$ különbsége. A fedezés azért működik, mert $S_t$ és $F_t$ <b>majdnem együtt mozog</b>. A „majdnem” a báziskockázat. Ha a kettő tökéletesen együtt mozogna, minden bizonytalanság eltűnne.</p>
<details class="derive"><summary>Levezetés: miért F₀ + b a nettó ár, eladónál és vevőnél is?</summary>
<p>Az <b>eladó</b> (short hedge) a piacon $S_t$-t kap. A short futures $F_0$-on nyílt, $F_t$-n zárult, az eredménye $F_0 - F_t$. Összesen:</p>
$$S_t + (F_0 - F_t) = F_0 + (S_t - F_t) = F_0 + b_t$$
<p>A <b>vevő</b> (long hedge) a piacon $S_t$-t fizet, a long futures eredménye $F_t - F_0$, ami csökkenti a költségét:</p>
$$S_t - (F_t - F_0) = F_0 + (S_t - F_t) = F_0 + b_t$$
<p>A két végeredmény azonos. A $F_0$-t kötéskor ismerjük, tehát a fedezett ár minden bizonytalansága a $b_t$-ben van: $\operatorname{Var}(\text{nettó ár}) = \operatorname{Var}(b_t)$.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A futures úgy viselkedik, mint egy forward.</b> A képletek nagy részében úgy számolunk, mintha a teljes nyereség vagy veszteség a zárás napján érkezne. A valóságban naponta számolnak el, ezért az összegek kamatozódnak, és közben készpénzigény keletkezik. A hatás rövid fedezésnél kicsi, több évesnél végzetes lehet.</p>
<p><b>2. A fedezendő mennyiség előre ismert.</b> Egy bánya kitermelése vagy egy gazda termése bizonytalan. Ha a termés a vártnál kisebb, a cég túlfedezett, és a felesleges futures már spekuláció.</p>
<p><b>3. A múltbeli kapcsolat a jövőben is érvényes.</b> A korrelációt és a szórásokat múltbeli adatokból becsüljük. Piaci zavarban a két ár kapcsolata meglazulhat, éppen akkor, amikor a fedezetre a legnagyobb szükség volna.</p>
<p><b>4. A kockázat mértéke a variancia.</b> Az optimális arány a varianciát minimalizálja, vagyis a kedvező és a kedvezőtlen eltérést egyformán bünteti. Aki csak a veszteségtől fél, annak az opció jobban megfelelhet.</p>
<p><b>5. A futures piac likvid.</b> Feltesszük, hogy a pozíciót a piaci áron nyitni és zárni lehet. Ezért választunk inkább kissé eltérő alaptermékű vagy rövidebb lejáratú, de élénken forgó szerződést egy tökéletesen illő, de alig kereskedett helyett.</p>
</div>
</section>

<section class="sec" id="fh-irany">
<h2><span class="num">1</span>Short hedge és long hedge</h2>
<p>Az irányt egyetlen kérdés dönti el: <b>mitől fél a cég?</b> Ha az ár esésétől, olyan ügylet kell, amely áresésnél nyer, tehát short futures. Ha az ár emelkedésétől, akkor long futures.</p>
<div class="compare">
  <div><b style="color:var(--accent)">Short hedge: később eladok</b><p>Olyankor kell, ha a cég birtokol egy eszközt, amelyet el fog adni, vagy tudja, hogy a jövőben kap belőle, és el akarja adni. Példák: olajtermelő, gazda, exportőr, aki eurót fog kapni és forintra váltja.</p></div>
  <div><b style="color:var(--accent)">Long hedge: később veszek</b><p>Olyankor kell, ha a cég tudja, hogy a jövőben meg kell vennie valamit. Példák: kábelgyár rézszükséglete, légitársaság üzemanyaga, importőr, akinek dollárban kell fizetnie.</p></div>
</div>
<h3>Short hedge: egy olajtermelő</h3>
<p>Egy termelő három hónap múlva 500 000 hordó olajat ad el. Az azonnali ár 71,20 dollár, a három hónapos futures 72,00 dollár, egy kontraktus 1000 hordóra szól. A cég tehát 500 kontraktust ad el (short).</p>
<div class="deal" data-deal="short"></div>
<table class="t"><tr><th>Olajár 3 hónap múlva</th><th>Bevétel a piacon</th><th>Futures eredménye</th><th>Összesen</th><th>Hordónként</th></tr>
<tr><td>60 $</td><td>30,0 M$</td><td>+6,0 M$</td><td>36,0 M$</td><td><b>72 $</b></td></tr>
<tr><td>72 $</td><td>36,0 M$</td><td>0</td><td>36,0 M$</td><td><b>72 $</b></td></tr>
<tr><td>85 $</td><td>42,5 M$</td><td>−6,5 M$</td><td>36,0 M$</td><td><b>72 $</b></td></tr></table>
<div class="callout"><b>Figyeld meg:</b> a cég nem a mai azonnali árat (71,20) rögzíti, hanem a mai <b>határidős</b> árat (72,00). Ez az egyik leggyakoribb vizsgacsapda.</div>
<h3>Long hedge: egy kábelgyár</h3>
<p>Egy kábelgyárnak két hónap múlva 500 000 font rézre lesz szüksége. A futures ára 4,20 dollár fontonként, egy kontraktus 25 000 font, tehát 20 long kontraktus kell.</p>
<div class="deal" data-deal="long"></div>
<p><b>Miért nem veszi meg a gyár a rezet már ma?</b> Megtehetné, de akkor két hónapig finanszíroznia kell a készletet, és fizetnie kell a raktározást. A futures ehhez képest csak letétet igényel. Ha a futures jóval drágább volna a mai árnál plusz a finanszírozás és raktározás költségénél, bárki arbitrázst csinálhatna: megveszi az árut, elraktározza, és határidőre eladja. Ezért a két megoldás költsége nem szakadhat el tetszőlegesen egymástól.</p>
<div class="viz" id="viz-dir"></div>

<h3>Hogyan zajlik egy fedezés a gyakorlatban?</h3>
<ol class="steps">
  <li><b>A kitettség felmérése</b><span class="who">pénzügyi osztály (treasury)</span><p>Mennyiség, időpont, deviza, minőség. Itt derül ki, hogy a cég kitettsége egyáltalán valódi-e, vagy az eladási ár úgyis követi az alapanyag árát (lásd a <a href="#fh-miert">következő részt</a>).</p></li>
  <li><b>Fedezési politika</b><span class="who">igazgatóság</span><p>Az igazgatóság dönti el, mennyit és milyen eszközzel szabad fedezni, és ezt a részvényesekkel is közli. Enélkül a kincstárnok egyedül viselné a döntés következményeit.</p></li>
  <li><b>A szerződés kiválasztása</b><span class="who">treasury</span><p>Melyik alaptermék mozog a leginkább együtt a kitettséggel, és melyik lejárat az első a fedezés vége után?</p></li>
  <li><b>A darabszám kiszámítása</b><span class="who">treasury, kockázatkezelés</span><p>Az <a href="#fh-arany">optimális fedezeti arány</a> és a kontraktusméret alapján, egészre kerekítve.</p></li>
  <li><b>Letét és kötés</b><span class="who">bróker, elszámolóház</span><p>A cég kezdő letétet helyez el, és megköti az ügyletet. Előre biztosítani kell a hitelkeretet a későbbi letétpótlásokra is.</p></li>
  <li><b>Napi elszámolás</b><span class="who">elszámolóház</span><p>Kedvezőtlen árváltozásnál készpénzt kell befizetni, akkor is, ha a fizikai ügylet nyeresége csak később jön.</p></li>
  <li><b>Zárás</b><span class="who">treasury</span><p>A fizikai adásvétel napján a cég a piacon elad vagy vesz, és ugyanakkor ellentétes ügylettel lezárja a futures pozíciót.</p></li>
</ol>
</section>

<section class="sec" id="fh-miert">
<h2><span class="num">2</span>Érdemes-e egyáltalán fedezni?</h2>
<p>A fedezés mellett szól, hogy a cég a saját szakmájára figyelhet: egy kábelgyár a kábelgyártáshoz ért, nem a rézár előrejelzéséhez. A kiszámíthatóbb eredmény könnyebb tervezést és olcsóbb hitelt jelenthet. Mégis sok cég nem fedez, és erre komoly érvek vannak.</p>
<div class="compare" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr))">
  <div><b>„A részvényes maga is fedezhet.”</b><p>A részvényes sok céget tart, így az olajár esése az egyik papírján veszteség, a másikon nyereség. Ha a kockázatot ő diverzifikálja, a cégnek nem kell fizetnie érte.</p><p class="ok">✓ Ellenérv: a vezetés jobban ismeri a kockázatot, mint a részvényes, és egy kisbefektető kitettsége gyakran egyetlen kontraktusnál is kisebb.</p></div>
  <div><b>„Nincs is valódi kitettség.”</b><p>Ha az iparágban az eladási ár követi az alapanyagárat, a cég árrése magától is stabil. Ilyenkor a fedezés <b>létrehozza</b> a kockázatot, nem megszünteti.</p><p class="ok">✓ Teendő: a teljes eredmény érzékenységét kell mérni, nem csak a beszerzését.</p></div>
  <div><b>„A versenytársak sem fedeznek.”</b><p>Ha mindenki más áremelést hajt végre az alapanyag drágulásakor, a fedezett cég eltér a mezőnytől: néha sokkal jobb, néha sokkal rosszabb árrése lesz.</p><p class="ok">✓ Ez az előző érv iparági változata.</p></div>
  <div><b>„A fedezés veszteséget hozhat.”</b><p>Ha az olajár emelkedik, a termelő a futuresön veszít, miközben a versenytársai örülnek. A kincstárnokot számonkérhetik, pedig jól döntött.</p><p class="ok">✓ Megoldás: előre elfogadott politika, vagy opció, amely biztosításként működik, de díja van.</p></div>
</div>
<h3>Mikor teremt értéket a fedezés?</h3>
<p>Tökéletes piacon, adók és csődköltségek nélkül a fedezés nem növelné a cég értékét, mert a részvényes ugyanezt ingyen megtehetné (ez a Modigliani–Miller-gondolat). A fedezés értéke ezért mindig valamilyen <b>súrlódásból</b> ered. <span class="small">(Kiegészítés a könyv érveihez.)</span></p>
<div class="tiles">
  <div class="tile t1"><b>Csődköltség</b><p>A nagy kilengés növeli a fizetésképtelenség esélyét. A csőd ügyvédi díjakkal, elvesztett ügyfelekkel és kényszereladással jár, a stabil eredmény ezt a várható költséget csökkenti.</p></div>
  <div class="tile t2"><b>Adó</b><p>Ha a nyereség adózik, de a veszteség után nem jár azonnali visszatérítés, az ingadozás növeli a várható adót. Példa: 20%-os adó, az eredmény fele-fele eséllyel +100 vagy −60. A várható adó 10. Fedezve az eredmény biztosan 20, az adó 4.</p></div>
  <div class="tile t3"><b>Beruházás</b><p>Aki rossz évben nem jut hitelhez, a jó beruházásait is elhalasztja. A fedezés a saját forrást éppen a nehéz időszakban védi meg.</p></div>
</div>
<h3>Amikor a fedezés növeli a kockázatot</h3>
<p>Egy ékszergyártó aranyat vesz és ékszert ad el. Tegyük fel, hogy az arany unciánkénti ára 2400 dollár, a cég árrése 300 dollár. Ha az arany drágul, az ékszer ára is emelkedik valamennyit. Jelölje $\theta$, hogy az aranyár változásának mekkora hányada jelenik meg az ékszer árában (<i>pass-through</i>).</p>
$$\text{árrés} = 300 + (\theta - 1 + h)\,(G - 2400)$$
<p>Az árrés akkor független az aranyártól, ha $h = 1 - \theta$. Ha a piac teljesen továbbadja az aranyárat ($\theta = 1$), a helyes fedezeti arány nulla. Mozgasd a csúszkákat:</p>
<div class="viz" id="viz-pass"></div>
</section>

<section class="sec" id="fh-bazis">
<h2><span class="num">3</span>Bázis és báziskockázat</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A bázis</span>$$b_t = S_t - F_t$$<p class="small">$S_t$: a fedezett eszköz azonnali ára, $F_t$: a használt futures ára.</p></div>
  <div class="fcard"><span class="flabel">Nettó ár, eladónál és vevőnél is</span>$$F_0 + b_t$$<p class="small">Az eladó a nagy bázisnak örül (többet kap), a vevő a kicsinek (kevesebbet fizet).</p></div>
  <div class="fcard"><span class="flabel">Két összetevő, ha más az alaptermék</span>$$b_t = \underbrace{(S_t^{*} - F_t)}_{\text{időzítés}} + \underbrace{(S_t - S_t^{*})}_{\text{eltérő termék}}$$<p class="small">$S_t^{*}$ a futures alaptermékének azonnali ára.</p></div>
</div>
<h3>Miből ered a báziskockázat?</h3>
<div class="tiles">
  <div class="tile t1"><b>Eltérő időpont</b><p>A fedezés a szállítási hónap előtt ér véget, amikor a futures és a spot még nem ért össze. A különbség a kamattól, a raktározási költségtől és a készlethiánytól függ, és ezek változnak.</p></div>
  <div class="tile t2"><b>Eltérő termék vagy minőség</b><p>A cég kerozint vesz, de fűtőolaj futuresszel fedez. A két ár hasonlóan mozog, de nem egyformán.</p></div>
  <div class="tile t3"><b>Eltérő helyszín</b><p>A gabona ára Szolnokon és Chicagóban a szállítási költség és a helyi kereslet miatt eltér. A helyi ár a tőzsdeitől függetlenül is elmozdulhat.</p></div>
</div>
<p>A bázis a <b>nyersanyagoknál bizonytalanabb</b>, mint a pénzügyi termékeknél. Egy részvényindexnél vagy devizánál a spot és a futures közti különbséget lényegében a kamatok és az osztalék adják meg, ezért az arbitrázs szorosan tartja. A nyersanyagnál raktározni és szállítani kell, a hiány pedig hirtelen megdrágíthatja az azonnali árut.</p>
<h3>Melyik lejáratot válasszuk?</h3>
<p>A bázis annál kisebb, minél közelebb van a futures lejárata a fedezés végéhez. A szállítási hónapban viszont az ár kiszámíthatatlan lehet, és a long fél kellemetlen meglepetésként fizikai szállítást kaphat. Ebből adódik az ökölszabály: <b>a fedezés vége utáni legkorábbi szállítási hónapot válaszd.</b></p>
<table class="t"><tr><th>Fedezés vége</th><th>Választott lejárat, ha márciusi, májusi, júliusi, szeptemberi és decemberi kontraktus van</th></tr>
<tr><td>december, január, február</td><td><b>március</b></td></tr><tr><td>március, április</td><td><b>május</b></td></tr><tr><td>május, június</td><td><b>július</b></td></tr><tr><td>július, augusztus</td><td><b>szeptember</b></td></tr><tr><td>szeptember, október, november</td><td><b>december</b></td></tr></table>
<div class="viz" id="viz-basis"></div>
</section>

<section class="sec" id="fh-arany">
<h2><span class="num">4</span>Keresztfedezet és az optimális fedezeti arány</h2>
<p>Eddig egységnyi kitettséghez egységnyi futures tartozott. Ez akkor jó, ha a két ár egy az egyben mozog. <b>Keresztfedezetnél</b> (cross hedging) a futures alapterméke más, mint a fedezett eszköz, ezért meg kell kérdezni: <i>ha a futures 1 dollárt mozdul, átlagosan mennyit mozdul a mi eszközünk?</i> Ez egy regressziós meredekség.</p>
$$\Delta S = a + b\,\Delta F + \varepsilon$$
<p>A <b>fedezeti arány</b> ($h$) azt mondja meg, hogy a kitettség egy egységére hány egység futures jut. A legjobb arány éppen a regresszió meredeksége:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Optimális fedezeti arány</span>$$h^{*} = \rho\,\frac{\sigma_S}{\sigma_F}$$<p class="small">A szórások az <b>árváltozások</b> szórásai a fedezés hosszának megfelelő időszakra.</p></div>
  <div class="fcard"><span class="flabel">Kontraktusok száma</span>$$N^{*} = \frac{h^{*}\,Q_A}{Q_F}$$<p class="small">$Q_A$: a kitettség mennyisége, $Q_F$: egy kontraktus mérete. A végén egészre kerekítünk.</p></div>
  <div class="fcard"><span class="flabel">A fedezés hatékonysága</span>$$R^2 = \rho^2$$<p class="small">A varianciának ekkora hányadát tünteti el az optimális fedezet.</p></div>
</div>
<details class="derive" open><summary>Levezetés: a legkisebb varianciájú fedezeti arány</summary>
<p>A fedezett pozíció értékváltozása egységenként $\Delta S - h\,\Delta F$ (short hedge). A varianciája:</p>
$$V(h) = \sigma_S^2 - 2h\,\rho\,\sigma_S\sigma_F + h^2\sigma_F^2$$
<p>Ez $h$-ban egy felfelé nyíló parabola, ezért egyetlen minimuma van. A deriváltat nullává tesszük:</p>
$$V'(h) = -2\rho\,\sigma_S\sigma_F + 2h\,\sigma_F^2 = 0 \quad\Rightarrow\quad h^{*} = \rho\,\frac{\sigma_S}{\sigma_F}$$
<p>Visszahelyettesítve megkapjuk, mennyi kockázat marad, és mekkora hányad tűnt el:</p>
$$V(h^{*}) = \sigma_S^2\,(1 - \rho^2), \qquad 1 - \frac{V(h^{*})}{\sigma_S^2} = \rho^2$$
<p>Mivel a regressziós meredekség $b = \operatorname{Cov}(\Delta S, \Delta F)/\sigma_F^2 = \rho\,\sigma_S/\sigma_F$, az optimális arány valóban a meredekség. Ugyanez a gondolat adja a <a href="#/bnp/capm">CAPM</a> bétáját is.</p>
</details>
<h3>Hogyan olvassuk a képletet?</h3>
<ul>
<li><b>A korreláció adja a hasznosságot.</b> Ha $\rho = 0$, a futures nem mond semmit a mi eszközünkről, ezért $h^{*} = 0$: ne használjuk.</li>
<li><b>A szórások aránya adja a méretet.</b> Ha tökéletes a korreláció, de a mi eszközünk 20%-kal hevesebben mozog, akkor $h^{*} = 1{,}2$, vagyis a kitettségnél több futures kell.</li>
<li><b>A hatékonyság csak a korrelációtól függ.</b> A nagy szórás önmagában nem baj, mert a mérettel ki lehet egyenlíteni. A gyenge kapcsolatot nem lehet.</li>
</ul>
<div class="viz" id="viz-ratio"></div>

<h3>Tailing the hedge: igazítás a napi elszámoláshoz</h3>
<p>Az előző képlet forwardra pontos, ahol minden a végén rendeződik. A futures viszont naponta elszámol, ezért a fedezés valójában <b>egynapos fedezések sorozata</b>. Egy napra a napi hozamok szórásával és korrelációjával érdemes számolni, mert a százalékos ingadozás időben stabilabb, mint a dollárban mért.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Fedezeti arány hozamokból</span>$$\hat h = \hat\rho\,\frac{\hat\sigma_S}{\hat\sigma_F}$$<p class="small">A kalapos jelek a napi <b>százalékos</b> változásokra vonatkoznak.</p></div>
  <div class="fcard"><span class="flabel">Kontraktusok száma</span>$$N^{*} = \hat h\,\frac{V_A}{V_F}$$<p class="small">$V_A = S\,Q_A$ a kitettség értéke, $V_F = F\,Q_F$ egy kontraktus értéke.</p></div>
</div>
<details class="derive"><summary>Levezetés: hogyan lesz a mennyiségből érték?</summary>
<p>Ha a napi hozam szórása $\hat\sigma_S$, akkor a napi árváltozás szórása $S\,\hat\sigma_S$, a futuresé $F\,\hat\sigma_F$. Beírva a korábbi képletbe:</p>
$$N^{*} = \hat\rho\,\frac{S\,\hat\sigma_S}{F\,\hat\sigma_F}\cdot\frac{Q_A}{Q_F} = \hat\rho\,\frac{\hat\sigma_S}{\hat\sigma_F}\cdot\frac{S\,Q_A}{F\,Q_F} = \hat h\,\frac{V_A}{V_F}$$
<p>Elvben a darabszámot naponta igazítani kellene, mert $S$ és $F$ változik, és a mai nyereség a fedezés végéig még kamatozik is (ezért egy diszkontfaktorral szorozni kellene). A gyakorlatban a kezdeti $V_A/V_F$ aránnyal számolnak, és a diszkontálást többnyire elhagyják.</p>
</details>
<div class="box warn"><p><b>Ne keverd a két képletpárt!</b> Az árváltozások szórása a <b>mennyiségek</b> arányával jár együtt ($Q_A/Q_F$), a hozamok szórása az <b>értékek</b> arányával ($V_A/V_F$). Ha a feladat százalékos volatilitást ad, a második kell.</p></div>
</section>

<section class="sec" id="fh-index">
<h2><span class="num">5</span>Részvényportfólió fedezése indexfuturesszel</h2>
<p>A részvényindex-futures egyetlen ügylettel változtatja meg a teljes portfólió piaci érzékenységét. Ez akkor hasznos, ha a befektető <b>rövid időre</b> ki akar szállni a piacról, de nem akarja eladni majd visszavenni a részvényeit, vagy ha <b>jól választ részvényt</b>, de a piac irányáról nincs véleménye: a piacot kifedezi, és csak a részvényei többletteljesítménye marad meg.</p>
<p>Egy jól diverzifikált portfóliónál a hozam szórása nagyjából a béta és a piaci szórás szorzata, a korreláció a piaccal pedig közel 1. Ezért $\hat h = \beta$, és a képlet egyszerű lesz:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Teljes piaci fedezet</span>$$N^{*} = \beta\,\frac{V_A}{V_F}$$<p class="small">Ennyi kontraktust kell eladni, hogy a béta nulla legyen.</p></div>
  <div class="fcard"><span class="flabel">Béta csökkentése $\beta^{*}$-ra</span>$$(\beta - \beta^{*})\,\frac{V_A}{V_F}\ \text{short}$$<p class="small">Védekezésnél, ha $\beta \gt \beta^{*}$.</p></div>
  <div class="fcard"><span class="flabel">Béta növelése $\beta^{*}$-ra</span>$$(\beta^{*} - \beta)\,\frac{V_A}{V_F}\ \text{long}$$<p class="small">Emelkedésre számítva, ha $\beta \lt \beta^{*}$.</p></div>
</div>
<p>Az E-mini S&P 500 kontraktus értéke az indexfutures ára szorozva 50 dollárral, tehát 5000 pontnál $V_F = 250\,000$ dollár.</p>
<div class="callout"><b>Mit hoz egy teljesen kifedezett részvényportfólió?</b> Nagyjából a <b>kockázatmentes hozamot</b>, nem nullát. Ha nincs piaci kockázat, a CAPM szerint nem jár érte prémium sem. Ha valaki tartósan csak ezt akarja, egyszerűbb kincstárjegyet venni.</div>
<div class="viz" id="viz-beta"></div>
</section>

<section class="sec" id="fh-roll">
<h2><span class="num">6</span>Hosszú kitettség: gördítés és készpénzigény</h2>
<p>A legtöbb piacon csak a közeli lejáratok likvidek. Ha a cégnek 18 hónap múlva kell eladnia, de csak féléves kontraktus forog jól, a megoldás a <b>gördítés</b> (<i>stack and roll</i>): rövid futures nyitása, zárás kevéssel a szállítási hónap előtt, új, későbbi kontraktus nyitása, és ez ismétlődik.</p>
<div class="deal"><svg class="dealsvg" viewBox="0 0 720 190" role="img" aria-label="Gördítés három kontraktussal" style="min-width:520px">
  <line x1="60" x2="680" y1="160" y2="160" class="cfl-axis"/>
  <g class="d-node me"><rect x="60" y="20" width="200" height="34" rx="8"/></g><g class="d-node bank"><rect x="262" y="64" width="200" height="34" rx="8"/></g><g class="d-node ccp"><rect x="464" y="108" width="200" height="34" rx="8"/></g>
  <text x="160" y="42" text-anchor="middle" class="d-nl">1. kontraktus</text><text x="362" y="86" text-anchor="middle" class="d-nl">2. kontraktus</text><text x="564" y="130" text-anchor="middle" class="d-nl">3. kontraktus</text>
  <line x1="261" x2="261" y1="14" y2="160" class="cfl-tick"/><line x1="463" x2="463" y1="14" y2="160" class="cfl-tick"/>
  <text x="60" y="180" text-anchor="middle" class="d-ns">ma</text><text x="261" y="180" text-anchor="middle" class="d-ns">6. hónap: gördítés</text><text x="463" y="180" text-anchor="middle" class="d-ns">12. hónap: gördítés</text><text x="655" y="180" text-anchor="middle" class="d-ns">18. hónap: eladás</text></svg>
  <div class="deal-cap">Minden gördítésnél a cég lezárja a régi és megnyitja az új kontraktust. A két ár különbsége előre nem ismert: ez a gördítési kockázat.</div></div>
<p>Ha a cégnek minden hónapban van kitettsége, akkor az összes jövőbeli hónapra egyszerre köt rövid kontraktust (ez a „stack”, a halom), és ezt gördíti tovább, mindig a már teljesített résszel csökkentve.</p>
<details class="derive"><summary>Levezetés: mi rejtőzik a gördített fedezet árában?</summary>
<p>Az $i$-edik kontraktust $F_i^{\text{nyit}}$ áron adjuk el, $F_i^{\text{zár}}$ áron zárjuk. A nettó eladási ár három kontraktusnál:</p>
$$S_t + \sum_{i=1}^{3}\big(F_i^{\text{nyit}} - F_i^{\text{zár}}\big)$$
<p>Átrendezve úgy, hogy az első nyitóár elöl álljon:</p>
$$F_1^{\text{nyit}} + \underbrace{\big(F_2^{\text{nyit}} - F_1^{\text{zár}}\big) + \big(F_3^{\text{nyit}} - F_2^{\text{zár}}\big)}_{\text{gördítések eredménye}} + \underbrace{\big(S_t - F_3^{\text{zár}}\big)}_{\text{záró bázis}}$$
<p>Tehát a bizonytalanság forrása a záró bázis <b>és</b> minden egyes gördítés árkülönbsége. Ha a későbbi kontraktus drágább (<i>contango</i>), a gördítés a short félnek nyereség, a longnak veszteség. Ha olcsóbb (<i>backwardation</i>), fordítva.</p>
</details>
<h3>A készpénz csapdája</h3>
<p>A gördített fedezet papíron tökéletes lehet, mégis csődbe viheti a céget. A futures veszteségét <b>naponta, készpénzben</b> kell fizetni, a fedezett ügylet nyeresége viszont csak később, a szállításkor jelenik meg. A fedezet tehát az <i>értéket</i> védi, nem a <i>likviditást</i>.</p>
<div class="box key"><p><b>Esettanulmány: Metallgesellschaft (1993).</b> A német ipari csoport amerikai leányvállalata 5–10 évre szóló, fix áras üzemanyag-szállítási szerződéseket adott el, és ezeket rövid lejáratú long futuresszel fedezte, folyamatosan gördítve. Amikor az olajár esett, a hosszú szerződések értéke nőtt, a futures viszont azonnali, óriási készpénzkiáramlást okozott. A cég nem tudta (és a tulajdonosok nem akarták) tovább finanszírozni, a pozíciót leépítették, a veszteség meghaladta az 1 milliárd dollárt.</p>
<p><b>Tanulság:</b> a fedezés megkezdése előtt meg kell tervezni, honnan jön a pénz a letétpótlásra a legrosszabb elfogadható árpályán is.</p></div>
<div class="deal" data-deal="mg"></div>
<div class="viz" id="viz-mg"></div>
</section>

<section class="sec" id="fh-elm">
<h2><span class="num">7</span>Elméleti mintaválaszok</h2>
<p>Így érdemes egy elméleti kérdésre felelni: <b>definíció, indoklás, példa, korlát.</b> Először próbáld meg te megfogalmazni, utána nyisd ki a mintaválaszt, és ellenőrizd a kulcselemeket.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">E1</span>Mikor használunk short és mikor long hedge-et? Mondj mindkettőre példát!</div><details><summary>Mintaválasz</summary>
<p>Short hedge akkor kell, ha a cég a jövőben <b>eladni</b> fog egy eszközt, és az ár esésétől tart. Ilyen az olajtermelő vagy az az exportőr, aki devizabevételt vár. A short futures áresésnél nyer, és ez pótolja a kieső bevételt. Long hedge akkor kell, ha a cég a jövőben <b>venni</b> fog, és az áremelkedéstől tart, például egy kábelgyár a réz miatt. Mindkét esetben a kötéskori <b>határidős</b> ár rögzül (a bázistól eltekintve), nem a mai azonnali ár.</p>
<ul class="qa-k"><li>az ügylet iránya a félelem irányából következik</li><li>egy-egy példa</li><li>a futures ár rögzül, nem a spot</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E2</span>„A jó fedezés nyereséget termel.” Igaz ez?</div><details><summary>Mintaválasz</summary>
<p>Nem. A fedezés célja az eredmény <b>ingadozásának csökkentése</b>, nem a növelése. Ha az ár kedvezően alakul, a fedezett cég rosszabbul jár, mint fedezés nélkül, mert a futuresön veszít. Ez nem hiba, hanem a biztonság ára. A fedezést ezért nem a futures-számla eredménye alapján kell megítélni, hanem a két láb együttese és a kötéskor elérhető információ alapján. Mivel a kincstárnokot utólag mégis számonkérhetik, fontos az igazgatóság által előre elfogadott fedezési politika.</p>
<ul class="qa-k"><li>cél: kisebb szórás</li><li>lehet utólagos veszteség</li><li>a két lábat együtt kell értékelni</li><li>szervezeti következmény: írott politika</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E3</span>Érvelj a vállalati fedezés mellett és ellen a részvényesek szempontjából!</div><details><summary>Mintaválasz</summary>
<p><b>Ellene:</b> a részvényes maga is csökkentheti a kockázatot, ráadásul olcsóbban, mert sok céget tarthat egyszerre. Lehet, hogy éppen azért vett bányarészvényt, mert aranyár-kitettséget akar, és a fedezés ezt elveszi tőle. Az is lehet, hogy a cégnek nincs valódi kitettsége, mert az eladási ára követi a költséget.</p>
<p><b>Mellette:</b> a vezetés többet tud a cég kockázatairól, mint a részvényes, és nagyobb méretben, hatékonyabban köt. Egy kisbefektető kitettsége gyakran egy kontraktusnál is kisebb. A stabilabb eredmény csökkenti a pénzügyi nehézségek költségét.</p>
<p><b>Következtetés:</b> nincs egyetemes válasz. A lényeg, hogy a stratégiát az igazgatóság határozza meg, és a részvényesek ismerjék, mert így mindenki az ízlésének megfelelő céget veheti meg.</p>
<ul class="qa-k"><li>diverzifikáció a részvényesnél</li><li>információs előny a vezetésnél</li><li>kontraktusméret</li><li>átláthatóság mint feloldás</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E4</span>Mi a báziskockázat, és milyen forrásai vannak? Miért nagyobb a nyersanyagoknál?</div><details><summary>Mintaválasz</summary>
<p>A bázis a fedezett eszköz azonnali árának és a használt futures árának különbsége. A báziskockázat az a bizonytalanság, hogy a fedezés <b>zárásakor</b> mekkora lesz ez a különbség. Mivel a nettó ár $F_0 + b_t$, és $F_0$ ismert, a fedezett pozíció teljes kockázata a bázisé.</p>
<p>Három forrása van: a zárás a szállítási hónap <b>előtt</b> történik, a futures alapterméke <b>más</b>, mint a fedezett eszköz, és eltérhet a <b>helyszín</b> vagy a minőség. A nyersanyagoknál azért nagyobb, mert ott a kapcsolatot raktározási költség, szállítás és készlethiány is befolyásolja, míg a pénzügyi termékeknél a kamat és a hozam lényegében meghatározza, és az arbitrázs könnyű.</p>
<ul class="qa-k"><li>képlet és előjel</li><li>a zárás időpontja számít</li><li>három forrás</li><li>arbitrázs könnyűsége</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E5</span>Hogyan növelheti a fedezés a kockázatot?</div><details><summary>Mintaválasz</summary>
<p>Úgy, ha a cég rosszul méri fel a kitettségét. Egy ékszergyártó az aranybeszerzését long futuresszel fedezi. Ha azonban az ékszerek ára követi az aranyárat, az árrése magától is stabil. A futures ekkor önálló pozíció: ha az arany olcsóbb lesz, a futuresön veszít, de az ékszert is olcsóbban adja, tehát semmi nem ellensúlyozza a veszteséget. Ugyanez történik túlfedezésnél: ami a valódi kitettség fölött van, az akaratlan spekuláció.</p>
<ul class="qa-k"><li>a teljes eredmény érzékenysége számít</li><li>áthárítás az eladási árba</li><li>túlfedezés = spekuláció</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E6</span>Mit fejez ki az optimális fedezeti arány, és mit a fedezés hatékonysága?</div><details><summary>Mintaválasz</summary>
<p>Az optimális fedezeti arány ($h^{*} = \rho\,\sigma_S/\sigma_F$) a legkisebb varianciájú fedezethez tartozó futures-mennyiség a kitettség egy egységére. Egyben a spot árváltozás regressziós meredeksége a futures árváltozására. A <b>méretet</b> adja meg. A hatékonyság ($R^2 = \rho^2$) azt mutatja, hogy a variancia mekkora hányada tűnik el, vagyis a fedezés <b>minőségét</b>. Lehet a fedezeti arány 1 úgy is, hogy a hatékonyság gyenge: például $\rho = 0{,}5$ és $\sigma_S = 2\sigma_F$ esetén $h^{*} = 1$, de csak a variancia 25%-a tűnik el.</p>
<ul class="qa-k"><li>minimális variancia, regressziós meredekség</li><li>méret és minőség szétválasztása</li><li>ellenpélda</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E7</span>Mi a „tailing the hedge”, és miért van rá szükség?</div><details><summary>Mintaválasz</summary>
<p>A futures naponta elszámol, ezért a fedezés egynapos fedezések láncolata. Az egynapos fedezethez az arányt a napi hozamok szórásából és korrelációjából kell számolni, a darabszámot pedig a kitettség és a kontraktus <b>értékének</b> arányából. Mivel az árak naponta változnak, és a korán elszámolt összegek kamatoznak, elvben a darabszámot folyamatosan igazítani kellene. A gyakorlatban a kezdeti értékarányt használják végig. Forwardnál nincs rá szükség, mert ott nincs napi elszámolás.</p>
<ul class="qa-k"><li>napi elszámolás mint ok</li><li>érték, nem mennyiség</li><li>elmélet és gyakorlat különbsége</li><li>forwardnál nem kell</li></ul></details></div>
<div class="qa"><div class="qa-q"><span class="qa-n">E8</span>Mi a stack and roll, és milyen kockázatokkal jár? Mit tanít a Metallgesellschaft esete?</div><details><summary>Mintaválasz</summary>
<p>A stack and roll hosszú kitettség fedezése egymást követő rövid lejáratú futures ügyletekkel. Azért használják, mert a hosszú lejáratok gyakran nem likvidek. Két fő kockázata van. Az egyik a <b>gördítési kockázat</b>: nem tudjuk előre, mekkora lesz a régi és az új kontraktus árkülönbsége. A másik a <b>likviditási kockázat</b>: a futures veszteségét azonnal fizetni kell, a fedezett ügylet nyeresége csak évek múlva érkezik.</p>
<p>A Metallgesellschaft hosszú, fix áras eladásait rövid long futuresszel fedezte. Az olajár esésekor a letétpótlás akkora volt, hogy a stratégiát fel kellett adni, több mint 1 milliárd dolláros veszteséggel. A tanulság: a fedezet gazdasági értelemben lehet jó, mégis elbukik, ha nincs mögötte finanszírozás.</p>
<ul class="qa-k"><li>miért kell: likviditás hiánya a hosszú lejáraton</li><li>gördítési kockázat</li><li>időzítési eltérés a pénzáramokban</li><li>eset és tanulság</li></ul></details></div>
</div>
</section>

<section class="sec" id="fh-szam">
<h2><span class="num">8</span>Kidolgozott számolási feladatok</h2>
<p>Minden megoldás ugyanazt a négy lépést követi: mit kérdeznek, melyik képlet kell és miért, behelyettesítés, végül mit jelent az eredmény.</p>
<div class="qa-list">
<div class="qa"><div class="qa-q"><span class="qa-n">F1</span><div><b>Long hedge bázissal.</b> Egy amerikai importőrnek novemberben 500 000 eurót kell vennie. Decemberi euró futuresszel fedez, egy kontraktus 125 000 euró. Kötéskor a futures 1,1000, záráskor 1,1350 dollár. Az azonnali árfolyam záráskor 1,1320. Hány kontraktus kell, milyen irányban, és mennyi a nettó árfolyam?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Mit kérdeznek?</b><p>A cég <i>venni</i> fog, az euró drágulásától fél, tehát long hedge.</p>$$N = \frac{500\,000}{125\,000} = 4\ \text{long kontraktus}$$</li>
<li><b>Melyik képlet?</b><p>A zárás a lejárat előtt van, tehát van bázis. A nettó ár $F_0 + b_t$.</p>$$b_t = 1{,}1320 - 1{,}1350 = -0{,}0030$$</li>
<li><b>Behelyettesítés és ellenőrzés</b>$$1{,}1000 + (-0{,}0030) = 1{,}0970$$<p>Hosszabb úton: a piacon fizetett $500\,000 \cdot 1{,}1320 = 566\,000$ dollárból levonjuk a futures $500\,000 \cdot 0{,}0350 = 17\,500$ dolláros nyereségét. Marad $548\,500$ dollár, osztva 500 000-rel ismét $1{,}0970$.</p></li>
<li><b>Értelmezés</b><p>A negatív bázis a <i>vevőnek</i> kedvező: a rögzíteni kívánt 1,1000-nél is olcsóbban jutott euróhoz. Fedezés nélkül 1,1320-at fizetett volna.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F2</span><div><b>Short hedge bázissal.</b> Egy gazda júniusban 100 000 véka búzát ad el, és júliusi futuresszel fedez (egy kontraktus 5000 véka). A futures nyitáskor 6,10, záráskor 5,70 dollár. A helyi azonnali ár záráskor 5,62. Mennyi a teljes nettó bevétel?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Mit kérdeznek?</b><p>Eladás, félelem az áreséstől: $100\,000 / 5000 = 20$ short kontraktus.</p></li>
<li><b>A két láb</b>$$\underbrace{100\,000\cdot 5{,}62}_{\text{piac: }562\,000} + \underbrace{100\,000\cdot(6{,}10 - 5{,}70)}_{\text{futures: }40\,000} = 602\,000\ \$$$</li>
<li><b>Ellenőrzés a bázissal</b>$$b_t = 5{,}62 - 5{,}70 = -0{,}08, \qquad 6{,}10 - 0{,}08 = 6{,}02\ \$/\text{véka}$$</li>
<li><b>Értelmezés</b><p>Az ár esett, a fedezet ezt majdnem teljesen pótolta. A negatív bázis az <i>eladónak</i> kedvezőtlen: vékánként 8 centtel kevesebbet kapott a kezdeti futures árnál. Hasonlítsd össze az F1 feladattal, ahol ugyanilyen előjelű bázis segített.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F3</span><div><b>Keresztfedezet.</b> Egy légitársaság egy hónap múlva 2,1 millió gallon kerozint vesz. Fűtőolaj futuresszel fedez, egy kontraktus 42 000 gallon. A havi árváltozások szórása a kerozinnál 0,040, a futuresnél 0,044 dollár gallononként, a korreláció 0,88. Hány kontraktus kell, és mennyi kockázat marad?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Mit kérdeznek?</b><p>Vétel lesz, tehát long. Más az alaptermék, ezért az optimális arány kell. Az adatok <i>árváltozások</i> szórásai, tehát a mennyiséges képletet használjuk.</p></li>
<li><b>Fedezeti arány</b>$$h^{*} = 0{,}88\cdot\frac{0{,}040}{0{,}044} = 0{,}80$$</li>
<li><b>Darabszám</b>$$N^{*} = \frac{0{,}80\cdot 2\,100\,000}{42\,000} = 40\ \text{long kontraktus}$$</li>
<li><b>A maradék kockázat</b><p>Hatékonyság: $0{,}88^2 = 0{,}774$, vagyis a variancia 77,4%-a eltűnik. A szórás ennél kevésbé csökken, mert gyököt kell vonni:</p>$$0{,}040\cdot\sqrt{1 - 0{,}774} = 0{,}0190\ \$/\text{gallon}$$<p>A teljes mennyiségre a szórás 84 000 dollárról kb. 39 900 dollárra csökken.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F4</span><div><b>Tailing the hedge.</b> Az előző légitársaság most napi adatokkal számol. A kerozin ára 2,50, a futuresé 2,40 dollár gallononként. A napi hozamok szórása 1,8% és 1,9%, a korrelációjuk 0,87. Mennyi az igazított darabszám?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Melyik képlet?</b><p>Az adatok <i>százalékos napi</i> szórások, ezért értékekkel kell számolni.</p></li>
<li><b>Értékek</b>$$V_A = 2{,}50\cdot 2\,100\,000 = 5\,250\,000, \qquad V_F = 2{,}40\cdot 42\,000 = 100\,800$$</li>
<li><b>Arány és darabszám</b>$$\hat h = 0{,}87\cdot\frac{0{,}018}{0{,}019} = 0{,}8242, \qquad N^{*} = 0{,}8242\cdot\frac{5\,250\,000}{100\,800} = 42{,}93 \approx 43$$</li>
<li><b>Értelmezés</b><p>A darabszám eltér az F3-ban kapott 40-től, mert más adatokból (napi, nem havi) becsültünk, és az árszintek is számítanak. A két módszer nagyságrendje ugyanaz, a vizsgán a megadott adatok döntik el, melyik kell.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F5</span><div><b>Béta módosítása.</b> Egy 12 millió dolláros portfólió bétája 1,3. Az indexfutures 5000 ponton áll, a szorzó 50 dollár. Hány kontraktus kell a) a teljes fedezethez, b) a béta 0,6-ra csökkentéséhez, c) 1,6-ra növeléséhez?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Egy kontraktus értéke</b>$$V_F = 50\cdot 5000 = 250\,000, \qquad \frac{V_A}{V_F} = \frac{12\,000\,000}{250\,000} = 48$$</li>
<li><b>a) Teljes fedezet</b>$$1{,}3\cdot 48 = 62{,}4 \approx 62\ \text{short}$$</li>
<li><b>b) és c)</b>$$(1{,}3 - 0{,}6)\cdot 48 = 33{,}6 \approx 34\ \text{short}, \qquad (1{,}6 - 1{,}3)\cdot 48 = 14{,}4 \approx 14\ \text{long}$$</li>
<li><b>Értelmezés</b><p>Egy kontraktus a portfólió bétáját $1/48 \approx 0{,}021$-gyel mozdítja el. Eladni kell, ha csökkenteni, venni, ha növelni akarjuk a piaci kitettséget.</p></li></ol></details></div>

<div class="qa"><div class="qa-q"><span class="qa-n">F6</span><div><b>Gördített fedezet.</b> Egy termelő 18 hónap múlva 20 000 hordó olajat ad el. Három egymást követő kontraktussal fedez (nyitás → zárás): 74,00 → 70,50; 71,20 → 66,00; 66,90 → 68,40 dollár. Az eladáskor az azonnali ár 67,90. Mennyi a nettó ár, és miből áll össze?</div></div><details><summary>Megoldás lépésről lépésre</summary>
<ol class="steps"><li><b>Darabszám és irány</b><p>Eladás: 20 short kontraktus (1000 hordó egyenként), minden szakaszban ugyanennyi.</p></li>
<li><b>A futures eredménye hordónként</b>$$(74{,}00 - 70{,}50) + (71{,}20 - 66{,}00) + (66{,}90 - 68{,}40) = 3{,}50 + 5{,}20 - 1{,}50 = 7{,}20$$</li>
<li><b>Nettó ár</b>$$67{,}90 + 7{,}20 = 75{,}10\ \$/\text{hordó}, \qquad 20\,000\cdot 75{,}10 = 1\,502\,000\ \$$$</li>
<li><b>Miből áll össze?</b>$$\underbrace{74{,}00}_{\text{első futures}} + \underbrace{0{,}70 + 0{,}90}_{\text{két gördítés}} - \underbrace{0{,}50}_{\text{záró bázis}} = 75{,}10$$<p>A két gördítésnél az új kontraktus drágább volt a réginél (contango), és ez a short félnek kedvezett. Ezt azonban kötéskor nem lehetett tudni.</p></li></ol></details></div>
</div>
</section>

<section class="sec" id="fh-teszt">
<h2><span class="num">9</span>Teszt FRM-stílusban</h2>
<p>Az FRM-vizsga feleletválasztós, négy lehetőséggel. Kattints a szerinted jó válaszra, a magyarázat azonnal megjelenik. <span class="small">(Saját kérdések, nem hivatalos vizsgakérdések.)</span></p>
<p class="mcq-score" id="fh-score" aria-live="polite"></p>
<div class="mcq-list">
<div class="mcq" data-ok="1"><p>Egy pékség fél a búza drágulásától, ezért long hedge-et köt. Záráskor a bázis a vártnál nagyobb. Mi a hatása?</p><button>A nettó költség kisebb a vártnál.</button><button>A nettó költség nagyobb a vártnál.</button><button>A bázis a vevőt nem érinti.</button><button>A futures-számla biztosan veszteséges.</button><div class="ans">A nettó költség $F_0 + b_t$, tehát a nagyobb bázis a vevőnek rossz. A futures eredményéről ez önmagában semmit nem mond.</div></div>
<div class="mcq" data-ok="2"><p>A spot árváltozás szórása 0,60, a futuresé 0,50, a korreláció 0,75. Az optimális fedezeti arány:</p><button>0,56</button><button>0,63</button><button>0,90</button><button>1,20</button><div class="ans">$h^{*} = 0{,}75\cdot 0{,}60/0{,}50 = 0{,}90$. A 0,63 a fordított szórásarányból jön, az 1,20 a korreláció elhagyásából, a 0,56 pedig a hatékonyság ($0{,}75^2$).</div></div>
<div class="mcq" data-ok="0"><p>Az előző feladatban a variancia mekkora hányadát tünteti el az optimális fedezet?</p><button>56%</button><button>75%</button><button>87%</button><button>90%</button><div class="ans">A hatékonyság $\rho^2 = 0{,}75^2 = 0{,}5625$.</div></div>
<div class="mcq" data-ok="3"><p>Egy cég október közepén ad el kukoricát. Márciusi, májusi, júliusi, szeptemberi és decemberi kontraktus érhető el. Melyiket válassza?</p><button>Szeptemberi</button><button>Márciusi</button><button>Júliusi</button><button>Decemberi</button><div class="ans">A fedezés vége utáni legkorábbi szállítási hónap a december. A szeptemberi addigra lejár.</div></div>
<div class="mcq" data-ok="1"><p>Egy 8 millió dolláros portfólió bétája 0,9. A befektető 1,4-es bétát szeretne. Egy indexkontraktus értéke 200 000 dollár. Mit tegyen?</p><button>20 kontraktus eladása</button><button>20 kontraktus vétele</button><button>36 kontraktus eladása</button><button>56 kontraktus vétele</button><div class="ans">$(1{,}4 - 0{,}9)\cdot 8\,000\,000/200\,000 = 0{,}5\cdot 40 = 20$. A bétát növelni kell, tehát long.</div></div>
<div class="mcq" data-ok="2"><p>Melyik állítás igaz egy teljesen kifedezett ($\beta = 0$), jól diverzifikált részvényportfólióra?</p><button>A várható hozama nulla.</button><button>A várható hozama a piaci hozam.</button><button>A várható hozama nagyjából a kockázatmentes hozam.</button><button>A hozama biztosan negatív a letét miatt.</button><div class="ans">Piaci kockázat nélkül prémium sem jár, de a befektetett tőke a kockázatmentes hozamot megkeresi.</div></div>
<div class="mcq" data-ok="0"><p>Egy cég hosszú távú fix áras <i>eladásait</i> gördített <i>long</i> futuresszel fedezi. Mikor kerül likviditási bajba?</p><button>Ha az ár gyorsan és nagyot esik.</button><button>Ha az ár gyorsan és nagyot nő.</button><button>Ha az ár nem változik.</button><button>Futuresnél ilyen nem fordulhat elő.</button><div class="ans">Áresésnél a long futures azonnal készpénzt visz el, a fix áras eladás nyeresége viszont csak a későbbi szállításokkor jön be. Ez történt a Metallgesellschaftnál.</div></div>
<div class="mcq" data-ok="3"><p>Melyik helyzetben <b>nem</b> csökkenti a kockázatot az alapanyag long futuresszel való fedezése?</p><button>Az eladási ár 5 évre rögzített.</button><button>Az eladási ár az alapanyagtól független.</button><button>A cég ajánlatot adott egy fix áras munkára, és elnyerte.</button><button>Az eladási ár teljesen követi az alapanyag árát.</button><div class="ans">Teljes áthárításnál az árrés magától stabil, a futures új kockázatot hoz be. A többi esetben a költség változik, a bevétel nem, tehát van mit fedezni.</div></div>
</div>
</section>

<section class="sec" id="fh-ossz">
<h2><span class="num">10</span>Összefoglaló a vizsga előtt</h2>
<h3>Melyik képletet mikor?</h3>
<table class="t"><tr><th>A feladatban ez szerepel</th><th>Képlet</th><th>Figyelj erre</th></tr>
<tr><td>nyitó és záró futures, záró spot</td><td>$F_0 + b_t$</td><td>eladónak és vevőnek ugyanaz a képlet</td></tr>
<tr><td>árváltozások szórása, korreláció</td><td>$h^{*} = \rho\,\sigma_S/\sigma_F$, majd $h^{*} Q_A/Q_F$</td><td>mennyiségek aránya</td></tr>
<tr><td>napi hozamok szórása, árak</td><td>$\hat h = \hat\rho\,\hat\sigma_S/\hat\sigma_F$, majd $\hat h\, V_A/V_F$</td><td>értékek aránya</td></tr>
<tr><td>portfólió bétája, indexfutures</td><td>$(\beta - \beta^{*})\,V_A/V_F$</td><td>pozitív: short, negatív: long</td></tr>
<tr><td>a fedezés hatékonysága</td><td>$\rho^2$</td><td>varianciára, nem szórásra</td></tr></table>
<h3>Gyakori hibák</h3>
<div class="compare">
  <div><b>✗ „A fedezéssel a mai azonnali árat rögzítem.”</b><p class="ok">✓ A mai határidős árat, plusz a záráskori bázist.</p></div>
  <div><b>✗ „A pozitív bázis jó.”</b><p class="ok">✓ Az eladónak jó, a vevőnek rossz.</p></div>
  <div><b>✗ „ρ = 0,9, tehát a kockázat 90%-a eltűnik.”</b><p class="ok">✓ A variancia 81%-a tűnik el, a szórás csak 56%-kal csökken.</p></div>
  <div><b>✗ „A fedezeti arány legfeljebb 1.”</b><p class="ok">✓ Lehet nagyobb is, ha a fedezett eszköz hevesebben mozog, mint a futures.</p></div>
</div>
<h3>Angol szakszavak</h3>
<table class="t"><tr><th>Angolul</th><th>Magyarul</th><th>Egy mondatban</th></tr>
<tr><td>short / long hedge</td><td>eladási / vételi fedezet</td><td>későbbi eladás, illetve vétel védelme</td></tr>
<tr><td>basis risk</td><td>báziskockázat</td><td>a záráskori spot–futures különbség bizonytalansága</td></tr>
<tr><td>cross hedging</td><td>keresztfedezet</td><td>fedezés más alaptermékű futuresszel</td></tr>
<tr><td>hedge ratio</td><td>fedezeti arány</td><td>futures mennyisége a kitettség egységére</td></tr>
<tr><td>hedge effectiveness</td><td>fedezés hatékonysága</td><td>az eltüntetett variancia aránya</td></tr>
<tr><td>tailing the hedge</td><td>igazítás napi elszámoláshoz</td><td>értékarányos darabszám</td></tr>
<tr><td>stack and roll</td><td>halmozás és gördítés</td><td>hosszú kitettség rövid ügyletekkel</td></tr></table>
<h3>Mit kell tudnod? <span class="small">(a fejezet tanulási céljai)</span></h3>
<table class="t"><tr><th>Cél</th><th>Itt találod</th></tr>
<tr><td>Short és long hedge megkülönböztetése, eredményük kiszámítása</td><td><a href="#fh-irany">1. rész</a>, E1, F1, F2</td></tr>
<tr><td>Érvek a fedezés mellett és ellen, hatása a jövedelmezőségre</td><td><a href="#fh-miert">2. rész</a>, E2, E3, E5</td></tr>
<tr><td>A bázis kiszámítása, a báziskockázat forrásai</td><td><a href="#fh-bazis">3. rész</a>, E4, F1, F2</td></tr>
<tr><td>Keresztfedezet, fedezeti arány, hatékonyság</td><td><a href="#fh-arany">4. rész</a>, E6, F3</td></tr>
<tr><td>Kontraktusszám és tailing the hedge</td><td><a href="#fh-arany">4. rész</a>, E7, F4</td></tr>
<tr><td>Portfólió bétájának módosítása</td><td><a href="#fh-index">5. rész</a>, F5</td></tr>
<tr><td>Stack and roll és kockázatai</td><td><a href="#fh-roll">6. rész</a>, E8, F6</td></tr></table>
</section>
`;

  // gombsor egy ábra vezérlői elé; a választott gomb kiemelve
  function modeButtons(f, items, onPick) {
    const box = document.createElement('div'); box.className = 'controls';
    items.forEach(([k, l], i) => { const b = document.createElement('button'); b.className = 'btn' + (i ? '' : ' on'); b.textContent = l;
      b.addEventListener('click', () => { box.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); onPick(k); }); box.appendChild(b); });
    f.ctr.before(box);
  }

  // ---------- 1. Short / long hedge ----------
  function vizDir(root) {
    const f = frame(root, 'Fedezett és fedezetlen ár a záráskori piaci ár függvényében', 'Egyszerűsítés: záráskor a futures ára megegyezik az azonnali árral (a bázis nulla). A fedezett hányaddal azt állíthatod, a kitettség mekkora részére kötsz futurest.');
    let mode = 'short';
    modeButtons(f, [['short', 'Olajtermelő (short hedge)'], ['long', 'Olajvásárló (long hedge)']], k => { mode = k; upd(); });
    const F0 = slider(f.ctr, { label: 'Futures ár kötéskor F₀', min: 50, max: 95, step: 1, value: 72, format: v => n0(v) + ' $' }, upd);
    const S = slider(f.ctr, { label: 'Piaci ár záráskor', min: 40, max: 105, step: 1, value: 60, format: v => n0(v) + ' $' }, upd);
    const h = slider(f.ctr, { label: 'Fedezett hányad', min: 0, max: 1.5, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const sh = mode === 'short', net = s => s + h.value * (F0.value - s), fut = (sh ? 1 : -1) * h.value * (F0.value - S.value), xs = linspace(40, 105, 65);
      draw(f.plot, { height: 340, x: { domain: [40, 105], label: 'Piaci ár záráskor ($/hordó)', format: n0 }, y: { domain: [40, 105], label: sh ? 'Kapott nettó ár ($)' : 'Fizetett nettó ár ($)', format: n0 },
        legend: [{ label: 'Fedezés nélkül', color: MUTED }, { label: 'Fedezéssel', color: C1 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, dash: '6 4', name: 'Fedezés nélkül' }, { type: 'line', data: xs.map(x => [x, net(x)]), color: C1, width: 3, name: 'Fedezéssel' },
          { type: 'points', data: [[S.value, net(S.value)]], color: C1, r: 7, name: 'Fedezett ár' }],
        labels: [{ x: S.value, y: net(S.value), text: `nettó: ${n2(net(S.value))} $`, bold: true }] });
      const diff = net(S.value) - S.value, good = sh ? diff : -diff;
      f.out.innerHTML = `<span>Futures eredménye: <b>${sg(fut, n2)} $</b></span><span>Nettó ár: <b>${n2(net(S.value))} $</b></span><span>${Math.abs(good) < 1e-9 ? 'A fedezés most nem változtat az eredményen.' : good > 0 ? 'A fedezés most <b>segített</b>.' : 'Utólag jobb lett volna nem fedezni.'}</span>`;
      explain(f.calc, null, [
        [sh ? 'A termelő a piacon eladja az olajat az akkori áron:' : 'A vásárló a piacon megveszi az olajat az akkori áron:', String.raw`S_t = ${F(S.value)}`],
        [sh ? `A short futures az áresésen nyer. Hordónként ${n2(h.value)} egység futures van mögötte:` : `A long futures az áremelkedésen nyer. Hordónként ${n2(h.value)} egység futures van mögötte:`,
          sh ? String.raw`${F(h.value)}\cdot(F_0 - F_t) = ${F(h.value)}\cdot(${F(F0.value)} - ${F(S.value)}) = ${F(fut)}` : String.raw`${F(h.value)}\cdot(F_t - F_0) = ${F(h.value)}\cdot(${F(S.value)} - ${F(F0.value)}) = ${F(fut)}`],
        [sh ? 'A kettő összege a ténylegesen kapott ár:' : 'A futures nyeresége csökkenti (vesztesége növeli) a költséget:', String.raw`${F(S.value)} ${sh ? '+' : '-'} ${FP(fut)} = ${F(net(S.value))}`],
        [Math.abs(h.value - 1) < 1e-9 ? 'Teljes fedezésnél a vonal vízszintes: bármi történik a piacon, az eredmény a kezdeti futures ár.'
          : h.value < 1 ? 'Részleges fedezésnél a vonal laposabb, de nem vízszintes: a kockázat egy része megmarad, cserébe a kedvező ármozgásból is jut valami.'
          : 'Túlfedezésnél a vonal lejt: a cég most már az ellenkező irányú ármozgástól fél. A felesleges rész spekuláció.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Áthárítás és valódi kitettség ----------
  function vizPass(root) {
    const f = frame(root, 'Az ékszergyártó árrése az aranyár függvényében', 'A kiinduló aranyár 2400 dollár, a kiinduló árrés 300 dollár unciánként.');
    const th = slider(f.ctr, { label: 'Áthárítás θ', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Fedezeti arány h (long futures)', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const G = slider(f.ctr, { label: 'Aranyár később', min: 2000, max: 2800, step: 20, value: 2200, format: v => gh(v) + ' $' }, upd);
    function upd() {
      const un = g => 300 + (th.value - 1) * (g - 2400), he = g => 300 + (th.value - 1 + h.value) * (g - 2400), xs = linspace(2000, 2800, 40);
      const eU = Math.abs(th.value - 1), eH = Math.abs(th.value - 1 + h.value), d = G.value - 2400;
      draw(f.plot, { height: 330, x: { domain: [2000, 2800], label: 'Aranyár később ($/uncia)', format: gh, ticks: 6 }, y: { domain: [-150, 750], label: 'Árrés ($/uncia)', format: n0 },
        legend: [{ label: 'Fedezés nélkül', color: C2 }, { label: 'Fedezéssel', color: C1 }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: xs.map(x => [x, un(x)]), color: C2, width: 2.5, name: 'Fedezés nélkül' }, { type: 'line', data: xs.map(x => [x, he(x)]), color: C1, width: 3, dash: '8 5', name: 'Fedezéssel' },
          { type: 'points', data: [[G.value, he(G.value)]], color: C1, r: 6, name: 'Fedezéssel' }, { type: 'points', data: [[G.value, un(G.value)]], color: C2, r: 5, name: 'Fedezés nélkül' }] });
      f.out.innerHTML = `<span>Árrés fedezés nélkül: <b>${n0(un(G.value))} $</b></span><span>fedezéssel: <b>${n0(he(G.value))} $</b></span><span>${Math.abs(eH - eU) < 1e-9 ? 'A kockázat nem változott.' : eH > eU ? '⚠ A „fedezés” <b>növelte</b> a kockázatot.' : 'A fedezés csökkentette a kockázatot.'}</span>`;
      explain(f.calc, null, [
        [`Az aranyár ${d === 0 ? 'nem változott' : sg(d, gh) + ' dollárral változott'}. A beszerzés költsége ugyanennyivel mozdul, az ékszer ára ennek ${p0(th.value)}-ával:`, String.raw`\text{bevétel változása: } ${F(th.value)}\cdot ${FP(d, 0)} = ${F(th.value * d, 0)}, \qquad \text{költség változása: } ${F(d, 0)}`],
        ['Fedezés nélkül tehát az árrés:', String.raw`300 + ${FP(th.value * d, 0)} - ${FP(d, 0)} = ${F(un(G.value), 0)}`],
        ['A long futures eredménye ehhez adódik hozzá:', String.raw`${F(h.value)}\cdot ${FP(d, 0)} = ${F(h.value * d, 0)} \;\Rightarrow\; ${F(un(G.value), 0)} + ${FP(h.value * d, 0)} = ${F(he(G.value), 0)}`],
        [`A kockázatmentes arány a nem áthárított rész:`, String.raw`h = 1 - \theta = 1 - ${F(th.value)} = ${F(1 - th.value)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Báziskockázat ----------
  function vizBasis(root) {
    const f = frame(root, 'Konvergencia és báziskockázat egy szimulált fedezésen', 'Egy termelő short hedge-et tart. A futures 6 hónap múlva jár le. A zöld vonal a cég saját termékének ára, amely a futures alaptermékétől eltérhet.');
    let seed = 11;
    const T = 126;
    const tc = slider(f.ctr, { label: 'Zárás időpontja', min: 0.5, max: 6, step: 0.5, value: 4, format: v => n1(v) + ' hónap' }, upd);
    const k = slider(f.ctr, { label: 'Kezdeti futures − spot', min: -6, max: 6, step: 0.5, value: 3, format: v => sg(v, n1) + ' $' }, upd);
    const q = slider(f.ctr, { label: 'Eltérő termék kockázata', min: 0, max: 4, step: 0.25, value: 1, format: v => n2(v) + ' $' }, upd);
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = 'Új árpálya'; b.addEventListener('click', () => { seed += 17; upd(); }); f.ctr.appendChild(b);
    function sim(r, upto) { // S*: alaptermék, S: a cég terméke, Fu: futures; a carry-tag lejáratra nullára fogy
      const X = [80], S = [80], Fu = [80 + k.value]; let e = 0, u = 0;
      for (let i = 1; i <= upto; i++) { X.push(X[i - 1] * Math.exp(0.02 * normal(r) - 0.0002)); e = 0.95 * e + 0.31225 * normal(r); u = 0.97 * u + 0.24310 * normal(r);
        const left = (T - i) / T; Fu.push(X[i] + (k.value + 1.2 * e) * left); S.push(X[i] + q.value * u); }
      return { X, S, Fu };
    }
    function upd() {
      const w = rng(seed * 7919 + 13); for (let i = 0; i < 5; i++) w();
      const p = sim(w, T), c = Math.round(tc.value * 21), F0 = p.Fu[0], St = p.S[c], Ft = p.Fu[c], bt = St - Ft, net = F0 + bt;
      const r2 = rng(4242), A = [], B = [];
      for (let m = 0; m < 1500; m++) { const z = sim(r2, c); A.push(z.S[c]); B.push(z.Fu[0] + z.S[c] - z.Fu[c]); }
      const sd = a => { const m = a.reduce((x, y) => x + y, 0) / a.length; return Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length); };
      const sA = sd(A), sB = sd(B), all = p.S.concat(p.Fu), mk = a => a.map((v, i) => [i / 21, v]);
      draw(f.plot, { height: 360, x: { domain: [0, 6], label: 'Hónap', format: n0, ticks: 6 }, y: { domain: [Math.floor(Math.min(...all) - 2), Math.ceil(Math.max(...all) + 2)], label: 'Ár ($)', format: n0 },
        legend: [{ label: 'Futures ára', color: C1 }, { label: 'A cég termékének ára', color: C3 }],
        series: [{ type: 'line', data: mk(p.Fu), color: C1, name: 'Futures' }, { type: 'line', data: mk(p.S), color: C3, name: 'A cég terméke' }, { type: 'vline', value: c / 21, color: C4 },
          { type: 'segment', from: [c / 21, Ft], to: [c / 21, St], color: C2, width: 5 }, { type: 'points', data: [[c / 21, Ft]], color: C1, r: 5.5, name: 'Zárás, futures' }, { type: 'points', data: [[c / 21, St]], color: C3, r: 5.5, name: 'Zárás, spot' }] });
      f.out.innerHTML = `<span>Bázis záráskor: <b>${sg(bt, n2)} $</b></span><span>Nettó ár: <b>${n2(net)} $</b></span><span>Szórás 1500 pályán: fedezés nélkül <b>${n2(sA)} $</b>, fedezéssel <b>${n2(sB)} $</b></span>`;
      explain(f.calc, null, [
        ['A cég kötéskor eladja a futurest, záráskor visszaveszi. A két ár a pályáról leolvasható:', String.raw`F_0 = ${F(F0)}, \qquad F_t = ${F(Ft)}, \qquad S_t = ${F(St)}`],
        ['A bázis záráskor a saját termék ára mínusz a futures ára (a rózsaszín szakasz az ábrán):', String.raw`b_t = ${F(St)} - ${F(Ft)} = ${F(bt)}`],
        ['A nettó eladási ár kétféleképpen számolva ugyanaz:', String.raw`S_t + (F_0 - F_t) = ${F(St)} + ${FP(F0 - Ft)} = ${F(net)} \qquad F_0 + b_t = ${F(F0)} + ${FP(bt)} = ${F(net)}`],
        [`Ugyanezt 1500 véletlen árpályán megismételve látszik a fedezés haszna: a szórás ${n2(sA)} dollárról ${n2(sB)} dollárra csökken. ${tc.value >= 6 && q.value === 0 ? 'Lejáratkor zárva, azonos terméknél a bázis pontosan nulla, ezért nem marad kockázat.' : 'Ami megmaradt, az a báziskockázat. Próbáld ki a 6 hónapos zárást nulla termékeltéréssel: teljesen eltűnik.'}`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. Optimális fedezeti arány ----------
  function vizRatio(root) {
    const f = frame(root, 'Regresszió és varianciaparabola: ugyanaz az optimum', 'Alapbeállítás: a kidolgozott F3 feladat légitársasága (centben gallononként). A bal oldali ábrán 60 szimulált hónap, a jobb oldalin a fedezett pozíció szórása.');
    const rho = slider(f.ctr, { label: 'Korreláció ρ', min: 0, max: 1, step: 0.01, value: 0.88, format: n2 }, upd);
    const sS = slider(f.ctr, { label: 'Kerozin szórása', min: 1, max: 8, step: 0.1, value: 4, format: v => n1(v) + ' cent' }, upd);
    const sF = slider(f.ctr, { label: 'Futures szórása', min: 1, max: 8, step: 0.1, value: 4.4, format: v => n1(v) + ' cent' }, upd);
    const h = slider(f.ctr, { label: 'Választott arány h', min: 0, max: 2, step: 0.05, value: 1, format: n2 }, upd);
    const Q = slider(f.ctr, { label: 'Kitettség', min: 0.42, max: 8.4, step: 0.42, value: 2.1, format: v => n2(v) + ' M gallon' }, upd);
    f.plot.className = 'plot twin'; const a = document.createElement('div'), b = document.createElement('div'); a.style.minWidth = b.style.minWidth = '0'; f.plot.append(a, b);
    // mintára pontosan standardizált, egymásra merőleges zajok: a minta statisztikái egyeznek a csúszkákkal
    const r = rng(77), n = 60; let z = Array.from({ length: n }, () => normal(r)), e = Array.from({ length: n }, () => normal(r));
    const std = v => { const m = v.reduce((x, y) => x + y, 0) / n, w = v.map(x => x - m), s = Math.sqrt(w.reduce((x, y) => x + y * y, 0) / n); return w.map(x => x / s); };
    z = std(z); e = std(e); const pr = z.reduce((x, y, i) => x + y * e[i], 0) / n; e = std(e.map((v, i) => v - pr * z[i]));
    function upd() {
      const R = rho.value, hs = R * sS.value / sF.value, sd = x => Math.sqrt(Math.max(0, sS.value ** 2 - 2 * x * R * sS.value * sF.value + x * x * sF.value ** 2));
      const dF = z.map(v => v * sF.value), dS = z.map((v, i) => sS.value * (R * v + Math.sqrt(1 - R * R) * e[i])), L = Math.max(...dF.map(Math.abs)) * 1.05, LS = Math.max(...dS.map(Math.abs)) * 1.05;
      draw(a, { width: 400, height: 340, x: { domain: [-L, L], label: 'Futures árváltozása (cent)', format: n0, ticks: 5 }, y: { domain: [-LS, LS], label: 'Kerozin árváltozása (cent)', format: n0 },
        legend: [{ label: 'Hónapok', color: C1, point: true }, { label: 'Regresszió (meredekség = h*)', color: C2 }],
        series: [{ type: 'points', data: dF.map((v, i) => [v, dS[i]]), color: C1, r: 3.5, ring: false, opacity: .8, name: 'Egy hónap' }, { type: 'line', data: [[-L, -L * hs], [L, L * hs]], color: C2, width: 2.5, hover: false }] });
      const xm = Math.max(2, hs * 1.3), xs = linspace(0, xm, 80);
      draw(b, { width: 400, height: 340, x: { domain: [0, xm], label: 'Fedezeti arány h', format: n1, ticks: 5 }, y: { domain: [0, Math.max(...xs.map(sd)) * 1.05], label: 'Maradék szórás (cent)', format: n1 },
        legend: [{ label: 'Fedezett szórás', color: C1 }, { label: 'Optimum', color: C3, point: true }, { label: 'Választott h', color: C4, point: true }],
        series: [{ type: 'line', data: xs.map(x => [x, sd(x)]), color: C1, width: 2.5, name: 'Fedezett szórás' }, { type: 'hline', value: sS.value }, { type: 'points', data: [[h.value, sd(h.value)]], color: C4, r: 6, name: 'Választott' }, { type: 'points', data: [[hs, sd(hs)]], color: C3, r: 6, name: 'Optimum' }] });
      const N = hs * Q.value * 1e6 / 42000, eff = 1 - sd(h.value) ** 2 / sS.value ** 2;
      f.out.innerHTML = `<span>Optimális arány: <b>${n3(hs)}</b></span><span>Kontraktus: <b>${n0(N)}</b></span><span>Eltüntetett variancia az optimumnál: <b>${p1(R * R)}</b></span><span>a választott aránynál: <b>${p1(eff)}</b></span>`;
      explain(f.calc, null, [
        ['Az optimális arány a korreláció és a szórásarány szorzata, vagyis a bal oldali egyenes meredeksége:', String.raw`h^{*} = ${F(R)}\cdot\frac{${F(sS.value, 1)}}{${F(sF.value, 1)}} = ${F(hs, 3)}`],
        ['A kontraktusszámhoz a fedezendő mennyiséget elosztjuk egy kontraktus méretével (42 000 gallon), és kerekítünk:', String.raw`N^{*} = \frac{${F(hs, 3)}\cdot ${gt(Q.value * 1e6)}}{42\,000} = ${F(N)} \approx ${F(N, 0)}`],
        ['Ennyi szórás marad az optimumnál (a jobb oldali görbe legalsó pontja):', String.raw`${F(sS.value, 1)}\cdot\sqrt{1 - ${F(R)}^2} = ${F(sd(hs))}\ \text{cent}`],
        [`A választott h = ${n2(h.value)} mellett a maradék szórás:`, String.raw`\sqrt{${F(sS.value, 1)}^2 - 2\cdot ${F(h.value)}\cdot ${F(R)}\cdot ${F(sS.value, 1)}\cdot ${F(sF.value, 1)} + ${F(h.value)}^2\cdot ${F(sF.value, 1)}^2} = ${F(sd(h.value))}`],
        [eff < -1e-9 ? 'A választott aránynál a szórás nagyobb, mint fedezés nélkül (a szaggatott vonal felett van): ennyi futures már árt.' : 'A szaggatott vonal a fedezés nélküli szórás. A görbe az optimum közelében lapos, ezért egy-két kontraktusnyi kerekítés alig számít.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Béta módosítása ----------
  function vizBeta(root) {
    const f = frame(root, 'A portfólió értéke hat hónap múlva, futuresszel és nélküle', '12 millió dolláros, jól diverzifikált portfólió, indexfutures 5000 ponton, szorzó 50 dollár. Kockázatmentes kamat 4%, osztalékhozam 1,5% évente. A portfólió hozamát a CAPM adja.');
    const be = slider(f.ctr, { label: 'Mostani béta', min: 0.3, max: 2, step: 0.05, value: 1.3, format: n2 }, upd);
    const bt = slider(f.ctr, { label: 'Kívánt béta β*', min: 0, max: 2.5, step: 0.05, value: 0, format: n2 }, upd);
    const I = slider(f.ctr, { label: 'Index hat hónap múlva', min: 3500, max: 6500, step: 50, value: 4400, format: gh }, upd);
    const VA = 12, VF = 0.25, F0 = 5000, S0 = F0 / (1 + (0.04 - 0.015) * 0.5);
    function upd() {
      const raw = (be.value - bt.value) * VA / VF, N = Math.round(raw), rm = i => i / S0 - 1 + 0.0075, rp = i => 0.02 + be.value * (rm(i) - 0.02);
      const un = i => VA * (1 + rp(i)), fut = i => N * 50 * (F0 - i) / 1e6, he = i => un(i) + fut(i), xs = linspace(3500, 6500, 60), i = I.value;
      const all = xs.flatMap(x => [un(x), he(x)]);
      draw(f.plot, { height: 340, x: { domain: [3500, 6500], label: 'Index hat hónap múlva', format: gh, ticks: 6 }, y: { domain: [Math.floor(Math.min(...all)), Math.ceil(Math.max(...all))], label: 'Érték (millió $)', format: n0 },
        legend: [{ label: 'Csak a részvények', color: MUTED }, { label: 'Részvények + futures', color: C1 }],
        series: [{ type: 'line', data: xs.map(x => [x, un(x)]), color: MUTED, dash: '6 4', name: 'Csak a részvények' }, { type: 'line', data: xs.map(x => [x, he(x)]), color: C1, width: 3, name: 'Futuresszel' }, { type: 'points', data: [[i, he(i)]], color: C1, r: 7, name: 'Futuresszel' }],
        labels: [{ x: i, y: he(i), text: n2(he(i)) + ' M$', bold: true }] });
      f.out.innerHTML = `<span>Ügylet: <b>${N === 0 ? 'nem kell' : Math.abs(N) + ' kontraktus ' + (N > 0 ? 'short' : 'long')}</b></span><span>Csak részvény: <b>${n2(un(i))} M$</b></span><span>Futuresszel: <b>${n2(he(i))} M$</b></span>`;
      explain(f.calc, null, [
        ['Egy kontraktus értéke és a szükséges darabszám (pozitív: short, negatív: long):', String.raw`V_F = 50\cdot 5000 = 250\,000, \qquad (${F(be.value)} - ${F(bt.value)})\cdot\frac{12\,000\,000}{250\,000} = ${F(raw, 1)} \approx ${F(N, 0)}`],
        ['A futures ára a mai indexnél a kamat és az osztalék különbségével magasabb, ebből a mai index:', String.raw`\frac{5000}{1 + (0{,}04 - 0{,}015)\cdot 0{,}5} = ${F(S0, 1)}`],
        ['A piac féléves hozama az indexváltozás és a féléves osztalék összege:', String.raw`r_M = \frac{${i}}{${F(S0, 1)}} - 1 + 0{,}0075 = ${Pc(rm(i))}`],
        ['A portfólió hozama a CAPM szerint, 2% féléves kockázatmentes hozammal:', String.raw`0{,}02 + ${F(be.value)}\cdot(${F(rm(i), 4)} - 0{,}02) = ${Pc(rp(i))} \;\Rightarrow\; ${F(un(i))}\ \text{M\$}`],
        ['Végül hozzáadjuk a futures eredményét (a short az index esésén nyer):', String.raw`${F(N, 0)}\cdot 50\cdot(5000 - ${i}) = ${gt(N * 50 * (F0 - i))}\ \$ \;\Rightarrow\; ${F(he(i))}\ \text{M\$}`],
        [bt.value === 0 ? 'Teljes fedezésnél az érték minden indexszintnél kb. 12,24 millió dollár körül marad, ami 12 millió plusz a féléves kockázatmentes hozam. A kis eltérés a darabszám kerekítéséből és abból ered, hogy a futures 5000-ről, az index alacsonyabb szintről indul.'
          : 'A kék vonal meredeksége a kívánt bétának felel meg: minél kisebb a β*, annál laposabb.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Gördített fedezet készpénzigénye ----------
  function vizMG(root) {
    const f = frame(root, 'Tízéves fix áras szállítás gördített long futuresszel: a felhalmozott készpénz', 'Leegyszerűsített, kitalált számok: havi 1 millió hordó, 120 hónapon át, 21 dolláros fix eladási áron. A mai olajár 20 dollár. Az ár az első hat hónapban változik, utána állandó. A futures mindig a teljes hátralévő mennyiséget fedezi.');
    const D = slider(f.ctr, { label: 'Árváltozás fél év alatt', min: -8, max: 8, step: 0.5, value: -5, format: v => sg(v, n1) + ' $' }, upd);
    const c = slider(f.ctr, { label: 'Gördítés költsége havonta', min: -0.05, max: 0.05, step: 0.005, value: 0, format: v => sg(v, n3) + ' $/hordó' }, upd);
    const M = 120;
    function upd() {
      const P = t => 20 + D.value * Math.min(t, 6) / 6, fu = [[0, 0]], de = [[0, 0]], ne = [[0, 0]]; let a = 0, b = 0;
      for (let t = 1; t <= M; t++) { a += (M - t + 1) * (P(t) - P(t - 1)) - c.value * (M - t); b += 21 - P(t); fu.push([t, a]); de.push([t, b]); ne.push([t, a + b]); }
      const mn = ne.reduce((x, y) => y[1] < x[1] ? y : x), fin = ne[M][1], all = fu.concat(de, ne).map(x => x[1]), roll = c.value * M * (M - 1) / 2;
      draw(f.plot, { height: 360, x: { domain: [0, 120], label: 'Eltelt hónapok', format: n0, ticks: 6 }, y: { domain: [Math.min(...all) * 1.08 - 5, Math.max(...all) * 1.08 + 5], label: 'Felhalmozott pénz (millió $)', format: gh },
        legend: [{ label: 'Futures', color: C2 }, { label: 'Szállítások haszna', color: C3 }, { label: 'Együtt', color: C1 }],
        series: [{ type: 'hline', value: 0 }, { type: 'line', data: fu, color: C2, name: 'Futures' }, { type: 'line', data: de, color: C3, name: 'Szállítások' }, { type: 'line', data: ne, color: C1, width: 3, name: 'Együtt' }, { type: 'points', data: [mn], color: C4, r: 6, name: 'Legnagyobb hiány' }] });
      f.out.innerHTML = `<span>Legnagyobb készpénzhiány: <b>${gh(Math.max(0, -mn[1]))} M$</b>${mn[1] < 0 ? ` (${mn[0]}. hónap)` : ''}</span><span>Végeredmény 10 év után: <b>${gh(fin)} M$</b></span>`;
      const a6 = fu[6][1];
      explain(f.calc, null, [
        [`Az ár havonta ${sg(D.value / 6, n2)} dollárt mozdul az első fél évben. A long futures a hátralévő mennyiségen azonnal elszámol, így fél év alatt (${c.value ? 'a gördítés költségével együtt' : 'gördítési költség nélkül'}):`, String.raw`(120 + 119 + \dots + 115)\cdot ${FP(D.value / 6)} ${c.value ? String.raw`- (119 + \dots + 114)\cdot ${FP(c.value, 3)}` : ''} = ${F(a6, 1)}\ \text{M\$}`],
        ['A szállításokon hordónként a fix ár és a piaci ár különbsége a haszon, de havonta csak 1 millió hordó után:', String.raw`21 - ${F(20 + D.value)} = ${F(1 - D.value)}\ \$/\text{hordó a 6. hónaptól}`],
        ['Tíz év alatt az áresés vesztesége és haszna pontosan kioltja egymást. Ami marad, az a kezdeti 1 dolláros árrés, mínusz a gördítések költsége:', String.raw`120\cdot(21 - 20) - ${FP(c.value, 3)}\cdot\frac{120\cdot 119}{2} = 120 - ${FP(roll, 1)} = ${F(fin, 1)}\ \text{M\$}`],
        [mn[1] < -1 ? `A fedezet tehát „működik”, de közben a cégnek ${gh(-mn[1])} millió dollárt kellene előteremtenie. Ezen bukhat el egy gazdaságilag helyes fedezet.` : 'Ezen a pályán nincs érdemi készpénzhiány: emelkedő árnál a futures előre hozza a pénzt, a szállítások viszik el később.', null],
        ['A gördítési költség akkor pozitív a long félnek, ha az új kontraktus drágább a lejárónál (contango). Hordónként és havonta néhány cent is hatalmas összeg, mert a teljes hátralévő mennyiséget újra és újra gördíteni kell.', null],
      ]);
    }
    upd();
  }

  // ---------- Feleletválasztós teszt ----------
  function wireMcq(c) {
    const qs = [...c.querySelectorAll('.mcq')], score = c.querySelector('#fh-score'); let done = 0, good = 0;
    const show = () => { score.textContent = `Megválaszolva: ${done} / ${qs.length}, ebből helyes: ${good}`; };
    qs.forEach(q => { const bs = [...q.querySelectorAll('button')], ok = +q.dataset.ok;
      bs.forEach((b, i) => b.addEventListener('click', () => {
        done++; if (i === ok) good++;
        bs.forEach((x, j) => { x.disabled = true; if (j === ok) { x.classList.add('right'); x.insertAdjacentText('afterbegin', '✓ '); } });
        if (i !== ok) { b.classList.add('wrong'); b.insertAdjacentText('afterbegin', '✗ '); }
        q.classList.add('done'); show();
      })); });
    show();
  }

  KT.topics['frm/hedge'] = {
    glossary: {
      defs: {
        F0: ['Kezdeti futures ár (F₀)', 'A határidős ár a fedezés megkezdésekor. Ezt rögzíti a fedező.'],
        Ft: ['Záró futures ár', 'A határidős ár a fedezés lezárásakor.'],
        St: ['Záró azonnali ár', 'A fedezett eszköz piaci ára a fedezés lezárásakor.'],
        Sx: ['Az alaptermék azonnali ára', 'A futures alaptermékének (nem feltétlenül a cég termékének) piaci ára záráskor.'],
        bt: ['Bázis záráskor', 'A fedezett eszköz azonnali ára mínusz a futures ára.'],
        hs: ['Optimális fedezeti arány', 'Az a fedezeti arány, amelynél a fedezett pozíció varianciája a legkisebb.'],
        hh: ['Fedezeti arány napi hozamokból', 'A napi százalékos változások korrelációja szorozva a szórásuk arányával.'],
        Ns: ['Optimális kontraktusszám', 'Ennyi futures kontraktus kell a legkisebb varianciájú fedezethez. Egészre kerekítjük.'],
        QA: ['Fedezendő mennyiség', 'A kitettség mérete, például hordóban vagy gallonban.'],
        QF: ['Kontraktusméret', 'Egy futures kontraktus alaptermékének mennyisége.'],
        VA: ['A kitettség értéke', 'A fedezett mennyiség szorozva az azonnali árral, vagy a portfólió értéke.'],
        VF: ['Egy kontraktus értéke', 'A futures ára szorozva a kontraktusmérettel.'],
        sS: ['Az azonnali ár változásának szórása', 'A spot árváltozás szórása a fedezés hosszának megfelelő időszakra, pénzben mérve.'],
        sF: ['A futures árváltozásának szórása', 'A futures árváltozás szórása ugyanarra az időszakra, pénzben mérve.'],
        hsS: ['Az azonnali napi hozam szórása', 'A spot ár napi százalékos változásának szórása.'],
        hsF: ['A futures napi hozam szórása', 'A futures ár napi százalékos változásának szórása.'],
        hr: ['Napi hozamok korrelációja', 'A spot és a futures napi hozamának korrelációja.'],
        dS: ['Az azonnali ár változása', 'A fedezett eszköz árváltozása a fedezés ideje alatt.'],
        dF: ['A futures árváltozása', 'A futures ár változása a fedezés ideje alatt.'],
        bs: ['Kívánt béta', 'Az a piaci érzékenység, amelyet a futuresszel el akarunk érni.'],
        th: ['Áthárítás (θ)', 'Az alapanyagár változásának az a hányada, amely az eladási árban is megjelenik.'],
      },
      symbols: [
        [String.raw`\\hat\\sigma_S`, 'hsS'], [String.raw`\\hat\\sigma_F`, 'hsF'], [String.raw`\\hat\\rho`, 'hr'], [String.raw`\\hat h`, 'hh'],
        [String.raw`\\sigma_S(?![A-Za-z])`, 'sS'], [String.raw`\\sigma_F(?![A-Za-z])`, 'sF'], [String.raw`\\Delta S`, 'dS'], [String.raw`\\Delta F`, 'dF'],
        [String.raw`\\beta\^\{\*\}`, 'bs'], [String.raw`\\theta`, 'th'],
        [String.raw`(?<![A-Za-z\\_])F_0`, 'F0'], [String.raw`(?<![A-Za-z\\_])F_t`, 'Ft'], [String.raw`(?<![A-Za-z\\_])S_t\^\{\*\}`, 'Sx'], [String.raw`(?<![A-Za-z\\_])S_t(?!\^)`, 'St'], [String.raw`(?<![A-Za-z\\_])b_t`, 'bt'],
        [String.raw`(?<![A-Za-z\\_])h\^\{\*\}`, 'hs'], [String.raw`(?<![A-Za-z\\_])N\^\{\*\}`, 'Ns'],
        [String.raw`(?<![A-Za-z\\_])Q_A`, 'QA'], [String.raw`(?<![A-Za-z\\_])Q_F`, 'QF'], [String.raw`(?<![A-Za-z\\_])V_A`, 'VA'], [String.raw`(?<![A-Za-z\\_])V_F`, 'VF'],
      ],
      terms: [
        ['báziskockázat', 'Báziskockázat (basis risk)', 'Annak bizonytalansága, hogy a fedezés lezárásakor mekkora lesz a spot és a futures különbsége.'],
        ['kitettség', 'Kitettség (exposure)', 'Az a mennyiség vagy érték, amelynek eredménye egy piaci ártól függ.'],
        ['short hedge', 'Short hedge', 'Futures eladása egy későbbi eladás árának rögzítésére.'],
        ['long hedge', 'Long hedge', 'Futures vétele egy későbbi vásárlás árának rögzítésére.'],
        ['fedezeti arány', 'Fedezeti arány (hedge ratio)', 'A futures pozíció mérete a kitettség egy egységére.'],
        ['keresztfedezet', 'Keresztfedezet (cross hedging)', 'Fedezés olyan futuresszel, amelynek más az alapterméke, mint a fedezett eszköz.'],
        ['contango', 'Contango', 'Az a helyzet, amikor a későbbi lejáratú futures drágább a korábbinál.'],
        ['backwardation', 'Backwardation', 'Az a helyzet, amikor a későbbi lejáratú futures olcsóbb a korábbinál.'],
        ['letétpótlás', 'Letétpótlás (margin call)', 'Felszólítás, hogy a veszteség miatt lecsökkent letétet készpénzzel fel kell tölteni.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázat és saját tőke nélküli nyereség két ár eltéréséből.'],
        ['likvid', 'Likviditás', 'Piacnál: könnyen, árengedmény nélkül lehet kötni. Cégnél: van elég azonnal elérhető pénz.'],
        ['treasury', 'Treasury', 'A vállalat pénzügyi osztálya, amely a finanszírozást és a piaci kockázatokat kezeli.'],
        ['pass-through', 'Áthárítás (pass-through)', 'A költségváltozás megjelenése az eladási árban.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizDir(c.querySelector('#viz-dir')); vizPass(c.querySelector('#viz-pass')); vizBasis(c.querySelector('#viz-basis'));
      vizRatio(c.querySelector('#viz-ratio')); vizBeta(c.querySelector('#viz-beta')); vizMG(c.querySelector('#viz-mg'));
      wireMcq(c); wireJumps(c);
    },
  };
})();
