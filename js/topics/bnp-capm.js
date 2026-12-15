/* BNP · CAPM, portfólióelmélet, SML
   Források: BNP 4. heti előadás (CAPM & SML), Bodie–Kane–Marcus: Investments, 7–9. fejezet. */
(function () {
  const { draw, slider, pct, num } = KTPlot;
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p0 = pct(0), n2 = num(2);

  // determinisztikus véletlen (hogy a szimuláció újratöltéskor ugyanaz maradjon, amíg nem kérünk újat)
  function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
  function normal(r) { const u = Math.max(r(), 1e-12), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

  const html = String.raw`
<p class="meta">Bevezetés a Numerikus Pénzügyekbe · 4. hét</p>
<h1>CAPM, portfólióelmélet, SML</h1>
<p class="lead">Miért csak a piaci kockázatért jár többlethozam, és hogyan lesz ebből egy egyenes, amin minden értékpapírnak rajta kellene lennie.</p>

<div class="box key">
<p><b>Egy mondatban:</b> a diverzifikáció eltünteti a vállalatspecifikus kockázatot, ezért a piac csak a szisztematikus (piaci) kockázatot fizeti meg. Ennek mértéke a <b>béta</b>, és a várható hozam a bétában lineáris:</p>
<div class="formula">$$E(r_i) = r_f + \beta_i\,\big(E(r_M) - r_f\big)$$</div>
</div>

<ol class="toc">
<li><a href="#capm-div">Diverzifikáció</a></li>
<li><a href="#capm-ket">Két kockázatos eszköz</a></li>
<li><a href="#capm-cml">Tőkepiaci egyenes (CML)</a></li>
<li><a href="#capm-sml">CAPM és SML</a></li>
<li><a href="#capm-scl">Béta becslése: SCL</a></li>
<li><a href="#capm-szotar">Szótár</a></li>
<li><a href="#capm-hibak">Gyakori hibák</a></li>
<li><a href="#capm-quiz">Gyakorló kérdések</a></li>
</ol>

<h2 id="capm-div">1. Diverzifikáció: melyik kockázat tűnik el?</h2>
<p>Egy részvény teljes kockázata két részből áll:</p>
<ul>
<li><b>Szisztematikus (piaci, nem diverzifikálható) kockázat:</b> az egész gazdaságot érintő hatások, pl. kamat, infláció, GDP. Ez minden részvényt egyszerre mozgat.</li>
<li><b>Egyedi (vállalatspecifikus, idioszinkratikus) kockázat:</b> egy cég saját ügyei. Sok részvény esetén ezek kiátlagolódnak.</li>
</ul>
<p>Ha $N$ részvényt egyenlő súllyal tartunk, mindegyik szórása $\sigma$, és bármely kettő korrelációja $\rho$, akkor a portfólió varianciája:</p>
<div class="formula">$$\sigma_P^2 = \frac{1}{N}\sigma^2 + \Big(1-\frac{1}{N}\Big)\rho\,\sigma^2 \;\xrightarrow{N\to\infty}\; \rho\,\sigma^2$$</div>
<p>Az első tag (egyedi kockázat) $N$ növelésével eltűnik, a második (a közös mozgás) megmarad. Ez a megmaradó rész a szisztematikus kockázat.</p>
<div class="viz" id="viz-div"></div>

<h2 id="capm-ket">2. Két kockázatos eszköz portfóliója</h2>
<p>Legyen $w_D$ a kötvényalap, $w_E = 1-w_D$ a részvényalap súlya. A várható hozam egyszerű súlyozott átlag, a szórás viszont nem, mert a kovariancia is számít:</p>
<div class="formula">$$E(r_P) = w_D E(r_D) + w_E E(r_E)$$</div>
<div class="formula">$$\sigma_P^2 = w_D^2\sigma_D^2 + w_E^2\sigma_E^2 + 2\,w_D w_E\,\rho_{DE}\,\sigma_D\sigma_E$$</div>
<p>Amíg $\rho &lt; 1$, a portfólió szórása kisebb a szórások súlyozott átlagánál: ez a diverzifikáció haszna. $\rho=-1$ esetén akár nulla kockázatú portfólió is összerakható.</p>
<p><b>Minimális varianciájú portfólió:</b></p>
<div class="formula">$$w_D^{\min} = \frac{\sigma_E^2 - \operatorname{Cov}(r_D,r_E)}{\sigma_D^2 + \sigma_E^2 - 2\operatorname{Cov}(r_D,r_E)}$$</div>
<div class="viz" id="viz-front"></div>

<h2 id="capm-cml">3. Kockázatmentes eszköz és a tőkepiaci egyenes (CML)</h2>
<p>Ha a kockázatos portfólió mellé kockázatmentes eszközt ($r_f$) is tarthatunk, a kettő keveréke egyenesen mozog a $(\sigma, E(r))$ síkon. Az egyenes meredeksége a <b>Sharpe-mutató</b>:</p>
<div class="formula">$$S_P = \frac{E(r_P) - r_f}{\sigma_P}$$</div>
<p>A legmeredekebb egyenes az, amelyik éppen érinti a hatékony frontot. Az érintési pont az <b>optimális kockázatos portfólió</b> ($P$). Két eszköz esetén, többlethozamokkal ($R_i = E(r_i) - r_f$):</p>
<div class="formula">$$w_D^{*} = \frac{R_D\,\sigma_E^2 - R_E\operatorname{Cov}(r_D,r_E)}{R_D\,\sigma_E^2 + R_E\,\sigma_D^2 - (R_D + R_E)\operatorname{Cov}(r_D,r_E)}$$</div>
<p>A fenti ábra zöld egyenese ez a tőkeallokációs egyenes. A <b>szeparációs tétel</b> szerint minden befektető ugyanazt a $P$ portfóliót választja, csak kockázattűrése szerint mást arányban keveri a kockázatmentes eszközzel. Ha mindenki ugyanígy gondolkodik, $P$ maga a <b>piaci portfólió</b> ($M$), az egyenes neve pedig <b>tőkepiaci egyenes (CML)</b>:</p>
<div class="formula">$$E(r_C) = r_f + \frac{E(r_M) - r_f}{\sigma_M}\,\sigma_C$$</div>

<h2 id="capm-sml">4. CAPM és az értékpapír-piaci egyenes (SML)</h2>
<p>Egy jól diverzifikált befektetőt egy új részvénynél csak az érdekel, mennyivel növeli a <i>piaci</i> portfólió kockázatát. Ezt méri a béta:</p>
<div class="formula">$$\beta_i = \frac{\operatorname{Cov}(r_i, r_M)}{\sigma_M^2}$$</div>
<p>A CAPM szerint egyensúlyban minden értékpapír a <b>SML</b>-en van:</p>
<div class="formula">$$E(r_i) = r_f + \beta_i\big(E(r_M)-r_f\big)$$</div>
<p>Ha egy elemző saját becslése eltér ettől, a különbség az <b>alfa</b>: $\alpha_i = E(r_i)_{\text{becsült}} - \big[r_f + \beta_i(E(r_M)-r_f)\big]$.</p>
<ul>
<li>SML <b>felett</b> ($\alpha&gt;0$): a kockázatához képest többet hoz, tehát <b>alulárazott</b>, érdemes venni.</li>
<li>SML <b>alatt</b> ($\alpha&lt;0$): <b>túlárazott</b>.</li>
</ul>
<p>Egy portfólió bétája a súlyozott átlag: $\beta_P = \sum_i w_i\beta_i$. A piac bétája 1, a kockázatmentes eszközé 0.</p>
<div class="viz" id="viz-sml"></div>

<h2 id="capm-scl">5. A béta becslése: értékpapír-karakterisztikus egyenes (SCL)</h2>
<p>A gyakorlatban a bétát regresszióval becsüljük, a részvény többlethozamát a piac többlethozamára regresszálva (pl. 60 havi adat):</p>
<div class="formula">$$r_{i,t} - r_{f,t} = \alpha_i + \beta_i\,(r_{M,t} - r_{f,t}) + e_{i,t}$$</div>
<p>A tengelymetszet az alfa, a meredekség a béta. A teljes variancia felbomlik szisztematikus és egyedi részre:</p>
<div class="formula">$$\sigma_i^2 = \beta_i^2\sigma_M^2 + \sigma^2(e_i), \qquad R^2 = \frac{\beta_i^2\sigma_M^2}{\sigma_i^2}$$</div>
<p>Az $R^2$ megmutatja, a részvény kockázatának mekkora része piaci.</p>
<div class="viz" id="viz-scl"></div>

<h2 id="capm-szotar">Szótár</h2>
<table class="t">
<tr><th>Magyar</th><th>Angol</th><th>Jelentés</th></tr>
<tr><td>Szisztematikus kockázat</td><td>Systematic / market risk</td><td>Nem diverzifikálható, ezért ezt fizeti meg a piac</td></tr>
<tr><td>Egyedi kockázat</td><td>Firm-specific / idiosyncratic risk</td><td>Diverzifikációval eltüntethető</td></tr>
<tr><td>Értékpapír-piaci egyenes</td><td>Security Market Line (SML)</td><td>$E(r)$ a béta függvényében, minden eszközre</td></tr>
<tr><td>Tőkepiaci egyenes</td><td>Capital Market Line (CML)</td><td>$E(r)$ a szórás függvényében, csak hatékony portfóliókra</td></tr>
<tr><td>Karakterisztikus egyenes</td><td>Security Characteristic Line (SCL)</td><td>Regressziós egyenes, meredeksége a béta</td></tr>
<tr><td>Alfa</td><td>Alpha</td><td>Az SML-hez képesti többlethozam</td></tr>
<tr><td>Sharpe-mutató</td><td>Sharpe ratio</td><td>Egységnyi teljes kockázatra jutó kockázati prémium</td></tr>
</table>

<h2 id="capm-hibak">Gyakori hibák a vizsgán</h2>
<div class="box warn">
<ul>
<li><b>CML és SML összekeverése.</b> A CML vízszintes tengelye a <i>szórás</i>, és csak hatékony portfóliókra érvényes. Az SML vízszintes tengelye a <i>béta</i>, és minden eszközre érvényes.</li>
<li><b>Kockázati prémium és várható hozam.</b> $E(r_M) - r_f$ a piaci kockázati prémium. Ha a feladat a prémiumot adja meg, nem kell még egyszer kivonni $r_f$-et.</li>
<li><b>Alulárazott és túlárazott.</b> SML <i>feletti</i> pont = magas várható hozam = alacsony ár = <i>alulárazott</i>.</li>
<li><b>A teljes kockázat nem számít.</b> Egy nagy szórású, de alacsony bétájú részvény várható hozama a CAPM szerint alacsony.</li>
</ul>
</div>

<h2 id="capm-quiz">Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>1. $r_f = 4\%$, $E(r_M) = 10\%$, $\beta = 1{,}5$. Mennyi a részvény CAPM szerinti várható hozama?</summary>
<div class="ans">$E(r) = 4\% + 1{,}5\cdot(10\% - 4\%) = 13\%$.</div></details>
<details><summary>2. Az előző részvényre egy elemző 15%-os hozamot vár. Mennyi az alfa, és mit tennél?</summary>
<div class="ans">$\alpha = 15\% - 13\% = +2\%$. A részvény az SML felett van, tehát alulárazott: érdemes venni.</div></details>
<details><summary>3. Egy részvény szórása 40%, bétája 1,2, a piac szórása 20%. Mekkora az egyedi kockázat (szórás), és mennyi az $R^2$?</summary>
<div class="ans">Szisztematikus variancia: $1{,}2^2 \cdot 0{,}2^2 = 0{,}0576$. Teljes: $0{,}4^2 = 0{,}16$. Egyedi variancia: $0{,}16 - 0{,}0576 = 0{,}1024$, így $\sigma(e) = 32\%$. $R^2 = 0{,}0576/0{,}16 = 0{,}36$.</div></details>
<details><summary>4. Portfóliónk 40%-a $\beta = 0{,}8$, 60%-a $\beta = 1{,}3$ részvényben van. Mennyi a portfólió bétája?</summary>
<div class="ans">$\beta_P = 0{,}4\cdot0{,}8 + 0{,}6\cdot1{,}3 = 1{,}1$.</div></details>
<details><summary>5. Két eszköz: $E(r_D) = 8\%$, $\sigma_D = 12\%$, $E(r_E) = 13\%$, $\sigma_E = 20\%$, $\rho = 0{,}3$, $r_f = 5\%$. Mi az optimális kockázatos portfólió összetétele?</summary>
<div class="ans">$\operatorname{Cov} = 0{,}3\cdot0{,}12\cdot0{,}2 = 0{,}0072$, $R_D = 3\%$, $R_E = 8\%$.
$$w_D^* = \frac{0{,}03\cdot0{,}04 - 0{,}08\cdot0{,}0072}{0{,}03\cdot0{,}04 + 0{,}08\cdot0{,}0144 - 0{,}11\cdot0{,}0072} = 0{,}40$$
Így $w_E^* = 0{,}60$, $E(r_P) = 11\%$, $\sigma_P \approx 14{,}2\%$, Sharpe $\approx 0{,}42$. Ellenőrizd a 2. ábrán az alapbeállításokkal!</div></details>
<details><summary>6. Milyen feltevésekre épül a CAPM?</summary>
<div class="ans">Sok, árelfogadó befektető; azonos (egyperiódusos) befektetési horizont; csak nyilvánosan forgalmazott eszközök, korlátlan hitelfelvétel és -nyújtás $r_f$-en; nincs adó és tranzakciós költség; mindenki átlag–variancia optimalizáló; homogén várakozások.</div></details>
</div>
`;

  function vizDiversification(root) {
    root.innerHTML = `<div class="viz-title">Portfólió szórása a részvények számának függvényében</div>
      <div class="viz-note">Egyenlő súlyok, minden részvény szórása és páronkénti korrelációja azonos.</div><div class="controls"></div><div class="plot"></div><div class="readout"></div>`;
    const ctr = root.querySelector('.controls');
    const s = slider(ctr, { label: 'Egyedi szórás σ', min: 0.2, max: 0.7, step: 0.01, value: 0.5, format: p0 }, upd);
    const r = slider(ctr, { label: 'Korreláció ρ', min: 0, max: 0.8, step: 0.01, value: 0.15, format: n2 }, upd);
    function upd() {
      const sig = s.value, rho = r.value, data = [];
      for (let n = 1; n <= 100; n++) data.push([n, Math.sqrt(sig * sig / n + (1 - 1 / n) * rho * sig * sig)]);
      const floor = Math.sqrt(rho) * sig;
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 100], label: 'Részvények száma (N)', format: num(0) },
        y: { domain: [0, 0.75], label: 'Portfólió szórása', format: p0 },
        legend: [{ label: 'Portfólió szórása', color: C1 }, { label: 'Szisztematikus kockázat (alsó korlát)', color: C2 }],
        series: [{ type: 'line', data, color: C1, name: 'Portfólió szórása' }, { type: 'hline', value: floor, color: C2, dash: '6 4' }],
        tooltip: p => `N = ${p[0]}<br>σ<sub>P</sub> = ${p1(p[1])}<br>ebből egyedi rész: ${p1(p[1] - floor)}`,
        ariaLabel: 'A portfólió szórása csökken a részvények számával, és a szisztematikus kockázathoz tart.',
      });
      const at20 = data[19][1];
      root.querySelector('.readout').innerHTML = `<span>1 részvény: <b>${p1(sig)}</b></span><span>20 részvény: <b>${p1(at20)}</b></span>
        <span>Végtelen sok: <b>${p1(floor)}</b></span><span>20 részvénynél az eltüntethető kockázat <b>${p0((sig - at20) / (sig - floor || 1))}</b>-a már eltűnt</span>`;
    }
    upd();
  }

  function vizFrontier(root) {
    root.innerHTML = `<div class="viz-title">Két eszköz lehetséges portfóliói, minimális varianciájú és optimális portfólió</div>
      <div class="viz-note">Kötvényalap: E(r)=8%, σ=12%. Részvényalap: E(r)=13%, σ=20% (BKM példa). A szaggatott rész short pozíciót jelent.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div>`;
    const ED = 0.08, SD = 0.12, EE = 0.13, SE = 0.20;
    const ctr = root.querySelector('.controls');
    const r = slider(ctr, { label: 'Korreláció ρ', min: -1, max: 0.8, step: 0.05, value: 0.3, format: n2 }, upd);
    const f = slider(ctr, { label: 'Kockázatmentes hozam r<sub>f</sub>', min: 0, max: 0.06, step: 0.005, value: 0.05, format: p1 }, upd);
    const port = wD => { const wE = 1 - wD, cov = r.value * SD * SE;
      return [Math.sqrt(Math.max(0, wD * wD * SD * SD + wE * wE * SE * SE + 2 * wD * wE * cov)), wD * ED + wE * EE, wD]; };
    function upd() {
      const cov = r.value * SD * SE, rf = f.value;
      const solid = [], dashL = [], dashR = [];
      for (let w = -0.5; w <= 1.5001; w += 0.01) { const p = port(+w.toFixed(2)); (w < -1e-9 ? dashR : w > 1 + 1e-9 ? dashL : solid).push(p); }
      const wMin = (SE * SE - cov) / (SD * SD + SE * SE - 2 * cov), pMin = port(wMin);
      const RD = ED - rf, RE = EE - rf, den = RD * SE * SE + RE * SD * SD - (RD + RE) * cov;
      const wT = (RD * SE * SE - RE * cov) / den, pT = port(wT);
      const ok = den > 0 && pT[1] > rf && pMin[1] > rf;
      const sharpe = ok ? (pT[1] - rf) / pT[0] : NaN;
      const series = [
        { type: 'line', data: dashR, color: C1, dash: '5 5', name: 'Portfólió (short kötvény)' },
        { type: 'line', data: dashL, color: C1, dash: '5 5', name: 'Portfólió (short részvény)' },
        { type: 'line', data: solid, color: C1, name: 'Portfólió' },
      ];
      if (ok) series.push({ type: 'line', data: [[0, rf], [0.3, rf + sharpe * 0.3]], color: C3, name: 'Tőkeallokációs egyenes', hover: false });
      series.push({ type: 'points', data: [[pMin[0], pMin[1], pMin[2]]], color: C2, r: 6, name: 'Minimális varianciájú portfólió' });
      if (ok) series.push({ type: 'points', data: [[pT[0], pT[1], pT[2]]], color: C3, r: 6, name: 'Optimális kockázatos portfólió (P)' });
      series.push({ type: 'points', data: [[SD, ED, 1], [SE, EE, 0]], color: MUTED, r: 5, name: 'Egyedi eszköz' });
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 0.3], label: 'Szórás (σ)', format: p0 },
        y: { domain: [0, 0.18], label: 'Várható hozam E(r)', format: p0 },
        legend: [{ label: 'Lehetséges portfóliók', color: C1 }, { label: 'Tőkeallokációs egyenes (CAL)', color: C3 },
          { label: 'Minimális variancia', color: C2, point: true }, { label: 'Optimális kockázatos portfólió', color: C3, point: true }],
        series,
        labels: [{ x: SD, y: ED, text: 'Kötvény (D)', dx: -10, dy: 16, anchor: 'end' }, { x: SE, y: EE, text: 'Részvény (E)', dx: 8, dy: 14 },
          ...(ok ? [{ x: pT[0], y: pT[1], text: 'P', dx: -6, dy: -10, anchor: 'end', bold: true }] : [])],
        tooltip: (p, s) => `<b>${s.name}</b><br>σ = ${p1(p[0])}, E(r) = ${p1(p[1])}` + (p[2] !== undefined ? `<br>Kötvény súlya: ${p0(p[2])}, részvényé: ${p0(1 - p[2])}` : ''),
        ariaLabel: 'Két eszközből álló portfóliók a szórás–várható hozam síkon.',
      });
      root.querySelector('.readout').innerHTML = `<span>Min. variancia: w<sub>D</sub> = <b>${p1(wMin)}</b>, σ = <b>${p1(pMin[0])}</b>, E(r) = <b>${p1(pMin[1])}</b></span>` +
        (ok ? `<span>Optimális: w<sub>D</sub> = <b>${p1(wT)}</b>, σ = <b>${p1(pT[0])}</b>, E(r) = <b>${p1(pT[1])}</b>, Sharpe = <b>${n2(sharpe)}</b></span>`
            : `<span>Ennél az r<sub>f</sub>-nél nincs érintési pont a front felső ágán (r<sub>f</sub> ≥ a min. variancia hozama).</span>`);
    }
    upd();
  }

  function vizSML(root) {
    root.innerHTML = `<div class="viz-title">Értékpapír-piaci egyenes és egy részvény alfája</div>
      <div class="viz-note">Állítsd be a piacot, majd a részvény bétáját és a rá vonatkozó saját hozamvárakozásodat.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div>`;
    const ctr = root.querySelector('.controls');
    const rf = slider(ctr, { label: 'r<sub>f</sub>', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    const em = slider(ctr, { label: 'E(r<sub>M</sub>)', min: 0.04, max: 0.15, step: 0.005, value: 0.10, format: p1 }, upd);
    const b = slider(ctr, { label: 'Részvény bétája β', min: 0, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const ex = slider(ctr, { label: 'Várt hozam (elemző)', min: 0, max: 0.25, step: 0.005, value: 0.15, format: p1 }, upd);
    function upd() {
      const capm = rf.value + b.value * (em.value - rf.value), alpha = ex.value - capm;
      const line = []; for (let x = 0; x <= 2.0001; x += 0.05) line.push([+x.toFixed(2), rf.value + x * (em.value - rf.value)]);
      draw(root.querySelector('.plot'), {
        x: { domain: [0, 2], label: 'Béta (β)', format: num(1), ticks: 4 },
        y: { domain: [0, 0.26], label: 'Várható hozam E(r)', format: p0 },
        legend: [{ label: 'SML', color: C1 }, { label: 'Piaci portfólió (β = 1)', color: MUTED, point: true }, { label: 'Részvény', color: C2, point: true }],
        series: [
          { type: 'line', data: line, color: C1, name: 'SML' },
          { type: 'segment', from: [b.value, capm], to: [b.value, ex.value], color: alpha >= 0 ? 'var(--good)' : 'var(--bad)', width: 2, dash: '3 3' },
          { type: 'points', data: [[1, em.value]], color: MUTED, r: 6, name: 'Piaci portfólió' },
          { type: 'points', data: [[b.value, ex.value]], color: C2, r: 7, name: 'Részvény' },
        ],
        labels: [{ x: b.value, y: (capm + ex.value) / 2, text: 'α = ' + p1(alpha), dx: 10, dy: 4, bold: true }, { x: 1, y: em.value, text: 'M', dx: -10, dy: -8, anchor: 'end' }],
        tooltip: (p, s) => `<b>${s.name}</b><br>β = ${n2(p[0])}<br>E(r) = ${p1(p[1])}`,
        ariaLabel: 'Az SML és egy részvény helyzete hozzá képest.',
      });
      const verdict = Math.abs(alpha) < 0.0025 ? 'az SML-en van: helyesen árazott'
        : alpha > 0 ? 'az SML <b>felett</b> van: <b>alulárazott</b> (vétel)' : 'az SML <b>alatt</b> van: <b>túlárazott</b> (eladás)';
      root.querySelector('.readout').innerHTML = `<span>Piaci kockázati prémium: <b>${p1(em.value - rf.value)}</b></span>
        <span>CAPM szerinti hozam: <b>${p1(capm)}</b></span><span>Alfa: <b>${p1(alpha)}</b></span><span>A részvény ${verdict}</span>`;
    }
    upd();
  }

  function vizSCL(root) {
    root.innerHTML = `<div class="viz-title">Béta becslése regresszióval</div>
      <div class="viz-note">Szimulált adatok: 60 havi piaci többlethozam (átlag 0,6%, szórás 4,5%), a részvényé a beállított valódi paraméterekből + véletlen zaj.</div>
      <div class="controls"></div><div class="plot"></div><div class="readout"></div>`;
    const ctr = root.querySelector('.controls');
    const b = slider(ctr, { label: 'Valódi β', min: 0, max: 2, step: 0.05, value: 1.2, format: n2 }, upd);
    const a = slider(ctr, { label: 'Valódi α (havi)', min: -0.01, max: 0.01, step: 0.001, value: 0, format: p1 }, upd);
    const e = slider(ctr, { label: 'Egyedi zaj σ(e)', min: 0, max: 0.10, step: 0.005, value: 0.05, format: p1 }, upd);
    let seed = 7;
    const btn = document.createElement('button'); btn.className = 'btn'; btn.textContent = 'Új minta';
    btn.addEventListener('click', () => { seed = Math.floor(Math.random() * 1e9); upd(); }); ctr.appendChild(btn);
    function upd() {
      const r = rng(seed), pts = [];
      for (let i = 0; i < 60; i++) { const m = 0.006 + 0.045 * normal(r); pts.push([m, a.value + b.value * m + e.value * normal(r)]); }
      const mx = pts.reduce((s, p) => s + p[0], 0) / 60, my = pts.reduce((s, p) => s + p[1], 0) / 60;
      let sxy = 0, sxx = 0, syy = 0; pts.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) ** 2; syy += (p[1] - my) ** 2; });
      const bh = sxy / sxx, ah = my - bh * mx, r2 = syy ? (sxy * sxy) / (sxx * syy) : 1;
      draw(root.querySelector('.plot'), {
        x: { domain: [-0.15, 0.15], label: 'Piaci többlethozam (havi)', format: p0 },
        y: { domain: [-0.35, 0.35], label: 'Részvény többlethozama (havi)', format: p0 },
        legend: [{ label: 'Havi megfigyelés (szimulált)', color: C1, point: true }, { label: 'Becsült SCL', color: C2 }],
        series: [{ type: 'hline', value: 0 }, { type: 'vline', value: 0 },
          { type: 'points', data: pts, color: C1, r: 4, opacity: 0.85, name: 'Hónap' },
          { type: 'line', data: [[-0.15, ah - 0.15 * bh], [0.15, ah + 0.15 * bh]], color: C2, name: 'SCL', hover: false }],
        tooltip: p => `Piac: ${p1(p[0])}<br>Részvény: ${p1(p[1])}`,
        ariaLabel: 'Szóródási ábra a részvény és a piac többlethozamairól, illesztett regressziós egyenessel.',
      });
      root.querySelector('.readout').innerHTML = `<span>Becsült béta: <b>${n2(bh)}</b> (valódi: ${n2(b.value)})</span>
        <span>Becsült alfa: <b>${p1(ah)}</b> havonta</span><span>R² = <b>${n2(r2)}</b>: a kockázat ennyi része piaci</span>`;
    }
    upd();
  }

  KT.topics['bnp/capm'] = {
    render(c) {
      c.innerHTML = html;
      vizDiversification(c.querySelector('#viz-div'));
      vizFrontier(c.querySelector('#viz-front'));
      vizSML(c.querySelector('#viz-sml'));
      vizSCL(c.querySelector('#viz-scl'));
      // a tartalomjegyzék linkjei ne a hash-routert váltsák, hanem görgessenek
      c.querySelectorAll('.toc a').forEach(a => a.addEventListener('click', ev => {
        ev.preventDefault(); c.querySelector(a.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
      }));
    },
  };
})();
