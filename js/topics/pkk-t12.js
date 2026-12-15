/* PKK · 12. tétel: partnerkockázat, központi és bilaterális elszámolás, a központi elszámolóházak szerepe,
   a derivatív ügyletek partnerkockázata, CVA és DVA, a kockázatcsökkentés eszközei.
   Források: PKK szóbeli tételsor (2024), PKK 8. előadás (Dömötör B.: partnerkockázat kezelése; Lehman-adatok,
   CCP veszteségfedezési lépcső, CVA, DVA, wrong-way risk, FVA/MVA/KVA), PKK 5. előadás (partnerkockázati
   módszerek a CRR/CRR2-ben, SA-CCR és a Budapest Bank-példa), Hull: Risk Management and Financial Institutions,
   6. fejezet (OTC piac, CCP, nettósítás, letétek, 6.3. ábra) és 18. fejezet (xVA-k, 18.1–18.3. példa). */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal, deal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const N = normCdf, phi = normPdf;
  const ft = v => Math.round(v).toLocaleString('hu-HU').replace(/ /g, ' ');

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

  // ---------- Ügyletábrák ----------
  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const ring = (cx, cy, r, k, i, rx) => [cx + (rx || r) * Math.cos(-Math.PI / 2 + 2 * Math.PI * i / k), cy + r * Math.sin(-Math.PI / 2 + 2 * Math.PI * i / k)];
  const bilNodes = {}, bilEdges = [];
  for (let i = 0; i < 5; i++) { const [x, y] = ring(200, 150, 112, 5, i); bilNodes['b' + i] = party(x, y, (i + 1) + '. bank', '', 'bank', 74); }
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) bilEdges.push({ from: 'b' + i, to: 'b' + j, color: 'c1', both: true, width: 1.6 });
  for (let i = 0; i < 5; i++) { const [x, y] = ring(690, 150, 118, 5, i, 165); bilNodes['c' + i] = party(x, y, (i + 1) + '. bank', '', 'bank', 74); bilEdges.push({ from: 'c' + i, to: 'X', color: 'c3', both: true, width: 1.8 }); }
  bilNodes.X = party(690, 150, 'CCP', 'központi fél', 'ccp', 96);

  const DEALS = {
    bil: { w: 900, h: 300, aria: 'Bilaterális és központi elszámolás', nodes: bilNodes, edges: bilEdges,
      notes: [{ x: 200, y: 292, text: 'Bilaterális: 10 kapcsolat, 10 nettósítási halmaz' }, { x: 690, y: 292, text: 'Központi: 5 kapcsolat, tagonként 1 halmaz' }],
      caption: 'Hull 6.1. ábrája öt szereplővel. Bilaterálisan mindenki mindenkivel szerződik: minden pár külön kitettség, külön ISDA-szerződés és külön biztosítéki megállapodás. Központi elszámolásnál a CCP mindenkinek a partnere: egy bank összes (azonos CCP-n elszámolt) ügylete egyetlen nettósítási halmazt alkot, és a partnerkockázat a CCP-re koncentrálódik.' },
    nov: { w: 900, h: 330, aria: 'Nováció: a CCP belép az ügyletbe',
      nodes: { A: party(150, 70, 'A vállalat', 'fixet fizet', 'me', 170), B: party(750, 70, 'B vállalat', 'változót fizet', 'mkt', 170),
        A2: party(150, 255, 'A vállalat', 'tag (vagy tagon keresztül)', 'me', 200), X: party(450, 255, 'CCP', 'mindkét fél partnere', 'ccp', 170), B2: party(750, 255, 'B vállalat', 'tag (vagy tagon keresztül)', 'mkt', 200) },
      edges: [{ from: 'A', to: 'B', label: '5% fix, 100 millió', color: 'c1', lane: -1 }, { from: 'B', to: 'A', label: 'változó kamat', color: 'c3', lane: -1 },
        { from: 'A2', to: 'X', label: '5% fix', color: 'c1', lane: -1 }, { from: 'X', to: 'A2', label: 'változó', color: 'c3', lane: -1 },
        { from: 'X', to: 'B2', label: '5% fix', color: 'c1', lane: -1 }, { from: 'B2', to: 'X', label: 'változó', color: 'c3', lane: -1 }],
      notes: [{ x: 450, y: 22, text: 'Az eredetileg megkötött OTC-ügylet' }, { x: 450, y: 172, text: 'Központi elszámolás után: két új, egymást kioltó ügylet' }],
      caption: 'Hull 6.2. ábrája: A és B ötéves, 100 millió dolláros kamatcserét köt (A 5% fixet fizet, változót kap). A CCP-nek benyújtott ügyletet a CCP befogadja, és helyette két ügylet jön létre (nováció): A a CCP-vel, B a CCP-vel. A és B ettől kezdve nincs kitéve egymás csődjének; mindkettő a CCP-nek ad alap- és változó letétet.' },
    csa: { w: 900, h: 330, aria: 'Bilaterális ügylet ISDA-szerződéssel és CSA-val',
      nodes: { D: party(170, 110, 'Dealer bank', 'kamatcsere: fixet kap', 'bank', 190), P: party(730, 110, 'Partner', 'pénzügyi intézmény', 'mkt', 190), K: party(450, 270, 'Letétkezelő', 'harmadik fél, elkülönítve', 'ccp', 210) },
      edges: [{ from: 'P', to: 'D', label: 'fix kamat', color: 'c1', lane: -1 }, { from: 'D', to: 'P', label: 'változó kamat', color: 'c3', lane: -1 },
        { from: 'P', to: 'D', label: 'változó letét (VM), ha V > 0 a dealernek', color: 'c4', dash: '6 4', lane: 3.4 },
        { from: 'D', to: 'K', label: 'alapletét (IM)', color: 'c5', side: -1 }, { from: 'P', to: 'K', label: 'alapletét (IM)', color: 'c5', side: 1 }],
      notes: [{ x: 450, y: 22, text: 'ISDA Master Agreement + Credit Support Annex (CSA)' }],
      caption: 'Bilaterális elszámolás a válság utáni szabályok szerint (pénzügyi partnerek között). Az ISDA keretszerződés rögzíti a nettósítást és a csődeseményeket, a CSA a biztosítékokat. A változó letét közvetlenül a felek között mozog (annak, akinek az ügylet éppen pozitív értékű), az alapletétet mindkét fél egy harmadik félnél helyezi el, hogy a két befizetés ne oltsa ki egymást.' },
    fwd: { type: 'cf', n: 4, w: 760, rowH: 120, left: 190, right: 50, rows: [
      { name: 'Bank (vevő)', sub: '1 millió uncia aranyat vesz', flows: [{ t: 4, v: -40, text: '−1500 $/uncia', color: 'c2', dx: -16 }, { t: 4, v: 46, text: 'arany (értéke: F(T))', color: 'c3', dx: 16 }] },
      { name: 'Bánya (eladó)', sub: 'a partner, csődbe mehet', flows: [{ t: 1, v: -24, text: 'csőd? q₁ = 2%', color: 'c2' }, { t: 3, v: -30, text: 'csőd? q₂ = 3%', color: 'c2' }, { t: 4, v: 40, text: '+1500', color: 'c1', dx: 16 }, { t: 4, v: -46, text: 'arany', color: 'c4', dx: -16 }] }],
      ticks: ['ma', '0,5 év', '1 év', '1,5 év', '2 év'],
      caption: 'Hull 18.3. példája: a bank két év múlva 1500 dollárért vesz unciánként aranyat egy bányától (1 millió uncia). A mai határidős ár 1600, így az ügylet ma a banknak 90,48 dollár/uncia értékű. A bánya az év közepén csődbe mehet (első évben 2%, második évben 3% eséllyel); ilyenkor a bank a pozitív értéket veszíti el, 30%-os megtérüléssel.' },
    xva: { w: 900, h: 300, aria: 'FVA és MVA: fedezett, de eltérően biztosított ügyletpár',
      nodes: { Cp: party(120, 120, 'Vállalati ügyfél', 'nincs biztosíték', 'mkt', 170), A: party(420, 120, 'A bank', 'dealer', 'bank', 140), X: party(640, 120, 'CCP', '', 'ccp', 100), B: party(820, 120, 'B bank', '', 'bank', 120) },
      edges: [{ from: 'A', to: 'Cp', label: '2,9% fix', color: 'c1', lane: -1 }, { from: 'Cp', to: 'A', label: 'változó', color: 'c3', lane: -1 },
        { from: 'X', to: 'A', label: '3,0% fix', color: 'c1', lane: -1 }, { from: 'A', to: 'X', label: 'változó', color: 'c3', lane: -1 },
        { from: 'B', to: 'X', label: '3,0%', color: 'c1', lane: -1 }, { from: 'X', to: 'B', label: 'vált.', color: 'c3', lane: -1 }],
      notes: [{ x: 270, y: 215, text: 'partnerkockázat: CVA; nincs letét' }, { x: 530, y: 215, text: 'IM → MVA, VM → FVA' }, { x: 530, y: 236, text: 'a VM-et nem ellentételezi az ügyfél' }],
      caption: 'Hull 18.2. ábrája. Az A bank 2,9%-ot fizet a vállalatnak és 3,0%-ot kap B-től, látszólag 0,1% biztos haszonnal. A B-vel kötött ügylet viszont a CCP-n megy át: alapletétet kell finanszírozni (MVA), és a változó letét ki- és befizetéseit sem tükrözi az ügyfél felé semmi (FVA). Ehhez jön a vállalat csődkockázata (CVA) és az ügyletpár tőkeigénye (KVA).' },
    repo: { w: 900, h: 220, aria: 'Repo: készpénz értékpapír-fedezet ellenében',
      nodes: { Bk: party(200, 110, 'Bank', 'pénzt ad (fordított repo)', 'bank', 200), P: party(700, 110, 'Partner', 'pénzt vesz fel', 'mkt', 180) },
      edges: [{ from: 'Bk', to: 'P', label: 'ma: 100 készpénz (E)', color: 'c1', lane: -1 }, { from: 'P', to: 'Bk', label: 'ma: állampapír, piaci érték 105 (C)', color: 'c4', lane: -1 }],
      notes: [{ x: 450, y: 205, text: 'lejáratkor: a partner visszafizeti a pénzt kamattal, a bank visszaadja az értékpapírt' }],
      caption: 'Értékpapír-finanszírozó ügylet (repo). A bank kitettsége a kölcsönadott pénz, a fedezet az átvett értékpapír. A partnerkockázat akkor jelentkezik, ha a partner csődbe megy, és közben a fedezet értéke a kitettség alá esik: ezt kezelik a haircutok (a kitettséget felfelé, a fedezetet lefelé korrigálják).' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 12. tétel</p>
  <h1>Partnerkockázat: központi és bilaterális elszámolás, CVA és DVA</h1>
  <p class="hero-lead">Egy kamatcsere vagy határidős ügylet értéke évekig ingadozik, és bármelyik fél csődbe mehet, mielőtt a szerződés lejár. A partnerkockázat ennek a veszélye. A tétel bemutatja, mekkora a kitettség egy derivatíván, hogyan csökkenti a nettósítás és a biztosíték, mit csinál a központi elszámolóház (CCP), hogyan árazzák a partner csődjét (CVA) és a saját csődünket (DVA), és hogyan számolja a szabályozó a tőkét (SA-CCR).</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{E} = \max(V - C,\ 0), \qquad \htmlClass{c-prem}{\text{CVA}} = (1 - R)\sum_{i = 1}^{n} q_i\,v_i, \qquad f = f_{nd} - \text{CVA} + \text{DVA}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>kitettség: a pozitív, biztosítékkal nem fedett érték</span><span><i class="c-prem-bg"></i>a partner csődjének várható költsége</span></div>
  </div>
  <ol class="story">
    <li><a href="#t12-kitettseg"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 10, 60 6, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 56 H112" stroke="currentColor" stroke-width="1.5" opacity=".5"/></svg><b>1. Kitettség</b><span>EE és PFE</span></a></li>
    <li><a href="#t12-ccp"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><g stroke="currentColor" stroke-width="2" opacity=".6"><path d="M60 32 L18 10 M60 32 L102 10 M60 32 L18 54 M60 32 L102 54"/></g></svg><b>2. CCP</b><span>központi elszámolás</span></a></li>
    <li><a href="#t12-cva"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="14" y="40" width="14" height="16"/><rect x="36" y="30" width="14" height="26"/><rect x="58" y="22" width="14" height="34"/><rect x="80" y="28" width="14" height="28"/></g></svg><b>3. CVA, DVA</b><span>a csőd ára</span></a></li>
    <li><a href="#t12-saccr"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="44" rx="6" stroke="currentColor" stroke-width="2" fill="none"/><text x="60" y="40" text-anchor="middle" font-size="15" font-weight="700" fill="var(--hero-accent)">1,4 ×</text></svg><b>4. SA-CCR</b><span>tőkekövetelmény</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t12-hatter">Elmélet</a><a href="#t12-kitettseg">Kitettség</a><a href="#t12-elszamolas">Bilaterális vs. CCP</a><a href="#t12-nettositas">Nettósítás</a><a href="#t12-ccp">A CCP működése</a>
  <a href="#t12-bilateralis">Biztosíték, CSA</a><a href="#t12-cva">CVA</a><a href="#t12-dva">DVA</a><a href="#t12-wwr">Rossz irányú kockázat</a><a href="#t12-xva">További xVA-k</a>
  <a href="#t12-saccr">Szabályozói tőke</a><a href="#t12-eszkozok">Kockázatcsökkentés</a><a href="#t12-folyamat">Folyamat</a><a href="#t12-hibak">Hibák</a><a href="#t12-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t12-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Partnerkockázat</b><i>counterparty credit risk, CCR</i><p>A bázeli definíció (előadás): annak kockázata, hogy egy kétoldalú pénzügyi ügyletben az egyik fél a végső elszámolás előtt csődbe megy, és nem teljesíti a szerződés szerinti fizetéseit. A hitelkockázat egy fajtája, de a kitettség nagysága és iránya piaci tényezőktől függ, ezért a piaci és a hitelkockázat metszetében áll.</p></div>
  <div><b>Piaci érték (MtM) és kitettség</b><i>mark-to-market value, exposure</i><p>Az ügylet piaci értéke ($V$) az, amennyiért ma egy másik szereplővel le lehetne cserélni. Ha a partner csődbe megy, a pozitív értéket elveszítjük (ennyiért kell pótolni az ügyletet), a negatív értéket viszont továbbra is ki kell fizetnünk a csődtömegnek. Ezért a kitettség $\max(V, 0)$.</p></div>
  <div><b>OTC és tőzsdei piac</b><i>over-the-counter vs exchange</i><p>A tőzsdén szabványos ügyletek forognak, és az elszámolóház minden ügyletben partner. Az OTC (tőzsdén kívüli) piacon a felek közvetlenül, egyedi feltételekkel kötnek; nagyobb ügyletek, testre szabott termékek, de a válság előtt jellemzően biztosíték és nettósítás nélkül.</p></div>
  <div><b>Nettósítás</b><i>netting</i><p>Az ISDA-szerződés szerint a két fél közötti összes ügylet egyetlen ügyletnek számít csődkor és a biztosíték számításakor. A csődbe ment fél így nem választhatja ki, hogy a neki kedvezőtlen ügyleteket nem fizeti, a kedvezőeket pedig behajtja. A kitettség az összeg pozitív része: $\max(\sum V_k, 0)$.</p></div>
  <div><b>ISDA-keretszerződés és CSA</b><i>ISDA Master Agreement, Credit Support Annex</i><p>Az International Swaps and Derivatives Association szabványszerződése a két fél összes jövőbeli ügyletére: nettósítás, csődesemények, lezárás. A mellékletében (CSA) állapodnak meg a biztosítékról: ki, mikor, mennyit, milyen eszközben és milyen haircuttal ad.</p></div>
  <div><b>Változó letét</b><i>variation margin, VM</i><p>A piaci érték változását fedező biztosíték. Ha az ügylet értéke $X$-szel nő az egyik félnek, a másik $X$ biztosítékot ad. Összességében így az ad biztosítékot, akinek az ügylet negatív értékű, éppen annyit, amennyi a másiknak pozitív.</p></div>
  <div><b>Alapletét</b><i>initial margin, IM</i><p>A változó letét fölötti biztosíték arra az időre, amíg a csődbe ment partner már nem fizet letétet, de az ügyleteit még nem sikerült lezárni. Egy magas percentilisre (például 99%, 10 nap) méretezik; a VaR tükörképe, mert a nyereség eloszlásának szélső percentilise.</p></div>
  <div><b>Haircut, küszöb, minimális átutalás</b><i>haircut, threshold, MTA</i><p>A haircut a nem készpénzes biztosíték értékének levágása (10%-os haircutnál a 100-at érő állampapír 90-et fedez). A küszöb (threshold) az a kitettség, amely alatt nem kell biztosítékot adni. A minimális átutalási összeg (MTA) alatti változásért nem kérnek letétet.</p></div>
  <div><b>Kockázati időszak (cure period, MPOR)</b><i>margin period of risk</i><p>Az az idő, amely a partner utolsó letétfizetése és az ügyletek lezárása között eltelik (jellemzően 10 nap). Ennyi idő alatt az ügylet értéke elmozdulhat a meglévő biztosítéktól: ez a biztosíték melletti maradék kitettség forrása.</p></div>
  <div><b>Központi szerződő fél</b><i>central counterparty, CCP</i><p>Elszámolóház, amely a felek közé lép: az eredeti ügyletet két új ügylet váltja fel (nováció), és mindkét fél a CCP-vel áll szerződésben. A CCP alapletétet, napi változó letétet és garanciaalap-hozzájárulást kér a tagjaitól.</p></div>
  <div><b>CVA és DVA</b><i>credit / debit value adjustment</i><p>A CVA a partner csődjéből fakadó várható veszteség jelenértéke: ennyivel kevesebbet ér nekünk az ügylet, mint egy csődmentes partnerrel. A DVA a tükörképe: a saját csődünk várható költsége a partnernek, ami nekünk (számviteli) nyereség.</p></div>
  <div><b>Hazárdráta</b><i>hazard rate, default intensity</i><p>Egy nagyon rövid időszak feltételes csődvalószínűsége (ha addig nem volt csőd), időegységre vetítve: $\lambda$. Állandó $\lambda$ mellett a túlélés valószínűsége $t$-ig $e^{-\lambda t}$. A hitelfelárból közelíthető: $\lambda \approx s/(1 - R)$ (9. tétel).</p></div>
  <div><b>EE, PFE, EPE</b><i>expected / potential future exposure</i><p>A várható kitettség (EE) egy jövőbeli időpontban a szimulált kitettségek átlaga. A potenciális jövőbeli kitettség (PFE, csúcskitettség) egy magas percentilisük (például 97,5%): a „mennyire lehet rossz” kérdésre felel. Az EPE az EE időbeli átlaga.</p></div>
  <div><b>Rossz irányú kockázat</b><i>wrong-way risk</i><p>Ha a partner csődvalószínűsége éppen akkor nő, amikor a kitettségünk is nő (pozitív függés), az rossz irányú kockázat. Ha akkor csődöl, amikor kicsi a kitettség, az jó irányú (right-way). A CVA alapképlete függetlenséget feltételez.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A válság előtt az OTC-derivatíva-piac nagyrészt szabályozatlan volt: a felek szabadon dönthettek, adnak-e biztosítékot, és közvetlenül egymással számoltak el. 2008. szeptember 15-én a Lehman Brothers csődvédelmet kért. Az előadás adatai szerint 639 milliárd dolláros mérlegfőösszeggel ez máig az USA legnagyobb csődje; a banknak kb. 930 ezer derivatív pozíciója volt, 6120 ISDA-szerződése, és ügyletei névértéke 35 ezer milliárd dollár (a világpiac 5%-a). Ugyanezen a napon minősítették az AIG-t AA alá: a szerződéseiben szereplő leminősítési záradékok (downgrade trigger) miatt hirtelen biztosítékot kellett volna adnia, amit nem tudott, és csak állami mentőcsomag mentette meg a csődtől.</p>
<p>A válságban a bankok partnerkockázati veszteségeinek nagyobbik része nem tényleges csődökből, hanem a CVA piaci átértékeléséből (a partnerek felárainak emelkedéséből) származott; a Bázeli Bizottság becslése szerint nagyjából kétharmada. A G20 pittsburghi csúcsa (2009) ezért három szabályt írt elő: a szabványos OTC-ügyleteket CCP-n kell elszámolni, elektronikus platformon kell kereskedni velük, és minden OTC-ügyletet jelenteni kell egy kereskedési adattárnak. Az EU-ban ezt az EMIR (648/2012/EU) valósította meg, az USA-ban a Dodd–Frank-törvény. A nem központilag elszámolt ügyletekre 2016 és 2022 között fokozatosan kötelező lett a kétoldalú alap- és változó letét, a bankok tőkéjébe pedig bekerült a CVA-kockázat. Hull szerint a válság előtt az OTC-ügyletek kb. 25%-át számolták el központilag, ma kb. 75%-át.</p>
<div class="deal" data-deal="bil"></div>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A kitettség véletlen</strong><p>Egy hitelnél a bank tudja, mennyit adott kölcsön. Egy kamatcserénél a kitettség a kamatlábak alakulásától függ: ma nulla, egy év múlva lehet nagy pozitív, vagy negatív (ekkor nincs kitettség).</p></div>
  <div class="tile t2"><strong>Nettósítás és biztosíték</strong><p>A két legfontosabb eszköz. A nettósítás a pozitív és negatív értékű ügyleteket összeméri, a biztosíték a maradék nettó kitettséget fedezi; a kockázat csak a lezárásig eltelő idő alatti értékváltozás marad.</p></div>
  <div class="tile t3"><strong>A csőd ára a CVA</strong><p>A bank a partner csődjének várható költségét (CVA) beárazza az ügyletbe, könyveli, és fedezi is. A saját csődje a partnernek kerül pénzbe (DVA): a két oldal a derivatíva értékében összeadódik.</p></div>
</div>

<details class="derive"><summary>Levezetés: a CVA képlete, a csődvalószínűségek a felárból, és miért opció a határidős ügylet kitettsége</summary>
<p><b>1. A CVA mint várható veszteség.</b> Osszuk a $[0, T]$ időszakot $n$ intervallumra ($t_0 = 0 &lt; t_1 &lt; \dots &lt; t_n = T$), és tegyük fel, hogy csőd csak az intervallumok közepén következhet be. Ha a partner az $i$-edik intervallumban csődbe megy, a veszteség $(1 - R)$ szorozva a nettó kitettséggel, $\max(V - C, 0)$-val. A jelenértékre és a lehetséges forgatókönyvekre vett várható érték, ha a csőd és a kitettség független:</p>
$$\text{CVA} = \sum_{i=1}^{n} \underbrace{q_i}_{P(\text{csőd az } i\text{. intervallumban})}\cdot(1 - R)\cdot\underbrace{v_i}_{\text{a várható kitettség jelenértéke}}$$
<p>A függetlenség miatt bomlik a várható érték szorzatra. Ha nem függetlenek, $v_i$ helyett a csőd feltétele melletti várható kitettség kell: ez a rossz irányú kockázat.</p>
<p><b>2. $q_i$ a hitelfelárból.</b> Mivel a CVA értékelés (a derivatíva árának része), kockázatsemleges csődvalószínűség kell, amit a partner felárából kapunk (9. tétel). Ha $s_i$ a $t_i$ lejáratú felár, akkor az átlagos hazárdráta $\lambda_i = s_i/(1 - R)$, a túlélés valószínűsége $t_i$-ig $e^{-\lambda_i t_i}$, és</p>
$$q_i = e^{-\lambda_{i-1}t_{i-1}} - e^{-\lambda_i t_i} = \exp\Big(-\frac{s_{i-1}t_{i-1}}{1 - R}\Big) - \exp\Big(-\frac{s_i t_i}{1 - R}\Big)$$
<p><b>3. A határidős ügylet kitettsége opció.</b> A $K$ áron vett, $T$-ben lejáró határidős ügylet értéke $t$-ben $(F_t - K)e^{-r(T - t)}$. A kitettség ennek pozitív része, $e^{-r(T-t)}\max(F_t - K, 0)$: ez egy $t$-ben lejáró, a határidős árra szóló vételi opció kifizetése. A Black-modell (lognormális $F_t$, $\sigma$ volatilitás) szerint a jelenértéke</p>
$$v_i = e^{-rT}\big[F_0 N(d_{1,i}) - K N(d_{2,i})\big], \qquad d_{1,i} = \frac{\ln(F_0/K) + \sigma^2 t_i/2}{\sigma\sqrt{t_i}}, \quad d_{2,i} = d_{1,i} - \sigma\sqrt{t_i}$$
<p><b>4. Mindig pozitív értékű ügylet (vett opció).</b> Ha nincs köztes kifizetés, a várható érték jelenértéke minden időpontban a mai érték, $v_i = f_0$, így $\text{CVA} = (1 - R)f_0\sum q_i$, és $f^* = f_0\big[1 - (1 - R)\sum q_i\big]$. Ugyanez igaz a partner azonos rangú zérókupon-kötvényére: $B_0^* = B_0\big[1 - (1 - R)\sum q_i\big]$. A kettő hányadosa: $f^*/f_0 = B_0^*/B_0 = e^{-(y^* - y)T}$, vagyis</p>
$$f^* = f_0\,e^{-(y^* - y)T}$$
<p>A vett opciót a partner hozamfelárával megemelt kamatlábbal kell diszkontálni (Hull 18.2. példa).</p>
<p><b>5. A CVA felárérzékenysége.</b> Ha a felárgörbe párhuzamosan $\Delta s$-sel eltolódik, a $v_i$-k pedig nem változnak, első rendben</p>
$$\Delta\text{CVA} \approx \sum_{i=1}^{n}\Big[t_i\,e^{-s_i t_i/(1 - R)} - t_{i-1}\,e^{-s_{i-1}t_{i-1}/(1 - R)}\Big]v_i\,\Delta s$$
<p>Ezt a képletet (a második rendű taggal együtt) a szabályozó a CVA-kockázat tőkeszámításához is előírja.</p>
</details>

<h3>A partnerkockázat-számítás feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kitettség és a partner csődje független.</b> Csak ekkor írható a CVA a csődvalószínűség és a várható kitettség szorzatainak összegeként, és csak ekkor számolható a kitettség egyszer, minden partnerre ugyanazzal a piaci szimulációval. Ha a partner éppen akkor gyengül, amikor tartozik nekünk (például ő adott el nekünk CDS-védelmet), a valódi CVA nagyobb; ezt kezeli az alfa-szorzó vagy egy függőséget tartalmazó modell.</p>
<p><b>2. A csődvalószínűségek kockázatsemlegesek, a felárakból számoljuk őket.</b> A CVA a derivatíva árának része, és az árazás kockázatsemleges világban történik; a piac ma ennyit kér a partner hitelkockázatáért. A PFE viszont forgatókönyv-elemzés („milyen rossz lehet?”), ott elvileg valós világbeli szimuláció kellene; rövid horizonton a különbség kicsi.</p>
<p><b>3. A megtérülés állandó, és a derivatíva a fedezetlen hitelezőkkel azonos rangú.</b> Így használható ugyanaz az $R$ a felárból kapott hazárdrátában és a veszteségben, és így igaz a kötvénnyel való összevetés ($f^*/f_0 = B_0^*/B_0$). Ha a derivatíva előbbre sorolt vagy biztosított, az $R$ nagyobb.</p>
<p><b>4. Csőd csak az intervallumok közepén lehet.</b> Ez a folytonos idő diszkretizálása: minél sűrűbb a felosztás, annál pontosabb. A hiba kicsi, mert a kitettség lassan változik.</p>
<p><b>5. A nettósítás jogilag érvényesíthető.</b> A nettó kitettség csak akkor használható, ha a csődbíróság is elismeri a nettósítást (ezért kérnek jogi véleményt, netting opinion, minden országra). Az ISDA-szerződés lezárási szabálya elsőbbséget élvez a csődeljárással szemben, de ez országonként eltérhet.</p>
<p><b>6. A biztosíték azonnal és teljes értéken pénzzé tehető, és a lezárás a kockázati időszak végén, középárfolyamon történik.</b> A valóságban a biztosíték értéke is változhat (ezt fedezi a haircut), a pótlás pedig vételi–eladási különbözettel jár (az ISDA szerint ezt a nem csődölő fél felszámíthatja). A kockázati időszakot rögzítettnek (például 10 napnak) vesszük.</p>
</div>
</section>

<section class="sec" id="t12-kitettseg">
<h2><span class="num">1</span>A derivatív ügyletek kitettsége</h2>
<p>Hull három esetet különböztet meg. (1) Az ügylet mindig kötelezettség a banknak (például eladott opció): a partner csődje nem okoz veszteséget, mert a bank a negatív értéket a csődtömegnek továbbra is kifizeti. (2) Az ügylet mindig követelés (vett opció): a bank mindig ki van téve, fedezetlen hitelezőként. (3) Az ügylet lehet követelés és kötelezettség is (határidős ügylet, kamatcsere): a kitettség akkor van, ha csődkor az érték pozitív. Hull szerint a bankok a kitettséget középárfolyamon számolják, a vételi–eladási különbözetet nem veszik figyelembe; egy ügyletre tehát $E = \max(V, 0)$, nettósított portfólióra $V$ a nettó érték.</p>
<p>A kitettség jövőbeli alakulását Monte Carlo szimulációval becsülik: a piaci tényezőket (kamatok, devizaárfolyamok, árupiaci árak) sok ezer pályán szimulálják, minden pályán és időpontban újraértékelik a partnerrel kötött összes ügyletet, és a kitettségeket átlagolják (EE), illetve egy magas percentilisüket veszik (PFE). Az alábbi ábra négy tipikus ügyletre mutatja ezt egyszerűsített modellekkel.</p>
<div class="viz" id="viz-exp"></div>
<p>Hull 18.1. ábrájának tanulsága: a kamatcsere várható kitettsége „púpos”, mert két hatás küzd: az idő múlásával a kamatok egyre messzebb kerülhetnek a szerződéses fix kamattól (a kitettség nő), de egyre kevesebb fizetés van hátra (csökken). A devizacserénél a futamidő végén a tőkét is kicserélik, ezért a kitettség a lejáratig folyamatosan nő. A devizacserét kötő dealer kitettsége ezért lényegesen nagyobb, mint a kamatcserét kötőé, a partner csődvalószínűsége pedig mindkét ügyletben ugyanaz.</p>
</section>

<section class="sec" id="t12-elszamolas">
<h2><span class="num">2</span>Bilaterális és központi elszámolás</h2>
<p>Az előadás összevetése a hagyományos OTC- és a tőzsdei piac között:</p>
<table class="t"><tr><th></th><th>OTC piac (hagyományosan)</th><th>Tőzsde, CCP</th></tr>
<tr><td>Elszámolás</td><td>kétoldalú (bilaterális)</td><td>központi</td></tr>
<tr><td>Nettósítás</td><td>nem mindig</td><td>van, a CCP felé egyetlen halmazban</td></tr>
<tr><td>Eredmény elszámolása</td><td>az ügylet lejártakor</td><td>naponta (változó letét)</td></tr>
<tr><td>Ügylet sorsa</td><td>lejáratig megtartják</td><td>gyakran lejárat előtt lezárják</td></tr>
<tr><td>Letéti követelmény</td><td>nincs (a válság előtt ritka)</td><td>van: alap- és változó letét, garanciaalap</td></tr>
<tr><td>Partnerkockázat</td><td>van, a partner felé</td><td>gyakorlatilag nincs, a CCP felé koncentrálódik</td></tr></table>
<p>Hull szerint a szabályok ma így néznek ki. A <b>szabványos</b> OTC-ügyleteket (egyszerű kamatcserék, hitelindex-CDS-ek) két pénzügyi intézmény között CCP-n kell elszámolni. A <b>nem szabványos</b> ügyleteket bilaterálisan számolják el, de két pénzügyi intézmény (vagy egy rendszerszinten fontos nem pénzügyi cég) között kötelező mindkét félnek alap- és változó letétet adnia. A nem pénzügyi vállalatokkal a dealerek nagyrészt ugyanúgy köthetnek, mint a válság előtt: ezeknél marad a klasszikus, biztosíték nélküli partnerkockázat, és ott a CVA a legfontosabb.</p>
<div class="deal" data-deal="nov"></div>
<p><b>A három legnagyobb CCP</b> Hull szerint az LCH SwapClear (London), a CME ClearPort (Chicago) és az ICE Clear Credit. Magyarországon a KELER KSZF (KELER Központi Szerződő Fél) látja el ezt a szerepet a Budapesti Értéktőzsde és több energiapiac ügyleteinél. Az EMIR szerint a CCP-ket engedélyezni és felügyelni kell, a kockázatkezelési modelljüket független validálásnak kell alávetni, és rendszeres utó- és stressztesztet kell végezniük.</p>
</section>

<section class="sec" id="t12-nettositas">
<h2><span class="num">3</span>Nettósítás: segít vagy árt a központi elszámolás?</h2>
<p>A nettósítás lényege egy kétfős példán: ha egy banknak egy partnerrel három ügylete van, +10, −5 és +3 értékkel, nettósítás nélkül a kitettség $10 + 3 = 13$ (a −5-öt csődkor ki kell fizetni, a pozitívakat pedig elveszítjük), nettósítással $\max(10 - 5 + 3, 0) = 8$. Központi elszámolásnál egy CCP-n belül az összes partnerrel kötött ügylet egyetlen halmazba kerül, ami még több nettósítást enged. Duffie és Zhu (2011) azonban megmutatta, hogy ha csak a szabványos ügyletek mennek CCP-re, a nem szabványosak pedig bilaterálisak maradnak, a két ügylettípus már nem nettósítható egymással, és a kitettség akár nőhet is (az előadás is kiemeli). Hull 6.3. ábrája ezt mutatja három szereplővel.</p>
<div class="viz" id="viz-net"></div>
<p>A nettósítás az alapletétet is csökkenti: két, nem tökéletesen korrelált ügylet együttes letétje kisebb, mint a kettő külön. Ez az oka annak, hogy a Bázeli Bizottság eredeti, névérték-százalékos alapletét-javaslata (amely nem ismerte el a nettósítást) népszerűtlen volt, és helyette az ISDA SIMM modellje terjedt el a nem központilag elszámolt ügyletekre.</p>
</section>

<section class="sec" id="t12-ccp">
<h2><span class="num">4</span>A központi elszámolóház működése és kockázatkezelése</h2>
<p>A CCP a tagjaitól (és a tagokon keresztül az ügyfelektől) háromféle forrást gyűjt. <b>Alapletétet</b>, amelyet Hull szerint úgy méreteznek, hogy kb. 99% valószínűséggel fedezze az öt nap alatti piaci elmozdulást (az EMIR szerint OTC-derivatívákra 99,5%-os konfidencia és legalább 5 napos likvidálási időszak). <b>Változó letétet</b>, naponta (néha napon belül is): ha az ügylet értéke A-nak 100 ezer dollárral csökken, A ennyit fizet a CCP-nek, a CCP pedig ugyanennyit B-nek. Végül <b>garanciaalap-hozzájárulást</b>, amelyből a többi tag csődjének veszteségét fedezik. Ha egy tag nem fizeti a letétet, csődben van: a CCP lezárja (vagy aukción eladja) a pozícióit. A keletkező veszteséget egy előre rögzített sorrend, a <b>veszteségfedezési lépcső</b> (default waterfall) szerint fedezik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Hull sorrendje</span>$$\text{IM}_{\text{csődös}} \to \text{GA}_{\text{csődös}} \to \text{GA}_{\text{többiek}} \to \text{CCP-tőke}$$<p>Előbb a csődbe ment tag alapletétje és garanciaalap-hozzájárulása, utána a többi tagé, végül a CCP saját tőkéje.</p></div>
  <div class="fcard"><span class="flabel">EMIR: „skin in the game”</span>$$\text{GA}_{\text{csődös}} \to \text{CCP saját forrás} \to \text{GA}_{\text{többiek}}$$<p>Az EMIR szerint a CCP egy elkülönített saját forrást (legalább a tőkeminimuma 25%-át) a nem csődölő tagok hozzájárulása <i>előtt</i> köteles felhasználni, hogy érdekelt legyen a jó kockázatkezelésben.</p></div>
  <div class="fcard"><span class="flabel">Ha minden elfogy</span>$$\text{pótbefizetés, helyreállítás}$$<p>A tagok korlátozott pótbefizetésre kötelezhetők (Hull lábjegyzete), és a CCP helyreállítási, végső esetben szanálási terv szerint jár el (EU 2021/23 rendelet).</p></div>
</div>
<div class="viz" id="viz-wf"></div>
<p><b>Az új „too big to fail”?</b> A kritikusok szerint a szabályozás a túl nagy bankokat túl nagy CCP-kre cserélte: egy nagy CCP (például a SwapClear) csődje katasztrófa lenne. Hull és az előadás érve: a CCP-k sokkal egyszerűbb intézmények, mint a bankok, ezért sokkal egyszerűbb szabályozni őket; elég ellenőrizni, hogyan választják a tagjaikat, hogyan értékelik az ügyleteket és hogyan határozzák meg a letéteket és a garanciaalapot. Fontos, hogy a CCP ne terjeszkedjen túl az alaptevékenységén.</p>
</section>

<section class="sec" id="t12-bilateralis">
<h2><span class="num">5</span>Kockázatkezelés bilaterális elszámolásban: biztosíték, küszöb, kockázati időszak</h2>
<p>Bilaterális elszámolásnál a felek egy ISDA-keretszerződést kötnek, amelynek fő része a csődeseményeket és a lezárást szabályozza. <b>Csődesemény</b> a csődeljárás, a fizetés elmulasztása és a biztosíték elmulasztása. Ekkor a nem csődölő fél rövid időn belül az összes ügyletet lezárhatja (ez a szabály elsőbbséget élvez a csődtörvénnyel szemben), és bírósági végzés nélkül azonnal birtokba veheti a nála lévő biztosítékot. A lezárási összeg a középárfolyamos érték, a saját javára fél vételi–eladási különbözettel korrigálva. Hull példája: ha egy ügylet középértéke a nem csődölő félnek 20 millió, vételi ár 18, eladási 22, akkor 22 millióval számolnak (ennyibe kerül pótolni); ha az érték −20 millió, akkor −18-cal.</p>
<div class="deal" data-deal="csa"></div>
<p>A biztosíték a kitettséget a $C$ összeggel csökkenti. Hull 18.4. képlete: $E = \max(V - C, 0)$, ahol $C$ a partner által nálunk elhelyezett biztosíték (ha $C &lt; 0$, akkor mi helyeztünk el $-C$-t a partnernél). Ha mi adtunk túl sok biztosítékot (többet, mint amennyivel tartozunk), az is kitettség, mert csődkor nem kapjuk vissza. A kockázati időszak (cure period) miatt a csődkori biztosíték a 10 nappal korábbi értéket tükrözi. Hull 18.1. példája kétoldalú, nulla küszöbű megállapodásra:</p>
<table class="t"><tr><th>Eset</th><th>$V$ a csődkor</th><th>$V$ 10 nappal korábban</th><th>Biztosíték</th><th>Kitettség</th></tr>
<tr><td>1.</td><td>50</td><td>45</td><td>a partner adott 45-öt</td><td>5</td></tr>
<tr><td>2.</td><td>50</td><td>55</td><td>a partner adott 55-öt</td><td>0</td></tr>
<tr><td>3.</td><td>−50</td><td>−45</td><td>mi adtunk 45-öt</td><td>0</td></tr>
<tr><td>4.</td><td>−50</td><td>−55</td><td>mi adtunk 55-öt, nem kapjuk vissza</td><td>5</td></tr></table>
<div class="viz" id="viz-coll"></div>
<p><b>Leminősítési záradék (downgrade trigger).</b> A CSA kikötheti, hogy ha az egyik fél minősítése egy szint alá esik, a másik több biztosítékot kérhet vagy lezárhatja az ügyleteket. Hull szerint ez nem véd egy nagy ugrás ellen (például AA-ról egyenesen csődbe), és csak akkor működik, ha a cég kevés ilyen záradékot használ: az AIG-nél a sok egyidejű biztosítékkérés maga okozta a fizetésképtelenséget (de az Enron, a Xerox és az Ambac is megjárta).</p>
<p><b>Újrafelhasználás (rehypothecation).</b> Ha engedélyezett, a kapott biztosítékot a bank továbbadhatja egy harmadik félnek a saját kötelezettségére. Hull szerint 2007-ben az amerikai bankoknál lévő kb. 4 ezer milliárd dollárnyi biztosíték mindössze 1 ezer milliárd eredeti biztosítékból jött létre; a Lehman csődje után sok (főleg európai fedezeti alapnak számító) ügyfél nem kapta vissza a Lehmannél elhelyezett biztosítékát. Ma az alapletét újrafelhasználását szigorú feltételekhez kötik.</p>
</section>

<section class="sec" id="t12-cva">
<h2><span class="num">6</span>CVA: a partner csődjének ára</h2>
<p>A dealer minden partnerére, amellyel bilaterálisan elszámolt ügyletei vannak, CVA-t számol (előadás: az az összeg, amennyivel a derivatíva értékét a partner csődkockázata csökkenti). A CVA csökkenti a mérlegben a derivatívák értékét, és a CVA növekedése egy időszakban csökkenti az eredményt. A számítás menete az előadás táblázata szerint:</p>
<table class="t"><tr><th>Idő</th><th>$0$</th><th>$t_1$</th><th>$t_2$</th><th>$t_3$</th><th>…</th><th>$t_n = T$</th></tr>
<tr><td>Csődvalószínűség (a felárból)</td><td></td><td>$q_1$</td><td>$q_2$</td><td>$q_3$</td><td>…</td><td>$q_n$</td></tr>
<tr><td>A várható nettó kitettség jelenértéke (szimulációból)</td><td></td><td>$v_1$</td><td>$v_2$</td><td>$v_3$</td><td>…</td><td>$v_n$</td></tr></table>
$$\text{CVA} = (1 - R)\sum_{i=1}^{n} q_i\,v_i$$
<div class="deal" data-deal="fwd"></div>
<div class="viz" id="viz-cva"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Vett opció (Hull 18.2)</span>$$f^* = 3\,e^{-0{,}015\cdot 2} = 2{,}91$$<p>Kétéves, biztosíték nélküli opció, csődmentes érték 3 dollár, a kiíró kétéves zérókupon-kötvényének hozamfelára 1,5%. Az opció értéke a csődkockázattal 2,91 dollár.</p></div>
  <div class="fcard"><span class="flabel">Új ügylet hatása (inkrementális CVA)</span>$$\Delta\text{CVA} = (1 - R)\sum_{i=1}^{n} q_i\,\Delta v_i$$<p>A korábbi szimuláció pályáit eltárolják, és csak az új ügyletet értékelik újra rajtuk. Hull példája: a 545. pályán 2,5 évnél a portfólió jelenértéke 2,3 millió, az új arany-ügyleté −4,2 millió; együtt −1,9, így a kitettség ezen a pályán 0-ra csökken.</p></div>
  <div class="fcard"><span class="flabel">CVA-kockázat</span>$$\text{CVA} = f(\text{piaci tényezők},\ \text{felárak})$$<p>A CVA maga is összetett derivatíva (az összes ügylet nettó értékétől függ). Változik, ha a piaci tényezők mozognak ($v_i$) és ha a partner felára mozog ($q_i$). A bankok fedezik (például CDS-sel a felárat), és görögbetűket számolnak rá; ehhez gyors módszer az adjungált differenciálás.</p></div>
</div>
<p>Az inkrementális CVA üzleti következménye (Hull): ha egy vállalat egy dealerrel már ötéves devizavételi ügyletben áll, és egy újabb, hároméves devizaügyletet kér, a dealer jobb árat adhat, ha az új ügyletben a vállalat <i>elad</i> devizát (az új ügylet nettósítja a régit, csökkenti a CVA-t), és rosszabbat, ha <i>vesz</i>. Biztosíték nélküli, bilaterális világban egy cég gyakran attól a dealertől kapja a legjobb árat, akivel már vannak ügyletei.</p>
</section>

<section class="sec" id="t12-dva">
<h2><span class="num">7</span>DVA: a saját csődünk értéke</h2>
<p>A DVA a CVA tükörképe: a partner várható vesztesége a <i>mi</i> csődünkből. Mivel a derivatíva zéróösszegű játék, ami a partnernek költség, az nekünk haszon: csődkor elkerüljük azokat a kifizetéseket, amelyekkel tartoznánk. Ugyanaz a képlet számolja, de $q_i$ a saját csődvalószínűségünk, $v_i$ a partner kitettsége felénk (az ügylet nekünk negatív értéke, a mi biztosítékunkkal csökkentve), $R$ pedig a partner megtérülése a mi csődünkben. A számviteli standardok mindkettőt elismerik:</p>
$$f = f_{nd} - \text{CVA} + \text{DVA}$$
<p>ahol $f_{nd}$ (no default) az ügyletek értéke, ha egyik fél sem mehet csődbe. Az előadás szerint a vett opción a kitettség mindig pozitív (csak CVA van), az eladott opción mindig negatív (csak DVA van). Egy kamatcserénél mindkettő megjelenik, mert az érték bármelyik irányba elmozdulhat.</p>
<div class="viz" id="viz-cd"></div>
<p><b>A DVA-paradoxon.</b> Ha a dealer saját felára nő (romlik a hitelképessége), a DVA nő, így nő a derivatívái könyv szerinti értéke és a nyeresége. Hull szerint 2011 harmadik negyedévében több bank milliárdos nyereséget jelentett ebből. A szabályozók ezt nem fogadják el: a DVA-ból eredő nyereséget és veszteséget kiszűrik az elsődleges alapvető tőkéből.</p>
</section>

<section class="sec" id="t12-wwr">
<h2><span class="num">8</span>Rossz és jó irányú kockázat</h2>
<p>A CVA alapképlete feltételezi, hogy $q_i$ és $v_i$ független. <b>Rossz irányú kockázat</b> (wrong-way risk) esetén pozitívan függnek: a partner akkor megy csődbe nagyobb eséllyel, amikor a kitettségünk nagy. Az előadás és Hull példája: ha a partner hitelvédelmet (CDS-t) ad el a banknak, és a referenciaentitás felára megnő, a védelem értéke nő a banknak; mivel a felárak korrelálnak, valószínűleg a partner felára (csődvalószínűsége) is nőtt. Hasonlóan rossz irányú a kockázat, ha a partner spekulál (sok hasonló ügyletet köt több dealerrel): ha a piac ellene mozdul, egyszerre nő a tartozása és a csődvalószínűsége. <b>Jó irányú kockázat</b> (right-way risk): ha a partner hitelvédelmet vesz a banktól, vagy ha egy meglévő kitettségét fedezi a bankkal (amikor az ügylet ellene mozdul, a fedezett eszköze nyer, így kisebb a csőd esélye). Kivétel, ha a partnernek likviditási gondja lesz: Hull az Ashanti Goldfields esetét említi, amely nem tudta a biztosítékot teljesíteni.</p>
<div class="viz" id="viz-wwr"></div>
<p><b>Kezelése.</b> A legegyszerűbb az alfa-szorzó: a független modellből kapott $v_i$-ket (így a CVA-t) $\alpha$-val szorozzák. A szabályozó $\alpha = 1{,}4$-et ír elő, saját modell esetén legalább 1,2-t; a bankok becslései Hull és az előadás szerint 1,07 és 1,10 közé esnek. Az 1,4-es szorzó az SA-CCR kitettségképletében ($\text{EAD} = 1{,}4\cdot(\text{RC} + \text{PFE})$) is ebből a gondolatból ered. Kifinomultabb megoldás Hull és White (2012) modellje, amelyben a hazárdráta a piaci változóktól függ.</p>
</section>

<section class="sec" id="t12-xva">
<h2><span class="num">9</span>További értékkorrekciók: FVA, MVA, KVA</h2>
<div class="deal" data-deal="xva"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">FVA: finanszírozás</span>$$\text{FVA} \gtrless 0$$<p>Ha a CCP-n elszámolt ügylet veszteséges (változó letétet kell fizetni), az ügyfél felé nyereséges ügyletre viszont nem kapunk letétet, a befizetést finanszírozni kell; ha a finanszírozási költség nagyobb, mint a letétre kapott kamat, költség keletkezik (pozitív FVA). Fordított helyzetben a kapott letét finanszírozást jelent (negatív FVA).</p></div>
  <div class="fcard"><span class="flabel">MVA: alapletét</span>$$\text{MVA} = \text{PV}\big[(\text{fin. költség} - \text{IM-kamat})\cdot\text{IM}\big]$$<p>A CCP-nél (vagy bilaterálisan harmadik félnél) elhelyezett alapletétet finanszírozni kell, és a rá kapott kamat jellemzően kisebb a bank finanszírozási költségénél.</p></div>
  <div class="fcard"><span class="flabel">KVA: tőke</span>$$\text{KVA} = \text{PV}\big[\text{tőkeköltség}\cdot\text{többlettőke}\big]$$<p>A derivatíva által okozott többlet-tőkekövetelmény költsége. A bankok a saját tőke költségét tekintik költségnek; a közgazdászok szerint a több tőke a bankot kevésbé kockázatossá teszi, ami a tőke és az adósság elvárt hozamát is csökkenti.</p></div>
</div>
<p>Az előadás szerint mindegyikhez (a CVA-hoz és a DVA-hoz hasonlóan) időigényes Monte Carlo szimuláció kell: a várható jövőbeli változó és alapletét-követelményt (FVA, MVA), illetve a várható jövőbeli tőkeszükségletet (KVA) kell becsülni. Hull megjegyzése: az FVA ügyletenként is számolható, és mivel a változó letét forrás és felhasználás is lehet, az FVA bármelyik előjelű lehet.</p>
</section>

<section class="sec" id="t12-saccr">
<h2><span class="num">10</span>A partnerkockázat a banki szabályozásban: SA-CCR és CVA-tőke</h2>
<p>A bank a partnerkockázatra tőkét tart: a kitettségértéket (EAD) a partner kockázati súlyával szorozva kapja a kockázattal súlyozott eszközértéket. Az előadás két ügylettípust különít el. Az <b>értékpapír-finanszírozó ügyleteknél</b> (repo, értékpapír-kölcsönzés, margin ügylet) hitelkockázat-mérséklési (CRM) módszereket, haircutokat használnak:</p>
<div class="deal" data-deal="repo"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Korrigált kitettség</span>$$E^* = E(1 + H_e) - C(1 - H_c - H_{fx})\cdot mm$$<p>$H_e$, $H_c$, $H_{fx}$: a kitettség, a fedezet és a devizaeltérés haircutja; $mm$: lejárati eltérés miatti korrekció. Ha a letét vagy az újraértékelés nem napi, a haircutot növelni kell.</p></div>
  <div class="fcard"><span class="flabel">Tőkekövetelmény</span>$$\text{tőke} = E^*\cdot\text{kockázati súly}\cdot 8\%$$<p>Például $E = 100$, $H_e = 0$, $C = 105$ állampapír $H_c = 4\%$-kal: $E^* = 100 - 105\cdot 0{,}96 = -0{,}8 \to 0$, nincs tőkekövetelmény. 2%-os devizaeltérési haircuttal $E^* = 100 - 105\cdot 0{,}94 = 1{,}3$.</p></div>
  <div class="fcard"><span class="flabel">Sztenderd vagy saját</span>$$H = \text{felügyeleti vagy saját becslés}$$<p>Sztenderd felügyeleti haircutok, saját számítású haircutok, vagy VaR-módszer közül lehet választani.</p></div>
</div>
<p>Az <b>OTC-derivatíváknál</b> a CRR (az EU tőkekövetelmény-rendelete) több módszert enged; a CRR2 (2021 júniusától) vezette be az SA-CCR-t (standardised approach for counterparty credit risk), és a régi módszereket egyszerűsített változatokra cserélte:</p>
<table class="t"><tr><th>Módszer</th><th>Kitettség</th><th>Mit ismer el?</th><th>Ki választhatja?</th></tr>
<tr><td>Eredeti kitettség (CRR2)</td><td>$1{,}4\cdot(\text{RC} + \text{PFE})$, $\text{RC} = \max(\text{CMV}, 0)$, PFE = névérték × felügyeleti szorzó</td><td>nettósítást az RC-ben, de a PFE-ben nem; fedezetet, letétet nem</td><td>kis intézmény (a származtatott pozíciók 5%-a és 100 millió euró alatt)</td></tr>
<tr><td>Egyszerűsített SA-CCR</td><td>$1{,}4\cdot(\text{RC} + \text{PFE})$, egyszerűbb többletszámítás</td><td>nettósítást igen, fedezetet, letétet nem</td><td>közepes intézmény (10% és 300 millió euró alatt)</td></tr>
<tr><td>SA-CCR</td><td>$1{,}4\cdot(\text{RC} + \text{PFE})$</td><td>nettósítás, fedezet és letét az RC-ben; a PFE fedezeti halmazonként teljesen nettósít; a negatív érték csökkenti a PFE-t</td><td>bárki; a nagy bankoknak kötelező</td></tr>
<tr><td>Piaci árazás (CRR, régi)</td><td>$\text{RC} + \text{PFE}$, ügyletenkénti pozitív érték + névérték × szorzó</td><td>korlátozott nettósítás</td><td>a CRR2 előtt</td></tr></table>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Pótlási költség</span>$$\text{RC} = \max\big(\text{CMV} - \text{VM} - \text{NICA};\ \text{TH} + \text{MTA} - \text{NICA};\ 0\big)$$<p>CMV: a nettósítási halmaz piaci értéke; VM: kapott változó letét; NICA: a nettó független biztosíték (például alapletét); TH, MTA: küszöb és minimális átutalás.</p></div>
  <div class="fcard"><span class="flabel">Lehetséges jövőbeli kitettség</span>$$\text{PFE} = m\cdot\text{AddOn}^{\text{agg}}$$<p>$m$ szorzó: pozitív pótlási költségnél 1, negatívnál 1 alatti (legalább 0,05). A többlet (AddOn) eszközosztályonként és fedezeti halmazonként: deviza esetén $\text{AddOn}^{FX}_j = \text{SF}^{FX}\cdot|\text{EffNot}_j|$, $\text{SF}^{FX} = 4\%$.</p></div>
  <div class="fcard"><span class="flabel">Kockázati pozíció</span>$$\text{RP} = \delta\cdot\text{AdjNot}\cdot\text{MF}, \quad \text{MF} = \sqrt{\min\big(\max(M, \tfrac{10}{252}), 1\big)}$$<p>$\delta$: felügyeleti delta (határidősnél ±1, opciónál Black–Scholes-delta 15%-os felügyeleti devizavolatilitással); AdjNot: a forintosított névérték; MF: lejárati tényező letét nélküli halmazra, $M$ a hátralévő futamidő években.</p></div>
</div>
<div class="viz" id="viz-saccr"></div>
<p>Az előadás összehasonlítása ugyanerre a portfólióra (forintban):</p>
<table class="t"><tr><th>Módszer</th><th>RC</th><th>PFE</th><th>Kitettségérték</th><th>RWE</th></tr>
<tr><td>CRR piaci árazás</td><td>19 786 768</td><td>5 182 988</td><td>24 969 755</td><td>23 019 120</td></tr>
<tr><td>Eredeti kitettség</td><td>18 321 704</td><td>21 468 286</td><td>55 705 985</td><td>47 901 325</td></tr>
<tr><td>Egyszerűsített SA-CCR</td><td>18 321 703</td><td>13 930 102</td><td>45 152 527</td><td>44 227 150</td></tr>
<tr><td>SA-CCR</td><td>17 025 904</td><td>4 545 722</td><td>30 200 274</td><td>28 435 835</td></tr></table>
<p>Az előadás állítása, hogy „az SA-CCR majdnem mindig a legalacsonyabb tőkekövetelményt adja”, a CRR2-ben választható módszerekre igaz: itt a 30,2 millió jóval kevesebb, mint a 45,2 és 55,7 millió. A régi piaci árazás módszere ebben a példában kisebb kitettséget ad, mert abban nincs 1,4-es szorzó. Az SA-CCR előnye annál nagyobb, minél több partnerrel van a banknak nettósítási és letéti megállapodása, mert csak ez ismeri el teljesen a biztosítékot és a halmazon belüli ellentétes pozíciókat.</p>
<p><b>CVA-tőke.</b> A Bázel III óta a bankoknak a CVA piaci ingadozására (a partnerek felárainak változására) is tőkét kell tartaniuk, mert a válságban ez okozta a partnerkockázati veszteségek nagyobb részét. A szabályozó a fenti $\Delta\text{CVA}$-képletet (a második rendű taggal) írja elő a felárkockázat beépítésére; az EU-ban a CRR3 2025-től az új, alap- és sztenderd CVA-módszereket (BA-CVA, SA-CVA) alkalmazza.</p>
</section>

<section class="sec" id="t12-eszkozok">
<h2><span class="num">11</span>A kockázatcsökkentés eszközei</h2>
<table class="t"><tr><th>Eszköz</th><th>Mit csinál?</th><th>Korlátja</th></tr>
<tr><td>Nettósítás (ISDA)</td><td>az ügyleteket csődkor és a letétnél egy ügyletként kezeli</td><td>jogilag érvényesíthető kell legyen; csak egy partneren (halmazon) belül</td></tr>
<tr><td>Változó letét</td><td>naponta fedezi az értékváltozást</td><td>a kockázati időszak alatti elmozdulást nem; küszöb, MTA</td></tr>
<tr><td>Alapletét (harmadik félnél)</td><td>fedezi a lezárásig tartó elmozdulást, magas percentilisen</td><td>drága (MVA), likviditást köt le</td></tr>
<tr><td>Haircut</td><td>a nem készpénzes biztosíték értékcsökkenését fedezi</td><td>szélsőséges piacon a biztosíték értéke jobban eshet</td></tr>
<tr><td>Leminősítési záradék, lezárási jog</td><td>romló partnertől több biztosítékot kér vagy kilép</td><td>ugrásszerű csőd ellen nem véd; sok záradék önbeteljesítő (AIG)</td></tr>
<tr><td>Központi elszámolás (CCP)</td><td>a partnerkockázatot a CCP-re terheli, multilaterális nettósítás</td><td>koncentrált kockázat; a nem szabványos ügyletekkel nem nettósít</td></tr>
<tr><td>CVA árazása és fedezése</td><td>a várható veszteséget beárazza, a felárkockázatot CDS-sel fedezi</td><td>modellkockázat, rossz irányú kockázat</td></tr>
<tr><td>Limitek, diverzifikáció</td><td>partnerenkénti PFE-limit, koncentráció kerülése</td><td>a piaci stressz mindenkit egyszerre érint</td></tr>
<tr><td>Portfóliótömörítés (compression)</td><td>az egymást kioltó ügyleteket több fél között megszünteti, kisebb bruttó névérték</td><td>csak azonos típusú, szabványos ügyletekre</td></tr></table>
<p>Az előadás összefoglalása: bilaterális elszámolásban a fő elemek a nettósítás, a biztosíték és a CVA-számítás, központi elszámolásban a letét és a napi elszámolás. Az OTC és a tőzsdei piac egyre inkább hasonlít egymásra a kereskedés, az elszámolás és a kockázatkezelés módjában. Az előadás adatai szerint az OTC-derivatívák 667 ezer milliárd dolláros névértékéből a piaci érték kb. 18 ezer milliárd, a nettósítás utáni kitettség pedig kb. 3 ezer milliárd dollár: a névérték tehát nagyon túlbecsüli a valódi partnerkockázatot.</p>
</section>

<section class="sec" id="t12-folyamat">
<h2><span class="num">12</span>Hogyan köt és kezel egy bank egy OTC-derivatívát?</h2>
<h3>Bilaterális ügylet (például vállalati ügyféllel kötött kamatcsere)</h3>
<ol class="steps">
  <li><span class="who">Ügyfél, bank jogi osztálya</span><b>Keretszerződés.</b> Az ügyfélazonosítás (KYC) után a felek ISDA Master Agreementet és CSA-t kötnek: nettósítás, csődesemények, biztosíték (ha van), küszöb, MTA, elfogadható eszközök, haircutok, leminősítési záradék.</li>
  <li><span class="who">Hitelkockázat-kezelés</span><b>Partnerlimit.</b> A partner belső minősítése és PFE-limitje; az új ügylet hatása a limitre (a meglévő ügyletekkel nettósítva).</li>
  <li><span class="who">Kereskedő, xVA-deszk</span><b>Árazás.</b> A csődmentes ár mellé az inkrementális CVA (és FVA, KVA) kerül: ezt a felárban felszámítják az ügyfélnek, a CVA-deszk pedig átveszi és fedezi a kockázatot.</li>
  <li><span class="who">Back office</span><b>Visszaigazolás és jelentés.</b> Az ügyletet visszaigazolják (confirmation), és az EMIR szerint jelentik egy kereskedési adattárnak.</li>
  <li><span class="who">Kockázatkezelés, collateral management</span><b>Napi élet.</b> Napi újraértékelés, letéthívás (margin call) a CSA szerint, viták rendezése, a CVA és a kitettség-limitek napi frissítése.</li>
  <li><span class="who">Jogi osztály, kockázatkezelés</span><b>Csődesemény.</b> Ha a partner nem fizet, a bank felmondja és lezárja az összes ügyletet, nettósítja, a biztosítékot birtokba veszi, a maradék követelést a csődeljárásban érvényesíti, és új partnerrel pótolja a fedezeteket.</li>
</ol>
<h3>Központilag elszámolt ügylet (két bank közötti szabványos kamatcsere)</h3>
<ol class="steps">
  <li><span class="who">Kereskedők</span><b>Kötés platformon.</b> A szabványos ügyletet elektronikus platformon kötik (az EU-ban MTF/OTF, az USA-ban SEF).</li>
  <li><span class="who">Platform, klíringtag</span><b>Benyújtás a CCP-nek.</b> Az ügylet automatikusan a CCP-hez kerül; ha valamelyik fél nem tag, egy klíringtagon keresztül számol el (ügyfélklíring).</li>
  <li><span class="who">CCP</span><b>Nováció.</b> A CCP befogadja az ügyletet (díj ellenében), és két ügylet jön létre: mindkét fél a CCP-vel szerződik.</li>
  <li><span class="who">Tagok</span><b>Letétek.</b> Alapletét a portfólió kockázatára, napi változó letét az értékváltozásra, és garanciaalap-hozzájárulás.</li>
  <li><span class="who">CCP</span><b>Csődkezelés.</b> Ha egy tag nem fizet, a CCP lezárja vagy aukción eladja a pozícióit, és a veszteséget a veszteségfedezési lépcső szerint fedezi.</li>
</ol>
</section>

<section class="sec" id="t12-hibak">
<h2><span class="num">13</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A kitettség az ügylet piaci értéke.</b><p class="ok">✓ A pozitív része, $\max(V, 0)$ (biztosítékkal $\max(V - C, 0)$). Negatív értéknél nincs kitettség: csődkor is ki kell fizetnünk, amivel tartozunk.</p></div>
  <div class="bad"><b>✗ A CVA-hoz a minősítési táblák valós csődvalószínűsége kell.</b><p class="ok">✓ A CVA értékelés, ezért a felárakból kapott kockázatsemleges csődvalószínűség kell ($\lambda = s/(1 - R)$). A PFE forgatókönyv-elemzés, ott a valós világ lenne a helyes.</p></div>
  <div class="bad"><b>✗ A változó letét megszünteti a partnerkockázatot.</b><p class="ok">✓ A kockázati időszak (kb. 10 nap) alatti elmozdulás, a küszöb, az MTA és a pótlás költsége megmarad: ezért kell alapletét.</p></div>
  <div class="bad"><b>✗ A központi elszámolás mindig csökkenti a kitettséget.</b><p class="ok">✓ Ha csak a szabványos ügyletek mennek CCP-re, a nem szabványosakkal való nettósítás elveszhet, és a kitettség nőhet (Hull 6.3. ábra). A kockázat ráadásul a CCP-re koncentrálódik.</p></div>
  <div class="bad"><b>✗ Eladott opción CVA-t kell számolni.</b><p class="ok">✓ Az eladott opció mindig kötelezettség: a partner csődje nem okoz veszteséget, csak DVA van. A vett opción csak CVA.</p></div>
  <div class="bad"><b>✗ A DVA-nyereség a jó teljesítmény jele.</b><p class="ok">✓ Éppen a romló hitelképesség (növekvő saját felár) okozza; ezért a szabályozó kiszűri a tőkéből.</p></div>
  <div class="bad"><b>✗ A kétoldalú alapletétet a felek egymásnak utalják.</b><p class="ok">✓ Úgy kioltaná egymást; harmadik félnél, elkülönítve kell elhelyezni.</p></div>
</div>
</section>

<section class="sec" id="t12-quiz">
<h2><span class="num">14</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Hull 18.3: a bank két év múlva 1500-ért vesz aranyat, a határidős ár 1600, σ = 20%, r = 5%, R = 30%, q₁ = 2%, q₂ = 3% (év közepi csőd). Mennyi a CVA és az ügylet értéke?</summary>
<div class="ans">$v_1 = e^{-0{,}1}[1600 N(0{,}5271) - 1500 N(0{,}3856)] = 132{,}38$, $v_2 = e^{-0{,}1}[1600N(0{,}3860) - 1500N(0{,}1410)] = 186{,}65$. $\text{CVA} = 0{,}7\cdot(0{,}02\cdot 132{,}38 + 0{,}03\cdot 186{,}65) = 5{,}77$. Csődmentes érték $100e^{-0{,}1} = 90{,}48$, így az érték $90{,}48 - 5{,}77 = 84{,}71$ dollár/uncia.</div></details>
<details><summary>Egy kétéves, biztosíték nélküli opció csődmentes értéke 3 dollár; a kiíró kétéves kötvényének hozamfelára 1,5%. Mennyit ér az opció?</summary>
<div class="ans">$3e^{-0{,}015\cdot 2} = 2{,}91$ dollár (Hull 18.2). A vett opció mindig követelés, ezért a partner felárával kell diszkontálni.</div></details>
<details><summary>Kétoldalú, nulla küszöbű CSA, 10 napos kockázati időszak. Az ügylet értéke csődkor −50, 10 nappal korábban −55. Mekkora a kitettség?</summary>
<div class="ans">5. Mi adtunk 55 biztosítékot (a 10 nappal korábbi érték szerint), de csak 50-nel tartozunk; a többletet csődkor nem kapjuk vissza (Hull 18.1, 4. eset).</div></details>
<details><summary>Egy partnerrel három ügyletünk van: +10, −5 és +3 millió. Mennyi a kitettség nettósítással és nélküle?</summary>
<div class="ans">Nélküle $10 + 3 = 13$ millió, nettósítással $\max(8, 0) = 8$ millió.</div></details>
<details><summary>SA-CCR: RC = 17,03 millió Ft, AddOn = 4,55 millió Ft, a pótlási költség pozitív. Mennyi a kitettségérték?</summary>
<div class="ans">Pozitív RC-nél a szorzó 1, így $\text{PFE} = 4{,}55$ millió, $\text{EAD} = 1{,}4\cdot(17{,}03 + 4{,}55) = 30{,}2$ millió Ft (az előadás Budapest Bank-példája).</div></details>
<details><summary>Milyen sorrendben fedezik egy CCP-tag csődjének veszteségét?</summary>
<div class="ans">A csődbe ment tag alapletétje, a garanciaalap-hozzájárulása, (EMIR: a CCP elkülönített saját forrása), a többi tag garanciaalap-hozzájárulása, a CCP maradék tőkéje, végül pótbefizetés és helyreállítási eszközök.</div></details>
<details><summary>Miért van a kamatcsere várható kitettségének maximuma a futamidő harmadánál?</summary>
<div class="ans">Egyszerű modellben $\text{EE}(t) \propto \sigma\sqrt{t}\,(T - t)$: a kamat eltérése $\sqrt{t}$-vel nő, a hátralévő fizetések száma $(T - t)$-vel csökken. A deriváltja $(T - t)/(2\sqrt{t}) - \sqrt{t} = 0$, ahonnan $t = T/3$.</div></details>
<details><summary>Lezáráskor az ügylet középértéke a nem csődölő félnek 20 millió, a vételi ár 18, az eladási 22. Mennyi a lezárási összeg? És ha −20 millió?</summary>
<div class="ans">22 millió, mert ennyibe kerül pótolni az ügyletet; −20 millió esetén −18 millió (egy harmadik fél csak 18-at fizetne a pozícióért). A nem csődölő fél a saját javára fél különbözettel korrigál.</div></details>
<details><summary>Miért rossz irányú kockázat, ha egy bankkal szoros kapcsolatban álló pénzügyi cégtől veszünk CDS-védelmet egy harmadik bankra?</summary>
<div class="ans">Mert ha a referenciabank felára nő (a védelem értéke nekünk nő), valószínűleg az eladó pénzügyi cég felára is nő: a kitettségünk és a partner csődvalószínűsége együtt nő.</div></details>
<details><summary>Mi a DVA-paradoxon?</summary>
<div class="ans">Ha a bank hitelképessége romlik, a felára és így a DVA nő, ami könyv szerinti nyereséget okoz (2011 III. negyedévében több milliárd dollárt). A szabályozók ezt kiszűrik a tőkéből.</div></details>
</div>
</section>
`;

  // ---------- 1. Kitettségprofil ----------
  function vizExp(root) {
    const f = frame(root, 'Kitettségprofil: mennyit veszíthetünk, ha a partner később megy csődbe?', 'Halvány vonalak: az ügylet szimulált piaci értéke (V) 25 pályán. Kék: várható kitettség, EE = átlag(max(V, 0)); piros: 97,5%-os csúcskitettség (PFE). 1500 szimulált pálya, névérték 100 millió.');
    let mode = 0;
    const NAMES = ['Kamatcsere (IRS)', 'Devizacsere (CCS)', 'Határidős vétel', 'Vett opció'];
    modeButtons(f, NAMES, i => { mode = i; upd(); }, 0);
    const sT = slider(f.ctr, { label: 'Futamidő T (év)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'A kockázati tényező volatilitása σ', min: 0.05, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    function upd() {
      const T = sT.value, s = sS.value, M = 1500, nt = 50, dt = T / nt, g = rng(77), NV = 100, S0 = 0.04, sn = s * S0;
      const tt = Array.from({ length: nt + 1 }, (_, k) => k * dt), cols = tt.map(() => new Float64Array(M)), show = [];
      const val = (W, t) => {
        if (mode === 0) return NV * sn * W * (T - t);
        if (mode === 1) return NV * (Math.exp(s * W - s * s * t / 2) - 1) * (1 + S0 * (T - t));
        const Fr = Math.exp(s * W - s * s * t / 2);
        if (mode === 2) return NV * (Fr - 1);
        const tau = T - t; if (tau < 1e-9) return NV * Math.max(Fr - 1, 0);
        const d1 = (Math.log(Fr) + s * s * tau / 2) / (s * Math.sqrt(tau)); return NV * (Fr * N(d1) - N(d1 - s * Math.sqrt(tau)));
      };
      for (let p = 0; p < M; p++) {
        let W = 0; const path = [[0, val(0, 0)]]; cols[0][p] = Math.max(val(0, 0), 0);
        for (let k = 1; k <= nt; k++) { W += Math.sqrt(dt) * normal(g); const v = val(W, tt[k]); cols[k][p] = v; if (p < 25) path.push([tt[k], v]); }
        if (p < 25) show.push(path);
      }
      const EE = [], PFE = [], NEE = [];
      cols.forEach((c, k) => { let sp = 0, sn2 = 0; const pos = new Float64Array(M); for (let p = 0; p < M; p++) { pos[p] = Math.max(c[p], 0); sp += pos[p]; sn2 += Math.max(-c[p], 0); }
        pos.sort(); EE.push([tt[k], sp / M]); NEE.push([tt[k], sn2 / M]); PFE.push([tt[k], pos[Math.floor(0.975 * M)]]); });
      const mx = EE.reduce((a, b) => (b[1] > a[1] ? b : a)), mp = PFE.reduce((a, b) => (b[1] > a[1] ? b : a)), epe = EE.slice(1).reduce((a, b) => a + b[1], 0) / nt;
      const lo = Math.min(...show.flat().map(p => p[1]), 0), hi = Math.max(...show.flat().map(p => p[1]), mp[1]);
      draw(f.plot, {
        width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 'Idő (év)', format: v => n1(v) }, y: { domain: [lo - 0.05 * (hi - lo), hi + 0.08 * (hi - lo)], label: 'Érték, kitettség (millió)', format: n1 },
        legend: [{ label: 'Szimulált érték (V)', color: MUTED }, { label: 'Várható kitettség (EE)', color: C1 }, { label: 'PFE (97,5%)', color: C2 }],
        series: show.map(p => ({ type: 'line', data: p, color: 'color-mix(in srgb, var(--text-secondary) 45%, transparent)', width: 1, hover: false }))
          .concat([{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: EE, color: C1, opacity: 0.18, base: 0 }, { type: 'line', data: EE, color: C1, width: 2.6, name: 'EE' }, { type: 'line', data: PFE, color: C2, width: 2.2, dash: '6 4', name: 'PFE' },
            { type: 'points', data: [mx], color: C1, r: 5 }]),
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])} év: ${n2(p[1])} millió`,
      });
      f.out.innerHTML = `<span>EE maximuma: <b>${n2(mx[1])}</b> (t = ${n2(mx[0])} év)</span><span>PFE maximuma: <b>${n2(mp[1])}</b></span><span>EPE (az EE időbeli átlaga): <b>${n2(epe)}</b></span>`;
      const k3 = Math.round(nt / 3), t3 = tt[k3];
      const mdl = [String.raw`V_t = 100\cdot\sigma_n W_t\cdot(T - t), \quad \sigma_n = \sigma\cdot 4\% = ${F(sn * 100, 2)}\%`, String.raw`V_t = 100\cdot(X_t/X_0 - 1)\cdot(1 + 4\%\cdot(T - t)), \quad X_t \text{ lognormális}`,
        String.raw`V_t = 100\cdot(F_t/F_0 - 1), \quad K = F_0,\ r = 0`, String.raw`V_t = 100\cdot\big[\tfrac{F_t}{F_0}N(d_1) - N(d_2)\big] \ge 0, \quad \text{ATM vételi opció}`][mode];
      const why = [
        `Kamatcserénél az ábrán is látszik a „púp”: egyszerű modellben \\(\\text{EE}(t) = 100\\,\\sigma_n\\sqrt{t}\\,(T - t)\\,\\varphi(0)\\), amelynek maximuma \\(t = T/3\\)-nál van. Itt \\(t = ${F(t3, 2)}\\)-nál a képlet \\(${F(100 * sn * Math.sqrt(t3) * (T - t3) * 0.3989, 2)}\\), a szimuláció \\(${F(EE[k3][1], 2)}\\).`,
        'Devizacserénél a lejáratkori tőkecsere miatt a kitettség a lejáratig nő (nagyjából \\(\\sqrt{t}\\)-vel), és csak a lejáratkor tűnik el: ezért nagyobb a dealer kockázata, mint kamatcserénél.',
        `Határidős ügyletnél az EE egy \\(t\\)-ben lejáró ATM opció értéke a határidős árra: \\(100[N(\\sigma\\sqrt{t}/2) - N(-\\sigma\\sqrt{t}/2)]\\), a lejáratkor \\(${F(100 * (N(s * Math.sqrt(T) / 2) - N(-s * Math.sqrt(T) / 2)), 2)}\\) (szimuláció: \\(${F(EE[nt][1], 2)}\\)).`,
        `Vett opciónál a kitettség mindig az opció értéke (soha nem negatív), és az EE (r = 0 mellett) végig a mai opciós díj: \\(${F(EE[0][1], 2)}\\). A partner csődjének itt csak CVA-ja van, DVA-ja nincs.`][mode];
      explain(f.calc, null, [
        [`<b>Az ügylet értéke</b> (${NAMES[mode]}) a szimulált kockázati tényezőből, \\(W_t\\) standard Wiener-folyamat:`, mdl],
        ['<b>Kitettség</b> pályánként és időpontonként; az EE ezek átlaga az 1500 pályán:', String.raw`E_t = \max(V_t, 0), \qquad \text{EE}(t) = \frac{1}{1500}\sum_{p} E_t^{(p)} \;\Rightarrow\; \max_t \text{EE}(t) = ${F(mx[1], 2)} \text{ (}t = ${F(mx[0], 2)}\text{)}`],
        ['<b>PFE</b>: a kitettségek 97,5%-os percentilise, vagyis 1500 pályából a 38. legnagyobb érték:', String.raw`\text{PFE}_{\max} = ${F(mp[1], 2)}, \qquad \text{EPE} = \frac{1}{T}\int_0^T \text{EE}(t)\,dt \approx ${F(epe, 2)}`],
        [`<b>Miért ilyen az alakja?</b> ${why}`, null],
        [`A negatív érték (amikor mi tartozunk) átlaga ugyanezeken a pályákon \\(${F(NEE[EE.indexOf(mx)][1], 2)}\\) az EE csúcsánál: ez a partner kitettsége felénk, ebből számolódik a DVA (7. szakasz).`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Nettósítás (Hull 6.3) ----------
  function vizNet(root) {
    const f = frame(root, 'Nettósítás három szereplővel és egy CCP-vel (Hull 6.3. ábra)', 'Szaggatott: szabványos ügyletek (központilag elszámolhatók); folytonos: nem szabványos ügyletek (bilaterálisak maradnak). A nyíl az adóstól a hitelező felé mutat, a szám az ügylet értéke a hitelezőnek.');
    let mode = 1;
    modeButtons(f, ['Nettósítás nélkül', 'Bilaterális nettósítás', 'Szabványos ügyletek CCP-n'], i => { mode = i; upd(); }, 1);
    const sk = slider(f.ctr, { label: 'A szabványos ügyletek értékének szorzója k', min: 0, max: 3, step: 0.1, value: 1, format: n1 }, upd);
    const TR = [{ a: 'A', b: 'B', ns: -100, st: 50 }, { a: 'A', b: 'C', ns: -90, st: 70 }, { a: 'B', b: 'C', ns: 20, st: 30 }], P = ['A', 'B', 'C'];
    const host = document.createElement('div'); host.className = 'deal'; f.plot.before(host);
    function expo(m, k) {
      const e = { A: 0, B: 0, C: 0 }, ccp = { A: 0, B: 0, C: 0 };
      TR.forEach(t => {
        const st = k * t.st;
        if (m === 0) { [t.ns, st].forEach(v => { if (v > 0) e[t.a] += v; else e[t.b] += -v; }); }
        else if (m === 1) { const v = t.ns + st; if (v > 0) e[t.a] += v; else e[t.b] += -v; }
        else { if (t.ns > 0) e[t.a] += t.ns; else e[t.b] += -t.ns; ccp[t.a] += st; ccp[t.b] -= st; }
      });
      const inc = {}; P.forEach(p => { inc[p] = e[p] + (m === 2 ? Math.max(ccp[p], 0) : 0); });
      return { e, inc, ccp };
    }
    function upd() {
      const k = sk.value, r = expo(mode, k), nodes = { A: party(150, 60, 'A', '', 'bank', 90), B: party(750, 60, 'B', '', 'bank', 90), C: party(450, 300, 'C', '', 'bank', 90) }, edges = [];
      const ed = (t, v, typ, lane) => { if (Math.abs(v) < 1e-9) return; const [cr, db] = v > 0 ? [t.a, t.b] : [t.b, t.a]; if (db === t.b) lane = -lane;
        edges.push({ from: db, to: cr, label: (typ === 'ns' ? 'nem szabv. ' : typ === 'st' ? 'szabv. ' : 'nettó ') + n0(Math.abs(v)), color: typ === 'ns' ? 'c2' : typ === 'st' ? 'c1' : 'c3', dash: typ === 'st' ? '6 4' : '', lane }); };
      if (mode === 0) TR.forEach(t => { ed(t, t.ns, 'ns', -1.5); ed(t, k * t.st, 'st', 1.5); });
      else if (mode === 1) TR.forEach(t => ed(t, t.ns + k * t.st, 'net', 0));
      else {
        nodes.X = party(450, 170, 'CCP', '', 'ccp', 90);
        TR.forEach(t => ed(t, t.ns, 'ns', 0));
        P.forEach(p => { const v = r.ccp[p]; if (Math.abs(v) < 1e-9) return; edges.push(v > 0 ? { from: 'X', to: p, label: 'szabv. nettó ' + n0(v), color: 'c1', dash: '6 4', at: 0.55 } : { from: p, to: 'X', label: 'szabv. nettó ' + n0(-v), color: 'c1', dash: '6 4', at: 0.45 }); });
      }
      deal(host, { w: 900, h: 350, aria: 'Nettósítási példa', nodes, edges, _id: 9120 });
      const all = [0, 1, 2].map(m => expo(m, k)), avg = o => (o.A + o.B + o.C) / 3, mxv = Math.max(...all.flatMap(o => P.map(p => o.inc[p])), 1);
      f.plot.innerHTML = '';
      f.out.innerHTML = `<div class="dbars pos" style="width:100%">${P.map(p => pbar(p + ' kitettsége', r.inc[p], mxv, n0(r.inc[p]))).join('')}
        ${pbar('Átlag', avg(r.inc), mxv, n1(avg(r.inc)), true)}${mode === 2 ? pbar('Átlag a CCP nélkül', avg(r.e), mxv, n1(avg(r.e)), false, 'mut') : ''}</div>`;
      const steps = [];
      if (mode === 0) steps.push(['<b>Nettósítás nélkül</b> minden ügyletet külön nézünk: a hitelező kitettsége minden pozitív értékű ügylet összege.', String.raw`A: ${F(50 * k, 0)} + ${F(70 * k, 0)} = ${F(r.inc.A, 0)}, \quad B: 100 + 20 + ${F(30 * k, 0)} = ${F(r.inc.B, 0)}, \quad C: 90 = ${F(r.inc.C, 0)}`]);
      if (mode === 1) steps.push(['<b>Bilaterális nettósítás</b>: páronként összeadjuk a két ügylet értékét, és csak a pozitív nettó számít.', String.raw`A\text{–}B: -100 + ${F(50 * k, 0)} = ${F(-100 + 50 * k, 0)}, \quad A\text{–}C: -90 + ${F(70 * k, 0)} = ${F(-90 + 70 * k, 0)}, \quad B\text{–}C: 20 + ${F(30 * k, 0)} = ${F(20 + 30 * k, 0)} \;\text{(}B\text{-nek)}`]);
      if (mode === 2) steps.push(['<b>CCP</b>: a nem szabványos ügyletek bilaterálisak maradnak, a szabványosakat partnerenként a CCP felé nettósítjuk.', String.raw`\text{CCP felé: } A: ${F(50 * k, 0)} + ${F(70 * k, 0)} = ${F(r.ccp.A, 0)}, \quad B: -${F(50 * k, 0)} + ${F(30 * k, 0)} = ${F(r.ccp.B, 0)}, \quad C: -${F(70 * k, 0)} - ${F(30 * k, 0)} = ${F(r.ccp.C, 0)}`]);
      steps.push(['<b>Átlagos kitettség</b> a három módon (Hull, k = 1: 120, 40 és 110, illetve 70 a CCP nélkül):', String.raw`\text{nettósítás nélkül } ${F(avg(all[0].inc), 1)}, \quad \text{bilaterális } ${F(avg(all[1].inc), 1)}, \quad \text{CCP-vel } ${F(avg(all[2].inc), 1)}\ (\text{CCP nélkül } ${F(avg(all[2].e), 1)})`]);
      steps.push([`<b>Tanulság.</b> ${avg(all[2].inc) > avg(all[1].inc) ? 'Itt a központi elszámolás <b>növeli</b> a kitettséget: a szabványos ügyletek már nem nettósíthatók a nem szabványosakkal, mert más halmazba kerülnek.' : 'Itt a központi elszámolás nem növeli a kitettséget: a szabványos ügyletek multilaterális nettósítása többet hoz, mint amennyit a bilaterális nettósítás elvesztése okoz.'} Próbáld ki: k = 0 esetén nincs szabványos ügylet, a CCP semmit nem változtat; nagy k-nál a CCP multilaterális nettósítása kezd dominálni.`, null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 4. CCP veszteségfedezési lépcső ----------
  function vizWF(root) {
    const f = frame(root, 'A CCP veszteségfedezési lépcsője (EMIR-sorrend)', 'Egy tag csődbe megy; a CCP a pozícióit lezárja, és a lezárás vesztesége lépcsőzetesen fogy el a rétegeken. A sáv a réteg kapacitását, a kitöltés a felhasznált részt mutatja (millió euró).');
    const sL = slider(f.ctr, { label: 'A lezárás vesztesége (millió)', min: 0, max: 400, step: 5, value: 90, format: n0 }, upd);
    const sI = slider(f.ctr, { label: 'A csődös tag alapletétje (millió)', min: 10, max: 150, step: 5, value: 60, format: n0 }, upd);
    function upd() {
      const L = sL.value, layers = [['1. A csődös tag alapletétje', sI.value, 'a csődbe ment tagé'], ['2. A csődös tag garanciaalap-hozzájárulása', 20, 'a csődbe ment tagé'], ['3. A CCP elkülönített saját forrása', 10, 'a CCP részvényeseié'],
        ['4. A többi tag garanciaalap-hozzájárulása', 150, 'a túlélő tagoké (kölcsönös)'], ['5. A CCP további tőkéje', 40, 'a CCP részvényeseié'], ['6. Pótbefizetés, helyreállítás', 100, 'tagok, helyreállítási terv']];
      let rest = L; const used = layers.map(l => { const u = Math.min(rest, l[1]); rest -= u; return u; });
      const mx = Math.max(...layers.map(l => l[1]));
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${layers.map((l, i) => pbar(l[0], used[i], l[1], `${n0(used[i])} / ${n0(l[1])}`, false, i < 2 ? '' : i === 2 || i === 4 ? 'mut' : 'neg')).join('')}</div>`;
      const hit = used.map((u, i) => [u, i]).filter(x => x[0] > 0).map(x => x[1]), last = hit.length ? hit[hit.length - 1] : -1;
      f.out.innerHTML = `<span>A csődös tag viseli: <b>${n0(used[0] + used[1])}</b></span><span>A CCP viseli: <b>${n0(used[2] + used[4])}</b></span><span>A túlélő tagok viselik: <b>${n0(used[3] + used[5])}</b></span>${rest > 0 ? `<span>Fedezetlen: <b>${n0(rest)}</b> (szanálás)</span>` : ''}`;
      explain(f.calc, null, [
        ['<b>Először a csődbe ment tag forrásai</b> fogynak: az alapletétje (amely a pozícióinak 5 napos, 99,5%-os elmozdulására méretezett), majd a garanciaalap-befizetése.', String.raw`\min(${F(L, 0)};\ ${F(sI.value, 0)}) = ${F(used[0], 0)}, \qquad \min(${F(L - used[0], 0)};\ 20) = ${F(used[1], 0)}`],
        ['<b>A CCP saját forrása</b> (skin in the game) az EMIR szerint a túlélő tagok pénze előtt jön: így a CCP-nek is fáj, ha rosszul méretezi a letéteket.', String.raw`${F(used[2], 0)} \text{ a } 10\text{-ből}`],
        ['<b>A kölcsönösség</b>: ezután a túlélő tagok garanciaalapja viseli a veszteséget. Ezért figyeli minden tag, kit vesz fel a CCP, és ezért kell a garanciaalapot legalább a két legnagyobb tag egyidejű csődjére méretezni (Cover 2, EMIR).', String.raw`${F(used[3], 0)} \text{ a } 150\text{-ből}`],
        [`<b>Eredmény</b>: a ${n0(L)} milliós veszteségből ${last < 0 ? 'semmit nem kell fedezni.' : `az utolsó érintett réteg: „${layers[last][0].slice(3)}”.`} Ha a veszteség a csődös tag forrásain belül marad (itt ${n0(sI.value + 20)} millióig), a többiek semmit nem veszítenek: ez a jól méretezett alapletét célja.`, null],
      ]);
    }
    upd();
  }

  // ---------- 5. Biztosíték és kockázati időszak ----------
  function vizColl(root) {
    const f = frame(root, 'Biztosíték, küszöb és kockázati időszak: mennyi kitettség marad?', 'Egy szimulált pálya: az ügylet értéke (V), a napi letéthívással kapott biztosíték (C) és a kockázati időszak miatt megmaradó kitettség, ha a partner aznap csődbe menne: E = max(V − C(10 nappal korábban), 0). A kiírásban 400 pálya átlaga.');
    const sTH = slider(f.ctr, { label: 'Küszöb TH (millió)', min: 0, max: 20, step: 1, value: 0, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'Kockázati időszak (nap)', min: 0, max: 20, step: 1, value: 10, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'Minimális átutalás MTA (millió)', min: 0, max: 5, step: 0.5, value: 0.5, format: n1 }, upd);
    function run(g, TH, c, MTA, keep) {
      const D = 250, sd = 20 / Math.sqrt(250); let V = 0, Cc = 0; const Vs = [0], Cs = [0];
      for (let d = 1; d <= D; d++) {
        V += sd * normal(g);
        const req = V > TH ? V - TH : V < -TH ? V + TH : 0;
        if (Math.abs(req - Cc) >= MTA) Cc = req;
        Vs.push(V); Cs.push(Cc);
      }
      let sE = 0, sU = 0; const pts = [];
      for (let d = 0; d <= D; d++) { const Cf = Cs[Math.max(0, d - c)], E = Math.max(Vs[d] - Cf, 0); sE += E; sU += Math.max(Vs[d], 0); if (keep) pts.push([d, Vs[d], Cf, E]); }
      return { mE: sE / (D + 1), mU: sU / (D + 1), pts };
    }
    function upd() {
      const TH = sTH.value, c = sC.value, MTA = sM.value;
      const one = run(rng(31), TH, c, MTA, true);
      const g = rng(97); let aE = 0, aU = 0; const R = 400; for (let i = 0; i < R; i++) { const r = run(g, TH, c, MTA, false); aE += r.mE; aU += r.mU; }
      aE /= R; aU /= R;
      const pts = one.pts, Vd = pts.map(p => [p[0], p[1]]), Cd = pts.map(p => [p[0], p[2]]), Ed = pts.map(p => [p[0], p[3]]);
      const im = pts.reduce((a, b) => (b[3] > a[3] ? b : a));
      draw(f.plot, {
        width: 760, height: 330, x: { domain: [0, 250], label: 'Kereskedési nap', format: n0, ticks: 6 }, y: { domain: [Math.min(...Vd.map(p => p[1]), ...Cd.map(p => p[1]), 0) - 2, Math.max(...Vd.map(p => p[1]), ...Cd.map(p => p[1]), 0) + 2], label: 'Millió', format: n0 },
        legend: [{ label: 'Az ügylet értéke (V)', color: C1 }, { label: 'Biztosíték a csőd napján (C)', color: C3 }, { label: 'Kitettség (E)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: Ed, color: C2, opacity: 0.35, base: 0 }, { type: 'line', data: Vd, color: C1, width: 2, name: 'V' }, { type: 'line', data: Cd, color: C3, width: 1.8, dash: '5 3', name: 'C' },
          { type: 'line', data: Ed, color: C2, width: 1.4, name: 'E', hover: false }, { type: 'points', data: [[im[0], im[3]]], color: C2, r: 5 }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>${n0(p[0])}. nap: ${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>Átlagos kitettség biztosíték nélkül: <b>${n2(aU)}</b></span><span>biztosítékkal: <b>${n2(aE)}</b></span><span>csökkenés: <b>${p0(1 - aE / aU)}</b></span>`;
      explain(f.calc, null, [
        ['<b>Letéthívás</b>: minden nap a küszöb feletti értékre kér biztosítékot az, akinek az ügylet pozitív (kétoldalú CSA); csak akkor utalnak, ha a változás eléri az MTA-t.', String.raw`C^{\text{kért}}_t = \begin{cases} V_t - \text{TH}, & V_t > \text{TH} \\ V_t + \text{TH}, & V_t < -\text{TH} \\ 0 & \text{egyébként} \end{cases}, \qquad \text{TH} = ${F(TH, 0)},\ \text{MTA} = ${F(MTA, 1)}`],
        [`<b>A legnagyobb kitettség napja</b> ezen a pályán a ${im[0]}. nap: a partner ${c} nappal korábban adott utoljára biztosítékot, azóta az érték elmozdult.`, String.raw`E = \max(V - C,\ 0) = \max(${F(im[1], 2)} - (${F(im[2], 2)}),\ 0) = ${F(im[3], 2)}`],
        ['<b>Biztosíték nélkül</b> a kitettség maga az érték pozitív része; az átlag 400 pályán és 250 napon:', String.raw`\overline{\max(V, 0)} = ${F(aU, 2)} \quad\to\quad \overline{\max(V - C, 0)} = ${F(aE, 2)}`],
        [`<b>Mitől függ a maradék?</b> Nulla küszöbnél a maradék kitettség nagyjából a kockázati időszak alatti elmozdulás pozitív része: szórása \\(20\\sqrt{${c}/250} = ${F(20 * Math.sqrt(c / 250), 2)}\\), átlaga ennek kb. 0,4-szerese. A küszöb ezt TH-val, az MTA kis összeggel növeli. Az alapletét éppen erre a maradékra (magas percentilisen) méretezett pufferként szolgál.`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. CVA (Hull 18.3) ----------
  function vizCVA(root) {
    const f = frame(root, 'CVA egy határidős aranyvételre (Hull 18.3. példa)', 'Bal: a várható kitettség jelenértéke az idő függvényében, Black-képlettel; a pontok a csődidőpontok (intervallumközepek). Jobb: intervallumonként a CVA-hoz adott hozzájárulás, (1 − R)·qᵢ·vᵢ. Egységek: dollár/uncia.');
    let mode = 0;
    modeButtons(f, ['Hull: q₁ = 2%, q₂ = 3%', 'q a hitelfelárból'], i => { mode = i; upd(); }, 0);
    const sF = slider(f.ctr, { label: 'Mai határidős ár F₀', min: 1300, max: 1900, step: 10, value: 1600, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Megtérülés R', min: 0, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'A bánya hitelfelára s (bp)', min: 25, max: 1000, step: 25, value: 175, format: n0 }, upd);
    const sN = slider(f.ctr, { label: 'Csődidőpontok száma n', min: 2, max: 24, step: 1, value: 8, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    function upd() {
      const F0 = sF.value, K = 1500, s = sV.value, R = sR.value, r = 0.05, T = 2;
      sS.el.style.opacity = sN.el.style.opacity = mode ? 1 : 0.4;
      const n = mode ? sN.value : 2, lam = sS.value / 10000 / (1 - R);
      const vt = t => { const d1 = (Math.log(F0 / K) + s * s * t / 2) / (s * Math.sqrt(t)), d2 = d1 - s * Math.sqrt(t); return { v: Math.exp(-r * T) * (F0 * N(d1) - K * N(d2)), d1, d2 }; };
      const rows = []; for (let i = 1; i <= n; i++) { const t0 = (i - 1) * T / n, t1 = i * T / n, tm = (t0 + t1) / 2, q = mode ? Math.exp(-lam * t0) - Math.exp(-lam * t1) : [0.02, 0.03][i - 1], o = vt(tm); rows.push({ t0, t1, tm, q, ...o, c: (1 - R) * q * o.v }); }
      const cva = rows.reduce((a, b) => a + b.c, 0), fnd = (F0 - K) * Math.exp(-r * T), curve = Array.from({ length: 81 }, (_, k) => { const t = 0.0001 + k * T / 80; return [t, vt(t).v]; });
      const [p1d, p2d] = f.plot.children, ymx = Math.max(...curve.map(c => c[1]), 1);
      draw(p1d, { width: 380, height: 300, autoFit: false, x: { domain: [0, 2], label: 'Idő (év)', format: n1, ticks: 4 }, y: { domain: [0, ymx * 1.12], label: 'vᵢ: a várható kitettség PV-je', format: n0 },
        legend: [{ label: 'v(t)', color: C1 }, { label: 'csődidőpontok', color: C3, point: true }],
        series: [{ type: 'area', data: curve, color: C1, opacity: 0.15, base: 0 }, { type: 'line', data: curve, color: C1, width: 2.4, name: 'v(t)' }, { type: 'points', data: rows.map(o => [o.tm, o.v]), color: C3, r: n > 12 ? 3.5 : 5, name: 'vᵢ' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])}: ${n2(p[1])}` });
      const cm = Math.max(...rows.map(o => o.c), 1e-6), w = Math.max(3, Math.min(26, 220 / n));
      draw(p2d, { width: 380, height: 300, autoFit: false, x: { domain: [0, 2], label: 'Csődidőpont (év)', format: n1, ticks: 4 }, y: { domain: [0, cm * 1.18], label: '(1 − R)·qᵢ·vᵢ', format: n2 },
        series: rows.map(o => ({ type: 'segment', from: [o.tm, 0], to: [o.tm, o.c], color: C4, width: w })).concat([{ type: 'points', data: rows.map(o => [o.tm, o.c]), color: C4, r: 0.1, name: 'Hozzájárulás' }]),
        tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>CVA: <b>${n2(cva)}</b></span><span>Csődmentes érték: <b>${n2(fnd)}</b></span><span>Érték a csődkockázattal: <b>${n2(fnd - cva)}</b></span><span>Teljes PD 2 évre: <b>${p2(rows.reduce((a, b) => a + b.q, 0))}</b></span>`;
      const o1 = rows[0], o2 = rows[rows.length - 1];
      explain(f.calc, null, [
        ['<b>Csődvalószínűségek.</b> ' + (mode ? 'A felárból a hazárdráta és a túlélési valószínűségek különbsége:' : 'Hull példájában adottak (első év 2%, második év 3%), a csőd az év közepén történhet.'),
          mode ? String.raw`\lambda = \frac{s}{1 - R} = \frac{${F(sS.value / 10000, 4)}}{${F(1 - R, 2)}} = ${F(lam, 4)}, \qquad q_1 = 1 - e^{-${F(lam, 4)}\cdot ${F(o1.t1, 3)}} = ${F(o1.q, 5)}` : String.raw`q_1 = 0{,}02 \;(t = 0{,}5), \qquad q_2 = 0{,}03 \;(t = 1{,}5)`],
        ['<b>Az első csődidőpont kitettsége</b> a Black-képlettel (egy határidős árra szóló, ott lejáró vételi opció, a lejáratig diszkontálva):', String.raw`d_{1} = \frac{\ln(${F0}/1500) + ${F(s, 2)}^2\cdot ${F(o1.tm, 3)}/2}{${F(s, 2)}\sqrt{${F(o1.tm, 3)}}} = ${F(o1.d1, 4)}, \quad d_2 = ${F(o1.d2, 4)}, \quad v_1 = e^{-0{,}05\cdot 2}\big[${F0}N(d_1) - 1500N(d_2)\big] = ${F(o1.v, 2)}`],
        ['<b>Az utolsó csődidőpont</b> ugyanígy (a kitettség az idővel nő, mert a határidős ár egyre messzebb kerülhet):', String.raw`t = ${F(o2.tm, 3)}: \quad d_1 = ${F(o2.d1, 4)}, \quad d_2 = ${F(o2.d2, 4)}, \quad v_${n} = ${F(o2.v, 2)}`],
        ['<b>A CVA</b> a hozzájárulások összege:', n <= 4 ? String.raw`\text{CVA} = ${F(1 - R, 2)}\cdot(${rows.map(o => `${F(o.q, 4)}\\cdot ${F(o.v, 2)}`).join(' + ')}) = ${F(cva, 2)}` : String.raw`\text{CVA} = ${F(1 - R, 2)}\sum_{i=1}^{${n}} q_i v_i = ${F(cva, 2)}`],
        ['<b>Az ügylet értéke</b>: a csődmentes érték mínusz a CVA (Hull alapbeállítással: 90,48 − 5,77 = 84,71).', String.raw`f_{nd} = (${F0} - 1500)e^{-0{,}05\cdot 2} = ${F(fnd, 2)}, \qquad f = ${F(fnd, 2)} - ${F(cva, 2)} = ${F(fnd - cva, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 7. CVA és DVA kamatcserén ----------
  function vizCD(root) {
    const f = frame(root, 'CVA és DVA egy kamatcserén: kétoldalú csődkockázat', 'A bank fix kamatot fizet, változót kap (100 millió névérték). Felül a várható pozitív kitettség (EE, a partner csődjének alapja, CVA), alul a várható negatív kitettség (ENE, a bank csődjének alapja, DVA). Normális kamatmodell, havi csődidőpontok, R = 40%, diszkontálás nélkül.');
    const sT = slider(f.ctr, { label: 'Futamidő T (év)', min: 1, max: 10, step: 1, value: 5, format: n0 }, upd);
    const sK = slider(f.ctr, { label: 'Mai swapráta − fix kamat (bp)', min: -100, max: 100, step: 5, value: 0, format: n0 }, upd);
    const sV = slider(f.ctr, { label: 'Kamatvolatilitás (bp/év)', min: 25, max: 200, step: 5, value: 100, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'A partner felára (bp)', min: 25, max: 600, step: 25, value: 200, format: n0 }, upd);
    const sB = slider(f.ctr, { label: 'A bank saját felára (bp)', min: 25, max: 600, step: 25, value: 100, format: n0 }, upd);
    function upd() {
      const T = sT.value, m = sK.value / 10000, sg = sV.value / 10000, R = 0.4, NV = 100, n = 12 * T, lc = sC.value / 10000 / (1 - R), lb = sB.value / 10000 / (1 - R);
      const EE = [], ENE = []; let cva = 0, dva = 0;
      for (let i = 1; i <= n; i++) {
        const t0 = (i - 1) / 12, t1 = i / 12, t = (t0 + t1) / 2, A = T - t, sd = sg * Math.sqrt(t), z = m / sd;
        const ee = NV * A * (m * N(z) + sd * phi(z)), ne = NV * A * (-m * N(-z) + sd * phi(z));
        EE.push([t, ee]); ENE.push([t, -ne]);
        cva += (1 - R) * (Math.exp(-lc * t0) - Math.exp(-lc * t1)) * ee; dva += (1 - R) * (Math.exp(-lb * t0) - Math.exp(-lb * t1)) * ne;
      }
      const fnd = NV * m * T, ym = Math.max(...EE.map(p => p[1]), ...ENE.map(p => -p[1]), 0.1);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Idő (év)', format: n1 }, y: { domain: [-ym * 1.15, ym * 1.15], label: 'Millió', format: n1 },
        legend: [{ label: 'EE (a partner felé, CVA)', color: C1 }, { label: '−ENE (a partner kitettsége felénk, DVA)', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1 }, { type: 'area', data: EE, color: C1, opacity: 0.25, base: 0 }, { type: 'line', data: EE, color: C1, width: 2.4, name: 'EE' },
          { type: 'area', data: ENE, color: C2, opacity: 0.25, base: 0 }, { type: 'line', data: ENE, color: C2, width: 2.4, name: '−ENE' }],
        tooltip: (p, sr) => `<b>${sr.name}</b><br>t = ${n2(p[0])}: ${n3(p[1])} millió` });
      f.out.innerHTML = `<span>f<sub>nd</sub>: <b>${n3(fnd)}</b></span><span>CVA: <b>${n3(cva)}</b></span><span>DVA: <b>${n3(dva)}</b></span><span>f = f<sub>nd</sub> − CVA + DVA: <b>${n3(fnd - cva + dva)}</b> millió</span>`;
      const k = Math.round(n / 3) - 1, tk = EE[k][0];
      explain(f.calc, null, [
        ['<b>Az ügylet értéke</b> egy \\(t\\) időpontban: a swapráta eltérése a fix kamattól szorozva a hátralévő futamidővel. A swapráta normális eloszlású, \\(\\sigma\\sqrt{t}\\) szórással.', String.raw`V_t = 100\cdot(S_t - K)\cdot(T - t), \qquad S_t - K \sim \mathcal{N}\big(${F(m * 10000, 0)}\text{ bp},\ (${F(sg * 10000, 0)}\text{ bp}\cdot\sqrt{t})^2\big)`],
        [`<b>EE és ENE</b> zárt képlettel (a normális eloszlás pozitív és negatív részének várható értéke), például \\(t = ${F(tk, 3)}\\)-nál:`, String.raw`\text{EE} = 100(T - t)\big[m N(z) + \sigma\sqrt{t}\,\varphi(z)\big] = ${F(EE[k][1], 3)}, \qquad \text{ENE} = 100(T - t)\big[-m N(-z) + \sigma\sqrt{t}\,\varphi(z)\big] = ${F(-ENE[k][1], 3)}`],
        ['<b>CVA</b> a partner felárából, <b>DVA</b> a saját felárunkból számolt havi csődvalószínűségekkel:', String.raw`\text{CVA} = 0{,}6\sum_i q_i^{\text{partner}}\,\text{EE}_i = ${F(cva, 3)}, \qquad \text{DVA} = 0{,}6\sum_i q_i^{\text{bank}}\,\text{ENE}_i = ${F(dva, 3)}`],
        ['<b>Az ügylet értéke</b> a bank könyveiben:', String.raw`f = f_{nd} - \text{CVA} + \text{DVA} = ${F(fnd, 3)} - ${F(cva, 3)} + ${F(dva, 3)} = ${F(fnd - cva + dva, 3)}`],
        ['Próbáld ki: ha a saját felárat növeled, a DVA és így az ügylet értéke nő (DVA-paradoxon). Ha az ügylet a banknak mélyen pozitív (a swapráta jóval a fix kamat felett), az ENE eltűnik, és szinte csak CVA marad, mint egy vett opciónál.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. Rossz irányú kockázat ----------
  function vizWWR(root) {
    const f = frame(root, 'Rossz irányú kockázat: mennyivel nő a CVA a függőség miatt?', 'Egyperiódusos modell: a kitettség V = σ·Z (Z standard normális piaci tényező), a partner csődje egy rejtett változón múlik, amely ρ korrelációban áll Z-vel. Az α = E[max(V, 0) | csőd] / E[max(V, 0)] az a szorzó, amellyel a független CVA-t meg kell szorozni.');
    const sR = slider(f.ctr, { label: 'Korreláció a kitettség és a csőd között ρ', min: -0.8, max: 0.9, step: 0.05, value: 0.3, format: n2 }, upd);
    const sQ = slider(f.ctr, { label: 'A partner csődvalószínűsége q', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const alpha = (rho, q) => { const c = normInv(1 - q), b = Math.sqrt(1 - rho * rho); let s = 0; const h = 0.01; for (let z = h / 2; z < 9; z += h) s += z * phi(z) * N((rho * z - c) / b) * h; return s / (q * phi(0)); };
    function upd() {
      const rho = sR.value, q = sQ.value, a = alpha(rho, q), curve = []; for (let r = -0.8; r <= 0.9001; r += 0.025) curve.push([r, alpha(r, q)]);
      const ym = Math.max(...curve.map(p => p[1]), 1.6);
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [-0.8, 0.9], label: 'Korreláció ρ', format: n2 }, y: { domain: [0, ym * 1.08], label: 'α = CVA / független CVA', format: n1 },
        legend: [{ label: 'α(ρ)', color: C1 }, { label: 'szabályozói α = 1,4', color: C2 }, { label: 'saját modell alsó korlátja 1,2', color: C4 }],
        series: [{ type: 'hline', value: 1, color: MUTED, width: 1 }, { type: 'hline', value: 1.4, color: C2, dash: '6 4' }, { type: 'hline', value: 1.2, color: C4, dash: '3 3' }, { type: 'vline', value: 0, color: MUTED, width: 1, dash: '2 3' },
          { type: 'line', data: curve, color: C1, width: 2.6, name: 'α' }, { type: 'points', data: [[rho, a]], color: C1, r: 6 }],
        labels: [{ x: -0.6, y: 0.4, text: 'jó irányú (right-way)' }, { x: 0.55, y: 0.4, text: 'rossz irányú (wrong-way)' }],
        tooltip: p => `ρ = ${n2(p[0])}: α = ${n3(p[1])}` });
      const EE = 10 * phi(0), cvaI = 0.6 * q * EE;
      f.out.innerHTML = `<span>α = <b>${n3(a)}</b></span><span>Független CVA: <b>${n3(cvaI)}</b></span><span>CVA a függőséggel: <b>${n3(cvaI * a)}</b> (σ = 10 millió, R = 40%)</span>`;
      explain(f.calc, null, [
        ['<b>Csőd a rejtett változóból</b>: a partner akkor megy csődbe, ha \\(x\\) a csődküszöb fölé kerül; \\(x\\) a piaci tényezővel \\(\\rho\\) korrelációjú.', String.raw`x = \rho Z + \sqrt{1 - \rho^2}\,\varepsilon, \qquad \text{csőd, ha } x > N^{-1}(1 - q) = ${F(normInv(1 - q), 3)}`],
        ['<b>A csőd valószínűsége adott piaci helyzetben</b>: ha \\(\\rho > 0\\), a nagy \\(Z\\) (nagy kitettség) mellett nagyobb.', String.raw`P(\text{csőd} \mid Z = z) = N\Big(\frac{\rho z - N^{-1}(1 - q)}{\sqrt{1 - \rho^2}}\Big)`],
        ['<b>A csőd feltétele melletti várható kitettség</b> numerikus integrállal, osztva a feltétel nélkülivel (\\(\\varphi(0) = 0{,}3989\\)):', String.raw`\alpha = \frac{\int_0^\infty z\,\varphi(z)\,P(\text{csőd} \mid z)\,dz}{q\,\varphi(0)} = ${F(a, 3)}`],
        [`<b>Értelmezés</b>: ${a > 1.4 ? 'itt a függőség hatása nagyobb, mint a szabályozói 1,4-es szorzó.' : a > 1 ? 'a CVA a független modellhez képest ' + p0(a - 1) + '-kal nagyobb.' : 'jó irányú kockázatnál a CVA kisebb, mint a független modellben.'} Figyeld meg, hogy kis \\(q\\) mellett ugyanaz a korreláció nagyobb \\(\\alpha\\)-t ad: a ritka csőd még inkább a rossz piaci állapotokban következik be.`, null],
      ]);
    }
    upd();
  }

  // ---------- 10. SA-CCR ----------
  function vizSACCR(root) {
    const f = frame(root, 'SA-CCR kitettségérték: az előadás Budapest Bank-példája', 'Hat devizaügylet egy partnerrel, két fedezeti halmazban (EUR/HUF, USD/HUF). Kapcsold ki-be az ügyleteket, változtasd a biztosítékot és a hátralévő futamidőt. Összegek forintban.');
    const TR = [{ id: 'FWD96634', hs: 'EUR/HUF', cmv: 80285, nt: 17449500, d: -1 }, { id: 'FWD95794', hs: 'EUR/HUF', cmv: -408642, nt: 17449500, d: 1 }, { id: 'FWD96118', hs: 'EUR/HUF', cmv: 18782321, nt: 348990000, d: 1 },
      { id: 'FXO56105', hs: 'EUR/HUF', cmv: 745982, nt: 76777800, d: -0.44208 }, { id: 'FWD94866', hs: 'USD/HUF', cmv: -1056422, nt: 52380722, d: -1 }, { id: 'FXO56279', hs: 'USD/HUF', cmv: 178179, nt: 23659637, d: -0.54497 }];
    const on = TR.map(() => true), box = document.createElement('div'); box.className = 'controls';
    TR.forEach((t, i) => { const l = document.createElement('label'); l.className = 'chk'; l.innerHTML = `<input type="checkbox" checked> ${t.id} <small>(${t.hs}, CMV ${ft(t.cmv)})</small>`; l.querySelector('input').addEventListener('change', e => { on[i] = e.target.checked; upd(); }); box.appendChild(l); });
    f.ctr.before(box);
    const sN = slider(f.ctr, { label: 'Nettó független biztosíték NICA (millió Ft)', min: 0, max: 20, step: 0.0001, value: 1.2958, format: v => n4(v) }, upd);
    const sM = slider(f.ctr, { label: 'Hátralévő futamidő M (nap)', min: 5, max: 400, step: 0.5, value: 22.5, format: v => n1(v) }, upd);
    function upd() {
      const T = TR.filter((_, i) => on[i]), NICA = sN.value * 1e6, TH = 1295800, MTA = 1295800, Md = sM.value;
      const CMV = T.reduce((a, t) => a + t.cmv, 0), MF = Math.sqrt(Math.min(Math.max(Md / 252, 10 / 252), 1));
      const RC = Math.max(CMV - NICA, TH + MTA - NICA, 0), RCno = T.reduce((a, t) => a + Math.max(t.cmv, 0), 0);
      const hs = {}; T.forEach(t => { hs[t.hs] = (hs[t.hs] || 0) + t.d * t.nt * MF; });
      const add = Object.fromEntries(Object.entries(hs).map(([k, v]) => [k, 0.04 * Math.abs(v)])), AO = Object.values(add).reduce((a, b) => a + b, 0);
      const z = CMV - NICA, mult = AO > 0 ? Math.min(1, 0.05 + 0.95 * Math.exp(z / (2 * 0.95 * AO))) : 1, PFE = mult * AO, EAD = 1.4 * (RC + PFE);
      const mx = Math.max(EAD, RCno, 1);
      f.plot.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Pótlási költség (RC)', RC, mx, ft(RC / 1e3) + ' e')}${pbar('PFE = m · AddOn', PFE, mx, ft(PFE / 1e3) + ' e')}${pbar('EAD = 1,4 · (RC + PFE)', EAD, mx, ft(EAD / 1e3) + ' e', true)}${pbar('RC nettósítás nélkül', RCno, mx, ft(RCno / 1e3) + ' e', false, 'mut')}</div>`;
      f.out.innerHTML = `<span>EAD: <b>${ft(EAD)} Ft</b></span><span>Szorzó m: <b>${n3(mult)}</b></span><span>MF: <b>${n4(MF)}</b></span>`;
      const M6 = v => F(v / 1e6, 3);
      explain(f.calc, null, [
        ['<b>Pótlási költség</b>: a nettósítási halmaz piaci értéke a biztosítékkal csökkentve (változó letét nincs, VM = 0). Az előadás táblázatában TH = MTA = 1,2958 millió.', String.raw`\text{RC} = \max(${M6(CMV)} - ${M6(NICA)};\ ${M6(TH + MTA)} - ${M6(NICA)};\ 0) = ${M6(RC)} \text{ millió}`],
        ['<b>Lejárati tényező</b> letét nélküli halmazra (\\(M\\) években, legalább 10 nap, legfeljebb 1 év):', String.raw`\text{MF} = \sqrt{\min\big(\max(${F(Md, 1)}/252,\ 10/252),\ 1\big)} = ${F(MF, 6)}`],
        ['<b>Kockázati pozíciók és hatékony névérték</b> fedezeti halmazonként: \\(\\delta\\cdot\\text{AdjNot}\\cdot\\text{MF}\\) összege. Az ellentétes irányú ügyletek kioltják egymást.', Object.keys(hs).length ? Object.entries(hs).map(([k, v]) => String.raw`\text{EffNot}_{\text{${k}}} = ${M6(v)}`).join(',\\qquad ') : String.raw`\text{nincs ügylet}`],
        ['<b>Többlet</b>: devizánál 4% felügyeleti tényező, a halmazok összeadódnak.', String.raw`\text{AddOn} = ${Object.entries(add).map(([k, v]) => `0{,}04\\cdot|\\text{EffNot}_{\\text{${k}}}|`).join(' + ') || '0'} = ${M6(AO)} \text{ millió}`],
        ['<b>Szorzó</b>: ha a halmaz értéke a biztosíték után negatív (\\(z \\lt 0\\)), a PFE csökken, de legalább 5% marad.', String.raw`m = \min\Big(1;\ 0{,}05 + 0{,}95\,e^{z/(2\cdot 0{,}95\cdot\text{AddOn})}\Big) = ${F(mult, 4)}, \quad z = ${M6(z)}`],
        ['<b>Kitettségérték</b> (az előadásban 30 200 274 Ft):', String.raw`\text{EAD} = 1{,}4\cdot(${M6(RC)} + ${M6(PFE)}) = ${M6(EAD)} \text{ millió Ft}`],
        ['Próbáld ki: ha az FWD95794-et (−408 642 Ft) kapcsolod ki, az RC nő, mert egy negatív értékű ügylet tűnik el a nettósításból. Ha az FWD96634-et (delta −1) kapcsolod ki, az RC alig változik, de az EUR/HUF többlet nő: ez az ügylet a nagy FWD96118-cal ellentétes irányú volt, vagyis részben fedezte. Ha a NICA-t a CMV fölé emeled, a szorzó 1 alá esik.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t12'] = {
    glossary: {
      defs: {
        E: ['Kitettség (E)', 'Amit a partner csődjekor elveszítünk: max(V − C, 0).'], V: ['Piaci érték (V)', 'Az ügylet(ek) nettó piaci értéke nekünk; pozitív, ha a partner tartozik.'],
        C: ['Biztosíték (C)', 'A partner által nálunk elhelyezett biztosíték; negatív, ha mi adtunk.'], CVA: ['CVA', 'A partner csődjéből fakadó várható veszteség jelenértéke: (1 − R)·Σ qᵢ vᵢ.'],
        DVA: ['DVA', 'A saját csődünk várható költsége a partnernek, ami nekünk haszon.'], R: ['Megtérülés (R)', 'A követelés megtérülő hányada a partner csődjében.'],
        q: ['qᵢ', 'Kockázatsemleges valószínűsége annak, hogy a partner az i-edik intervallumban megy csődbe.'], v: ['vᵢ', 'A várható nettó kitettség jelenértéke az i-edik intervallum közepén (csőd esetén).'],
        s: ['Hitelfelár (s)', 'A partner kötvényeinek kockázatmentes feletti hozama (vagy CDS-felára).'], lam: ['Hazárdráta (λ)', 'Feltételes csődintenzitás; λ ≈ s / (1 − R).'],
        fnd: ['f_nd', 'Az ügylet értéke, ha egyik fél sem mehet csődbe.'], f: ['f', 'Az ügylet értéke a csődkockázatokkal: f_nd − CVA + DVA.'], fs: ['f*', 'A derivatíva értéke a partner csődkockázatával.'],
        F0: ['Határidős ár (F₀, F_t)', 'A mai (illetve t-beli) határidős ár.'], K: ['Kötési ár (K)', 'A határidős ügyletben rögzített ár, illetve kamatcserénél a fix kamat.'],
        sig: ['Volatilitás (σ)', 'A határidős ár (vagy a kamat) szórása évesítve.'], d: ['d₁, d₂', 'A Black-képlet paraméterei.'], Nf: ['N(·)', 'A standard normális eloszlásfüggvény.'],
        B0: ['B₀, B₀*', 'A partner zérókupon-kötvényének csődmentes és tényleges értéke.'], y: ['y, y*', 'A kockázatmentes és a partner zérókupon-hozama.'],
        EAD: ['EAD', 'Kitettségérték a tőkeszámításhoz: SA-CCR-ben 1,4·(RC + PFE).'], RC: ['RC', 'Pótlási költség: az ügyletek pótlásának mai költsége a biztosíték után.'],
        PFE: ['PFE', 'Lehetséges (potenciális) jövőbeli kitettség; SA-CCR-ben m·AddOn, szimulációban a kitettség magas percentilise.'], AddOn: ['AddOn', 'A jövőbeli kitettség felügyeleti többlete eszközosztályonként.'],
        CMV: ['CMV', 'A nettósítási halmaz jelenlegi piaci értéke.'], VM: ['VM', 'Változó letét.'], NICA: ['NICA', 'Nettó független biztosíték (például alapletét).'], TH: ['TH', 'Küszöb, amely alatt nem kell biztosítékot adni.'],
        MTA: ['MTA', 'Minimális átutalási összeg.'], MF: ['MF', 'Lejárati tényező.'], delta: ['Felügyeleti delta (δ)', 'Határidősnél ±1, opciónál Black–Scholes-delta.'], EE: ['EE', 'Várható kitettség egy jövőbeli időpontban.'],
        EPE: ['EPE', 'A várható kitettség időbeli átlaga.'], m: ['Szorzó (m)', 'SA-CCR: 1, ha a halmaz értéke pozitív; kisebb (min. 0,05), ha negatív.'], al: ['α-szorzó', 'A rossz irányú kockázat miatti szorzó; szabályozói 1,4, saját modellnél min. 1,2.'],
        rho: ['Korreláció (ρ)', 'A kitettség és a partner csődjét meghatározó rejtett változó korrelációja.'], H: ['Haircut (H)', 'Százalékos levonás: a kitettséget növeli, a fedezet értékét csökkenti.'],
        Es: ['E*', 'Korrigált kitettség az értékpapír-finanszírozó ügyletekben.'], mm: ['mm', 'Lejárati eltérés miatti korrekció.'], W: ['W_t', 'Standard Wiener-folyamat (véletlen bolyongás) t időpontban.'],
        Z: ['Z', 'Standard normális piaci tényező.'], IM: ['IM', 'Alapletét.'], GA: ['GA', 'Garanciaalap-hozzájárulás.'], phi: ['φ(·)', 'A standard normális sűrűségfüggvény.'],
      },
      symbols: [
        [String.raw`\\text\{CVA\}`, 'CVA'], [String.raw`\\text\{DVA\}`, 'DVA'], [String.raw`\\text\{EAD\}`, 'EAD'], [String.raw`\\text\{RC\}`, 'RC'], [String.raw`\\text\{PFE\}(?:_\{\\max\})?`, 'PFE'], [String.raw`\\text\{AddOn\}(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?`, 'AddOn'],
        [String.raw`\\text\{CMV\}`, 'CMV'], [String.raw`\\text\{VM\}`, 'VM'], [String.raw`\\text\{NICA\}`, 'NICA'], [String.raw`\\text\{TH\}`, 'TH'], [String.raw`\\text\{MTA\}`, 'MTA'], [String.raw`\\text\{MF\}`, 'MF'],
        [String.raw`\\text\{EE\}`, 'EE'], [String.raw`\\text\{EPE\}`, 'EPE'], [String.raw`\\text\{IM\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'IM'], [String.raw`\\text\{GA\}(?:_\{(?:[^{}]|\{[^{}]*\})*\})?`, 'GA'],
        [String.raw`f_\{nd\}`, 'fnd'], [String.raw`f\^\*|f_0\^\*`, 'fs'], [String.raw`B_0\^\*|B_0`, 'B0'], [String.raw`y\^\*`, 'y'], [String.raw`F_0|F_t|F_T`, 'F0'], [String.raw`d_\{[12],i\}|d_1|d_2`, 'd'],
        [String.raw`q_i|q_1|q_2|q_n|q_3`, 'q'], [String.raw`v_i|v_1|v_2|v_n|v_3`, 'v'], [String.raw`\\lambda(?:_i|_\{i-1\})?`, 'lam'], [String.raw`s_i|s_\{i-1\}`, 's'],
        [String.raw`(?<![A-Za-z\\{_])R(?![A-Za-z_])`, 'R'], [String.raw`(?<![A-Za-z\\{_])V(?![A-Za-z_])|V_t`, 'V'], [String.raw`(?<![A-Za-z\\{_])C(?![A-Za-z_\(])`, 'C'], [String.raw`(?<![A-Za-z\\{_])E(?![A-Za-z_\[])`, 'E'], [String.raw`E\^\*`, 'Es'],
        [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\sigma(?:_n)?`, 'sig'], [String.raw`\\delta`, 'delta'], [String.raw`\\rho`, 'rho'], [String.raw`\\alpha`, 'al'], [String.raw`H_\{?(?:e|c|fx)\}?`, 'H'],
        [String.raw`(?<![A-Za-z\\{_])mm(?![A-Za-z_])`, 'mm'], [String.raw`W_t`, 'W'], [String.raw`\\varphi`, 'phi'], [String.raw`(?<![A-Za-z\\{_])N(?=\(|\\Big|\\big)`, 'Nf'],
      ],
      terms: [
        ['partnerkockázat', 'Partnerkockázat', 'Annak kockázata, hogy a partner a végső elszámolás előtt csődbe megy egy kétoldalú ügyletben.'], ['nettósítás', 'Nettósítás', 'A két fél közötti összes ügylet egy ügyletként kezelése csődkor és a biztosíték számításakor.'],
        ['változó letét', 'Változó letét (VM)', 'A piaci érték változását fedező, rendszeresen (naponta) mozgó biztosíték.'], ['alapletét', 'Alapletét (IM)', 'A lezárásig tartó elmozdulásra, magas percentilisre méretezett biztosíték.'],
        ['garanciaalap', 'Garanciaalap', 'A CCP tagjainak közös befizetése, amely a csődbe ment tag forrásain felüli veszteséget fedezi.'], ['nováció', 'Nováció', 'Az eredeti ügylet helyére két új ügylet lép, mindkettőben a CCP az egyik fél.'],
        ['kockázati időszak', 'Kockázati időszak (MPOR)', 'A partner utolsó letétfizetése és a lezárás közötti idő (jellemzően 10 nap).'], ['haircut', 'Haircut', 'A biztosíték értékének százalékos levágása a lehetséges értékcsökkenés miatt.'],
        ['küszöb', 'Küszöb (threshold)', 'Az a kitettség, amely alatt nem kell biztosítékot adni.'], ['leminősítési záradék', 'Leminősítési záradék', 'Ha a fél minősítése egy szint alá esik, a másik fél több biztosítékot kérhet vagy lezárhat.'],
        ['rossz irányú kockázat', 'Rossz irányú kockázat', 'A partner csődvalószínűsége és a kitettség pozitívan függ össze.'], ['jó irányú kockázat', 'Jó irányú kockázat', 'A partner csődvalószínűsége és a kitettség negatívan függ össze.'],
        ['veszteségfedezési lépcső', 'Veszteségfedezési lépcső', 'A CCP rögzített sorrendje a csődveszteség fedezésére.'], ['pótlási költség', 'Pótlási költség (RC)', 'Az ügyletek pótlásának mai költsége, a biztosítékkal csökkentve.'],
        ['várható kitettség', 'Várható kitettség (EE)', 'A szimulált kitettségek átlaga egy jövőbeli időpontban.'], ['csúcskitettség', 'Csúcskitettség (PFE)', 'A kitettség magas percentilise egy jövőbeli időpontban.'],
        ['újrafelhasználás', 'Újrafelhasználás (rehypothecation)', 'A kapott biztosíték továbbadása egy harmadik félnek.'], ['portfóliótömörítés', 'Portfóliótömörítés', 'Az egymást kioltó ügyletek többoldalú megszüntetése.'],
        ['ISDA', 'ISDA', 'International Swaps and Derivatives Association; szabvány keretszerződése az OTC-derivatívákra.'], ['EMIR', 'EMIR', 'Az EU 648/2012 rendelete az OTC-derivatívákról, a CCP-kről és a kereskedési adattárakról.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizExp(c.querySelector('#viz-exp')); vizNet(c.querySelector('#viz-net')); vizWF(c.querySelector('#viz-wf')); vizColl(c.querySelector('#viz-coll'));
      vizCVA(c.querySelector('#viz-cva')); vizCD(c.querySelector('#viz-cd')); vizWWR(c.querySelector('#viz-wwr')); vizSACCR(c.querySelector('#viz-saccr'));
      wireJumps(c);
    },
  };
})();
