/* PKK · 3. tétel: részvény és részvényportfólió kockáztatott értéke, módszerei; a volatilitás mérése (egyenlő súlyozás,
   EWMA, GARCH) és skálázódása időben.
   Források: PKK szóbeli tételsor (2024), PKK 2. előadás (portfólió VaR, MOL–OTP–Richter példa, T napos VaR),
   PKK 3. előadás (részvények leképezése, RiskMetrics), Hull: Risk Management and Financial Institutions, III. rész. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, rng, normal, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d), FP = (v, d = 2) => v < 0 ? `(${F(v, d)})` : F(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const ft = v => n0(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const FT = v => F(Math.round(v), 0).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');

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

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 3. tétel</p>
  <h1>Részvényportfólió VaR és a volatilitás mérése</h1>
  <p class="hero-lead">Egy részvényportfólió kockázata nem az egyes részvények kockázatának összege: a korrelációk miatt kisebb. A tétel megmutatja, hogyan számolható a portfólió VaR mátrixosan, hogyan bontható fel az egyes pozíciók hozzájárulására, hogyan becsüljük a volatilitást (egyenlő súlyokkal, EWMA-val, GARCH-csal), és mikor szabad, mikor nem a napi kockázatot a $\sqrt{T}$-szabállyal hosszabb időtávra skálázni.</p>
  <div class="hero-formula">$$\text{VaR}_P = \text{Szorzó}\cdot V\cdot\sqrt{\htmlClass{c-beta}{w^{\top}}\,\htmlClass{c-prem}{\Sigma}\,\htmlClass{c-beta}{w}} \qquad \sigma_T = \sigma_1\sqrt{T}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a pozíciók súlyai</span><span><i class="c-prem-bg"></i>a hozamok kovarianciamátrixa</span></div>
  </div>
  <ol class="story">
    <li><a href="#t3-portfolio"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="36" width="20" height="20" fill="currentColor"/><rect x="36" y="24" width="20" height="32" fill="currentColor"/><rect x="62" y="30" width="20" height="26" fill="currentColor"/><rect x="92" y="18" width="20" height="38" fill="var(--hero-accent)"/></svg><b>1. Portfólió VaR</b><span>Mátrixos képlet</span></a></li>
    <li><a href="#t3-bontas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="20" y="10" width="80" height="14" fill="var(--hero-accent)"/><rect x="20" y="30" width="34" height="10" fill="currentColor"/><rect x="54" y="42" width="20" height="10" fill="currentColor"/><rect x="74" y="54" width="26" height="6" fill="currentColor"/></svg><b>2. Hozzájárulások</b><span>Marginális, komponens</span></a></li>
    <li><a href="#t3-vol"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L30 48 L44 20 L58 30 L72 40 L90 44 L112 46" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Volatilitás</b><span>EWMA, GARCH</span></a></li>
    <li><a href="#t3-skala"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C40 30 70 20 110 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 L110 30" stroke="currentColor" stroke-width="2" stroke-dasharray="5 4"/></svg><b>4. Skálázás</b><span>√T és korlátai</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t3-hatter">Elmélet</a><a href="#t3-portfolio">Portfólió VaR</a><a href="#t3-bontas">Hozzájárulások</a><a href="#t3-beta">Leképezés indexre</a>
  <a href="#t3-vol">Volatilitás becslése</a><a href="#t3-skala">Skálázás időben</a><a href="#t3-hibak">Hibák</a><a href="#t3-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="t3-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Pozíció és súly</b><i>position, weight</i><p>A pozíció értéke darabszám × árfolyam ($V_i = N_i S_i$), a súlya a portfólió teljes értékéhez viszonyított aránya: $w_i = V_i / V$. Rövid (short) pozíciónál a súly negatív.</p></div>
  <div><b>Kovarianciamátrix</b><i>Σ</i><p>Az $i$-edik és $j$-edik hozam kovarianciája az $(i,j)$ elem: $\Sigma_{ij} = \rho_{ij}\sigma_i\sigma_j$. Átlójában a varianciák. A szórásvektorral és a korrelációs mátrixszal: $\Sigma = D R D$, ahol $D$ az átlós szórásmátrix.</p></div>
  <div><b>Diverzifikáció</b><i>diversification</i><p>A kockázat csökkenése abból, hogy a pozíciók nem tökéletesen együtt mozognak. Az egyedi VaR-ok összege és a portfólió VaR különbsége a diverzifikációs „nyereség”.</p></div>
  <div><b>Marginális VaR</b><i>marginal VaR</i><p>Mennyivel nő a portfólió VaR, ha egy pozíciót egy egységgel (egy forinttal) növelünk: a VaR deriváltja a pozíció szerint. Megmutatja, melyik pozíció bővítése a legkockázatosabb.</p></div>
  <div><b>Komponens VaR</b><i>component VaR</i><p>A marginális VaR szorozva a pozíció méretével. A komponensek összege pontosan a portfólió VaR (Euler-felbontás), ezért alkalmas a kockázat felosztására deszkek vagy kereskedők között.</p></div>
  <div><b>Inkrementális VaR</b><i>incremental VaR</i><p>A portfólió VaR változása, ha egy pozíciót teljesen hozzáadunk vagy elhagyunk. Nagy változásoknál pontosabb, mint a marginális VaR.</p></div>
  <div><b>Volatilitás</b><i>volatility</i><p>A hozam szórása egységnyi időre. A kockázatkezelésben napi szórással számolunk; évesítve $\sigma_{\text{év}} = \sigma_{\text{nap}}\sqrt{250}$. Nem figyelhető meg közvetlenül, becsülni kell.</p></div>
  <div><b>EWMA</b><i>exponentially weighted moving average</i><p>Exponenciálisan súlyozott mozgóátlag: a variancia becslésében a $k$ nappal ezelőtti hozamnégyzet súlya $\lambda^{k}$-val arányos. A RiskMetrics napi adatra $\lambda = 0{,}94$-et használ.</p></div>
  <div><b>GARCH(1,1)</b><i>generalized autoregressive conditional heteroskedasticity</i><p>Az EWMA kiterjesztése egy hosszú távú átlagos varianciával: a volatilitás egy sokk után megemelkedik, majd visszahúz az átlaghoz.</p></div>
  <div><b>Béta-leképezés</b><i>beta mapping</i><p>Sok részvény helyett egyetlen kockázati tényezőre, a piaci indexre képezzük le a portfóliót: a részvény hozama ≈ $\beta$ × index hozama. Egyszerű, de elhanyagolja az egyedi kockázatot.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A portfólió szórásának mátrixos képlete <b>Harry Markowitz</b> 1952-es portfólióelméletéből származik (BNP CAPM fejezet). A kockázatkezelésben a J.P. Morgan <b>RiskMetrics</b> (1994) tette mindennapossá: a bank naponta közzétette több száz piaci tényező volatilitását és korrelációit, EWMA-becsléssel, $\lambda = 0{,}94$ paraméterrel, amelyet a különböző piacokon átlagosan legjobban előrejelzőnek talált. A <b>GARCH</b> modellt Tim Bollerslev publikálta 1986-ban, tanára, Robert Engle 1982-es ARCH modelljére építve. A komponens VaR-t (Euler-allokáció) a 90-es évek végén Garman (1997) és Litterman tette népszerűvé a kockázati tőke felosztására.</p>
<p>A $\sqrt{T}$-szabályt a Bázel 1996-os szabálya hivatalosan is megengedte (10 napos VaR = 1 napos VaR × $\sqrt{10}$). Diebold és szerzőtársai 1997-ben megmutatták, hogy GARCH-típusú volatilitás mellett ez a skálázás félrevezető lehet; az FRTB ezért a különböző likviditású tényezőkre eltérő időtávokat ír elő.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>A korreláció a lényeg</strong><p>Két pozíció együttes VaR-ja csak tökéletes korrelációnál egyenlő az egyedi VaR-ok összegével. Minden más esetben kisebb; negatív korrelációnál jóval kisebb.</p></div>
  <div class="tile t2"><strong>A volatilitás változik</strong><p>A tegnapi becslés nem feltétlenül a holnapi kockázat. A friss adatokat erősebben súlyozó módszerek (EWMA, GARCH) gyorsabban jeleznek, ha a piac viharossá válik.</p></div>
  <div class="tile t3"><strong>A √T csak feltevésekkel igaz</strong><p>Független, azonos eloszlású napi hozamoknál a variancia lineárisan nő az idővel. Autokorreláció vagy változó volatilitás mellett a hosszabb időtávú kockázat ettől eltér.</p></div>
</div>

<details class="derive"><summary>Levezetés: a portfólió szórása, a marginális és a komponens VaR</summary>
<p>A portfólió hozama a súlyozott átlag: $r_P = \sum_i w_i r_i = w^{\top} r$. A variancia bilineáris, ezért</p>
$$\sigma_P^2 = \operatorname{Var}\Big(\sum_i w_i r_i\Big) = \sum_i\sum_j w_i w_j \operatorname{Cov}(r_i, r_j) = w^{\top}\Sigma\,w = (w\sigma)^{\top} R\,(w\sigma)$$
<p>ahol $w\sigma$ az elemenkénti szorzat (az előadás jelölésével $\sigma_V = \sqrt{w'\sigma' R\,w\sigma}$). Delta-normál esetben (μ ≈ 0) a forintban mért VaR: $\text{VaR}_P = z\,\sigma_P V = z\sqrt{v^{\top}\Sigma v}$, ahol $v$ a forintpozíciók vektora és $z = |N^{-1}(1-\alpha)|$.</p>
<p><b>Marginális VaR.</b> A $v_i$ szerinti derivált:</p>
$$\frac{\partial\,\text{VaR}_P}{\partial v_i} = z\,\frac{(\Sigma v)_i}{\sqrt{v^{\top}\Sigma v}} = z\,\frac{\operatorname{Cov}(r_i, r_P)}{\sigma_P} = z\,\beta_i\,\sigma_P$$
<p>ahol $\beta_i = \operatorname{Cov}(r_i, r_P)/\sigma_P^2$ az $i$-edik eszköz bétája a portfólióhoz képest.</p>
<p><b>Komponens VaR és az Euler-tétel.</b> A VaR elsőfokú homogén függvénye a pozícióknak ($\text{VaR}(\lambda v) = \lambda\,\text{VaR}(v)$), ezért az Euler-tétel szerint</p>
$$\text{VaR}_P = \sum_i v_i\,\frac{\partial\,\text{VaR}_P}{\partial v_i} = \sum_i \text{CVaR}_i, \qquad \text{CVaR}_i = v_i\,z\,\beta_i\,\sigma_P$$
<p>A komponensek összege pontosan a teljes VaR; egy komponens negatív is lehet, ha a pozíció fedezi a portfólió többi részét.</p>
</details>

<h3>A módszer feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A részvénypozíció kockázati tényezője a saját árfolyama (vagy az index).</b> A RiskMetrics szerint a részvény pénzárama egyszerű azonnali pozíció hazai devizában; külföldi részvénynél a devizaárfolyam is kockázati tényező. Ez teszi lehetővé, hogy a pozíció értékváltozása lineáris legyen a hozamban.</p>
<p><b>2. A hozamok együttesen normálisak.</b> Ekkor bármilyen súlyozású portfólió hozama is normális, és a VaR a portfólió szórásából egyetlen szorzóval adódik. Vastag farkú, válságban összeugró korrelációjú hozamoknál ez alábecsül.</p>
<p><b>3. A becsült kovarianciamátrix jól jellemzi a holnapot.</b> Ezért fontos a becslési módszer (ablakhossz, súlyozás). A mátrixnak pozitív szemidefinitnek kell lennie, különben negatív varianciájú portfólió is „létezne”; ezt az EWMA azonos $\lambda$-val becsülve garantálja.</p>
<p><b>4. A $\sqrt{T}$-szabályhoz: független, azonos eloszlású napi hozamok, nulla várható hozam.</b> Ekkor a $T$ napos variancia a napi $T$-szerese. Ha a napi hozamok autokorreláltak vagy a volatilitás átlaghoz húz vissza, a skálázott érték torzít.</p>
<p><b>5. A portfólió összetétele a $T$ nap alatt nem változik.</b> A valóságban a kereskedők naponta átrendezik a pozíciókat, ezért a 10 napos VaR egy hipotetikus, „befagyasztott” portfólióra vonatkozik.</p>
</div>
</section>

<section class="sec" id="t3-portfolio">
<h2><span class="num">1</span>Részvényportfólió VaR: a mátrixos képlet</h2>
<p>$n$ különböző részvényből álló pozíció delta-normál VaR-ja: a súlyok $(w_1, w_2, \dots, w_n)$, ahol $w_i = V_i/V$. Ha a hozamok normálisak, a portfólió hozama is normális, és</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kovarianciamátrixszal</span>$$\text{VaR} = \text{szorzó}\cdot\sqrt{w^{\top}\Sigma\,w}$$</div>
  <div class="fcard"><span class="flabel">Korrelációs mátrixszal</span>$$\text{VaR} = \text{szorzó}\cdot\sqrt{(w\sigma)^{\top} R\,(w\sigma)}$$</div>
  <div class="fcard"><span class="flabel">Két eszközre kiírva</span>$$\sigma_P^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2\rho\,w_1 w_2\sigma_1\sigma_2$$</div>
</div>
<p>Az egyes kockázati tényezőkön mért VaR-ok akkor és csak akkor adódnak össze, ha a tényezők tökéletesen korrelálnak: a diverzifikációval a maximális veszteség is csökkenthető. Az alábbi ábra az előadás alapkezelős példáját (2012. szeptember 11.) számolja, és a darabszámokat, korrelációkat módosíthatod:</p>
<div class="viz" id="viz-pv"></div>
</section>

<section class="sec" id="t3-bontas">
<h2><span class="num">2</span>Ki mennyit tesz hozzá? Marginális, komponens és inkrementális VaR</h2>
<p>A kockázatkezelőnek nem elég tudnia a teljes VaR-t: azt is tudnia kell, melyik pozíció mennyit tesz hozzá, hogy a limiteket és a tőkét fel tudja osztani, és tudja, melyik pozíció csökkentése segít a legtöbbet (az 1. házi feladat 4. kérdése pontosan ez). A fenti ábra alsó sávjai a komponens VaR-okat mutatják: összegük a portfólió VaR.</p>
<div class="tiles">
  <div class="tile t1"><strong>Marginális VaR</strong><p>$\partial\,\text{VaR}/\partial v_i = z\beta_i\sigma_P$: egy további forint befektetése mennyivel növeli a VaR-t. A legnagyobb marginális VaR-ú pozíció csökkentése a leghatékonyabb.</p></div>
  <div class="tile t2"><strong>Komponens VaR</strong><p>$v_i\cdot\partial\,\text{VaR}/\partial v_i$: a teljes VaR „igazságos” felosztása, összegük a VaR. Kis korrelációjú pozíció komponense kicsi, fedező pozícióé negatív.</p></div>
  <div class="tile t3"><strong>Inkrementális VaR</strong><p>$\text{VaR}(P) - \text{VaR}(P \setminus i)$: a pozíció teljes elhagyásának hatása. Nagy pozíciónál eltér a komponens VaR-tól, mert a VaR nem lineáris.</p></div>
</div>
</section>

<section class="sec" id="t3-beta">
<h2><span class="num">3</span>Leképezés indexre: a béta-módszer</h2>
<p>Az előadás kérdése: a részvényindexeket szétbontjuk részvényekre, vagy épp fordítva, a részvényeket képezzük le az indexre? Sok részvénynél a teljes kovarianciamátrix becslése nehéz ($n$ részvényre $n(n+1)/2$ paraméter), ezért gyakran az egyindexes (Sharpe-) modellt használjuk:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyindexes modell</span>$$r_i = \alpha_i + \beta_i r_M + \varepsilon_i \;\Rightarrow\; \sigma_i^2 = \beta_i^2\sigma_M^2 + \sigma_{\varepsilon i}^2$$</div>
  <div class="fcard"><span class="flabel">Béta-leképezés VaR-ja</span>$$\text{VaR} \approx \text{szorzó}\cdot V\cdot\beta_P\,\sigma_M, \qquad \beta_P = \sum_i w_i\beta_i$$</div>
</div>
<p>A módszer elhanyagolja az egyedi kockázatot ($\sigma_\varepsilon$). Jól diverzifikált portfóliónál ez kicsi, mert az egyedi kockázatok kiátlagolódnak ($\sigma_\varepsilon^2/n$ nagyságrendű), koncentrált portfóliónál (például 3 részvény) viszont jelentős alábecslés.</p>
</section>

<section class="sec" id="t3-vol">
<h2><span class="num">4</span>A volatilitás mérése</h2>
<p>A VaR legfontosabb bemenete a szórás. Három fő becslési mód:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Egyenlő súlyozás (gördülő ablak)</span>$$\sigma_n^2 = \frac{1}{m}\sum_{i=1}^{m} u_{n-i}^2$$<p>Az utolsó $m$ nap hozamnégyzetei egyenlő súllyal (rövid távon μ ≈ 0).</p></div>
  <div class="fcard"><span class="flabel">EWMA (RiskMetrics)</span>$$\sigma_n^2 = \lambda\,\sigma_{n-1}^2 + (1 - \lambda)\,u_{n-1}^2$$<p>Rekurzív: elég a tegnapi becslés és a tegnapi hozam.</p></div>
  <div class="fcard"><span class="flabel">GARCH(1,1)</span>$$\sigma_n^2 = \gamma V_L + \alpha\,u_{n-1}^2 + \beta\,\sigma_{n-1}^2$$<p>$\gamma + \alpha + \beta = 1$; $V_L$ a hosszú távú variancia, ahová a becslés visszahúz.</p></div>
</div>
<p>Az egyenlő súlyozás gyengéje a „szellemhatás”: egy nagy sokk $m$ napig teljes súllyal benne marad, majd egyik napról a másikra kiesik, és a becslés hirtelen leugrik. Az EWMA ezt simán, exponenciálisan felejti. Az alábbi ábrán egy <b>szimulált</b> idősoron, amelynek a valódi volatilitása ismert (nyugodt időszak, válság, csillapodás), hasonlíthatod össze a becsléseket:</p>
<div class="viz" id="viz-vol"></div>
</section>

<section class="sec" id="t3-skala">
<h2><span class="num">5</span>A volatilitás skálázódása időben</h2>
<p>Az előadás táblázata a MOL–OTP–Richter portfólióra 1 napos 2,0%-os, 10 napos 6,3%-os 95%-os VaR-t ad: $2{,}0\%\cdot\sqrt{10} = 6{,}3\%$. Ez csak akkor helyes, ha a módszer delta-normál, 1 napos hozamokkal számolunk, és az egymást követő napok hozamai függetlenek; minden más esetben a $T$ napos hozamokat közvetlenül kell számolni.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Független napok</span>$$\operatorname{Var}\Big(\sum_{t=1}^{T} r_t\Big) = T\sigma^2 \;\Rightarrow\; \sigma_T = \sigma\sqrt{T}$$</div>
  <div class="fcard"><span class="flabel">Elsőrendű autokorreláció ρ</span>$$\sigma_T^2 = \sigma^2\Big[T + 2\sum_{k=1}^{T-1}(T - k)\rho^{k}\Big]$$</div>
  <div class="fcard"><span class="flabel">GARCH előrejelzés</span>$$E[\sigma_{n+k}^2] = V_L + (\alpha + \beta)^{k}\left(\sigma_n^2 - V_L\right)$$</div>
</div>
<div class="viz" id="viz-scale"></div>
</section>

<section class="sec" id="t3-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ „A portfólió VaR az egyedi VaR-ok összege.”</b><p class="ok">✓ Csak $\rho = 1$ esetén. Általában kisebb; a különbség a diverzifikációs nyereség.</p></div>
  <div class="bad"><b>✗ A korrelációs mátrixot a súlyokkal szorozni a szórások nélkül.</b><p class="ok">✓ $(w\sigma)^{\top}R(w\sigma)$ vagy $w^{\top}\Sigma w$, ahol $\Sigma = DRD$.</p></div>
  <div class="bad"><b>✗ A komponens VaR-ok összegét a teljes VaR-tól eltérőnek várni.</b><p class="ok">✓ Az Euler-tétel miatt pontosan egyenlőek; a marginális VaR-ok összege viszont nem.</p></div>
  <div class="bad"><b>✗ Az EWMA λ-ját fordítva értelmezni.</b><p class="ok">✓ Nagyobb $\lambda$ = lassabb felejtés, simább, késve reagáló becslés. Kisebb $\lambda$ = gyorsabb reakció, nagyobb zaj.</p></div>
  <div class="bad"><b>✗ √T-szabály historikus vagy nemlineáris VaR-ra.</b><p class="ok">✓ Csak delta-normál, független napi hozamokra; egyébként T napos hozamokkal kell számolni.</p></div>
</div>
</section>

<section class="sec" id="t3-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Két részvénypozíció: 6 millió Ft (napi szórás 2%) és 4 millió Ft (napi szórás 1,5%), korreláció 0,3. Mennyi az 1 napos 99%-os VaR?</summary>
<div class="ans">$w = (0{,}6;\ 0{,}4)$. $\sigma_P^2 = 0{,}36\cdot 0{,}0004 + 0{,}16\cdot 0{,}000225 + 2\cdot 0{,}3\cdot 0{,}6\cdot 0{,}4\cdot 0{,}02\cdot 0{,}015 = 0{,}000144 + 0{,}000036 + 0{,}0000432 = 0{,}0002232$, $\sigma_P = 1{,}494\%$. VaR $= 2{,}326\cdot 1{,}494\%\cdot 10\,000\,000 = 347\,500$ Ft. Egyedi VaR-ok összege: $279\,100 + 139\,600 = 418\,700$ Ft.</div></details>
<details><summary>Az EWMA-becslés tegnap 1,2% napi szórást adott, a tegnapi hozam −3% volt. Mennyi a mai becslés λ = 0,94 mellett?</summary>
<div class="ans">$\sigma_n^2 = 0{,}94\cdot 0{,}012^2 + 0{,}06\cdot 0{,}03^2 = 0{,}00013536 + 0{,}000054 = 0{,}00018936$, $\sigma_n = 1{,}376\%$.</div></details>
<details><summary>GARCH(1,1): ω = 0,000002, α = 0,13, β = 0,86. Mennyi a hosszú távú napi volatilitás?</summary>
<div class="ans">$V_L = \omega/(1 - \alpha - \beta) = 0{,}000002/0{,}01 = 0{,}0002$, tehát $\sigma_L = 1{,}414\%$ naponta (évesítve kb. 22,4%).</div></details>
<details><summary>A napi hozamok elsőrendű autokorrelációja 0,2. Hányszorosa a 10 napos szórás a napinak, és mennyit tévedünk a √10-zel?</summary>
<div class="ans">$\sigma_{10}^2/\sigma^2 = 10 + 2\sum_{k=1}^{9}(10-k)0{,}2^k = 10 + 2\cdot 2{,}438 = 14{,}88$, tehát $\sqrt{14{,}88} = 3{,}86$-szoros, szemben a $\sqrt{10} = 3{,}16$-tal: a √T-szabály kb. 18%-kal alábecsül.</div></details>
<details><summary>Miért lehet egy pozíció komponens VaR-ja negatív?</summary>
<div class="ans">Ha a pozíció hozama negatívan korrelál a portfólió hozamával (például short pozíció egy korreláló részvényben, vagy fedezés), akkor a bétája a portfólióhoz negatív, és a növelése csökkenti a VaR-t.</div></details>
</div>
</section>
`;

  // ---------- 1. Portfólió VaR és bontás ----------
  function vizPV(root) {
    const f = frame(root, 'Az alapkezelő portfóliója: egyedi és portfólió VaR, hozzájárulások', 'Kiinduló adatok: 2012. szeptember 11-i árfolyamok, napi szórások és korrelációk az előadásból.');
    const S = [18100, 3969, 39000], SD = [0.02, 0.022, 0.0114], NM = ['MOL', 'OTP', 'Richter'];
    const nMol = slider(f.ctr, { label: 'MOL darab', min: -40, max: 120, step: 1, value: 38, format: n0 }, upd);
    const nOtp = slider(f.ctr, { label: 'OTP darab', min: -150, max: 400, step: 5, value: 110, format: n0 }, upd);
    const nRic = slider(f.ctr, { label: 'Richter darab', min: -30, max: 80, step: 1, value: 27, format: n0 }, upd);
    const r12 = slider(f.ctr, { label: 'ρ MOL–OTP', min: -0.9, max: 0.99, step: 0.01, value: 0.48, format: n2 }, upd);
    const r13 = slider(f.ctr, { label: 'ρ MOL–Richter', min: -0.9, max: 0.99, step: 0.01, value: 0.30, format: n2 }, upd);
    const r23 = slider(f.ctr, { label: 'ρ OTP–Richter', min: -0.9, max: 0.99, step: 0.01, value: 0.19, format: n2 }, upd);
    let conf = 0.95, T = 1;
    const box = document.createElement('div'); box.className = 'controls';
    [['95%, 1 nap', 0.95, 1], ['99%, 10 nap', 0.99, 10], ['99%, 20 nap', 0.99, 20]].forEach(([l, a, t], i) => { const b = document.createElement('button'); b.className = 'btn' + (i === 0 ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { conf = a; T = t; [...box.children].forEach(x => x.classList.toggle('on', x === b)); upd(); }); box.appendChild(b); });
    f.ctr.before(box);
    function upd() {
      const N = [nMol.value, nOtp.value, nRic.value], v = N.map((n, i) => n * S[i]), V = v.reduce((a, b) => a + b, 0);
      const R = [[1, r12.value, r13.value], [r12.value, 1, r23.value], [r13.value, r23.value, 1]];
      const Sig = R.map((row, i) => row.map((r, j) => r * SD[i] * SD[j]));
      const Sv = Sig.map(row => row.reduce((a, s, j) => a + s * v[j], 0)), varP = v.reduce((a, x, i) => a + x * Sv[i], 0);
      const z = -normInv(1 - conf), st = Math.sqrt(T);
      if (varP <= 0) { f.plot.innerHTML = '<p class="small">A megadott korrelációk ellentmondanak egymásnak (a mátrix nem pozitív szemidefinit): a portfólió varianciája negatív lenne. Módosítsd a korrelációkat!</p>'; f.out.innerHTML = ''; explain(f.calc, null, [['Érvényes korrelációs mátrix kell.', null]]); return; }
      const sP = Math.sqrt(varP), VaRP = z * sP * st, ind = v.map((x, i) => z * Math.abs(x) * SD[i] * st), sum = ind.reduce((a, b) => a + b, 0);
      const marg = Sv.map(s => z * s / sP * st), comp = v.map((x, i) => x * marg[i]);
      const incr = [0, 1, 2].map(k => { const vv = v.map((x, i) => i === k ? 0 : x); let q = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) q += vv[i] * vv[j] * Sig[i][j]; return VaRP - z * Math.sqrt(Math.max(q, 0)) * st; });
      const mx = Math.max(sum, VaRP) * 1.02;
      f.plot.innerHTML = `<div class="dbars">${NM.map((n, i) => dbar(`${n}: egyedi VaR`, ind[i], mx, ft(ind[i]) + ' Ft')).join('')}${dbar('Egyedi VaR-ok összege', sum, mx, ft(sum) + ' Ft', true)}${dbar('Portfólió VaR', VaRP, mx, ft(VaRP) + ' Ft', true)}
        ${NM.map((n, i) => dbar(`${n}: komponens VaR`, comp[i], mx, ft(comp[i]) + ' Ft')).join('')}${dbar('Komponensek összege', comp.reduce((a, b) => a + b, 0), mx, ft(comp.reduce((a, b) => a + b, 0)) + ' Ft', true)}</div>`;
      f.out.innerHTML = `<span>Portfólióérték: <b>${ft(V)} Ft</b></span><span>Napi szórás: <b>${p2(sP / Math.abs(V))}</b></span><span>Diverzifikációs nyereség: <b>${ft(sum - VaRP)} Ft</b></span><span>Legnagyobb marginális VaR: <b>${NM[marg.indexOf(Math.max(...marg))]}</b> (${n3(Math.max(...marg))} Ft/Ft)</span>${conf === 0.99 && T === 10 ? `<span>${VaRP > 150000 ? 'A 150 ezer Ft-os limit túllépve.' : 'A 150 ezer Ft-os limit alatt.'}</span>` : ''}`;
      const w = v.map(x => x / V);
      explain(f.calc, null, [
        ['A pozíciók értéke és súlya:', String.raw`v = (${v.map(FT).join(';\ ')}) \text{ Ft}, \quad V = ${FT(V)}, \quad w = (${w.map(x => F(x, 3)).join(';\ ')})`],
        ['A súlyozott szórásvektor (\\(w_i\\sigma_i\\)) és a portfólió szórása a korrelációs mátrixszal:', String.raw`w\sigma = (${w.map((x, i) => F(x * SD[i] * 100, 3)).join(';\ ')})\%, \qquad \sigma_P = \sqrt{(w\sigma)^{\top}R\,(w\sigma)} = ${Pc(sP / Math.abs(V), 3)}`],
        ['A portfólió VaR (szorzó × érték × szórás × \\(\\sqrt{T}\\)):', String.raw`\text{VaR}_P = ${F(z, 3)}\cdot ${FT(V)}\cdot ${Pc(sP / Math.abs(V), 3)}\cdot\sqrt{${T}} = ${FT(VaRP)} \text{ Ft}`],
        ['Az egyedi VaR-ok (mintha mindegyik pozíciót külön tartanánk) és összegük; a különbség a diverzifikáció:', String.raw`\sum_i z\,|v_i|\,\sigma_i\sqrt{T} = ${ind.map(FT).join(' + ')} = ${FT(sum)} \text{ Ft}`],
        ['Marginális VaR: \\(z\\,(\\Sigma v)_i/\\sigma_P\\cdot\\sqrt{T}\\), forintonként; a komponens VaR ennek és a pozíciónak a szorzata, összegük a portfólió VaR:', String.raw`\text{MVaR} = (${marg.map(x => F(x, 4)).join(';\ ')}), \quad \text{CVaR} = (${comp.map(FT).join(';\ ')}), \quad \textstyle\sum = ${FT(comp.reduce((a, b) => a + b, 0))}`],
        ['Inkrementális VaR: mennyivel csökkenne a VaR, ha a pozíciót teljesen elhagynánk. Eltér a komponens VaR-tól, mert a VaR nem lineáris a pozíciókban:', String.raw`\text{IVaR} = (${incr.map(FT).join(';\ ')}) \text{ Ft}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Volatilitásbecslés ----------
  function vizVol(root) {
    const f = frame(root, 'Volatilitásbecslés egy szimulált idősoron', 'A szürke vonal a valódi (szimulációban ismert) napi volatilitás: nyugodt időszak, egy válság a 300. naptól, majd lassú csillapodás.');
    const m = slider(f.ctr, { label: 'Ablak hossza m (egyenlő súly)', min: 20, max: 250, step: 10, value: 100, format: n0 }, upd);
    const lam = slider(f.ctr, { label: 'EWMA λ', min: 0.8, max: 0.995, step: 0.005, value: 0.94, format: n3 }, upd);
    const N = 700, g = rng(5), TRUE = [], U = [];
    for (let t = 0; t < N; t++) { const s = t < 300 ? 0.01 : t < 330 ? 0.035 : 0.01 + 0.025 * Math.exp(-(t - 330) / 80); TRUE.push(s); U.push(s * normal(g)); }
    // GARCH(1,1) rögzített paraméterekkel
    const ga = 0.1, gb = 0.88, VL = 0.000144, gw = (1 - ga - gb) * VL;
    function upd() {
      const M = m.value, L = lam.value, eq = [], ew = [], gr = [];
      let s2 = U.slice(0, 30).reduce((a, u) => a + u * u, 0) / 30, h = s2;
      for (let t = 0; t < N; t++) {
        if (t >= M) { let s = 0; for (let i = 1; i <= M; i++) s += U[t - i] ** 2; eq.push([t, Math.sqrt(s / M)]); }
        if (t > 0) { s2 = L * s2 + (1 - L) * U[t - 1] ** 2; h = gw + ga * U[t - 1] ** 2 + gb * h; }
        ew.push([t, Math.sqrt(s2)]); gr.push([t, Math.sqrt(h)]);
      }
      const err = arr => { const d = arr.map(([t, v]) => Math.abs(v - TRUE[t])); return d.reduce((a, b) => a + b, 0) / d.length; };
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [0, N], label: 'Nap', format: n0 },
        y: { domain: [0, 0.05], label: 'Napi volatilitás', format: p1 },
        legend: [{ label: 'Valódi', color: MUTED }, { label: `Egyenlő súly (m = ${M})`, color: C2 }, { label: `EWMA (λ = ${n3(L)})`, color: C1 }, { label: 'GARCH(1,1)', color: C4 }],
        series: [{ type: 'line', data: TRUE.map((v, t) => [t, v]), color: MUTED, width: 2, dash: '5 4', name: 'Valódi' }, { type: 'line', data: eq, color: C2, width: 2, name: 'Egyenlő súly' },
          { type: 'line', data: ew, color: C1, width: 2, name: 'EWMA' }, { type: 'line', data: gr, color: C4, width: 1.6, name: 'GARCH' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>${n0(p[0])}. nap<br>${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Átlagos abszolút hiba: egyenlő súly <b>${p2(err(eq))}</b></span><span>EWMA <b>${p2(err(ew))}</b></span><span>GARCH <b>${p2(err(gr))}</b></span>`;
      const t0 = 340;
      explain(f.calc, null, [
        ['<b>Egyenlő súly.</b> Az utolsó \\(m\\) nap hozamnégyzeteinek átlaga. A válság hatása lassan épül be, majd pontosan \\(m\\) nappal a válság után hirtelen „kiesik” (szellemhatás):', String.raw`\sigma_{${t0}} = \sqrt{\frac{1}{${M}}\sum_{i=1}^{${M}} u_{${t0} - i}^2} = ${Pc(eq.find(x => x[0] === t0) ? eq.find(x => x[0] === t0)[1] : NaN, 3)}`],
        ['<b>EWMA.</b> Rekurzív frissítés: a tegnapi becslés \\(\\lambda\\) súllyal, a tegnapi hozamnégyzet \\(1-\\lambda\\) súllyal. A \\(k\\) nappal ezelőtti hozamnégyzet súlya \\((1-\\lambda)\\lambda^{k-1}\\):', String.raw`\sigma_n^2 = ${F(L, 3)}\,\sigma_{n-1}^2 + ${F(1 - L, 3)}\,u_{n-1}^2 \qquad \sigma_{${t0}} = ${Pc(ew[t0][1], 3)}`],
        ['A súlyok „felezési ideje”: ennyi nap után számít egy megfigyelés feleannyit, mint a legfrissebb:', String.raw`\lambda^{k} = 0{,}5 \;\Rightarrow\; k = \frac{\ln 0{,}5}{\ln ${F(L, 3)}} = ${F(Math.log(0.5) / Math.log(L), 1)} \text{ nap}`],
        ['<b>GARCH(1,1)</b> itt rögzített paraméterekkel (\\(\\alpha = 0{,}10\\), \\(\\beta = 0{,}88\\), hosszú távú napi volatilitás 1,2%). A különbség az EWMA-hoz képest a \\(\\gamma V_L\\) tag: sokk után a becslés a hosszú távú szinthez húz vissza.', String.raw`\sigma_n^2 = ${F(gw * 1e6, 3)}\cdot 10^{-6} + 0{,}10\,u_{n-1}^2 + 0{,}88\,\sigma_{n-1}^2 \qquad \sigma_{${t0}} = ${Pc(gr[t0][1], 3)}`],
        ['Kis \\(\\lambda\\) vagy rövid ablak gyorsan reagál, de zajos; nagy \\(\\lambda\\) vagy hosszú ablak sima, de késik. A RiskMetrics 0,94-es értéke napi adatra jó kompromisszum.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Skálázás ----------
  function vizScale(root) {
    const f = frame(root, 'Hányszorosa a T napos szórás a napinak?', 'A √T-szabály (szaggatott) összevetése autokorrelált hozamokkal és GARCH-előrejelzéssel.');
    const rho = slider(f.ctr, { label: 'Elsőrendű autokorreláció ρ', min: -0.5, max: 0.5, step: 0.01, value: 0.15, format: n2 }, upd);
    const cur = slider(f.ctr, { label: 'Mai volatilitás a hosszú távú arányában (GARCH)', min: 0.5, max: 3, step: 0.05, value: 2, format: v => n2(v) + '×' }, upd);
    const per = slider(f.ctr, { label: 'α + β (perzisztencia)', min: 0.8, max: 0.999, step: 0.001, value: 0.97, format: n3 }, upd);
    function upd() {
      const r = rho.value, c = cur.value, ab = per.value, Ts = Array.from({ length: 60 }, (_, i) => i + 1);
      const ac = T => { let s = T; for (let k = 1; k < T; k++) s += 2 * (T - k) * Math.pow(r, k); return Math.sqrt(Math.max(s, 0)); };
      const gh = T => { let s = 0; for (let k = 0; k < T; k++) s += 1 + Math.pow(ab, k) * (c * c - 1); return Math.sqrt(s) / c; }; // a mai napi szórás egységében
      const gL = T => { let s = 0; for (let k = 0; k < T; k++) s += 1 + Math.pow(ab, k) * (c * c - 1); return Math.sqrt(s); }; // a hosszú távú napi szórás egységében
      draw(f.plot, {
        width: 760, height: 320,
        x: { domain: [1, 60], label: 'Időtáv T (nap)', format: n0 },
        y: { domain: [0, Math.max(ac(60), gh(60), Math.sqrt(60)) * 1.08], label: 'σ_T / σ_1 (szorzó)', format: n1 },
        legend: [{ label: '√T (független napok)', color: MUTED }, { label: `Autokorreláció ρ = ${n2(r)}`, color: C1 }, { label: 'GARCH, a mai szórásból skálázva', color: C4 }],
        series: [{ type: 'line', data: Ts.map(T => [T, Math.sqrt(T)]), color: MUTED, width: 2, dash: '6 4', name: '√T' }, { type: 'line', data: Ts.map(T => [T, ac(T)]), color: C1, width: 2.5, name: 'Autokorrelált' },
          { type: 'line', data: Ts.map(T => [T, gh(T)]), color: C4, width: 2.5, name: 'GARCH' }, { type: 'vline', value: 10, color: C2, dash: '3 3' }],
        labels: [{ x: 10, y: Math.sqrt(10), text: `√10 = ${n2(Math.sqrt(10))}`, dx: 8, dy: -10, anchor: 'start' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>T = ${n0(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>10 napra: √T = <b>${n2(Math.sqrt(10))}</b></span><span>autokorrelált: <b>${n2(ac(10))}</b> (${ac(10) > Math.sqrt(10) ? '+' : ''}${p0(ac(10) / Math.sqrt(10) - 1)})</span><span>GARCH: <b>${n2(gh(10))}</b> (${gh(10) > Math.sqrt(10) ? '+' : ''}${p0(gh(10) / Math.sqrt(10) - 1)})</span>`;
      let sum = 0; for (let k = 1; k < 10; k++) sum += (10 - k) * Math.pow(r, k);
      explain(f.calc, null, [
        ['Független napoknál a \\(T\\) napos hozam varianciája a napi varianciák összege:', String.raw`\sigma_{10} = \sigma_1\sqrt{10} = ${F(Math.sqrt(10), 3)}\,\sigma_1`],
        ['Elsőrendű autokorrelációnál a \\(k\\) nap távolságú hozamok kovarianciája \\(\\rho^{k}\\sigma^2\\), és \\(T-k\\) ilyen pár van (mindkét sorrendben):', String.raw`\frac{\sigma_{10}^2}{\sigma^2} = 10 + 2\sum_{k=1}^{9}(10 - k)\,${FP(r)}^{k} = 10 + 2\cdot ${F(sum, 3)} = ${F(10 + 2 * sum, 3)} \;\Rightarrow\; \frac{\sigma_{10}}{\sigma_1} = ${F(ac(10), 3)}`],
        ['Pozitív autokorreláció (trendkövetés, lendület) esetén a √T alábecsül, negatívnál (átlaghoz visszahúzás) felülbecsül.', null],
        ['GARCH esetén a jövőbeli napi varianciák várható értéke a mai szinttől a hosszú távú felé húz; a \\(T\\) napos variancia ezek összege. Ha ma a volatilitás a hosszú távú ' + n2(c) + '-szerese:', String.raw`\sigma_{10}^2 = \sum_{k=0}^{9}\Big[V_L + ${F(ab, 3)}^{k}\big(\sigma_n^2 - V_L\big)\Big] \;\Rightarrow\; \frac{\sigma_{10}}{\sigma_n} = ${F(gh(10), 3)}, \quad \frac{\sigma_{10}}{\sigma_L} = ${F(gL(10), 3)}`],
        ['Ha ma viharos a piac (a mai szórás a hosszú távú fölött van), a mai szórás √T-szeres skálázása felülbecsüli a 10 napos kockázatot, mert a volatilitás várhatóan csillapodik; nyugodt piacon fordítva, alábecsüli.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t03'] = {
    glossary: {
      defs: {
        w: ['Súlyvektor (w)', 'A pozíciók aránya a portfólió értékében: wᵢ = Vᵢ/V.'], Sigma: ['Kovarianciamátrix (Σ)', 'Σᵢⱼ = ρᵢⱼσᵢσⱼ; átlójában a varianciák.'],
        Rm: ['Korrelációs mátrix (R)', 'Átlójában 1-ek, máshol a páronkénti korrelációk.'], V: ['Portfólióérték (V)', 'A pozíciók összértéke forintban.'],
        v: ['Forintpozíciók (v)', 'Az egyes pozíciók forintértéke: vᵢ = Nᵢ·Sᵢ.'], u: ['Napi hozam (u)', 'A napi (log)hozam; a varianciabecslés ennek négyzetét használja.'],
        lam: ['λ (lambda)', 'EWMA-paraméter: a tegnapi varianciabecslés súlya (RiskMetrics: 0,94).'], VL: ['V_L', 'Hosszú távú (feltétel nélküli) variancia a GARCH-ban.'],
        gam: ['γ (gamma)', 'A hosszú távú variancia súlya a GARCH(1,1)-ben: γ = 1 − α − β.'], T: ['Időtáv (T)', 'Napokban.'], z: ['Szorzó (z)', '|N⁻¹(1 − α)|: 1,645 (95%) vagy 2,326 (99%).'],
        beta: ['Béta (β)', 'Az eszköz érzékenysége a piaci (index)hozamra, illetve a portfólió hozamára.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{])w(?![A-Za-z_])`, 'w'], [String.raw`\\Sigma(?![A-Za-z])`, 'Sigma'], [String.raw`(?<![A-Za-z\\{])V_L`, 'VL'], [String.raw`(?<![A-Za-z\\{])v(?![A-Za-z])`, 'v'],
        [String.raw`(?<![A-Za-z\\{])u_(?:\{[^}]*\}|[A-Za-z0-9])`, 'u'], [String.raw`\\lambda(?![A-Za-z])`, 'lam'], [String.raw`\\gamma(?![A-Za-z])`, 'gam'],
      ],
      terms: [
        ['marginális VaR', 'Marginális VaR', 'A VaR deriváltja egy pozíció szerint: z·βᵢ·σ_P.'], ['komponens VaR', 'Komponens VaR', 'A pozíció és a marginális VaR szorzata; összegük a teljes VaR.'],
        ['inkrementális VaR', 'Inkrementális VaR', 'A VaR változása egy pozíció teljes elhagyásakor.'], ['diverzifikáció', 'Diverzifikáció', 'Kockázatcsökkenés a nem tökéletes korreláció miatt.'],
        ['EWMA', 'EWMA', 'Exponenciálisan súlyozott mozgóátlag: σ²ₙ = λσ²ₙ₋₁ + (1 − λ)u²ₙ₋₁.'], ['GARCH', 'GARCH(1,1)', 'σ²ₙ = γV_L + αu²ₙ₋₁ + βσ²ₙ₋₁; a volatilitás visszahúz a hosszú távú szintre.'],
        ['RiskMetrics', 'RiskMetrics', 'A J.P. Morgan 1994-es VaR-módszertana; EWMA λ = 0,94.'], ['autokorreláció', 'Autokorreláció', 'Egy idősor korrelációja a saját késleltetett értékeivel.'],
        ['szellemhatás', 'Szellemhatás', 'Egyenlő súlyozásnál egy régi sokk hirtelen kiesése az ablakból.'], ['béta-leképezés', 'Béta-leképezés', 'A részvények leképezése a piaci indexre a bétájukkal.'],
        ['Euler', 'Euler-felbontás', 'Elsőfokú homogén függvény felírása a parciális deriváltak súlyozott összegeként.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizPV(c.querySelector('#viz-pv')); vizVol(c.querySelector('#viz-vol')); vizScale(c.querySelector('#viz-scale'));
      wireJumps(c);
    },
  };
})();
