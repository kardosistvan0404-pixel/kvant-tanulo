/* PFM · 6. fejezet: a Wiener-folyamat (Brown-mozgás), a kvadratikus variáció, az Itô-integrál és az Itô-formula,
   valamint a sztochasztikus differenciálegyenletek erős megoldása. Források: Márkus L.: Eszközár folyamatok modellezése,
   valamint európai és amerikai opciók árazása (ELTE, egyetemi előadások, 2023), „A sztochasztikus analízis felhasznált elemei”
   rész. A példák, a szimulációk és az ábrák sajátok. A BNP Black–Scholes fejezete az Itô-lemmát csak röviden, alkalmazásként
   használja; itt a konstrukciót és a levezetéseket részletezzük. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
  const niceDn = (v, s) => Math.floor(v / s) * s;

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  function actionButton(f, label, onClick) {
    const box = document.createElement('div'); box.className = 'controls';
    const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b);
    f.ctr.after(box); return b;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  // standard normális minták egy rögzített magból; a trajektóriát ezekből skálázzuk, így a csúszkák nem sorsolnak újra
  const gaussVec = (seed, m) => { const g = rng(seed), z = new Float64Array(m); for (let i = 0; i < m; i++) z[i] = normal(g); return z; };
  const cumPath = (z, h) => { const w = new Float64Array(z.length + 1), s = Math.sqrt(h); for (let i = 0; i < z.length; i++) w[i + 1] = w[i] + s * z[i]; return w; };
  const LF = [0]; for (let i = 1; i <= 2100; i++) LF.push(LF[i - 1] + Math.log(i));
  const bin = (n, k) => Math.exp(LF[n] - LF[k] - LF[n - k] - n * Math.LN2);
  const decimate = (w, T, maxPts) => { const M = w.length - 1, st = Math.max(1, Math.floor(M / maxPts)), out = []; for (let i = 0; i <= M; i += st) out.push([i / M * T, w[i]]); return out; };

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    gain: { type: 'cf', n: 3, w: 820, rowH: 118, left: 270, right: 110, ticks: ['t₀ (S = 100)', 't₁ (S = 102)', 't₂ (S = 99)', 't₃ (S = 101)'],
      rows: [{ name: 'Vételek és eladások', sub: 'darabszám-változás, aktuális áron', flows: [{ t: 0, v: -50, text: '−50,00 (0,5 db vétel)' }, { t: 1, v: -20.4, text: '−20,40 (+0,2 db)' }, { t: 2, v: 29.7, text: '+29,70 (−0,3 db)' }, { t: 3, v: 40.4, text: '+40,40 (0,4 db eladás)' }] },
        { name: 'Az Itô-összeg tagjai', sub: 'γᵢ₋₁ · (Sᵢ − Sᵢ₋₁)', flows: [{ t: 1, v: 1, text: '+1,00 = 0,5 · 2' }, { t: 2, v: -2.1, text: '−2,10 = 0,7 · (−3)' }, { t: 3, v: 0.8, text: '+0,80 = 0,4 · 2' }] }],
      caption: 'Egy kereskedő 0,5, majd 0,7, végül 0,4 részvényt tart; a darabszámot mindig az időszak elején, csak a már ismert árak alapján dönti el (kamat nincs). A felső sor a tényleges pénzmozgás: összege −50 − 20,4 + 29,7 + 40,4 = −0,30. Az alsó sor ugyanezt a nyereséget a „tartott darabszám szorozva az árváltozással” alakban írja: +1,0 − 2,1 + 0,8 = −0,30. A két összeg mindig egyezik (Ábel-féle átrendezés). Ha a kereskedés időpontjai sűrűsödnek, az alsó sor összege az Itô-integrálhoz tart: ∫ γ dS a dinamikus stratégia nyeresége. A darabszámot azért kell a bal végpontban rögzíteni, mert a jövőbeli árat a döntés pillanatában senki sem ismeri.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 6. fejezet</p>
  <h1>A Wiener-folyamat, az Itô-integrál és az Itô-formula</h1>
  <p class="hero-lead">A folytonos idejű pénzügyi modellek alapja a Brown-mozgás, más néven Wiener-folyamat: folytonos, de sehol sem differenciálható, végtelen hosszú trajektóriájú véletlen mozgás. Mivel szerinte a megszokott módon nem lehet integrálni, Itô Kijosi új integrált konstruált, amely a kereskedési nyereség pontos matematikai megfelelője. Az új integrálhoz új láncszabály tartozik: az Itô-formula, amelyben a másodrendű tag nem tűnik el, mert $(dw)^2 = dt$. Ebből jön a geometriai Brown-mozgás megoldása, a Black–Scholes-egyenlet és a következő fejezet mértékcseréje is.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{(dw)^2 = dt} \quad\Longrightarrow\quad \htmlClass{c-prem}{df(t, X) = \Big(f_t + a f_x + \tfrac{1}{2}\sigma^2 f_{xx}\Big)dt + \sigma f_x\,dw}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>a kvadratikus variáció szabálya</span><span><i class="c-prem-bg"></i>Itô-formula egy $dX = a\,dt + \sigma\,dw$ folyamat függvényére</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-brown"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M6 34 L12 28 L16 36 L22 22 L27 30 L33 18 L38 27 L44 24 L49 38 L55 31 L60 44 L66 36 L72 40 L77 26 L83 33 L89 20 L95 29 L101 16 L107 25 L114 19" stroke="var(--hero-accent)" stroke-width="2" fill="none"/></svg><b>1. Brown-mozgás</b><span>független normális növekmények</span></a></li>
    <li><a href="#c-kv"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L30 46 L50 40 L70 36 L90 34 L110 33" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 54 L30 40 L50 28 L70 18 L90 10 L110 4" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>2. Kvadratikus variáció</b><span>Σ(Δw)² → T</span></a></li>
    <li><a href="#c-integral"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="30" width="18" height="26" fill="currentColor" opacity=".35"/><rect x="34" y="20" width="18" height="36" fill="currentColor" opacity=".35"/><rect x="56" y="36" width="18" height="20" fill="currentColor" opacity=".35"/><rect x="78" y="14" width="18" height="42" fill="currentColor" opacity=".35"/><path d="M12 30 h18 M34 20 h18 M56 36 h18 M78 14 h18" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Itô-integrál</b><span>bal végpont, izometria</span></a></li>
    <li><a href="#c-ito"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 40 54, 70 40, 110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 C 45 50, 75 34, 110 20" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. Itô-formula</b><span>+ ½ f″ dt</span></a></li>
    <li><a href="#c-sde"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L24 44 L40 38 L56 40 L72 30 L88 26 L104 18" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="24" cy="44" r="3" fill="var(--hero-accent)"/><circle cx="56" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="88" cy="26" r="3" fill="var(--hero-accent)"/></svg><b>5. SDE-k</b><span>erős megoldás, Euler–Maruyama</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-brown">Brown-mozgás</a><a href="#c-kv">Kvadratikus variáció</a><a href="#c-integral">Itô-integrál</a><a href="#c-ito">Itô-formula</a><a href="#c-sde">SDE-k</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Az Itô-formula első pénzügyi alkalmazását, a Black–Scholes-egyenletet a BNP <a href="#/bnp/bsm">Black–Scholes–Merton fejezete</a> mutatja be; itt az eszköztárat építjük fel. A jegyzet a japán nevet „Itó”-nak írja, mi a nemzetközi „Itô” alakot használjuk.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Sztochasztikus folyamat, trajektória</b><i>stochastic process, path</i><p>Véletlen mennyiségek időindexelt családja: $X(t) = X(t, \omega)$. Rögzített t-nél valószínűségi változó; rögzített ω-nál (egy „kimenetelnél”) az idő függvénye, ezt hívjuk trajektóriának. Egy árfolyamgrafikon egyetlen trajektória.</p></div>
  <div><b>Filtráció</b><i>filtration, $\mathcal{F}_t$</i><p>A t időpontig megismerhető információ, események bővülő családja: $\mathcal{F}_s \subseteq \mathcal{F}_t$, ha $s \le t$. Az idő múlásával többet tudunk, és semmit nem felejtünk.</p></div>
  <div><b>Adaptált folyamat</b><i>adapted</i><p>Olyan folyamat, amelynek t-beli értéke a t-ig elérhető információból kiszámítható ($\mathcal{F}_t$-mérhető). Egy kereskedési stratégia azért adaptált, mert csak a múltat látjuk, a jövőt nem.</p></div>
  <div><b>Martingál</b><i>martingale</i><p>Adaptált, integrálható folyamat, amelynek a jövőbeli értékére a mai legjobb előrejelzés a mai érték: $\mathbb{E}\big(X(t) \mid \mathcal{F}_s\big) = X(s)$, ha $s \le t$. Egy igazságos játék nyereménye; a 2. fejezetben a diszkontált árak ilyenek voltak.</p></div>
  <div><b>Független, stacionárius növekmények</b><i>independent, stationary increments</i><p>A diszjunkt időszakokon bekövetkező változások függetlenek egymástól, és egy szakasz változásának eloszlása csak a szakasz hosszától függ, a kezdetétől nem.</p></div>
  <div><b>Teljes variáció, korlátos változás</b><i>total variation</i><p>Egy függvény teljes variációja az összes felosztásra vett $\sum_i |f(t_i) - f(t_{i-1})|$ összegek szuprémuma: a grafikon függőleges „úthossza”. Ha véges, a függvény korlátos változású. Minden differenciálható függvény ilyen.</p></div>
  <div><b>Kvadratikus variáció</b><i>quadratic variation, $[X](t)$</i><p>A növekmények négyzetösszegének határértéke, ahogy a felosztás finomodik: $[X](t) = \lim \sum_i \big(X(t_i) - X(t_{i-1})\big)^2$. Sima függvényre 0, a Brown-mozgásra t. Ez a fejezet kulcsfogalma.</p></div>
  <div><b>Riemann–Stieltjes-integrál</b><i>Riemann–Stieltjes</i><p>$\int f\,dg$ a $\sum_i f(\tau_i)\big(g(t_i) - g(t_{i-1})\big)$ közelítő összegek határértéke, ahol $\tau_i$ az i-edik szakasz tetszőleges pontja. Akkor létezik és független $\tau_i$ választásától, ha g korlátos változású (és f folytonos).</p></div>
  <div><b>Négyzetes középbeli konvergencia</b><i>$L^2$-konvergencia</i><p>$X_n \to X$ $L^2$-ben, ha $\mathbb{E}(X_n - X)^2 \to 0$. Ebből következik a sztochasztikus (valószínűségbeli) konvergencia. Az Itô-integrált ebben az értelemben definiáljuk.</p></div>
  <div><b>Modifikáció</b><i>modification</i><p>Y az X modifikációja, ha minden t-re $P\big(X(t) = Y(t)\big) = 1$. A két folyamat eloszlása azonos, de trajektóriáik tulajdonságai (például a folytonosság) eltérhetnek; ezért mondja a definíció, hogy létezik folytonos modifikáció.</p></div>
  <div><b>Taylor-sor</b><i>Taylor expansion</i><p>Sima f-re $f(x + \Delta x) = f(x) + f'(x)\Delta x + \tfrac{1}{2}f''(x)(\Delta x)^2 + \ldots$ A klasszikus láncszabály azért csak az első tagot tartja meg, mert $(\Delta x)^2$ elhanyagolható $\Delta t$-hez képest. Brown-mozgásnál nem az.</p></div>
  <div><b>Lipschitz-feltétel</b><i>Lipschitz condition</i><p>$|g(x) - g(y)| \le c\,|x - y|$ egy rögzített c-vel: a függvény sehol sem meredekebb c-nél. A differenciálegyenletek megoldásának létezéséhez és egyértelműségéhez ez a szokásos feltétel.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Robert Brown skót botanikus 1828-ban írta le, hogy a vízben lebegő pollenszemcsék szabálytalanul cikáznak; a magyarázat jóval később jött: a folyadék rendezetlenül mozgó molekulái véletlenszerűen ütköznek a szemcsével. A matematikai modellt meglepő módon először egy pénzügyi kérdés hívta életre. Louis Bachelier, Henri Poincaré tanítványa, 1900-ban védett doktori disszertációjában („Théorie de la spéculation”) a párizsi tőzsde árait független, normális eloszlású növekményekkel modellezte, és felismerte, hogy az árváltozás nagyságrendje $\sqrt{\Delta t}$: mai szóval a Brown-mozgást definiálta. A munkát nem fogadták jól, Bachelier csak „honorable” minősítést kapott, és vidéki egyetemre szorult. Albert Einstein 1905-ben, Bachelier-től függetlenül, a hővezetési egyenletből adta meg a mozgás állapotvalószínűségeit, de nem volt meggyőződve róla, hogy ilyen matematikai objektum létezik. A létezést Norbert Wiener bizonyította 1923-ban a róla elnevezett mérték megkonstruálásával. Paul Lévy az 1930–40-es években feltárta a trajektóriák finom szerkezetét, Itô Kijosi pedig 1944-ben bevezette a Brown-mozgás szerinti integrált, majd 1951-ben az Itô-formulát. Leonard Savage 1965-ben „újrafelfedezte” Bachelier-t, és kritizálta, hogy a modellben az ár negatív is lehet; Paul Samuelson erre vezette be a geometriai Brown-mozgást, amelyre 1973-ban Black, Scholes és Merton opcióárazási elmélete épült.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Gyök-idő skála</strong><p>A Brown-mozgás növekménye h idő alatt $\mathcal{N}(0, h)$, tehát nagyságrendje $\sqrt{h}$. Kis h-ra $\sqrt{h} \gg h$: a mozgás sokkal „idegesebb”, mint bármely sima függvény, ezért nem differenciálható, és végtelen az úthossza.</p></div>
  <div class="tile t2"><strong>$(dw)^2 = dt$</strong><p>A négyzetes növekmények nagyságrendje viszont h, és ezek összege nem véletlen: T-hez tart. A másodrendű tag ezért nem hanyagolható el, ebből jön az Itô-formula plusz tagja.</p></div>
  <div class="tile t3"><strong>Bal végpont = nincs belelátás a jövőbe</strong><p>Az Itô-integrál a közelítő összegekben a szakasz elején veszi az integrandust, ahogy egy kereskedő a pozícióját az árváltozás előtt veszi fel. Ezért az integrál martingál, és a kereskedési nyereség modellje.</p></div>
</div>

<details class="derive"><summary>Levezetés: a bolyongásból a hővezetési egyenlet (Einstein gondolatmenete)</summary>
<p><b>1. A bolyongás.</b> Egy részecske minden lépésben 1/2–1/2 valószínűséggel lép egyet fel vagy le. Ha $p_n(t)$ annak valószínűsége, hogy t lépés után az n helyen van, akkor az utolsó lépés szerint</p>
$$p_n(t + 1) = \tfrac{1}{2}p_{n-1}(t) + \tfrac{1}{2}p_{n+1}(t)$$
<p><b>2. Átskálázás.</b> Legyen a lépésköz időben $\Delta t = 1/n$, térben $\Delta x = 1/\sqrt{n}$, tehát $\Delta t = (\Delta x)^2$. Ekkor $p_x(t + \Delta t) = \tfrac{1}{2}p_{x - \Delta x}(t) + \tfrac{1}{2}p_{x + \Delta x}(t)$. Vonjuk ki mindkét oldalból $p_x(t)$-t, és osszunk $\Delta t$-vel:</p>
$$\frac{p_x(t + \Delta t) - p_x(t)}{\Delta t} = \frac{1}{2}\cdot\frac{p_{x - \Delta x}(t) + p_{x + \Delta x}(t) - 2p_x(t)}{(\Delta x)^2}$$
<p><b>3. Határátmenet.</b> A bal oldal az idő szerinti deriválthoz, a jobb oldal a második térbeli differenciahányadoshoz tart:</p>
$$\frac{\partial}{\partial t}p(x, t) = \frac{1}{2}\,\frac{\partial^2}{\partial x^2}p(x, t)$$
<p>Ez a hővezetési (diffúziós) egyenlet. A 0-ból induló megoldása a $p(x, t) = \frac{1}{\sqrt{2\pi t}}e^{-x^2/(2t)}$ normális sűrűség: a Brown-mozgás t-beli eloszlása $\mathcal{N}(0, t)$. Figyeljük meg: ha $\Delta x$ arányos lenne $\Delta t$-vel, a jobb oldal 0-hoz tartana, és a részecske nem mozdulna; a $\Delta t = (\Delta x)^2$ skálázás az egyetlen, amely nem triviális határt ad. Ugyanez a $\sqrt{h}$ skálázás volt a CRR-modell határátmenetében is.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A trajektóriák folytonosak (1 valószínűséggel van folytonos modifikáció).</b> Ez zárja ki az ugrásokat. Ugró folyamatokra (például Poisson-folyamatra) más integrálfogalom és más Itô-formula kell; a valóságban a hírek hatására bekövetkező árugrások miatt erre is szükség lehet.</p>
<p><b>2. A növekmények függetlenek és stacionáriusak.</b> A folyamatnak nincs memóriája: a múltbeli mozgásból nem lehet a jövőbeli irányra következtetni. Ez a hatékony piac matematikai megfelelője; a frakcionális Brown-mozgás például ezt sérti, és ott az Itô-kalkulus nem működik.</p>
<p><b>3. A növekmények normálisak, a szórásnégyzetük a szakasz hosszával arányos.</b> Ebből jön a $\sqrt{t}$-s skála és a $(dw)^2 = dt$ szabály. A szórásnégyzet arányosságát a függetlenség és a stacionaritás már kikényszeríti (szórásnégyzetek összeadódnak), a normalitást pedig a folytonosság (Lévy tétele).</p>
<p><b>4. Az integrandus adaptált (pontosabban progresszíven mérhető).</b> Az integrálandó folyamat t-beli értéke nem függhet a t utáni jövőtől. E nélkül sem a martingáltulajdonság, sem az izometria nem igaz, és pénzügyileg „belelátnánk a jövőbe”.</p>
<p><b>5. Az integrandus négyzetesen integrálható: $\mathbb{E}\int_0^T f^2(t)\,dt \lt \infty$.</b> Ekkor az integrál négyzetesen integrálható martingál, és érvényes az izometria. Ha csak $\int_0^T f^2\,dt \lt \infty$ teljesül 1 valószínűséggel, az integrál létezik, de csak lokális martingál, és a várható értéke nem feltétlenül 0.</p>
<p><b>6. Az Itô-formulában f kétszer folytonosan differenciálható.</b> A levezetés a másodrendű Taylor-sorra épül. Nem sima függvényre (például $|x|$-re, vagy egy opció kifizetésére a kötési árnál) a formula korrekcióval érvényes (Tanaka-formula, lokális idő).</p>
<p><b>7. A filtráció teljesíti a szokásos feltételeket (jobbról folytonos és teljes).</b> Technikai feltétel, de nélküle például egy megállási időig vett integrál vagy egy martingál jobbról folytonos változata nem lenne jól definiált.</p>
<p><b>8. Az SDE együtthatói Lipschitz-folytonosak és legfeljebb lineárisan nőnek.</b> Ez garantálja, hogy a megoldás létezik, egyértelmű és nem „robban fel” véges idő alatt. A négyzetgyökös diffúziós tag (CIR-modell) ezt sérti, ott külön érvelés kell.</p>
</div>
</section>

<section class="sec" id="c-brown">
<h2><span class="num">1</span>A Brown-mozgás és a Wiener-folyamat</h2>
<p>Ugyanazt az objektumot kétféleképpen lehet definiálni: a növekmények eloszlásával (Brown-mozgás), vagy martingáltulajdonsággal (Wiener-folyamat). Paul Lévy tétele szerint a kettő ugyanaz. A második alak a hasznosabb, mert a martingálokra épülő integrálelmélethez ez illeszkedik, és mert a Girszanov-tételnél pontosan ezt ellenőrizzük majd.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Brown-mozgás</span>$$\begin{gathered}B(0) = 0, \quad \text{független, stacionárius növekmények,}\\[3pt] B(t) - B(s) \sim \mathcal{N}\big(0, \sigma^2|t - s|\big), \quad \text{folytonos trajektóriák}\end{gathered}$$<p>Standard, ha $\sigma = 1$. A továbbiakban w(t) mindig a standard Wiener-folyamatot jelöli.</p></div>
  <div class="fcard"><span class="flabel">Wiener-folyamat</span>$$\begin{gathered}w(0) = 0, \quad \text{folytonos, négyzetesen integrálható } \mathcal{F}_t\text{-martingál,}\\[3pt] \mathbb{E}\big[(w(t) - w(s))^2 \mid \mathcal{F}_s\big] = \sigma^2(t - s)\end{gathered}$$<p>Itt sem a normalitást, sem a függetlenséget nem követeljük meg: ezek a folytonosságból és a feltételes szórásnégyzetből következnek.</p></div>
  <div class="fcard"><span class="flabel">Lévy tétele</span>$$\text{Wiener-folyamat} \iff \text{Brown-mozgás}$$<p>Ez a Lévy-féle karakterizáció: egy folytonos martingál, amelynek kvadratikus variációja t, szükségképpen Brown-mozgás.</p></div>
</div>

<h3>A trajektóriák tulajdonságai</h3>
<div class="tiles">
  <div class="tile t1"><strong>Önhasonló</strong><p>$\frac{1}{\sqrt{c}}w(ct)$ ismét Wiener-folyamat minden $c \gt 0$-ra. Ha belenagyítunk, nem ugyanazt, de ugyanolyan eloszlású képet látunk; a grafikon Hausdorff-dimenziója 1,5.</p></div>
  <div class="tile t2"><strong>Sehol sem differenciálható</strong><p>A differenciahányados $\frac{w(t + h) - w(t)}{h} \sim \mathcal{N}(0, 1/h)$, szórásnégyzete $1/h \to \infty$. Dvoretzky, Erdős és Kakutani szerint 1 valószínűséggel egyetlen pontban sem „növekszik” lokálisan.</p></div>
  <div class="tile t3"><strong>Végtelen hosszú</strong><p>A teljes variációja minden intervallumon végtelen, ezért a trajektória nem rektifikálható görbe. Kvadratikus variációja viszont véges: t.</p></div>
  <div class="tile t1"><strong>Visszatérő</strong><p>1 valószínűséggel végtelen sokszor visszatér 0-ba, de az első visszatérés várható ideje végtelen. A nullhelyek halmaza zárt, nem korlátos, Lebesgue-mértéke 0, és nincs izolált pontja (mint a Cantor-halmaz).</p></div>
  <div class="tile t2"><strong>Iterált logaritmus</strong><p>$\limsup_{t \to \infty} \frac{w(t)}{\sqrt{2t\log\log t}} = 1$ 1 valószínűséggel: a kilengések burkolója valamivel gyorsabban nő, mint $\sqrt{t}$.</p></div>
  <div class="tile t3"><strong>A maximum eloszlása</strong><p>$\max_{[0,T]}w$ ugyanolyan eloszlású, mint $|w(T)|$ (tükrözési elv): sűrűsége $\sqrt{2/(\pi T)}\,e^{-z^2/(2T)}$, $z \gt 0$. Így $P(\max w \ge a) = 2P(w(T) \ge a)$.</p></div>
</div>
<p>Három klasszikus konstrukció ismert: az átskálázott bolyongás határértéke (Donsker tétele), a Kolmogorov-féle alaptétel a véges dimenziós eloszlásokból, és egy $L^2[0,T]$-beli ortonormált bázis összegzése független $\mathcal{N}(0,1)$ együtthatókkal (Lévy–Ciesielski). A folytonos modifikáció létezését a Kolmogorov–Csencov-tétel adja: ha $\mathbb{E}|X(t) - X(s)|^\alpha \le D|t - s|^\beta$ valamilyen $\alpha \gt 0$, $\beta \gt 1$ mellett, akkor van folytonos (sőt $\gamma \lt (\beta - 1)/\alpha$ kitevővel Hölder-folytonos) modifikáció. A Wiener-folyamatra $\mathbb{E}(w(t) - w(s))^4 = 3(t - s)^2$, tehát $\alpha = 4$, $\beta = 2$, $D = 3$ megfelel, és minden $\gamma \lt 1/4$-re Hölder-folytonos; magasabb momentumokkal minden $\gamma \lt 1/2$ kitevő elérhető.</p>
<div class="viz" id="viz-walk"></div>
</section>

<section class="sec" id="c-kv">
<h2><span class="num">2</span>Kvadratikus variáció: miért $(dw)^2 = dt$</h2>
<p>Osszuk fel a [0, T] intervallumot n egyenlő részre, $h = T/n$, és nézzük a növekmények $\Delta w_i = w(t_i) - w(t_{i-1}) \sim \mathcal{N}(0, h)$ abszolút értékeinek és négyzeteinek összegét. A kettő egészen másként viselkedik, és ez a különbség az egész sztochasztikus analízis alapja.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kvadratikus variáció</span>$$\sum_{i=1}^{n}(\Delta w_i)^2 \xrightarrow{L^2} T, \qquad \mathbb{E} = T, \quad \mathbb{D}^2 = \frac{2T^2}{n}$$<p>A négyzetösszeg várható értéke minden n-re pontosan T, szórása $\sqrt{2/n}\,T$, ami 0-hoz tart. Elég gyorsan finomodó felosztásra (például $n = 2^k$) 1 valószínűséggel is T-hez tart.</p></div>
  <div class="fcard"><span class="flabel">Teljes variáció</span>$$\sum_{i=1}^{n}|\Delta w_i| \approx \sqrt{\frac{2nT}{\pi}} \to \infty$$<p>Mivel $\mathbb{E}|\Delta w_i| = \sqrt{2h/\pi}$, az összeg várható értéke $\sqrt{n}$-nel arányosan nő. A trajektória ezért nem korlátos változású.</p></div>
  <div class="fcard"><span class="flabel">Rövid írásmód</span>$$\int_0^t (dw(s))^2 = \int_0^t ds, \qquad (dw)^2 = dt$$<p>Ez az egyenlőség a fenti határértéket jelenti, nem azt, hogy egy véletlen mennyiség négyzete determinisztikus lenne.</p></div>
</div>
<p>A számolásban a következő „szorzótáblát” használjuk. A $dt \cdot dt$ és $dt \cdot dw$ szorzatok összege 0-hoz tart (nagyságrendjük $h^2$ és $h^{3/2}$, n darabjuk összege $h$, illetve $\sqrt{h}$ nagyságrendű), a $dw \cdot dw$ összege viszont T. Két, ρ korrelációjú Wiener-folyamatra $dw_1\,dw_2 = \rho\,dt$, és ez a kvadratikus kovariáció: $[w_1, w_2](t) = \rho t$.</p>
<table class="t">
<thead><tr><th>×</th><th>$dt$</th><th>$dw_1$</th><th>$dw_2$</th></tr></thead>
<tbody><tr><td>$dt$</td><td>0</td><td>0</td><td>0</td></tr><tr><td>$dw_1$</td><td>0</td><td>$dt$</td><td>$\rho\,dt$</td></tr><tr><td>$dw_2$</td><td>0</td><td>$\rho\,dt$</td><td>$dt$</td></tr></tbody>
</table>
<details class="derive"><summary>Levezetés: a négyzetösszeg várható értéke és szórásnégyzete</summary>
<p><b>1. Várható érték.</b> $\Delta w_i \sim \mathcal{N}(0, h)$, tehát $\mathbb{E}(\Delta w_i)^2 = h$, és n tagra $\mathbb{E}\sum_i(\Delta w_i)^2 = nh = T$.</p>
<p><b>2. Szórásnégyzet.</b> Normális változóra $\mathbb{E}X^4 = 3\sigma^4$, így $\mathbb{D}^2(\Delta w_i)^2 = 3h^2 - h^2 = 2h^2$. A növekmények függetlenek, a szórásnégyzetek összeadódnak:</p>
$$\mathbb{E}\Big(\sum_i(\Delta w_i)^2 - T\Big)^2 = \mathbb{D}^2\sum_i(\Delta w_i)^2 = n\cdot 2h^2 = \frac{2T^2}{n} \to 0$$
<p>Ez éppen az $L^2$-konvergencia. Ha $n = 2^k$, a szórásnégyzetek összege $\sum_k 2T^2/2^k \lt \infty$, és a Borel–Cantelli-lemmából az 1 valószínűségű konvergencia is következik.</p>
<p><b>3. Az abszolút értékek.</b> $\mathbb{E}|\Delta w_i| = \sqrt{h}\cdot\mathbb{E}|Z| = \sqrt{h}\sqrt{2/\pi}$, ahol $Z \sim \mathcal{N}(0,1)$. Összegük várható értéke $n\sqrt{2h/\pi} = \sqrt{2nT/\pi}$, szórása korlátos, tehát az összeg végtelenhez tart. Ha a teljes variáció véges lenne, $\sum(\Delta w_i)^2 \le \max_i|\Delta w_i|\cdot\sum_i|\Delta w_i| \to 0$ következne (a folytonosság miatt $\max|\Delta w_i| \to 0$), ami ellentmond az 1. pontnak.</p>
</details>
<div class="viz" id="viz-qv"></div>
</section>

<section class="sec" id="c-integral">
<h2><span class="num">3</span>Az Itô-integrál</h2>
<p>Szeretnénk $\int_0^T f(t, \omega)\,dw(t)$-t értelmezni, például a kereskedési nyereség modelljeként: ha $\gamma(t)$ darab részvényt tartunk, a nyereség $\int\gamma\,dS$. Mivel a trajektóriák nem korlátos változásúak, a Riemann–Stieltjes-integrál nem működik: a közelítő összegek határértéke attól függ, hol vesszük az integrandust a szakaszon belül.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">A döntő példa</span>$$S_n^{(a)} = \sum_{i=1}^{n}w(\tau_i)\big(w(t_i) - w(t_{i-1})\big), \quad \tau_i = (1 - a)t_{i-1} + a\,t_i \qquad\Longrightarrow\qquad S_n^{(a)} \to \frac{w(T)^2 - T}{2} + aT$$<p>$a = 0$ (bal végpont): az Itô-integrál, $\int_0^T w\,dw = \frac{w(T)^2 - T}{2}$. $a = 1/2$ (felezőpont): a Stratonovich-integrál, $\frac{w(T)^2}{2}$, ami megegyezik a klasszikus $\int f\,df = f^2/2$ szabállyal. Mivel a határérték a-tól függ, a Riemann–Stieltjes-integrál nem létezik.</p></div>
</div>
<details class="derive"><summary>Levezetés: miért $\frac{w(T)^2 - T}{2} + aT$ a határérték?</summary>
<p><b>1. A bal végpontos rész.</b> Az $x(y - x) = \tfrac{1}{2}(y^2 - x^2) - \tfrac{1}{2}(y - x)^2$ azonosságot minden szakaszra alkalmazva a $\sum_i w(t_{i-1})\Delta w_i$ összeg egy teleszkópikus összegre és a négyzetösszegre esik szét:</p>
$$\sum_i w(t_{i-1})\Delta w_i = \frac{1}{2}\sum_i\big(w(t_i)^2 - w(t_{i-1})^2\big) - \frac{1}{2}\sum_i(\Delta w_i)^2 = \frac{w(T)^2}{2} - \frac{1}{2}\sum_i(\Delta w_i)^2 \to \frac{w(T)^2 - T}{2}$$
<p><b>2. A maradék.</b> $S_n^{(a)}$ ettől a $\sum_i\big(w(\tau_i) - w(t_{i-1})\big)\Delta w_i$ összegben tér el. Bontsuk $\Delta w_i$-t a $\tau_i$ előtti és utáni részre: a $\tau_i$ előtti részt négyzetre emeljük (várható értéke $(\tau_i - t_{i-1}) = ah$), a független utáni rész szorzata 0 várható értékű. Összesen a várható érték $n\cdot ah = aT$, a szórásnégyzet ugyanúgy $O(1/n)$, mint a kvadratikus variációnál, tehát a maradék $L^2$-ben aT-hez tart.</p>
<p><b>3. Következtetés.</b> $S_n^{(a)} \to \frac{w(T)^2 - T}{2} + aT$. A Stratonovich-alak ($a = 1/2$) a klasszikus kalkulus szabályait követi, de az integrandus a szakasz közepén „belelát” a szakasz második felébe; az Itô-alak ($a = 0$) martingált ad, és nem néz előre. A pénzügyben ezért az Itô-integrált használjuk.</p>
</details>

<h3>A konstrukció három lépésben</h3>
<p><b>1. Elemi folyamatok.</b> Az $e(t, \omega) = \sum_i \alpha_i(\omega)\chi_{(t_{i-1}, t_i]}(t)$ alakú, szakaszonként állandó folyamatok, ahol $\alpha_i$ a szakasz elején ismert ($\mathcal{F}_{t_{i-1}}$-mérhető). Pénzügyileg: a pozíciót a szakasz elején vesszük fel, és a szakasz végéig tartjuk. Ezekre az integrál a véges összeg:</p>
$$I_T(e) = \int_0^T e(t)\,dw(t) = \sum_i \alpha_i\big(w(t_i) - w(t_{i-1})\big)$$
<p><b>2. Izometria.</b> Mivel $\alpha_i$ független a későbbi $\Delta w_i$-től, a vegyes tagok várható értéke 0, a négyzetes tagoké $\mathbb{E}\alpha_i^2\cdot(t_i - t_{i-1})$. Így</p>
$$\mathbb{E}\Big(\int_0^T e(t)\,dw(t)\Big)^2 = \mathbb{E}\int_0^T e^2(t)\,dt$$
<p>Az integrál tehát normatartó (izometrikus) leképezés az $L^2([0,T]\times\Omega)$ és az $L^2(\Omega)$ tér között.</p>
<p><b>3. Kiterjesztés.</b> Minden $f \in \mathcal{M}_T$ (adaptált, $\mathbb{E}\int_0^T f^2\,dt \lt \infty$) folyamathoz van elemi folyamatokból álló $e_n \to f$ sorozat ebben a normában. Az izometria miatt $\int e_n\,dw$ Cauchy-sorozat $L^2(\Omega)$-ban, tehát konvergál, és a határérték nem függ a sorozattól: ez a definíció. A még tágabb $\mathcal{P}_T$ osztályra ($\int_0^T f^2\,dt \lt \infty$ csak 1 valószínűséggel) sztochasztikus konvergenciával lehet továbblépni, ekkor az integrál csak lokális martingál.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Linearitás, csatlakoztathatóság</span>$$\int_0^s + \int_s^t = \int_0^t$$<p>Az integrál lineáris az integrandusban, és a felső határ függvényében folytonos trajektóriájú folyamat.</p></div>
  <div class="fcard"><span class="flabel">Martingál, 0 várható érték</span>$$\mathbb{E}\int_0^t f(s)\,dw(s) = 0$$<p>$f \in \mathcal{M}_T$ esetén $X(t) = \int_0^t f\,dw$ négyzetesen integrálható martingál: egy előre nem látó stratégia nyeresége igazságos játék.</p></div>
  <div class="fcard"><span class="flabel">Itô-izometria</span>$$\mathbb{E}\Big[\int_0^t f_1\,dw\cdot\int_0^t f_2\,dw\Big] = \mathbb{E}\int_0^t f_1 f_2\,ds$$<p>Speciálisan $\mathbb{D}^2\int_0^T w\,dw = \int_0^T t\,dt = T^2/2$. Ezt ellenőrzi az alábbi ábra jobb oldala.</p></div>
</div>
<div class="viz" id="viz-rs"></div>

<h3>Az Itô-integrál mint kereskedési nyereség</h3>
<p>A diszkrét időben látott $\sum_i\gamma(t_{i-1})\big(S(t_i) - S(t_{i-1})\big)$ nyereség (lásd az 1. fejezet önfinanszírozó stratégiáit) éppen egy elemi folyamat Itô-integrálja. A bal végpont nem technikai választás: a pozíciót az árváltozás előtt kell felvenni. Az alábbi példa egy háromperiódusú stratégia pénzmozgásait mutatja.</p>
<div class="deal" data-deal="gain"></div>
<ol class="steps">
  <li><span class="who">Kereskedő, $t_{i-1}$-ben</span><b>Döntés a múlt alapján.</b> A tartani kívánt $\gamma_{i-1}$ darabszámot csak a $t_{i-1}$-ig megfigyelt árakból számolja ki (például egy delta-fedezésnél az aktuális árból és a hátralévő időből). Ez az adaptáltság.</li>
  <li><span class="who">Kereskedő és bróker</span><b>Kötés az aktuális áron.</b> A meglévő és a kívánt darabszám különbségét megveszi vagy eladja $S(t_{i-1})$-en; a pénzt a pénzszámláról veszi el, illetve oda teszi (önfinanszírozás: kívülről nem tesz be és nem vesz ki pénzt).</li>
  <li><span class="who">Piac</span><b>Ármozgás.</b> A szakasz végéig az ár $S(t_i)$-re változik; a pozíció nyeresége $\gamma_{i-1}\Delta S_i$. A számlán ez napi átértékeléssel (mark-to-market) jelenik meg.</li>
  <li><span class="who">Kereskedő, $t_i$-ben</span><b>Újrasúlyozás.</b> Az új információ alapján új darabszámot választ, és a ciklus ismétlődik. A teljes nyereség az Itô-összeg.</li>
  <li><span class="who">Modell</span><b>Folytonos határ.</b> Ha az újrasúlyozás egyre sűrűbb, a nyereség $\int_0^T\gamma\,dS$-hez tart. A valóságban a kereskedés diszkrét és költséges; a folytonos fedezéstől való eltérés hibája a lépésköz négyzetgyökével arányos.</li>
</ol>
</section>

<section class="sec" id="c-ito">
<h2><span class="num">4</span>Az Itô-formula</h2>
<p>A klasszikus láncszabály, $df(x(t)) = f'(x(t))\,dx(t)$, azért igaz, mert sima x-re a Taylor-sor másodrendű tagja, $\tfrac{1}{2}f''(dx)^2 = \tfrac{1}{2}f''(x')^2(dt)^2$, elhanyagolható. A Wiener-folyamatnál $(dw)^2 = dt$, tehát a másodrendű tag ugyanakkora nagyságrendű, mint az elsőrendű dt-s tagok, és megmarad; a harmadrendű $(dw)^3 \sim (dt)^{3/2}$ már eltűnik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">(Itô1) Wiener-folyamat függvénye</span>$$df(w(t)) = f'(w(t))\,dw(t) + \frac{1}{2}f''(w(t))\,dt$$<p>Integrál alakban: $f(w(t)) = f(0) + \int_0^t f'(w)\,dw + \frac{1}{2}\int_0^t f''(w)\,ds$.</p></div>
  <div class="fcard"><span class="flabel">(Itô2) Folytonos martingál függvénye</span>$$df(X) = f'(X)\,dX + \frac{1}{2}f''(X)\,d[X](t)$$<p>A dt helyére a folyamat saját kvadratikus variációja kerül.</p></div>
  <div class="fcard"><span class="flabel">(Itô5) Itô-folyamat, időfüggő f</span>$$df(t, X) = \Big(f_t + f_x\,a + \frac{1}{2}f_{xx}\,\sigma^2\Big)dt + f_x\,\sigma\,dw$$<p>Ha $dX = a(t)\,dt + \sigma(t)\,dw$. A dt-s rész korlátos változású, a dw-s rész lokális martingál: ez egyben a folyamat (egyértelmű) Doob–Meyer-felbontása.</p></div>
  <div class="fcard"><span class="flabel">(Itô6) Több változó</span>$$df = f_t\,dt + \sum_i f_{x_i}\,dX_i + \frac{1}{2}\sum_{i,j}f_{x_ix_j}\,d[X_i, X_j]$$<p>A $d[X_i, X_j]$ kvadratikus kovariációt a szorzótáblából számoljuk: $\sigma_i\sigma_j\rho_{ij}\,dt$.</p></div>
</div>
<details class="derive"><summary>Levezetés: az Itô-formula a Taylor-sorból (heurisztika és indoklás)</summary>
<p><b>1. Taylor-sor.</b> Legyen $dX = a\,dt + \sigma\,dw$ és f(t, x) kétszer folytonosan differenciálható. Kis lépésre</p>
$$\Delta f = f_t\,\Delta t + f_x\,\Delta X + \frac{1}{2}f_{xx}(\Delta X)^2 + f_{tx}\,\Delta t\,\Delta X + \frac{1}{2}f_{tt}(\Delta t)^2 + \ldots$$
<p><b>2. A tagok nagyságrendje.</b> $\Delta X = a\Delta t + \sigma\Delta w$, ezért $(\Delta X)^2 = a^2(\Delta t)^2 + 2a\sigma\,\Delta t\,\Delta w + \sigma^2(\Delta w)^2$. A szorzótábla szerint csak az utolsó tag marad: $(dX)^2 = \sigma^2\,dt$. A $\Delta t\,\Delta X$ és $(\Delta t)^2$ tagok összege 0-hoz tart.</p>
<p><b>3. Összegzés.</b> A [0, t] felosztásán összeadva a $\sum f_{xx}(\Delta X_i)^2$ tag a kvadratikus variációhoz hasonlóan $\int f_{xx}\sigma^2\,ds$-hez tart (a $(\Delta w_i)^2 - \Delta t_i$ eltérések független, 0 várható értékű tagok, összegük $L^2$-ben eltűnik), a $\sum f_x\Delta X_i$ bal végpontos összeg pedig definíció szerint az Itô-integrálhoz:</p>
$$f(t, X(t)) - f(0, X(0)) = \int_0^t\Big(f_t + a f_x + \frac{1}{2}\sigma^2 f_{xx}\Big)ds + \int_0^t \sigma f_x\,dw$$
<p><b>4. Miért nincs harmadrendű tag?</b> Mert a szemimartingálokon (amelyekre egyáltalán értelmes integrált lehet konstruálni) a kvadratikus variáció véges, a magasabb rendű variációk pedig 0-k.</p>
</details>

<h3>Kidolgozott példák</h3>
<div class="fgrid">
  <div class="fcard"><span class="flabel">$f(x) = x^2$</span>$$d\big(w^2\big) = 2w\,dw + dt \ \Rightarrow\ \int_0^T w\,dw = \frac{w(T)^2 - T}{2}$$<p>Ugyanazt kapjuk, mint a közelítő összegekből, sokkal gyorsabban. Mellékesen $w(t)^2 - t$ martingál.</p></div>
  <div class="fcard"><span class="flabel">$f(t, x) = tx$</span>$$d(t\,w) = w\,dt + t\,dw \ \Rightarrow\ \int_0^t s\,dw(s) = t\,w(t) - \int_0^t w(s)\,ds$$<p>Itt $f_{xx} = 0$, ezért nincs korrekció: ez a parciális integrálás szabálya.</p></div>
  <div class="fcard"><span class="flabel">Exponenciális martingál</span>$$d\Big(e^{\theta w - \theta^2 t/2}\Big) = \theta\,e^{\theta w - \theta^2 t/2}\,dw$$<p>$f_t = -\tfrac{\theta^2}{2}f$ és $\tfrac{1}{2}f_{xx} = \tfrac{\theta^2}{2}f$ kiejtik egymást: nincs dt-s tag, tehát martingál. A Girszanov-tétel sűrűségfüggvénye ilyen alakú.</p></div>
  <div class="fcard"><span class="flabel">Szorzatszabály</span>$$d(X_1X_2) = X_1\,dX_2 + X_2\,dX_1 + d[X_1, X_2]$$<p>Ha $dX_i = a_i\,dt + \sigma_i\,dw_i$ és $dw_1\,dw_2 = \rho\,dt$, a korrekció $\rho\sigma_1\sigma_2\,dt$; független Wiener-folyamatoknál 0.</p></div>
</div>
<div class="viz" id="viz-ito"></div>

<h3>Alkalmazás: a geometriai Brown-mozgás</h3>
<p>Samuelson részvényár-modellje a $dS = \mu S\,dt + \sigma S\,dw$ egyenlet: a relatív árváltozás $dS/S$ egy μ sodrású, σ volatilitású Brown-mozgás. Az Itô-formulát a $\log S$-re alkalmazva ($f' = 1/x$, $f'' = -1/x^2$, $(dS)^2 = \sigma^2S^2\,dt$):</p>
$$d\log S = \frac{dS}{S} - \frac{1}{2}\frac{(dS)^2}{S^2} = \Big(\mu - \frac{\sigma^2}{2}\Big)dt + \sigma\,dw \qquad\Longrightarrow\qquad S(t) = S_0\,e^{(\mu - \sigma^2/2)t + \sigma w(t)}$$
<p>A klasszikus láncszabály a $-\sigma^2/2$ tagot nem adná. A következmény: $\mathbb{E}S(t) = S_0e^{\mu t}$ (mert $\mathbb{E}e^{\sigma w(t)} = e^{\sigma^2t/2}$), de a medián csak $S_0e^{(\mu - \sigma^2/2)t}$, és a trajektóriák többsége a várható érték alatt marad. Ugyanez a $-\sigma^2/2$ jelent meg a CRR-határátmenetben, és ez lesz $d_-$ a Black–Scholes-képletben.</p>
<div class="viz" id="viz-gbm"></div>
</section>

<section class="sec" id="c-sde">
<h2><span class="num">5</span>Sztochasztikus differenciálegyenletek</h2>
<p>A $dX(t) = a(t, X(t))\,dt + \sigma(t, X(t))\,dw(t)$, $X(0) = \xi$ egyenlet jelentése az integrálegyenlet: $X(t) = \xi + \int_0^t a(s, X(s))\,ds + \int_0^t\sigma(s, X(s))\,dw(s)$. Az a tag a sodrás (drift), a σ tag a diffúzió.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Erős megoldás</span>$$X(t) = \xi + \int_0^t a(s, X)\,ds + \int_0^t\sigma(s, X)\,dw$$<p>Adaptált a Wiener-folyamat (és ξ) filtrációjához, folytonos, és minden t-re 1 valószínűséggel kielégíti az egyenletet. „Erős”, mert egy előre adott Wiener-folyamathoz készül, trajektóriánként.</p></div>
  <div class="fcard"><span class="flabel">Létezés és egyértelműség</span>$$\begin{gathered}|a(t,x) - a(t,y)| + |\sigma(t,x) - \sigma(t,y)| \le c\,|x - y|\\[3pt] |a(t,x)| + |\sigma(t,x)| \le K\big(1 + |x|^2\big)^{1/2}\end{gathered}$$<p>A Picard–Lindelöf-tétel sztochasztikus párja, szukcesszív approximációval bizonyítják; $\mathbb{E}X^2(t)$ véges és korlátos minden véges intervallumon.</p></div>
  <div class="fcard"><span class="flabel">Kvadratikus variáció (Goldstein)</span>$$[X](t) = \int_0^t\sigma^2(s, X(s))\,ds$$<p>A drift korlátos változású tagot ad, nem számít bele; a trajektóriák lokálisan a diffúziós tag miatt „brownosak”.</p></div>
</div>
<p><b>Miért kellenek a feltételek?</b> Lokális Lipschitz-feltétel mellett a megoldás egyértelmű, ha létezik, de felrobbanhat: már a közönséges $x' = x^2$, $x(0) = 1$ egyenlet megoldása, $1/(1 - t)$, sem létezik t = 1-ben. A lineáris növekedés ezt zárja ki. A Lipschitz-feltétel a $|x|^\alpha$, $0 \lt \alpha \lt 1$ típusú együtthatókat sem engedi meg, és ilyenkor az egyértelműség valóban elromlik. Girszanov példája: $dX = |X|^\alpha\,dw$, $X(0) = 0$ megoldása $\alpha \ge 1/2$ esetén egyértelmű ($X \equiv 0$), $\alpha \lt 1/2$ esetén végtelen sok megoldás van. A pénzügyben fontos $\sqrt{x}$ (CIR-modell) éppen a határeset: a Lipschitz-tétel nem alkalmazható, de egy finomabb (Yamada–Watanabe) érvelés szerint a megoldás mégis egyértelmű.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Geometriai Brown-mozgás</span>$$dS = \mu S\,dt + \sigma S\,dw$$<p>Lineáris együtthatók, explicit megoldás: $S_0e^{(\mu - \sigma^2/2)t + \sigma w}$.</p></div>
  <div class="fcard"><span class="flabel">Ornstein–Uhlenbeck (Vasicek)</span>$$dX = \kappa(\theta - X)\,dt + \sigma\,dw$$<p>Átlaghoz visszahúzó: θ felé κ sebességgel. Megoldás: $X(t) = \theta + (X_0 - \theta)e^{-\kappa t} + \sigma\int_0^t e^{-\kappa(t - s)}dw(s)$.</p></div>
  <div class="fcard"><span class="flabel">Euler–Maruyama-séma</span>$$X_{i+1} = X_i + a(X_i)\,\Delta t + \sigma(X_i)\,\Delta w_i$$<p>A numerikus közelítés: az együtthatókat a lépés elején rögzítjük, pont mint az Itô-integrál közelítő összegeiben. Erős rendje általában 1/2.</p></div>
</div>
<div class="viz" id="viz-em"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ $\int_0^T w\,dw = w(T)^2/2$, ahogy a klasszikus analízisben.</b><p class="ok">✓ Itô-értelemben $\frac{w(T)^2 - T}{2}$. A $w(T)^2/2$ a Stratonovich-integrál értéke.</p></div>
  <div class="bad"><b>✗ A Taylor-sor másodrendű tagja elhanyagolható.</b><p class="ok">✓ $(dw)^2 = dt$, ezért $\tfrac{1}{2}f''\sigma^2\,dt$ megmarad. Csak a $dt\cdot dt$, $dt\cdot dw$ és a harmadrendű tagok tűnnek el.</p></div>
  <div class="bad"><b>✗ A Wiener-folyamat szerinti integrál trajektóriánként Riemann–Stieltjes-integrál.</b><p class="ok">✓ A trajektóriák nem korlátos változásúak; az integrál $L^2$-határérték, és a bal végpont választása lényeges.</p></div>
  <div class="bad"><b>✗ Minden Itô-integrál várható értéke 0.</b><p class="ok">✓ Csak ha $\mathbb{E}\int_0^T f^2\,dt \lt \infty$ ($f \in \mathcal{M}_T$). Gyengébb feltétel mellett az integrál csak lokális martingál.</p></div>
  <div class="bad"><b>✗ A geometriai Brown-mozgás logaritmusának sodrása μ.</b><p class="ok">✓ $\mu - \sigma^2/2$. Ezért a medián $S_0e^{(\mu - \sigma^2/2)t}$, a várható érték viszont $S_0e^{\mu t}$.</p></div>
  <div class="bad"><b>✗ $dw/dt$ a „fehér zaj”, egy szép folyamat.</b><p class="ok">✓ A Wiener-folyamat sehol sem differenciálható; a független értékű zaj nem is mérhető folyamat (Knight). Ezért írunk mindig dw-t, és nem deriváltat.</p></div>
  <div class="bad"><b>✗ Ha két Wiener-folyamat korrelált, a szorzatszabályban nincs korrekció.</b><p class="ok">✓ $d(X_1X_2) = X_1dX_2 + X_2dX_1 + \rho\sigma_1\sigma_2\,dt$; csak független Wiener-folyamatoknál tűnik el az utolsó tag.</p></div>
  <div class="bad"><b>✗ Lokálisan Lipschitz-együtthatóknál mindig van globális megoldás.</b><p class="ok">✓ Felrobbanhat; a lineáris növekedési feltétel is kell (vö. $x' = x^2$).</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Definiáld a Brown-mozgást és a Wiener-folyamatot! Mit mond Lévy tétele?</summary>
<div class="ans">Brown-mozgás: $B(0) = 0$, független stacionárius növekmények, $B(t) - B(s) \sim \mathcal{N}(0, \sigma^2|t - s|)$, folytonos modifikáció. Wiener-folyamat: adaptált, folytonos, négyzetesen integrálható martingál, $w(0) = 0$, $\mathbb{E}[(w(t) - w(s))^2 \mid \mathcal{F}_s] = \sigma^2(t - s)$. Lévy: a kettő ugyanaz.</div></details>
<details><summary>Mutasd meg, hogy $\sum(\Delta w_i)^2 \to T$ $L^2$-ben, és hogy a teljes variáció végtelen!</summary>
<div class="ans">$\mathbb{E}\sum(\Delta w_i)^2 = nh = T$, $\mathbb{D}^2 = n\cdot 2h^2 = 2T^2/n \to 0$. $\mathbb{E}\sum|\Delta w_i| = \sqrt{2nT/\pi} \to \infty$; ha véges lenne, $\sum(\Delta w_i)^2 \le \max|\Delta w_i|\sum|\Delta w_i| \to 0$ ellentmondás lenne.</div></details>
<details><summary>Miért nem értelmezhető $\int w\,dw$ Riemann–Stieltjes-integrálként? Mennyi az Itô- és a Stratonovich-érték?</summary>
<div class="ans">Az a osztópont-aránnyal képzett közelítő összegek határértéke $\frac{w(T)^2 - T}{2} + aT$, ami a-tól függ. Itô ($a = 0$): $\frac{w(T)^2 - T}{2}$; Stratonovich ($a = 1/2$): $\frac{w(T)^2}{2}$.</div></details>
<details><summary>Mennyi $\int_0^T w\,dw$ várható értéke és szórásnégyzete?</summary>
<div class="ans">Várható érték 0 (martingál). Izometria: $\mathbb{E}\int_0^T w^2\,dt = \int_0^T t\,dt = T^2/2$. Közvetlenül is: $\mathbb{D}^2\frac{w^2 - T}{2} = \frac{1}{4}\mathbb{D}^2 w^2 = \frac{1}{4}\cdot 2T^2$.</div></details>
<details><summary>Írd fel $d(w^3)$-t és $d(e^{w})$-t!</summary>
<div class="ans">$d(w^3) = 3w^2\,dw + 3w\,dt$. $d(e^w) = e^w\,dw + \frac{1}{2}e^w\,dt$; tehát $e^w$ nem martingál, de $e^{w - t/2}$ igen: $d(e^{w - t/2}) = e^{w - t/2}\,dw$.</div></details>
<details><summary>Számold ki $\int_0^t s\,dw(s)$-t és a szórásnégyzetét!</summary>
<div class="ans">$f(t, x) = tx$-re $d(tw) = w\,dt + t\,dw$, így $\int_0^t s\,dw = t\,w(t) - \int_0^t w\,ds$. Szórásnégyzet az izometriából: $\int_0^t s^2\,ds = t^3/3$.</div></details>
<details><summary>Oldd meg a $dS = \mu S\,dt + \sigma S\,dw$ egyenletet! Mennyi $\mathbb{E}S(T)$ és S(T) mediánja?</summary>
<div class="ans">$d\log S = (\mu - \sigma^2/2)dt + \sigma\,dw$, $S(T) = S_0e^{(\mu - \sigma^2/2)T + \sigma w(T)}$. $\mathbb{E}S(T) = S_0e^{\mu T}$, medián $S_0e^{(\mu - \sigma^2/2)T}$.</div></details>
<details><summary>Mennyi annak valószínűsége, hogy a standard Wiener-folyamat [0, 1]-en eléri az 1-et?</summary>
<div class="ans">Tükrözési elv: $P(\max_{[0,1]}w \ge 1) = 2P(w(1) \ge 1) = 2(1 - \Phi(1)) = 0{,}3173$.</div></details>
<details><summary>Írd fel $d(X_1X_2)$-t, ha $dX_i = a_i\,dt + \sigma_i\,dw_i$, és $w_1$, $w_2$ korrelációja ρ!</summary>
<div class="ans">$d(X_1X_2) = X_1\,dX_2 + X_2\,dX_1 + \rho\sigma_1\sigma_2\,dt$. Ha $w_1 = w_2$, akkor $\rho = 1$; ha függetlenek, a korrekció 0.</div></details>
<details><summary>Milyen feltételek mellett létezik és egyértelmű az SDE erős megoldása? Miért problémás a $\sqrt{x}$ diffúziós együttható?</summary>
<div class="ans">Lipschitz-feltétel és lineáris növekedés az együtthatókra. $\sqrt{x}$ a 0-ban nem Lipschitz ($\sqrt{x} \le K|x|$ nem teljesül $x \to 0$-nál), így a tétel nem alkalmazható; Girszanov példája ($|X|^\alpha dw$, $\alpha \lt 1/2$) mutatja, hogy ilyenkor az egyértelműség el is romolhat. A $\sqrt{x}$ ($\alpha = 1/2$) épp a határeset, ahol még egyértelmű.</div></details>
</div>
</section>
`;

  // ---------- 1. Bolyongás → Brown-mozgás, önhasonlóság ----------
  function vizWalk(root) {
    const f = frame(root, 'A bolyongástól a Brown-mozgásig, és az önhasonlóság', 'Első üzemmód: bal oldalon 8 átskálázott szimmetrikus bolyongás, egységnyi idő alatt n lépés, mindegyik ±1/√n. A szürke szaggatott vonalak a ±√t és ±2√t határok (1 és 2 szórásnyi). Jobb oldalon a bolyongás 1-beli értékének pontos eloszlása (pálcikák, sűrűségre normálva) és a standard normális sűrűség. Második üzemmód: egyetlen Brown-trajektória [0, 1/c] szakaszát kinagyítjuk (idő × c, érték × √c).');
    let mode = 0, seed = 11, big = null;
    modeButtons(f, ['Bolyongás → Brown-mozgás', 'Nagyítás: önhasonlóság'], i => { mode = i; sync(); upd(); });
    const sK = slider(f.ctr, { label: 'Lépések egységnyi idő alatt: n = 2^k, k', min: 1, max: 10, step: 1, value: 3, format: n0 }, upd);
    const sZ = slider(f.ctr, { label: 'Nagyítás: c = 2^j, j', min: 0, max: 10, step: 1, value: 4, format: n0 }, upd);
    actionButton(f, 'Új véletlen trajektóriák', () => { seed += 7; big = null; upd(); });
    const [L, R] = twin(f);
    function sync() { sK.el.style.display = mode ? 'none' : ''; sZ.el.style.display = mode ? '' : 'none'; }
    const env = k => { const a = []; for (let t = 0; t <= 1.0001; t += 0.01) a.push([t, k * Math.sqrt(t)]); return a; };
    const envS = [1, -1, 2, -2].map(k => ({ type: 'line', data: env(k), color: MUTED, width: 1.2, dash: Math.abs(k) === 1 ? '4 4' : '2 5', hover: false }));
    const PAL = [C1, C2, C3, C4, C1, C2, C3, C4];
    function upd() {
      if (mode === 0) {
        const k = sK.value, n = 2 ** k, g = rng(seed * 997 + n), paths = [];
        for (let p = 0; p < 8; p++) { let s = 0; const d = [[0, 0]]; for (let i = 1; i <= n; i++) { s += g() < 0.5 ? 1 : -1; d.push([i / n, s / Math.sqrt(n)]); } paths.push({ type: 'line', data: d, color: fade(PAL[p], p < 4 ? 90 : 55), width: 1.4, hover: false }); }
        draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [-3.5, 3.5], label: 'S_n(t)', format: n0 },
          legend: [{ label: '8 bolyongás', color: C1 }, { label: '±√t, ±2√t', color: MUTED }], series: envS.concat(paths), tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
        const dx = 2 / Math.sqrt(n), stems = [], dots = []; let Pin = 0;
        for (let j = 0; j <= n; j++) { const x = (2 * j - n) / Math.sqrt(n), pr = bin(n, j); if (Math.abs(x) <= 1 + 1e-9) Pin += pr; if (Math.abs(x) > 4) continue; const y = pr / dx; stems.push({ type: 'segment', from: [x, 0], to: [x, y], color: C1, width: n > 128 ? 1.2 : 2.5 }); dots.push([x, y]); }
        const dens = []; for (let x = -4; x <= 4.0001; x += 0.05) dens.push([x, normPdf(x)]);
        const ymax = Math.max(0.45, ...dots.map(d => d[1]));
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-4, 4], label: 'S_n(1)', format: n0, ticks: 8 }, y: { domain: [0, niceUp(ymax * 1.08, 0.1)], label: 'Sűrűség', format: n1 },
          legend: [{ label: 'bolyongás (pontos)', color: C1 }, { label: 'N(0, 1)', color: C2 }],
          series: stems.concat([{ type: 'points', data: n <= 128 ? dots : [], color: C1, r: 3, ring: false }, { type: 'line', data: dens, color: C2, width: 2.2, hover: false }]), tooltip: p => `x = ${n3(p[0])}: ${n3(p[1])}` });
        f.out.innerHTML = `<span>n = <b>${n}</b> lépés</span><span>lépésnagyság: <b>±${n4(1 / Math.sqrt(n))}</b></span><span>P(|S_n(1)| ≤ 1) = <b>${n4(Pin)}</b> (normális: 0,6827)</span>`;
        explain(f.calc, null, [
          ['Egy lépés nagysága \\(\\pm 1/\\sqrt{n}\\), szórásnégyzete \\(1/n\\); egységnyi idő alatt n lépés van, így az 1-beli érték szórásnégyzete 1:', String.raw`\Delta x = \frac{1}{\sqrt{${n}}} = ${F(1 / Math.sqrt(n), 4)}, \qquad \mathbb{D}^2 S_n(1) = n\cdot\frac{1}{n} = 1`],
          ['Ugyanígy t idő alatt \\(\\lfloor nt \\rfloor\\) lépés történik, a szórásnégyzet ≈ t. Ezért húztuk be a \\(\\pm\\sqrt{t}\\) és \\(\\pm 2\\sqrt{t}\\) sávot: a trajektóriák nagyjából 68, illetve 95 százalékban ezen belül vannak.', String.raw`\mathbb{D}^2 S_n(t) = \frac{\lfloor nt \rfloor}{n} \approx t`],
          ['Az 1-beli érték pontos eloszlása: a felfelé lépések j száma \\(\\mathrm{Bin}(n, 1/2)\\), az érték \\((2j - n)/\\sqrt{n}\\). Annak valószínűsége, hogy ±1-en belül van, és a normális határérték:', String.raw`P\big(|S_n(1)| \le 1\big) = ${F(Pin, 4)} \ \to\ \Phi(1) - \Phi(-1) = 0{,}6827`],
          ['A CHT szerint \\(S_n(1) \\to \\mathcal{N}(0, 1)\\), Donsker tétele szerint pedig a teljes trajektória eloszlása is a Brown-mozgáséhoz tart. A lépésköz időben \\(1/n\\), térben \\(1/\\sqrt{n}\\): ez a \\(\\Delta t = (\\Delta x)^2\\) skálázás, amelyből a hővezetési egyenlet jön.', null],
        ]);
      } else {
        const M = 65536; if (!big) big = cumPath(gaussVec(seed * 31 + 5, M), 1 / M);
        const j = sZ.value, c = 2 ** j, m = M / c, win = [], zoom = [];
        const full = decimate(big, 1, 4096);
        const stW = Math.max(1, Math.floor(m / 2048)); for (let i = 0; i <= m; i += stW) win.push([i / M, big[i]]);
        const stZ = Math.max(1, Math.floor(m / 4096)); let mx = 0; for (let i = 0; i <= m; i += stZ) { zoom.push([i / m, Math.sqrt(c) * big[i]]); }
        for (let i = 0; i <= m; i++) mx = Math.max(mx, Math.abs(big[i]));
        const yl = Math.max(2.5, ...full.map(p => Math.abs(p[1]))) * 1.1, yz = Math.max(2.5, ...zoom.map(p => Math.abs(p[1]))) * 1.1;
        draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 't', format: n1, ticks: 5 }, y: { domain: [-niceUp(yl, 0.5), niceUp(yl, 0.5)], label: 'w(t)', format: n1 },
          legend: [{ label: 'a teljes trajektória', color: MUTED }, { label: `a [0, 1/${c}] szakasz`, color: C1 }],
          series: [{ type: 'line', data: full, color: MUTED, width: 1, hover: false }, { type: 'vline', value: 1 / c, color: C4, dash: '4 4' }, { type: 'line', data: win, color: C1, width: 1.8, hover: false }], tooltip: p => `t = ${n3(p[0])}` });
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: `c·t (c = ${c})`, format: n1, ticks: 5 }, y: { domain: [-niceUp(yz, 0.5), niceUp(yz, 0.5)], label: '√c · w(t)', format: n1 },
          legend: [{ label: 'kinagyított szakasz', color: C1 }, { label: '±√t, ±2√t', color: MUTED }],
          series: envS.concat([{ type: 'line', data: zoom, color: C1, width: 1.4, hover: false }]), tooltip: p => `${n3(p[0])}: ${n3(p[1])}` });
        f.out.innerHTML = `<span>c = <b>${c}</b></span><span>max |w| a [0, 1/c] szakaszon: <b>${n4(mx)}</b></span><span>√c · max = <b>${n3(Math.sqrt(c) * mx)}</b></span><span>pontok a szakaszon: <b>${m}</b></span>`;
        explain(f.calc, null, [
          ['A [0, 1/c] szakaszt nagyítjuk ki: az időt c-szeresére, az értéket \\(\\sqrt{c}\\)-szeresére nyújtjuk.', String.raw`\tilde{w}(t) = \sqrt{c}\,w(t/c), \qquad c = ${c}, \quad \sqrt{c} = ${F(Math.sqrt(c), 3)}`],
          ['A nyújtott folyamat szórásnégyzete ugyanaz, mint az eredetié, a növekmények függetlenek és normálisak maradnak: ez is standard Wiener-folyamat.', String.raw`\mathbb{D}^2\tilde{w}(t) = c\cdot\frac{t}{c} = t`],
          ['Ha a trajektória differenciálható lenne, nagyításkor egyenessé simulna. Itt a meredekség nagyságrendje a nagyítással nő:', String.raw`\frac{|w(h)|}{h} \approx \frac{\sqrt{h}}{h} = \frac{1}{\sqrt{h}}, \qquad h = 1/c:\ \ \sqrt{${c}} = ${F(Math.sqrt(c), 2)}`],
          ['Ezen a trajektórián a szakasz legnagyobb kilengése és a felnagyított érték (ugyanolyan eloszlású, mint a teljes [0, 1] szakasz maximuma):', String.raw`\max_{[0,1/c]}|w| = ${F(mx, 4)}, \qquad \sqrt{c}\cdot\max = ${F(Math.sqrt(c) * mx, 3)}`],
          ['A felbontásnak határa van: a szimuláció 65 536 pontból áll, a legnagyobb nagyításnál a szakaszon 64 pont marad. A valódi Brown-mozgás bármekkora nagyításnál ugyanilyen „szőrös”.', null],
        ]);
      }
    }
    sync(); upd();
  }

  // ---------- 2. Kvadratikus és teljes variáció ----------
  function vizQV(root) {
    const f = frame(root, 'Kvadratikus variáció és teljes variáció egy trajektórián', 'Bal oldalon egy 16 384 pontból álló Brown-trajektória (szürke) és a felosztáspontokat összekötő töröttvonal. Jobb oldalon a felosztás finomításával (n = 2^k) a növekmények négyzetösszege, illetve abszolútérték-összege. A négyzetösszeg T-hez tart, az abszolútérték-összeg végtelenhez.');
    let right = 0, seed = 3, Z = null;
    modeButtons(f, ['Σ (Δw)²: kvadratikus variáció', 'Σ |Δw|: teljes variáció'], i => { right = i; upd(); });
    const sK = slider(f.ctr, { label: 'Felosztás: n = 2^k, k', min: 0, max: 14, step: 1, value: 4, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Időtáv T', min: 0.25, max: 4, step: 0.25, value: 1, format: n2 }, upd);
    actionButton(f, 'Új trajektória', () => { seed += 13; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 16384;
    function upd() {
      if (!Z) Z = gaussVec(seed * 101 + 7, M);
      const T = sT.value, w = cumPath(Z, T / M), k = sK.value, n = 2 ** k, h = T / n;
      const QV = [], TV = []; let qv = 0, tv = 0, mx = 0;
      for (let kk = 0; kk <= 14; kk++) { const nn = 2 ** kk, st = M / nn; let q = 0, a = 0; for (let i = 1; i <= nn; i++) { const d = w[i * st] - w[(i - 1) * st]; q += d * d; a += Math.abs(d); if (kk === k) mx = Math.max(mx, Math.abs(d)); } QV.push([kk, q]); TV.push([kk, a]); if (kk === k) { qv = q; tv = a; } }
      const poly = []; for (let i = 0; i <= n; i++) poly.push([i * h, w[i * (M / n)]]);
      const full = decimate(w, T, 4096), yl = Math.max(...full.map(p => Math.abs(p[1]))) * 1.1;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [-niceUp(yl, 0.5), niceUp(yl, 0.5)], label: 'w(t)', format: n1 },
        legend: [{ label: 'trajektória', color: MUTED }, { label: `felosztás, n = ${n}`, color: C1 }],
        series: [{ type: 'line', data: full, color: MUTED, width: 1, hover: false }, { type: 'line', data: poly, color: C1, width: 2 }, { type: 'points', data: n <= 64 ? poly : [], color: C1, r: 3.5 }], tooltip: p => `t = ${n3(p[0])}: ${n3(p[1])}` });
      if (right === 0) {
        const band = [1, -1].map(s => ({ type: 'line', data: QV.map(p => [p[0], T * (1 + s * 2 * Math.sqrt(2 / 2 ** p[0]))]), color: MUTED, width: 1.2, dash: '4 4', hover: false }));
        const ys = QV.map(p => p[1]).concat(T * 1.6, 0);
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 14], label: 'k (n = 2^k)', format: n0, ticks: 7 }, y: { domain: [0, niceUp(Math.max(...ys) * 1.05, 0.5)], label: 'Σ (Δw)²', format: n1 },
          legend: [{ label: 'Σ (Δw)²', color: C1 }, { label: 'T', color: C2 }, { label: 'T ± 2 szórás', color: MUTED }],
          series: band.concat([{ type: 'hline', value: T, color: C2, width: 2, dash: '' }, { type: 'line', data: QV, color: C1, width: 2.2 }, { type: 'points', data: [[k, qv]], color: C4, r: 6 }]), tooltip: p => `k = ${n0(p[0])}: ${n4(p[1])}` });
      } else {
        const ex = TV.map(p => [p[0], Math.sqrt(2 * 2 ** p[0] * T / Math.PI)]);
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 14], label: 'k (n = 2^k)', format: n0, ticks: 7 }, y: { domain: [0, niceUp(Math.max(...TV.map(p => p[1]), ...ex.map(p => p[1])) * 1.05, 10)], label: 'Σ |Δw|', format: n0 },
          legend: [{ label: 'Σ |Δw|', color: C1 }, { label: '√(2nT/π)', color: C2 }],
          series: [{ type: 'line', data: ex, color: C2, width: 2, dash: '5 4', hover: false }, { type: 'line', data: TV, color: C1, width: 2.2 }, { type: 'points', data: [[k, tv]], color: C4, r: 6 }], tooltip: p => `k = ${n0(p[0])}: ${n3(p[1])}` });
      }
      f.out.innerHTML = `<span>n = <b>${n}</b>, h = <b>${n4(h)}</b></span><span>Σ (Δw)² = <b>${n4(qv)}</b> (T = ${n2(T)})</span><span>Σ |Δw| = <b>${n3(tv)}</b></span><span>max |Δw| = <b>${n4(mx)}</b></span>`;
      explain(f.calc, null, [
        ['A felosztás n egyenlő részre, h = T/n lépésközzel; minden növekmény \\(\\Delta w_i \\sim \\mathcal{N}(0, h)\\), nagyságrendje \\(\\sqrt{h}\\):', String.raw`n = ${n}, \quad h = \frac{${F(T, 2)}}{${n}} = ${F(h, 6)}, \quad \sqrt{h} = ${F(Math.sqrt(h), 4)}`],
        ['A négyzetösszeg várható értéke nh = T, szórása \\(\\sqrt{2/n}\\,T\\), ami 0-hoz tart:', String.raw`\sum_i(\Delta w_i)^2 = ${F(qv, 4)}, \qquad \mathbb{E} = T = ${F(T, 2)}, \quad \mathbb{D} = \sqrt{2/${n}}\cdot ${F(T, 2)} = ${F(Math.sqrt(2 / n) * T, 4)}`],
        ['Az abszolútérték-összeg: \\(\\mathbb{E}|\\Delta w_i| = \\sqrt{2h/\\pi}\\), így a várható érték \\(\\sqrt{2nT/\\pi}\\), ami végtelenhez tart:', String.raw`\sum_i|\Delta w_i| = ${F(tv, 3)}, \qquad \sqrt{\frac{2\cdot ${n}\cdot ${F(T, 2)}}{\pi}} = ${F(Math.sqrt(2 * n * T / Math.PI), 3)}`],
        ['Az ellentmondás, ha a teljes variáció véges lenne: a négyzetösszeg legfeljebb a legnagyobb növekmény szorozva az abszolútérték-összeggel, és a legnagyobb növekmény a folytonosság miatt 0-hoz tart.', String.raw`\sum_i(\Delta w_i)^2 \le \max_i|\Delta w_i|\cdot\sum_i|\Delta w_i| = ${F(mx, 4)}\cdot ${F(tv, 3)} = ${F(mx * tv, 3)}`],
        ['Összefoglalva: n darab \\(\\sqrt{h}\\) nagyságú tag összege \\(\\sqrt{nT} \\to \\infty\\), n darab h nagyságú tag összege T. Ezt rövidíti a \\((dw)^2 = dt\\) szabály; a sima függvények négyzetösszege 0-hoz tartana.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. ∫ w dw: a közelítő összeg függ az osztóponttól ----------
  function vizRS(root) {
    const f = frame(root, 'A közelítő összegek határértéke függ az osztóponttól: Itô kontra Stratonovich', 'Bal oldalon ugyanazon a trajektórián a Σ w(τᵢ)Δwᵢ közelítő összegek a felosztás finomításával (n = 2^k), három osztópont-aránnyal: a = 0 (bal végpont, Itô), a = 1/2 (felezőpont, Stratonovich), a = 1 (jobb végpont). A szaggatott vonalak az elméleti határértékek, a sárga pontok a csúszkán választott a. Jobb oldalon 2000 trajektórián az Itô-összeg (n = 64) hisztogramja és a pontos (w(1)² − 1)/2 eloszlás sűrűsége.');
    let seed = 5, Z = null, H = null;
    const sA = slider(f.ctr, { label: 'Osztópont-arány a', min: 0, max: 1, step: 0.25, value: 0.25, format: n2 }, upd);
    const sK = slider(f.ctr, { label: 'Felosztás: n = 2^k, k', min: 1, max: 10, step: 1, value: 6, format: n0 }, upd);
    actionButton(f, 'Új trajektória', () => { seed += 17; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 4096, T = 1;
    function sums(w, a, k) { const n = 2 ** k, st = M / n, off = Math.round(a * st); let s = 0; for (let i = 1; i <= n; i++) s += w[(i - 1) * st + off] * (w[i * st] - w[(i - 1) * st]); return s; }
    function hist() {
      const g = rng(424242), P = 2000, n = 64, vals = []; let m = 0, m2 = 0, ms = 0;
      for (let p = 0; p < P; p++) { let w = 0, s = 0, q = 0; for (let i = 0; i < n; i++) { const d = normal(g) / Math.sqrt(n); s += w * d; q += d * d; w += d; } vals.push(s); m += s; m2 += s * s; ms += s + q / 2; }
      m /= P; const v = m2 / P - m * m; ms /= P;
      const bw = 0.1, lo = -1, nb = 45, cnt = new Array(nb).fill(0); vals.forEach(x => { const b = Math.floor((x - lo) / bw); if (b >= 0 && b < nb) cnt[b]++; });
      return { m, v, ms, bars: cnt.map((c, i) => [lo + (i + 0.5) * bw, c / P / bw]) };
    }
    function upd() {
      if (!Z) Z = gaussVec(seed * 59 + 3, M);
      if (!H) H = hist();
      const w = cumPath(Z, T / M), a = sA.value, k = sK.value, n = 2 ** k, wT = w[M];
      const lim = x => (wT * wT - T) / 2 + x * T;
      const line = x => { const d = []; for (let kk = 1; kk <= 10; kk++) d.push([kk, sums(w, x, kk)]); return d; };
      const L0 = line(0), Lh = line(0.5), L1 = line(1), La = line(a), cur = sums(w, a, k);
      const ys = [...L0, ...Lh, ...L1].map(p => p[1]).concat(lim(0), lim(1));
      const lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(0.15, (hi - lo) * 0.12);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [1, 10], label: 'k (n = 2^k)', format: n0, ticks: 9 }, y: { domain: [niceDn(lo - pad, 0.25), niceUp(hi + pad, 0.25)], label: 'Σ w(τᵢ)Δwᵢ', format: n2 },
        legend: [{ label: 'a = 0 (Itô)', color: C1 }, { label: 'a = 1/2 (Stratonovich)', color: C2 }, { label: 'a = 1', color: C3 }, { label: 'választott a', color: C4, point: true }],
        series: [{ type: 'hline', value: lim(0), color: C1, dash: '5 4', width: 1.4 }, { type: 'hline', value: lim(0.5), color: C2, dash: '5 4', width: 1.4 }, { type: 'hline', value: lim(1), color: C3, dash: '5 4', width: 1.4 },
          { type: 'line', data: L0, color: C1, width: 2 }, { type: 'line', data: Lh, color: C2, width: 2 }, { type: 'line', data: L1, color: C3, width: 2 }, { type: 'points', data: La, color: C4, r: 3.5, ring: false }, { type: 'points', data: [[k, cur]], color: C4, r: 7 }], tooltip: p => `k = ${n0(p[0])}: ${n4(p[1])}` });
      const dens = []; for (let y = -0.49; y <= 3.5; y += 0.01) { const u = 2 * y + 1; dens.push([y, 2 * Math.exp(-u / 2) / Math.sqrt(2 * Math.PI * u)]); }
      const bars = H.bars.map(b => ({ type: 'segment', from: [b[0], 0], to: [b[0], b[1]], color: fade(C1, 70), width: 6 }));
      const ym = Math.max(...H.bars.map(b => b[1])) * 1.25;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 3.5], label: '∫₀¹ w dw', format: n1, ticks: 5 }, y: { domain: [0, niceUp(ym, 0.2)], label: 'Sűrűség', format: n1 },
        legend: [{ label: 'Itô-összeg, 2000 trajektória', color: C1 }, { label: '(w(1)² − 1)/2 sűrűsége', color: C2 }, { label: 'átlag', color: C4 }],
        series: bars.concat([{ type: 'line', data: dens, color: C2, width: 2, hover: false }, { type: 'vline', value: H.m, color: C4, dash: '4 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      const qv = (() => { const st = M / n; let q = 0; for (let i = 1; i <= n; i++) { const d = w[i * st] - w[(i - 1) * st]; q += d * d; } return q; })();
      const corr = cur - (wT * wT / 2 - qv / 2);
      f.out.innerHTML = `<span>w(1) = <b>${n4(wT)}</b></span><span>S_n^(a) = <b>${n4(cur)}</b>, határ: <b>${n4(lim(a))}</b></span><span>2000 trajektórián: átlag <b>${n4(H.m)}</b>, szórásnégyzet <b>${n4(H.v)}</b> (elmélet: 0 és T²/2 = 0,5)</span>`;
      explain(f.calc, null, [
        ['A trajektória végpontja és az Itô-integrál értéke ezen a trajektórián:', String.raw`w(T) = ${F(wT, 4)}, \qquad \int_0^T w\,dw = \frac{w(T)^2 - T}{2} = \frac{${F(wT * wT, 4)} - 1}{2} = ${F(lim(0), 4)}`],
        [`A közelítő összeg a = ${n2(a)} osztópont-aránnyal és n = ${n} szakasszal (\\(\\tau_i = t_{i-1} + a\\,h\\)):`, String.raw`S_n^{(a)} = \sum_{i=1}^{${n}} w(\tau_i)\,\Delta w_i = ${F(cur, 4)}`],
        ['Szétbontás: a bal végpontos rész egy teleszkópikus összegre és a négyzetösszeg felére esik, a maradék a \\(t_{i-1}\\) és \\(\\tau_i\\) közötti növekmény szorozva \\(\\Delta w_i\\)-vel:', String.raw`S_n^{(a)} = \underbrace{\tfrac{1}{2}w(T)^2}_{${F(wT * wT / 2, 4)}} - \underbrace{\tfrac{1}{2}\textstyle\sum_i(\Delta w_i)^2}_{${F(qv / 2, 4)}} + \underbrace{\textstyle\sum_i\big(w(\tau_i) - w(t_{i-1})\big)\Delta w_i}_{${F(corr, 4)}}`],
        ['A harmadik tag várható értéke szakaszonként \\(a\\,h\\), összesen aT; a négyzetösszeg T-hez tart. A határérték tehát:', String.raw`\frac{w(T)^2 - T}{2} + aT = ${F(lim(0), 4)} + ${F(a, 2)}\cdot 1 = ${F(lim(a), 4)}`],
        ['A jobb oldali ábra az izometriát ellenőrzi: \\(\\mathbb{E}\\int_0^1 w^2\\,dt = \\int_0^1 t\\,dt = 1/2\\) az Itô-integrál szórásnégyzete, a várható értéke pedig 0. A Stratonovich-összeg átlaga ugyanezen a mintán 1/2 körül van (nem martingál):', String.raw`\overline{I} = ${F(H.m, 4)}, \quad s^2 = ${F(H.v, 4)} \approx 0{,}5, \qquad \overline{S^{(1/2)}} \approx ${F(H.ms, 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Itô-formula egy trajektórián ----------
  const FN = [
    { b: 'w²', f: (t, x) => x * x, ft: () => 0, fx: (t, x) => 2 * x, fxx: () => 2, tex: String.raw`f(x) = x^2, \quad f'(x) = 2x, \quad f''(x) = 2`, d: String.raw`d\big(w^2\big) = 2w\,dw + dt` },
    { b: 'w³', f: (t, x) => x ** 3, ft: () => 0, fx: (t, x) => 3 * x * x, fxx: (t, x) => 6 * x, tex: String.raw`f(x) = x^3, \quad f'(x) = 3x^2, \quad f''(x) = 6x`, d: String.raw`d\big(w^3\big) = 3w^2\,dw + 3w\,dt` },
    { b: 'eʷ', f: (t, x) => Math.exp(x), ft: () => 0, fx: (t, x) => Math.exp(x), fxx: (t, x) => Math.exp(x), tex: String.raw`f(x) = e^x, \quad f'(x) = f''(x) = e^x`, d: String.raw`d\big(e^w\big) = e^w\,dw + \tfrac{1}{2}e^w\,dt` },
    { b: 'sin w', f: (t, x) => Math.sin(x), ft: () => 0, fx: (t, x) => Math.cos(x), fxx: (t, x) => -Math.sin(x), tex: String.raw`f(x) = \sin x, \quad f'(x) = \cos x, \quad f''(x) = -\sin x`, d: String.raw`d(\sin w) = \cos w\,dw - \tfrac{1}{2}\sin w\,dt` },
    { b: 'exp(w − t/2)', f: (t, x) => Math.exp(x - t / 2), ft: (t, x) => -0.5 * Math.exp(x - t / 2), fx: (t, x) => Math.exp(x - t / 2), fxx: (t, x) => Math.exp(x - t / 2), tex: String.raw`f(t, x) = e^{x - t/2}, \quad f_t = -\tfrac{1}{2}f, \quad f_x = f_{xx} = f`, d: String.raw`d\big(e^{w - t/2}\big) = e^{w - t/2}\,dw` },
  ];
  function vizIto(root) {
    const f = frame(root, 'Az Itô-formula működés közben: a klasszikus láncszabály elcsúszik, az Itô-korrekció helyrehozza', 'Egy Brown-trajektórián három görbe: a valódi f(t, w(t)) − f(0, 0) (kék), a klasszikus láncszabály szerinti összeg Σ(f_t Δt + f_x Δw) (sárga), és az Itô-formula szerinti összeg, amely ehhez hozzáadja a ½ Σ f_xx Δt korrekciót (rózsaszín, szaggatott). n a diszkretizáció lépésszáma.');
    let fi = 0, seed = 9, Z = null;
    modeButtons(f, FN.map(x => 'f = ' + x.b), i => { fi = i; upd(); });
    const sK = slider(f.ctr, { label: 'Lépésszám: n = 2^k, k', min: 3, max: 12, step: 1, value: 8, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Időtáv T', min: 0.5, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    actionButton(f, 'Új trajektória', () => { seed += 11; Z = null; upd(); });
    const M = 4096;
    function upd() {
      if (!Z) Z = gaussVec(seed * 73 + 1, M);
      const T = sT.value, w = cumPath(Z, T / M), k = sK.value, n = 2 ** k, st = M / n, h = T / n, fn = FN[fi];
      const tru = [[0, 0]], cla = [[0, 0]], ito = [[0, 0]]; let sc = 0, sk = 0;
      const f0 = fn.f(0, 0);
      for (let i = 1; i <= n; i++) { const t0 = (i - 1) * h, x0 = w[(i - 1) * st], x1 = w[i * st], dw = x1 - x0; sc += fn.ft(t0, x0) * h + fn.fx(t0, x0) * dw; sk += 0.5 * fn.fxx(t0, x0) * h; cla.push([i * h, sc]); ito.push([i * h, sc + sk]); }
      const stp = Math.max(1, M / 2048); for (let i = stp; i <= M; i += stp) tru.push([i / M * T, fn.f(i / M * T, w[i]) - f0]);
      const all = [...tru, ...cla, ...ito].map(p => p[1]), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(0.1, (hi - lo) * 0.1);
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 6 }, y: { domain: [lo - pad, hi + pad], label: 'f(t, w(t)) − f(0, 0)', format: n2 },
        legend: [{ label: 'valódi megváltozás', color: C1 }, { label: 'klasszikus láncszabály', color: C4 }, { label: 'Itô-formula', color: C2 }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: tru, color: C1, width: 2.8 }, { type: 'line', data: cla, color: C4, width: 2 }, { type: 'line', data: ito, color: C2, width: 2, dash: '6 4' }], tooltip: p => `t = ${n3(p[0])}: ${n4(p[1])}` });
      const tv = tru[tru.length - 1][1];
      f.out.innerHTML = `<span>valódi: <b>${n4(tv)}</b></span><span>klasszikus: <b>${n4(sc)}</b></span><span>Itô-korrekció ½Σ f_xx Δt: <b>${n4(sk)}</b></span><span>Itô: <b>${n4(sc + sk)}</b> (eltérés ${n4(sc + sk - tv)})</span>`;
      explain(f.calc, null, [
        ['A választott függvény és deriváltjai, és az Itô-formula rá:', String.raw`${fn.tex} \qquad\Longrightarrow\qquad ${fn.d}`],
        ['A klasszikus láncszabály szerinti összeg: a deriváltakat a lépés elején vesszük (ez már maga az Itô-integrál közelítő összege, plusz időfüggő f-nél az \\(f_t\\) tag):', String.raw`\sum_{i=1}^{${n}}\big(f_t\,\Delta t + f_x\,\Delta w_i\big) = ${F(sc, 4)}`],
        ['A valódi megváltozás T-ig:', String.raw`f\big(T, w(T)\big) - f(0, 0) = ${F(tv, 4)}`],
        ['A különbséget a másodrendű Taylor-tag adja, mert \\((\\Delta w_i)^2 \\approx \\Delta t\\); ezt hozzáadva megkapjuk az Itô-formula szerinti értéket:', String.raw`\tfrac{1}{2}\sum_i f_{xx}\,\Delta t = ${F(sk, 4)}, \qquad ${F(sc, 4)} + ${pr(sk)} = ${F(sc + sk, 4)} \approx ${F(tv, 4)}`],
        [`A maradék eltérés (${n4(sc + sk - tv)}) a diszkretizációból jön: a \\((\\Delta w_i)^2\\) és \\(\\Delta t\\) különbségének összege, valamint a harmadrendű tagok. n növelésével 0-hoz tart, a klasszikus láncszabály hibája (${n4(sc - tv)}) viszont nem tűnik el. Az exponenciális martingálnál (utolsó gomb) az Itô-korrekció pontosan kiejti az \\(f_t\\) tagot, így a megváltozás tisztán \\(\\int f\\,dw\\): nincs dt-s tag, ezért martingál.`, null],
      ]);
    }
    upd();
  }
  const pr = (v, d = 4) => (v < 0 ? `(${F(v, d)})` : F(v, d));

  // ---------- 4b. Geometriai Brown-mozgás: várható érték kontra medián ----------
  function vizGBM(root) {
    const f = frame(root, 'Geometriai Brown-mozgás: a várható érték és a medián szétválik', '400 szimulált részvényár-trajektória (30 látszik halványan), S₀ = 100. Rózsaszín: az elméleti várható érték S₀·e^(μt); zöld: az elméleti medián S₀·e^((μ − σ²/2)t); sárga szaggatott: a 400 trajektória átlaga. A −σ²/2 eltolás az Itô-formulából jön.');
    const sM = slider(f.ctr, { label: 'Sodrás μ (évi)', min: -0.1, max: 0.3, step: 0.01, value: 0.08, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatilitás σ (évi)', min: 0.05, max: 0.8, step: 0.01, value: 0.4, format: p0 }, upd);
    const sT = slider(f.ctr, { label: 'Időtáv T (év)', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    const P = 400, STEPS = 60, Z = []; { const g = rng(777); for (let p = 0; p < P; p++) { const r = new Float64Array(STEPS); for (let i = 0; i < STEPS; i++) r[i] = normal(g); Z.push(r); } }
    function upd() {
      const mu = sM.value, sig = sS.value, T = sT.value, h = T / STEPS, S0 = 100, paths = [], ends = [], avg = new Float64Array(STEPS + 1);
      for (let p = 0; p < P; p++) { let w = 0; const d = [[0, S0]]; avg[0] += S0; for (let i = 1; i <= STEPS; i++) { w += Math.sqrt(h) * Z[p][i - 1]; const s = S0 * Math.exp((mu - sig * sig / 2) * i * h + sig * w); d.push([i * h, s]); avg[i] += s; } ends.push(d[STEPS][1]); if (p < 30) paths.push({ type: 'line', data: d, color: fade(C1, 30), width: 1, hover: false }); }
      const mean = [], med = [], emp = []; for (let i = 0; i <= STEPS; i++) { const t = i * h; mean.push([t, S0 * Math.exp(mu * t)]); med.push([t, S0 * Math.exp((mu - sig * sig / 2) * t)]); emp.push([t, avg[i] / P]); }
      const so = ends.slice().sort((a, b) => a - b), q90 = so[Math.floor(0.9 * P)], smed = so[P / 2], EM = S0 * Math.exp(mu * T), MD = S0 * Math.exp((mu - sig * sig / 2) * T);
      const above = ends.filter(x => x > EM).length / P, pTh = 1 - normCdf(sig * Math.sqrt(T) / 2);
      const ytop = Math.max(EM, q90, S0 * 1.5, avg[STEPS] / P) * 1.12;
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [0, T], label: 't (év)', format: n0, ticks: 6 }, y: { domain: [0, niceUp(ytop, 50)], label: 'S(t)', format: n0 },
        legend: [{ label: 'trajektóriák', color: C1 }, { label: 'várható érték S₀·e^(μt)', color: C2 }, { label: 'medián', color: C3 }, { label: 'szimulált átlag', color: C4 }],
        series: paths.concat([{ type: 'hline', value: S0, color: MUTED, width: 1, dash: '2 4' }, { type: 'line', data: mean, color: C2, width: 2.6 }, { type: 'line', data: med, color: C3, width: 2.6 }, { type: 'line', data: emp, color: C4, width: 2, dash: '6 4' }]), tooltip: p => `t = ${n1(p[0])}: ${n1(p[1])}` });
      f.out.innerHTML = `<span>𝔼S(T) = <b>${n1(EM)}</b> (szimulált: ${n1(avg[STEPS] / P)})</span><span>medián = <b>${n1(MD)}</b> (szimulált: ${n1(smed)})</span><span>a várható érték fölött zár: <b>${p0(pTh)}</b> (szimulált: ${p0(above)})</span>`;
      explain(f.calc, null, [
        [`Itô-formula a logaritmusra: \\(f(x) = \\log x\\), \\(f'(x) = 1/x\\), \\(f''(x) = -1/x^2\\), és \\((dS)^2 = \\sigma^2S^2\\,dt\\):`, String.raw`d\log S = \frac{dS}{S} - \frac{1}{2}\frac{(dS)^2}{S^2} = \Big(\mu - \frac{\sigma^2}{2}\Big)dt + \sigma\,dw = (${F(mu, 2)} - ${F(sig * sig / 2, 4)})\,dt + ${F(sig, 2)}\,dw`],
        ['Integrálva kapjuk a megoldást; a medián a \\(w(T) = 0\\) értékhez tartozik, mert w(T) szimmetrikus:', String.raw`S(T) = S_0e^{(\mu - \sigma^2/2)T + \sigma w(T)}, \qquad \mathrm{med}\,S(T) = 100\,e^{${F(mu - sig * sig / 2, 4)}\cdot ${T}} = ${F(MD, 2)}`],
        ['A várható értékhez \\(\\mathbb{E}e^{\\sigma w(T)} = e^{\\sigma^2T/2}\\) kell (a lognormális eloszlás várható értéke); ez éppen kiejti a \\(-\\sigma^2/2\\)-t:', String.raw`\mathbb{E}S(T) = S_0e^{(\mu - \sigma^2/2)T}\cdot e^{\sigma^2T/2} = 100\,e^{${F(mu, 2)}\cdot ${T}} = ${F(EM, 2)}`],
        ['Annak valószínűsége, hogy S(T) a várható értéke fölött zár:', String.raw`P\big(S(T) \gt \mathbb{E}S(T)\big) = P\big(\sigma w(T) \gt \sigma^2T/2\big) = 1 - \Phi\Big(\frac{${F(sig, 2)}\sqrt{${T}}}{2}\Big) = ${F(pTh, 4)}`],
        ['Nagy σ és hosszú T mellett a várható értéket néhány kiugróan jó trajektória húzza fel, a tipikus kimenetel (a medián) jóval alatta van; σ > \\(\\sqrt{2\\mu}\\) esetén a medián egyenesen csökken. Ezt nevezik volatilitási veszteségnek (volatility drag). A szimulált átlag a kis mintában ezért is ingadozik erősen.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Euler–Maruyama ----------
  const MODELS = [
    { b: 'GBM', x0: 1, a: (x, s) => 0.1 * x, s: (x, s) => s * x, tex: s => String.raw`dX = 0{,}1\,X\,dt + ${F(s, 2)}\,X\,dw, \ X_0 = 1`, exact: true },
    { b: 'Ornstein–Uhlenbeck', x0: 0, a: x => 2 * (1 - x), s: (x, s) => s, tex: s => String.raw`dX = 2(1 - X)\,dt + ${F(s, 2)}\,dw, \ X_0 = 0` },
    { b: 'CIR (√X)', x0: 0.5, a: x => 2 * (1 - x), s: (x, s) => s * Math.sqrt(Math.max(x, 0)), tex: s => String.raw`dX = 2(1 - X)\,dt + ${F(s, 2)}\sqrt{X^+}\,dw, \ X_0 = 0{,}5` },
  ];
  function vizEM(root) {
    const f = frame(root, 'Euler–Maruyama-közelítés és az erős hiba', 'Bal oldalon ugyanazon a Brown-trajektórián a pontos (GBM-nél explicit, egyébként 4096 lépéses) megoldás (kék) és a durva, n lépéses Euler–Maruyama-közelítés (sárga). Jobb oldalon az erős hiba, 𝔼|X_n(T) − X(T)|, 200 trajektórián átlagolva, log₂ skálán, az 1/2 és 1 meredekségű segédegyenesekkel.');
    let mi = 0, seed = 21, Z = null, errCache = {};
    modeButtons(f, MODELS.map(m => m.b), i => { mi = i; upd(); });
    const sK = slider(f.ctr, { label: 'Durva lépésszám: n = 2^k, k', min: 1, max: 10, step: 1, value: 4, format: n0 }, upd);
    const sS = slider(f.ctr, { label: 'Diffúziós együttható σ', min: 0.1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    actionButton(f, 'Új trajektória', () => { seed += 19; Z = null; upd(); });
    const [L, R] = twin(f);
    const M = 4096, T = 1;
    function solve(md, s, w, n) { const st = M / n, h = T / n, out = new Float64Array(n + 1); out[0] = md.x0; for (let i = 1; i <= n; i++) { const x = out[i - 1]; out[i] = x + md.a(x, s) * h + md.s(x, s) * (w[i * st] - w[(i - 1) * st]); } return out; }
    function ref(md, s, w) { if (md.exact) { const out = new Float64Array(M + 1); for (let i = 0; i <= M; i++) out[i] = md.x0 * Math.exp((0.1 - s * s / 2) * i / M * T + s * w[i]); return out; } return solve(md, s, w, M); }
    function strong(md, s) {
      const key = mi + ':' + s; if (errCache[key]) return errCache[key];
      const g = rng(99991), P = 200, err = new Array(11).fill(0), zz = new Float64Array(M);
      for (let p = 0; p < P; p++) { for (let i = 0; i < M; i++) zz[i] = normal(g); const w = cumPath(zz, T / M), X = ref(md, s, w)[M]; for (let k = 1; k <= 10; k++) err[k] += Math.abs(solve(md, s, w, 2 ** k)[2 ** k] - X) / P; }
      return (errCache[key] = err);
    }
    function upd() {
      if (!Z) Z = gaussVec(seed * 41 + 9, M);
      const md = MODELS[mi], s = sS.value, k = sK.value, n = 2 ** k, w = cumPath(Z, T / M), X = ref(md, s, w), Y = solve(md, s, w, n);
      const refPts = []; for (let i = 0; i <= M; i += 4) refPts.push([i / M * T, X[i]]);
      const emPts = []; for (let i = 0; i <= n; i++) emPts.push([i / n * T, Y[i]]);
      const all = refPts.map(p => p[1]).concat(emPts.map(p => p[1])), lo = Math.min(...all), hi = Math.max(...all), pad = Math.max(0.05, (hi - lo) * 0.1);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'X(t)', format: n2 },
        legend: [{ label: md.exact ? 'pontos megoldás' : 'finom (4096 lépés)', color: C1 }, { label: `Euler–Maruyama, n = ${n}`, color: C4 }],
        series: [{ type: 'line', data: refPts, color: C1, width: 1.4, hover: false }, { type: 'line', data: emPts, color: C4, width: 2.2 }, { type: 'points', data: n <= 64 ? emPts : [], color: C4, r: 3.5 }], tooltip: p => `t = ${n3(p[0])}: ${n4(p[1])}` });
      const err = strong(md, s), pts = []; for (let kk = 1; kk <= 10; kk++) pts.push([kk, Math.log2(Math.max(err[kk], 1e-12))]);
      const mx = pts.reduce((a, p) => a + p[0], 0) / 10, my = pts.reduce((a, p) => a + p[1], 0) / 10, slope = pts.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((a, p) => a + (p[0] - mx) ** 2, 0);
      const y0 = pts[0][1] + 0.8, g1 = [[1, y0], [10, y0 - 4.5]], g2 = [[1, y0], [10, y0 - 9]];
      const ys = pts.map(p => p[1]).concat(g2[1][1], g1[1][1]);
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [1, 10], label: 'k (n = 2^k)', format: n0, ticks: 9 }, y: { domain: [Math.floor(Math.min(...ys)) - 0.5, Math.ceil(Math.max(...ys)) + 0.5], label: 'log₂ 𝔼|hiba|', format: n0 },
        legend: [{ label: 'erős hiba', color: C1 }, { label: '1/2 rend', color: MUTED }, { label: '1 rend', color: C3 }],
        series: [{ type: 'line', data: g1, color: MUTED, width: 1.4, dash: '5 4', hover: false }, { type: 'line', data: g2, color: C3, width: 1.4, dash: '2 4', hover: false }, { type: 'line', data: pts, color: C1, width: 2.2 }, { type: 'points', data: [[k, pts[k - 1][1]]], color: C4, r: 6 }], tooltip: p => `k = ${n0(p[0])}: 2^${n2(p[1])}` });
      const h = T / n, dw0 = w[M / n] - w[0], a0 = md.a(md.x0, s), b0 = md.s(md.x0, s);
      f.out.innerHTML = `<span>X(T) = <b>${n4(X[M])}</b></span><span>X_n(T) = <b>${n4(Y[n])}</b></span><span>átlagos hiba (n = ${n}): <b>${n4(err[k])}</b></span><span>becsült rend: <b>${n2(-slope)}</b></span>`;
      explain(f.calc, null, [
        ['A modell, és az Euler–Maruyama-lépés: az együtthatókat a lépés elején rögzítjük (bal végpont, mint az Itô-integrálban):', String.raw`${md.tex(s)}, \qquad X_{i+1} = X_i + a(X_i)\,\Delta t + \sigma(X_i)\,\Delta w_i, \quad \Delta t = ${F(h, 5)}`],
        ['Az első lépés ezen a trajektórián:', String.raw`X_1 = ${F(md.x0, 2)} + ${F(a0, 3)}\cdot ${F(h, 5)} + ${F(b0, 3)}\cdot ${pr(dw0, 4)} = ${F(Y[1], 4)}`],
        ['A durva közelítés és a referencia eltérése T-ben, ezen az egy trajektórián:', String.raw`|X_n(T) - X(T)| = |${F(Y[n], 4)} - ${F(X[M], 4)}| = ${F(Math.abs(Y[n] - X[M]), 5)}`],
        [`Az erős hiba 200 trajektórián átlagolva \\(n = ${n}\\) mellett ${n4(err[k])}; a jobb ábrán a log₂ hiba egyenesének meredeksége a rend becslése: ${n2(-slope)}.`, String.raw`\mathbb{E}|X_n(T) - X(T)| \approx C\cdot n^{-\gamma}, \qquad \hat{\gamma} = ${F(-slope, 2)}`],
        ['Elmélet: Lipschitz-együtthatóknál az Euler–Maruyama erős rendje 1/2, mert a lépésenkénti hibát a \\(\\tfrac{1}{2}\\sigma\\sigma\'((\\Delta w)^2 - \\Delta t)\\) tag uralja (ezt korrigálja a Milstein-séma). Additív zajnál (Ornstein–Uhlenbeck) \\(\\sigma\' = 0\\), ezért a rend 1. A CIR-modell \\(\\sqrt{X}\\) együtthatója nem Lipschitz a 0-nál, ott a konvergencia lassabb is lehet, és a negatív értékeket le kell vágni (\\(X^+\\)). A mért meredekség az 1/2-nél jobb is lehet, ha a \\(\\sigma\\sigma\'\\) tag kicsi (kis σ, vagy X távol marad a 0-tól): ilyenkor az 1/2-es rendű hibatag csak nagyon finom lépésköznél kezd dominálni.', null],
      ]);
    }
    upd();
  }

  KT.topics['pfm/wiener'] = {
    glossary: {
      defs: {
        w: ['w(t)', 'Standard Wiener-folyamat (Brown-mozgás): w(0) = 0, független N(0, t − s) növekmények, folytonos trajektóriák.'],
        B: ['B(t)', 'Brown-mozgás σ² diffúziós együtthatóval.'],
        dw: ['dw', 'A Wiener-folyamat „infinitezimális” növekménye; csak integrál alatt értelmes, (dw)² = dt.'],
        dt: ['dt, Δt', 'Időlépés.'], Dw: ['Δwᵢ', 'A Wiener-folyamat növekménye az i-edik szakaszon: w(tᵢ) − w(tᵢ₋₁) ~ N(0, h).'],
        qv: ['[X](t)', 'Kvadratikus variáció: a növekmények négyzetösszegének határértéke. Wiener-folyamatra t; [X₁, X₂] a kvadratikus kovariáció.'],
        Ft: ['𝓕ₜ', 'Filtráció: a t-ig elérhető információ.'], MT: ['𝓜_T', 'Adaptált folyamatok, amelyekre 𝔼∫₀ᵀ f² dt < ∞; rájuk az integrál martingál és izometria.'],
        PT: ['𝓟_T', 'Adaptált folyamatok, amelyekre ∫₀ᵀ f² dt < ∞ 1 valószínűséggel; rájuk az integrál csak lokális martingál.'],
        e: ['e(t, ω)', 'Elemi folyamat: szakaszonként állandó, az értéke a szakasz elején ismert.'], al: ['αᵢ', 'Az elemi folyamat értéke az i-edik szakaszon; 𝓕(tᵢ₋₁)-mérhető.'],
        chi: ['χ', 'Indikátorfüggvény: 1 a halmazon, 0 azon kívül.'], IT: ['I_T(e)', 'Az elemi folyamat Itô-integrálja: Σ αᵢ Δwᵢ.'],
        tau: ['τᵢ', 'A közelítő összeg osztópontja az i-edik szakaszon: (1 − a)tᵢ₋₁ + a·tᵢ.'], Sn: ['S_n^(a)', 'Riemann–Stieltjes-típusú közelítő összeg a osztópont-aránnyal.'],
        f: ['f, fₜ, fₓ, fₓₓ', 'A függvény, és parciális deriváltjai idő, illetve x szerint (fₓₓ: második derivált).'],
        a: ['a(t), a(t, X)', 'Sodrás (drift): a dt-s együttható.'], sig: ['σ', 'Diffúziós együttható, a dw-s tag szorzója; részvényárnál volatilitás.'],
        mu: ['μ', 'A geometriai Brown-mozgás sodrása (várható hozamráta).'], X: ['X(t)', 'Itô-folyamat vagy SDE-megoldás.'], S: ['S(t), S₀', 'Részvényár.'],
        rho: ['ρ', 'A két Wiener-folyamat korrelációja: dw₁dw₂ = ρ dt.'], kap: ['κ', 'Visszahúzási sebesség az Ornstein–Uhlenbeck-folyamatban.'], th: ['θ', 'Hosszú távú szint (OU), illetve az exponenciális martingál paramétere.'],
        xi: ['ξ', 'Kezdeti érték: X(0) = ξ.'], E: ['𝔼', 'Várható érték.'], D2: ['𝔻²', 'Szórásnégyzet.'], N01: ['𝒩(m, s²)', 'Normális eloszlás.'], Phi: ['Φ', 'Standard normális eloszlásfüggvény.'],
        T: ['T', 'Időtáv (az integrálás felső határa).'], h: ['h', 'Lépésköz: T/n.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])w(?:_[12])?(?:\([^()]*\))?(?![A-Za-z])`, 'w'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|s)\)`, 'B'], [String.raw`dw(?:_[12])?(?:\((?:t|s)\))?`, 'dw'],
        [String.raw`\\Delta w(?:_i)?`, 'Dw'], [String.raw`\\Delta t(?:_i)?`, 'dt'], [String.raw`\[X(?:_1,\s*X_2|_i,\s*X_j)?\](?:\(t\))?|\[w_1,\s*w_2\]\(t\)`, 'qv'],
        [String.raw`\\mathcal\{F\}_(?:t|s|\{t_\{i-1\}\})`, 'Ft'], [String.raw`\\mathcal\{M\}_T`, 'MT'], [String.raw`\\mathcal\{P\}_T`, 'PT'],
        [String.raw`(?<![A-Za-z\\{_])e\(t(?:,\s*\\omega)?\)`, 'e'], [String.raw`\\alpha_i`, 'al'], [String.raw`\\chi(?:_\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})?`, 'chi'], [String.raw`I_T\(e\)`, 'IT'],
        [String.raw`\\tau_i`, 'tau'], [String.raw`S_n\^\{\(a\)\}`, 'Sn'], [String.raw`f_\{xx\}|f_\{x_ix_j\}|f_\{x_i\}|f_\{tx\}|f_\{tt\}|f_t|f_x|f''|f'(?!')`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])a\(t(?:,\s*(?:X\(t\)|X|x|y))?\)`, 'a'], [String.raw`\\sigma(?:_[12ij])?(?:\(t(?:,\s*(?:X\(t\)|X\(s\)|X|x|y))?\)|\(s,\s*X(?:\(s\))?\))?(?![A-Za-z])`, 'sig'],
        [String.raw`\\mu(?![A-Za-z])`, 'mu'], [String.raw`(?<![A-Za-z\\{_])X(?:_[12i]|_\{i\+1\})?\((?:t|s|0)\)`, 'X'], [String.raw`(?<![A-Za-z\\{_])S_0|(?<![A-Za-z\\{_])S\((?:t|T|t_i|t_\{i-1\})\)`, 'S'],
        [String.raw`\\rho(?:_\{ij\})?`, 'rho'], [String.raw`\\kappa`, 'kap'], [String.raw`\\theta`, 'th'], [String.raw`\\xi`, 'xi'],
        [String.raw`\\mathbb\{E\}`, 'E'], [String.raw`\\mathbb\{D\}\^2`, 'D2'], [String.raw`\\mathcal\{N\}`, 'N01'], [String.raw`\\Phi`, 'Phi'],
      ],
      terms: [
        ['Brown-mozgás', 'Brown-mozgás', 'Folytonos, független és stacionárius normális növekményű folyamat; a Wiener-folyamattal azonos (Lévy).'],
        ['Wiener-folyamat', 'Wiener-folyamat', 'Folytonos, négyzetesen integrálható martingál, w(0) = 0, feltételes szórásnégyzete t − s.'],
        ['trajektória', 'Trajektória', 'A folyamat egy realizációja, az idő függvényeként.'], ['filtráció', 'Filtráció', 'Bővülő információ-család: 𝓕ₛ ⊆ 𝓕ₜ, ha s ≤ t.'],
        ['adaptált', 'Adaptált folyamat', 'Értéke a t-ig elérhető információból meghatározható.'], ['lokális martingál', 'Lokális martingál', 'Megállási idők sorozatáig megállítva martingál; maga nem feltétlenül az.'],
        ['kvadratikus variáció', 'Kvadratikus variáció', 'A növekmények négyzetösszegének határértéke: Wiener-folyamatra t.'], ['teljes variáció', 'Teljes variáció', 'Σ|Δf| szuprémuma: a grafikon függőleges úthossza.'],
        ['korlátos változású', 'Korlátos változású függvény', 'Véges a teljes variációja; minden sima függvény ilyen, a Wiener-folyamat nem.'],
        ['Riemann–Stieltjes', 'Riemann–Stieltjes-integrál', 'Σ f(τᵢ)Δgᵢ határértéke; korlátos változású g kell hozzá.'], ['Stratonovich', 'Stratonovich-integrál', 'Felezőpontos közelítő összegekkel képzett integrál; a klasszikus láncszabályt követi, de nem martingál.'],
        ['Itô-integrál', 'Itô-integrál', 'Bal végpontos közelítő összegek L²-határértéke: martingál, izometria.'], ['izometria', 'Itô-izometria', '𝔼(∫f dw)² = 𝔼∫f² dt.'],
        ['elemi folyamat', 'Elemi folyamat', 'Szakaszonként állandó, a szakasz elején ismert értékű folyamat.'], ['Itô-formula', 'Itô-formula', 'A sztochasztikus láncszabály: df = f′dX + ½f″d[X].'],
        ['Itô-folyamat', 'Itô-folyamat', 'dX = a dt + σ dw alakú folyamat.'], ['sztochasztikus differenciálegyenlet', 'Sztochasztikus differenciálegyenlet (SDE)', 'dX = a(t, X)dt + σ(t, X)dw, integrálegyenletként értelmezve.'],
        ['erős megoldás', 'Erős megoldás', 'Adott Wiener-folyamathoz trajektóriánként kielégített, adaptált, folytonos megoldás.'], ['Lipschitz', 'Lipschitz-feltétel', '|g(x) − g(y)| ≤ c|x − y|.'],
        ['lineáris növekedés', 'Lineáris növekedési feltétel', '|a| + |σ| ≤ K(1 + |x|²)^{1/2}: kizárja a véges idejű felrobbanást.'], ['geometriai Brown-mozgás', 'Geometriai Brown-mozgás', 'dS = μS dt + σS dw; megoldása S₀e^{(μ − σ²/2)t + σw}.'],
        ['Euler–Maruyama', 'Euler–Maruyama-séma', 'Xᵢ₊₁ = Xᵢ + a(Xᵢ)Δt + σ(Xᵢ)Δwᵢ; erős rendje 1/2.'], ['Milstein', 'Milstein-séma', 'Az Euler–Maruyama-séma kiegészítve a ½σσ′((Δw)² − Δt) taggal; erős rendje 1.'],
        ['önhasonló', 'Önhasonlóság', 'w(ct)/√c ismét Wiener-folyamat.'], ['hővezetési egyenlet', 'Hővezetési (diffúziós) egyenlet', '∂p/∂t = ½ ∂²p/∂x²; megoldása a Brown-mozgás sűrűsége.'],
        ['modifikáció', 'Modifikáció', 'Minden t-re 1 valószínűséggel egyező folyamat.'], ['iterált logaritmus', 'Iterált logaritmus tétele', 'limsup w(t)/√(2t log log t) = 1.'],
        ['tükrözési elv', 'Tükrözési elv', 'P(max w ≥ a) = 2P(w(T) ≥ a).'], ['Ornstein–Uhlenbeck', 'Ornstein–Uhlenbeck-folyamat', 'dX = κ(θ − X)dt + σ dw: átlaghoz visszahúzó (Vasicek).'],
        ['volatilitási veszteség', 'Volatilitási veszteség', 'A medián hozama μ − σ²/2, kisebb a várható μ-nél.'], ['exponenciális martingál', 'Exponenciális martingál', 'e^{θw − θ²t/2}: dt-s tag nélküli Itô-differenciál.'],
        ['szorzótábla', 'Itô-féle szorzótábla', 'dt·dt = dt·dw = 0, dw·dw = dt, dw₁dw₂ = ρdt.'], ['erős rend', 'Erős rend', 'γ, ha 𝔼|X_n(T) − X(T)| ≤ C·n^(−γ).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizWalk(c.querySelector('#viz-walk')); vizQV(c.querySelector('#viz-qv')); vizRS(c.querySelector('#viz-rs'));
      vizIto(c.querySelector('#viz-ito')); vizGBM(c.querySelector('#viz-gbm')); vizEM(c.querySelector('#viz-em'));
      wireJumps(c);
    },
  };
})();
