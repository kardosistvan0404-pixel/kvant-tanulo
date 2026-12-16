/* PFM · 9. fejezet: optimális megállás, öröklejáratú amerikai és orosz opció, Merton-féle sztochasztikus kontroll.
   A témakörök a tételsorból (Steve_extra/Tételsor.docx) származnak: általános optimális megállási problémák, öröklejáratú
   amerikai opció, öröklejáratú orosz opció, Merton-féle sztochasztikus kontroll. A jegyzet ezeket nem tárgyalja; a kifejtés
   a standard szakirodalmat követi (Merton 1969, 1971, 1973; McKean 1965; Shepp–Shiryaev 1993; Duffie–Harrison 1993;
   Peskir–Shiryaev: Optimal Stopping and Free-Boundary Problems; Øksendal: Stochastic Differential Equations).
   A példák, számok és ábrák sajátok. A diszkrét idejű optimális megállást (Snell-burkoló) a 3. fejezet tárgyalja. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));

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

  // ---------- zárt képletek ----------
  // ½σ²β(β−1) + (r−q)β − r = 0 gyökei
  function perpRoots(sig, r, q) { const a = sig * sig / 2, b = r - q - a, d = Math.sqrt(b * b + 4 * a * r); return { bp: (-b + d) / (2 * a), bm: (-b - d) / (2 * a) }; }
  // orosz opció: ½σ²β(β−1) − (r−q)β − q = 0 gyökei, ψ*, A, B
  function russian(sig, r, q) {
    const a = sig * sig / 2, b = -(a + r - q), c = -q, d = Math.sqrt(b * b - 4 * a * c), g1 = (-b + d) / (2 * a), g2 = (-b - d) / (2 * a);
    const ratio = g1 * (1 - g2) / (g2 * (1 - g1)), ps = Math.pow(ratio, 1 / (g1 - g2));
    const A = ps / (g1 * (Math.pow(ps, g1) - Math.pow(ps, g2))), B = -A * g1 / g2;
    return { g1, g2, ratio, ps, A, B, v: x => (x >= ps ? x : A * Math.pow(x, g1) + B * Math.pow(x, g2)) };
  }
  // Merton: π*, ν, bizonyossági egyenértékű hozam
  function merton(mu, sig, r, gam, rho) {
    const th = (mu - r) / sig, pi = th / (gam * sig), ce = r + th * th / (2 * gam), nu = (rho - (1 - gam) * ce) / gam;
    return { th, pi, ce, nu };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    perput: { type: 'cf', n: 4, w: 860, rowH: 110, left: 240, right: 90, ticks: ['0', '…', 'τ: S először ≤ 71,43', '…', '∞'],
      rows: [{ name: 'Put vevője', sub: 'öröklejáratú amerikai put, K = 100', flows: [{ t: 0, v: -12.32, text: '−12,32 prémium' }, { t: 2, v: 28.57, text: '+28,57 = 100 − 71,43' }] },
        { name: 'Put eladója', sub: 'fedez (rövid delta)', flows: [{ t: 0, v: 12.32, text: '+12,32' }, { t: 2, v: -28.57, text: '−28,57' }] }],
      caption: 'Öröklejáratú amerikai eladási opció (S₀ = 100, K = 100, σ = 20%, r = 5%, osztalék nincs). Nincs lejárat: a vevő akkor hív le, amikor az árfolyam először eléri az S* = 71,43 küszöböt; ekkor átadja a 71,43-at érő részvényt, és 100-at kap. A τ lehívási időpont véletlen, és 39,6% valószínűséggel soha nem jön el (az árfolyam pozitív sodrása miatt), ekkor az opció egyszerűen sosem fizet. Tőzsdén ilyen termék nincs; a gyakorlatban a nagyon hosszú lejáratú warrantok, a visszahívható örökkötvények (a kibocsátó amerikai vételi opciója) és a reálopciók (egy beruházás elhalasztásának joga) viselkednek így.' },
    rus: { type: 'cf', n: 4, w: 860, rowH: 110, left: 240, right: 100, ticks: ['0 (S = M = 100)', '…', 't₁: csúcs, M = 130', '…', 'τ: S ≤ 130/1,5156 = 85,77'],
      rows: [{ name: 'Orosz opció vevője', sub: 'lejárat nélkül, fizet: M(τ)', flows: [{ t: 0, v: -124.05, text: '−124,05 prémium' }, { t: 4, v: 130, text: '+130,00 = M(τ)' }] },
        { name: 'Orosz opció eladója', sub: 'fedez', flows: [{ t: 0, v: 124.05, text: '+124,05' }, { t: 4, v: -130, text: '−130,00' }] }],
      caption: 'Öröklejáratú orosz opció (S₀ = M₀ = 100, σ = 20%, r = 5%, osztalékhozam q = 4%). A tulajdonos bármikor lehívhatja, és ekkor az árfolyam addigi maximumát kapja készpénzben (egy megadott kezdeti M₀ szint is számít). Közben nincs pénzmozgás. A példaúton a csúcs t₁-ben 130 volt; a vevő akkor hív le, amikor az árfolyam a csúcs 1/1,5156 ≈ 66%-ára, 85,77-re esik. Ezért „csökkentett megbánás” (reduced regret): a vevő utólag a legjobb árat kapja, csak azt kell eldöntenie, mikor hagyja abba a várakozást.' },
    merton: { w: 960, h: 300, aria: 'Merton-portfólió: a vagyon felosztása részvény és betét között, és a folyamatos fogyasztás',
      nodes: { B: party(110, 70, 'Bank', 'betét, r = 3%', 'bank', 160), I: party(470, 70, 'Befektető', 'X = 100, γ = 2', 'me', 180), R: party(840, 70, 'Részvénypiac', 'μ = 8%, σ = 20%', 'mkt', 200), C: party(470, 235, 'Fogyasztás', 'a háztartás kiadásai', 'cp', 210) },
      edges: [{ from: 'I', to: 'B', label: '37,5 betét', color: 'c1', lane: -1 }, { from: 'B', to: 'I', label: 'kamat r·37,5', color: 'c3', lane: -1 },
        { from: 'I', to: 'R', label: '62,5 részvény (π*)', color: 'c1', lane: -1 }, { from: 'R', to: 'I', label: 'hozam, kockázat', color: 'c3', lane: -1 },
        { from: 'I', to: 'C', label: 'c* = 4,28 / év (ν = 4,28%)', color: 'c4' }],
      caption: 'A Merton-probléma megoldása egy befektetőre (relatív kockázatkerülés γ = 2, türelmetlenség ρ = 4%). A vagyon állandó 62,5%-át tartja részvényben, a maradékot betétben, és vagyona 4,28%-át fogyasztja el évente. Ha a részvény árfolyama emelkedik, a részvény aránya 62,5% fölé nő: ekkor részvényt ad el és betétet vesz (átsúlyoz); eséskor fordítva. A fogyasztás a vagyonnal együtt ingadozik, mindig annak 4,28%-a.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 9. fejezet</p>
  <h1>Optimális megállás, öröklejáratú opciók és a Merton-probléma</h1>
  <p class="hero-lead">Mikor érdemes lehívni egy lejárat nélküli opciót? Mikor álljunk meg egy véletlen sorozatban, hogy a legjobbat kapjuk? Mennyit fektessünk részvénybe, és mennyit fogyasszunk el a vagyonunkból? Mindhárom ugyanannak a gondolatnak a változata: egy értékfüggvényt keresünk, amely minden állapotban megmondja, mennyit ér a feladat optimális viselkedés mellett, és ebből olvassuk ki a döntési szabályt. Lejárat nélkül az idő kiesik a feladatból, és a parciális differenciálegyenletből közönséges lesz: zárt képleteket kapunk.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{V(x) = \sup_{\tau}\mathbb{E}_x\big[e^{-r\tau}g(X_\tau)\big]} \qquad \htmlClass{c-prem}{\max\big(\mathcal{L}V - rV,\ g - V\big) = 0} \qquad \pi^* = \frac{\mu - r}{\gamma\sigma^2}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>optimális megállás: a legjobb megállási idő értéke</span><span><i class="c-prem-bg"></i>variációs egyenlőtlenség: vagy várunk, vagy megállunk</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-megallas"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 44 L20 36 L30 40 L42 26 L54 32 L66 18" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M66 18 L78 28 L90 22 L104 36" stroke="currentColor" stroke-width="2" fill="none" opacity=".2" stroke-dasharray="3 3"/><circle cx="66" cy="18" r="5" fill="var(--hero-accent)"/><path d="M66 6 V58" stroke="var(--hero-accent)" stroke-dasharray="3 3"/></svg><b>1. Optimális megállás</b><span>értékfüggvény, szabad határ</span></a></li>
    <li><a href="#c-amerikai"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 8 L60 58 L112 58" stroke="currentColor" stroke-width="2" fill="none" opacity=".45"/><path d="M8 8 L40 40 C 55 54, 80 57, 112 58" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="40" cy="40" r="4" fill="var(--hero-accent)"/></svg><b>2. Öröklejáratú opció</b><span>S* küszöb, sima illesztés</span></a></li>
    <li><a href="#c-orosz"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L22 40 L34 44 L48 22 L60 30 L72 14 L84 30 L96 40 L106 46" stroke="currentColor" stroke-width="2" fill="none" opacity=".55"/><path d="M8 50 L22 40 L34 40 L48 22 L60 22 L72 14 L112 14" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Orosz opció</b><span>a csúcsot fizeti</span></a></li>
    <li><a href="#c-merton"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 Q 60 -10, 110 50" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><circle cx="58" cy="23" r="5" fill="var(--hero-accent)"/><path d="M58 23 V60" stroke="currentColor" stroke-dasharray="3 3" opacity=".5"/></svg><b>4. Merton-probléma</b><span>HJB, π* és fogyasztás</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-megallas">Optimális megállás</a><a href="#c-amerikai">Öröklejáratú amerikai opció</a><a href="#c-orosz">Orosz opció</a><a href="#c-merton">Merton-probléma</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A diszkrét idejű optimális megállást (Snell-burkoló, véges lejáratú amerikai opció) a <a href="#/pfm/amerikai">3. fejezet</a>, az Itô-formulát a <a href="#/pfm/wiener">6. fejezet</a>, a mértékcserét a <a href="#/pfm/girszanov">7. fejezet</a> tárgyalja.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Megállási idő</b><i>stopping time</i><p>Olyan véletlen τ időpont, amelyről minden t-ben eldönthető, hogy $\tau \le t$ teljesül-e, csak az addigi információ alapján. „Akkor adom el, amikor az ár először 120 fölé megy” megállási idő; „akkor adom el, amikor az ár a csúcson van” nem az, mert ehhez a jövőt kellene ismerni.</p></div>
  <div><b>Optimális megállás</b><i>optimal stopping</i><p>Annak a megállási időnek a keresése, amely a $g(X_\tau)$ jutalom (diszkontált) várható értékét maximalizálja. Az amerikai opció lehívása, egy ház eladása vagy egy beruházás elindítása mind ilyen döntés.</p></div>
  <div><b>Értékfüggvény</b><i>value function</i><p>$V(x)$: a feladat értéke, ha most x állapotban vagyunk és innentől optimálisan döntünk. Az optimális szabályt ebből olvassuk ki: ott állunk meg, ahol az érték egyenlő az azonnali jutalommal.</p></div>
  <div><b>Snell-burkoló</b><i>Snell envelope</i><p>A diszkontált jutalomfolyamatot felülről határoló legkisebb szupermartingál. Diszkrét időben visszafelé rekurzióval kapjuk: $U_n = \max(g_n, \mathbb{E}[U_{n+1}\mid\mathcal{F}_n])$ (3. fejezet). Az értékfüggvény ennek folytonos idejű megfelelője.</p></div>
  <div><b>Folytatási és megállási tartomány</b><i>continuation, stopping region</i><p>A $\mathcal{C} = \{x: V(x) \gt g(x)\}$ halmazon érdemes várni, a $\mathcal{D} = \{x: V(x) = g(x)\}$ halmazon meg kell állni. Az optimális megállási idő az első belépés $\mathcal{D}$-be.</p></div>
  <div><b>Szabad határ</b><i>free boundary</i><p>A két tartomány határa (például az amerikai put $S^*$ lehívási küszöbe). „Szabad”, mert nem adott előre: a megoldás részeként kell meghatározni, a differenciálegyenlettel együtt.</p></div>
  <div><b>Sima illesztés</b><i>smooth fit, smooth pasting</i><p>Az optimális határon nemcsak az érték, hanem a derivált is egyezik: $V'(S^*) = g'(S^*)$. Ez az a plusz feltétel, amely a szabad határt meghatározza; nem optimális küszöbnél az értékfüggvénynek törése van.</p></div>
  <div><b>Öröklejáratú opció</b><i>perpetual option</i><p>Lejárat nélküli opció: bármikor lehívható, a jog sosem évül el. Mivel a hátralévő idő mindig végtelen, az ár nem függ az időtől, csak az árfolyamtól; ezért van zárt képlete.</p></div>
  <div><b>Orosz opció</b><i>Russian option</i><p>Lejárat nélküli amerikai típusú opció, amely lehíváskor az árfolyam addigi maximumát fizeti (Shepp és Shiryaev, 1993). Egy visszatekintő (lookback) opció amerikai, öröklejáratú változata.</p></div>
  <div><b>Sztochasztikus kontroll</b><i>stochastic control</i><p>Optimális megállás általánosítása: nemcsak azt döntjük el, mikor állunk meg, hanem folyamatosan egy irányító változót (portfólió-arányt, fogyasztást) is választunk, amely a véletlen folyamat dinamikáját befolyásolja.</p></div>
  <div><b>Hamilton–Jacobi–Bellman-egyenlet</b><i>HJB equation</i><p>A dinamikus programozás elvéből levezetett parciális (lejárat nélkül közönséges) differenciálegyenlet az értékfüggvényre, amelyben az irányítás szerinti maximum szerepel. A maximumhelyből olvasható ki az optimális irányítás.</p></div>
  <div><b>Hasznosságfüggvény, CRRA</b><i>utility, constant relative risk aversion</i><p>$U(c) = \frac{c^{1-\gamma}}{1 - \gamma}$ ($\gamma = 1$-nél $\log c$). A γ a relatív kockázatkerülés: azt méri, mennyire fáj a fogyasztás vagy a vagyon arányos ingadozása. A „CRRA” azt jelenti, hogy ez az arány a vagyon szintjétől független.</p></div>
  <div><b>Bizonyossági egyenérték</b><i>certainty equivalent</i><p>Az a biztos összeg (vagy biztos hozam), amely ugyanakkora hasznosságot ad, mint a kockázatos kimenet. Kockázatkerülőnél kisebb a várható értéknél; a különbség a kockázati prémium, amelyet a befektető a kockázatért cserébe megkövetel.</p></div>
  <div><b>Numeraire-csere</b><i>change of numeraire</i><p>Az árakat nem a bankszámlához, hanem egy másik pozitív árfolyamhoz (például magához a részvényhez) mérjük, és ehhez a mértéket is átváltjuk (Girszanov). Az orosz opciónál ezzel lesz kétdimenziós feladatból egydimenziós.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az optimális megállás a második világháború alatti szekvenciális statisztikából nőtt ki: Abraham Wald azt vizsgálta, mikor lehet egy mintavételt abbahagyni, mert már elég az adat a döntéshez. J. Laurie Snell 1952-ben írta le a róla elnevezett burkolót, Richard Bellman 1957-ben a dinamikus programozást. A titkárnőprobléma Martin Gardner 1960-as Scientific American-rovatával lett közismert („Googol-játék”); a $1/e$-szabályt Dennis Lindley (1961) és Jevgenyij Dinkin (1963) bizonyította.</p>
<p>A pénzügyben Paul Samuelson 1965-ös warrant-cikke tette fel a kérdést, mennyit ér egy nagyon hosszú lejáratú vételi jog; a függelékben Henry McKean oldotta meg az öröklejáratú amerikai opciót szabadhatár-feladatként. Robert Merton 1973-ban adta meg az öröklejáratú amerikai put zárt képletét, és megmutatta, hogy osztalékot nem fizető részvényre a vételi opciót sosem érdemes korán lehívni. Lawrence Shepp és Albert Shiryaev 1993-ban vezette be az orosz opciót („csökkentett megbánás”), Darrell Duffie és Michael Harrison ugyanabban az évben az arbitrázsmentes árát. A beruházási döntéseket öröklejáratú opcióként Robert McDonald és Daniel Siegel (1986), majd Avinash Dixit és Robert Pindyck (1994) írta le: ez a reálopciók elmélete.</p>
<p>A portfólió-választást Harry Markowitz (1952) egyetlen időszakra oldotta meg. Merton 1969-ben és 1971-ben folytonos időben, egész életre szóló fogyasztással együtt fogalmazta meg, és a Bellman-elv folytonos idejű változatával (a HJB-egyenlettel) zárt megoldást adott CRRA-hasznosságra. Samuelson ugyanekkor (1969) diszkrét időben jutott ugyanarra az eredményre: a kockázatos arány nem függ a vagyontól és a befektetési horizonttól.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Várni is ér valamit</strong><p>A lehívás egy jog feladása: amíg várunk, megmarad a lehetőség, hogy később jobb legyen. Az optimális szabály ott áll meg, ahol a várakozás értéke (az időérték) eltűnik: $V = g$.</p></div>
  <div class="tile t2"><strong>Lejárat nélkül az idő kiesik</strong><p>Végtelen horizonton a feladat minden pillanatban ugyanaz, csak az állapot más. Ezért a Black–Scholes-féle parciális egyenletből közönséges differenciálegyenlet lesz, $S^\beta$ alakú megoldásokkal.</p></div>
  <div class="tile t3"><strong>Az optimum sima</strong><p>Az optimális küszöbön az értékfüggvény simán simul a kifizetéshez. Ez nem külön feltevés, hanem az optimalitás következménye: ha törés lenne, a küszöb eltolásával nyerni lehetne.</p></div>
</div>

<details class="derive"><summary>Levezetés: miért a variációs egyenlőtlenség írja le az optimális megállást?</summary>
<p><b>1. A feladat.</b> Legyen $X$ egy diffúzió, $dX = b(X)\,dt + s(X)\,dw$, a generátora $\mathcal{L}V = bV' + \tfrac{1}{2}s^2V''$. Keressük $V(x) = \sup_\tau\mathbb{E}_x[e^{-r\tau}g(X_\tau)]$-t.</p>
<p><b>2. Megállni mindig lehet.</b> A $\tau = 0$ választás $g(x)$-et ad, tehát $V \ge g$ mindenütt.</p>
<p><b>3. Várni is mindig lehet.</b> Ha egy rövid h ideig biztosan várunk, utána optimálisan döntünk, legfeljebb V-t kapjuk (dinamikus programozás elve): $V(x) \ge \mathbb{E}_x[e^{-rh}V(X_h)]$. Az Itô-formulával $\mathbb{E}_x[e^{-rh}V(X_h)] = V(x) + h(\mathcal{L}V - rV)(x) + o(h)$, így $\mathcal{L}V - rV \le 0$. Más szóval $e^{-rt}V(X_t)$ szupermartingál: átlagosan nem nő.</p>
<p><b>4. Ahol nem állunk meg, ott egyenlőség van.</b> A folytatási tartományban az optimális stratégia egy ideig vár, és ekkor a fenti egyenlőtlenség egyenlőséggel teljesül: $\mathcal{L}V - rV = 0$, vagyis $e^{-rt}V(X_t)$ ott martingál. A megállási tartományban $V = g$.</p>
<p><b>5. Összefoglalva</b> (lineáris komplementaritási feladat):</p>
$$V \ge g, \qquad \mathcal{L}V - rV \le 0, \qquad (V - g)(\mathcal{L}V - rV) = 0 \quad\Longleftrightarrow\quad \max\big(\mathcal{L}V - rV,\ g - V\big) = 0$$
<p><b>6. Verifikáció.</b> Fordítva: ha egy elég sima ($C^1$, és a határon kívül $C^2$) függvény kielégíti ezt a három feltételt, akkor egyenlő az értékfüggvénnyel, és $\tau^* = \inf\{t: V(X_t) = g(X_t)\}$ optimális. A bizonyítás: az Itô-formula és a szupermartingál-tulajdonság miatt minden τ-ra $\mathbb{E}[e^{-r\tau}g(X_\tau)] \le \mathbb{E}[e^{-r\tau}V(X_\tau)] \le V(x)$, $\tau^*$-ra pedig mindkét helyen egyenlőség van. A $C^1$-feltétel a határon éppen a sima illesztés.</p>
</details>

<h3>A modellek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az árfolyam geometriai Brown-mozgás állandó σ volatilitással, r kamatlábbal és q osztalékhozammal.</b> Ettől lesz a feladat időben homogén és az árfolyam szintjében skálázható: az értékfüggvény $S^\beta$ hatványok kombinációja. Időben változó paraméterekkel az idő visszakerül a feladatba, és nincs zárt képlet.</p>
<p><b>2. A horizont végtelen (nincs lejárat).</b> Csak így tűnik el az idő mint állapotváltozó. Véges lejáratú amerikai putra a lehívási határ időfüggő, $S^*(t)$, és csak numerikusan (rács, fa, Longstaff–Schwartz) számolható.</p>
<p><b>3. Az árazás a kockázatsemleges mérték szerint történik, a piac teljes és súrlódásmentes.</b> Az opció ára akkor egyenlő a diszkontált várható kifizetés legnagyobb értékével, ha az eladó dinamikus fedezéssel replikálni tudja a kifizetést (7. fejezet). Tranzakciós költséggel a fedezés drága, és az ár egy sávban mozog.</p>
<p><b>4. A tulajdonos racionális, és csak az opció értékét maximalizálja.</b> A szabad határ ezen alapul. A valóságban az opciókat (például a munkavállalói részvényopciókat) sokszor korábban hívják le, mert a tulajdonos nem tudja eladni vagy fedezni őket; ekkor a modell felülbecsüli az értéküket.</p>
<p><b>5. A jutalom és a dinamika elég sima, a diszkontálás elég erős.</b> A sima illesztés diffúziókra és sima kifizetésre érvényes; ugró folyamatoknál (Lévy-modellek) a derivált nem feltétlenül illeszkedik. Ha a diszkontálás gyenge (orosz opciónál q = 0), az érték végtelen lehet: mindig megéri még várni.</p>
<p><b>6. A Merton-modellben a befektető CRRA-hasznosságú, és a végtelen időtávon várható diszkontált hasznosságát maximalizálja.</b> A CRRA miatt az optimális arány a vagyontól független, ez adja a zárt megoldást. Más hasznosságnál (például ha van egy létminimum alatti fogyasztási szint) az arány a vagyonnal változik.</p>
<p><b>7. A Merton-modellben folyamatosan és költség nélkül lehet átsúlyozni, és nincs hitelkorlát.</b> Az állandó π* arányhoz minden árváltozás után kereskedni kell. A gyakorlatban ez időszakos átsúlyozás egy sávon belül; tiltott hitelfelvételnél (π ≤ 1) a nagy Sharpe-arányú, kis kockázatkerülésű befektető optimuma a korlátra esik.</p>
<p><b>8. A paraméterek (μ, σ, ρ, γ) ismertek és állandók.</b> A legnagyobb gyakorlati gond: a μ várható hozam becslése nagyon pontatlan, és a π* arány lineárisan függ tőle. Paraméterbizonytalanság mellett az optimális arány kisebb, és a tanulás (a μ menet közbeni becslése) is a feladat része lesz.</p>
</div>
</section>

<section class="sec" id="c-megallas">
<h2><span class="num">1</span>Általános optimális megállási problémák</h2>
<p>Egy optimális megállási feladat három összetevőből áll: egy véletlen folyamatból ($X_t$, például az árfolyam), egy jutalomfüggvényből ($g$, például $(K - S)^+$) és egy diszkonttényezőből (r). A döntéshozó minden pillanatban csak az eddigieket látja, és ez alapján dönti el, hogy most megáll és felveszi a jutalmat, vagy tovább vár. Diszkrét időben a megoldás a 3. fejezet visszafelé rekurziója; folytonos időben ugyanez a gondolat a lenti variációs egyenlőtlenségre vezet.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Értékfüggvény</span>$$V(x) = \sup_{\tau}\mathbb{E}_x\big[e^{-r\tau}g(X_\tau)\big]$$<p>A szuprémum az összes megállási időn fut (a $\tau = \infty$, „soha nem állunk meg” is megengedett, ekkor a jutalom 0).</p></div>
  <div class="fcard"><span class="flabel">Tartományok</span>$$\mathcal{C} = \{V \gt g\}, \qquad \mathcal{D} = \{V = g\}, \qquad \tau^* = \inf\{t: X_t \in \mathcal{D}\}$$<p>Az optimális szabály: az első alkalommal állunk meg, amikor a folyamat belép a megállási tartományba.</p></div>
  <div class="fcard"><span class="flabel">Szabadhatár-feladat</span>$$\mathcal{L}V = rV \text{ a } \mathcal{C}\text{-ben}, \qquad V = g,\ V' = g' \text{ a határon}$$<p>A határon két feltétel van (érték és derivált), mert a határ helye is ismeretlen: ez határozza meg.</p></div>
  <div class="fcard"><span class="flabel">Szupermartingál-jellemzés</span>$$e^{-rt}V(X_t) \text{ szupermartingál}, \quad \text{martingál } t \le \tau^*\text{-ig}$$<p>Az értékfüggvény a jutalom feletti legkisebb ilyen függvény: a Snell-burkoló folytonos idejű változata.</p></div>
</div>
<p>Egy egyszerű, de tanulságos diszkrét példa a <b>titkárnőprobléma</b>. n jelölt jelentkezik egy állásra véletlen sorrendben. Mindegyik után csak azt tudjuk, hogy jobb-e az eddigi összesnél, és azonnal dönteni kell; akit elutasítottunk, nem hívhatjuk vissza. Csak akkor nyerünk, ha a legjobbat választjuk. Az optimális szabály küszöbszabály: az első k jelöltet csak megnézzük, utána az első olyat választjuk, aki mindenkinél jobb, akit addig láttunk. Itt a „megállási tartomány” az a helyzet, hogy a mostani jelölt relatív legjobb, és már túl vagyunk a k-adik jelölten.</p>
<details class="derive"><summary>Levezetés: a titkárnőprobléma 1/e szabálya</summary>
<p><b>1. Mikor nyerünk?</b> A k-küszöbű szabály a legjobb jelöltet pontosan akkor választja, ha a legjobb az i-edik helyen van ($i \gt k$), és az első $i - 1$ jelölt közül a legjobb az első k között van (különben előbb állnánk meg egy rosszabbnál). Az első valószínűsége $1/n$, a másodiké $k/(i-1)$.</p>
$$P(k) = \sum_{i=k+1}^{n}\frac{1}{n}\cdot\frac{k}{i - 1} = \frac{k}{n}\sum_{i=k+1}^{n}\frac{1}{i - 1}$$
<p><b>2. Nagy n.</b> Legyen $x = k/n$. Az összeg egy Riemann-közelítő összeg: $\sum_{i=k+1}^{n}\frac{1}{i-1} \approx \int_x^1\frac{dt}{t} = -\ln x$, tehát $P \approx -x\ln x$.</p>
<p><b>3. Maximum.</b> $\frac{d}{dx}(-x\ln x) = -\ln x - 1 = 0$, ahonnan $x^* = 1/e \approx 0{,}368$, és a nyerési valószínűség is $1/e \approx 36{,}8\%$. Meglepő, hogy ez nem tart 0-hoz, akárhány jelölt van.</p>
<p><b>4. Miért küszöbszabály?</b> A visszafelé rekurzió (Snell-burkoló) mutatja: ha az i-edik jelölt relatív legjobb, megállva $i/n$ eséllyel nyerünk (ennyi az esély, hogy az első i közül a legjobb az abszolút legjobb), és ez i-ben nő, a várakozás értéke viszont csökken. A kettő egyszer metszi egymást: onnan kezdve megállunk.</p>
</details>
<div class="viz" id="viz-sec"></div>
</section>

<section class="sec" id="c-amerikai">
<h2><span class="num">2</span>Öröklejáratú amerikai opció</h2>
<p>Egy lejárat nélküli amerikai eladási opció (put) bármikor lehívható: ekkor $K - S$-et kapunk. Az ár az árfolyamon kívül semmitől nem függ, hiszen a hátralévő idő mindig végtelen. Ezért a Black–Scholes-egyenletből eltűnik az idő szerinti derivált ($\Theta = 0$), és egy közönséges differenciálegyenlet marad. A lehívási küszöb egyetlen szám, $S^*$: fölötte várunk, alatta (vagy rajta) azonnal lehívunk.</p>
<div class="deal" data-deal="perput"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az egyenlet a folytatási tartományban</span>$$\tfrac{1}{2}\sigma^2S^2V'' + (r - q)SV' - rV = 0, \qquad S \gt S^*$$<p>A Black–Scholes-egyenlet $\Theta = 0$ mellett. $V = S^\beta$ alakban keresve a karakterisztikus egyenletet kapjuk.</p></div>
  <div class="fcard"><span class="flabel">Karakterisztikus egyenlet</span>$$\tfrac{1}{2}\sigma^2\beta(\beta - 1) + (r - q)\beta - r = 0$$<p>Két gyök: $\beta_+ \ge 1$ és $\beta_- \lt 0$. Osztalék nélkül $\beta_- = -2r/\sigma^2$ és $\beta_+ = 1$.</p></div>
  <div class="fcard"><span class="flabel">Öröklejáratú put</span>$$V(S) = (K - S^*)\Big(\frac{S}{S^*}\Big)^{\beta_-}, \qquad S^* = \frac{\beta_-}{\beta_- - 1}K$$<p>A végtelenben a put értéke 0, ezért csak a negatív kitevős tag marad. $S \le S^*$ esetén $V = K - S$.</p></div>
  <div class="fcard"><span class="flabel">Öröklejáratú call (q > 0)</span>$$V(S) = (S^* - K)\Big(\frac{S}{S^*}\Big)^{\beta_+}, \qquad S^* = \frac{\beta_+}{\beta_+ - 1}K$$<p>A 0-ban korlátos megoldás a pozitív kitevős tag. Osztalék nélkül $\beta_+ = 1$, $S^* = \infty$: sosem érdemes lehívni, és az ár $V = S$.</p></div>
</div>
<details class="derive"><summary>Levezetés: az öröklejáratú put képlete két úton, és miért a sima illesztés az optimum</summary>
<p><b>1. Rögzített küszöb értéke.</b> Legyen a szabály: lehívunk, amikor S először eléri az $L \lt S$ szintet ($\tau_L$). Ekkor $V_L(S) = (K - L)\,\mathbb{E}[e^{-r\tau_L}]$. Mivel β a karakterisztikus egyenlet gyöke, az Itô-formula szerint $e^{-rt}S_t^{\beta}$ martingál (a dt-s tag éppen $S^\beta(\tfrac{1}{2}\sigma^2\beta(\beta-1) + (r-q)\beta - r) = 0$). A megállási tétel a $\beta_- \lt 0$ gyökkel ($S_t \ge L$ miatt a folyamat korlátos):</p>
$$S^{\beta_-} = \mathbb{E}\big[e^{-r\tau_L}S_{\tau_L}^{\beta_-}\big] = L^{\beta_-}\,\mathbb{E}\big[e^{-r\tau_L}\big] \quad\Longrightarrow\quad \mathbb{E}\big[e^{-r\tau_L}\big] = \Big(\frac{S}{L}\Big)^{\beta_-}$$
<p><b>2. A legjobb küszöb.</b> $V_L(S) = (K - L)L^{-\beta_-}S^{\beta_-}$-t L szerint maximalizáljuk (S nem függ L-től):</p>
$$\frac{d}{dL}\big[(K - L)L^{-\beta_-}\big] = -L^{-\beta_-} - \beta_-(K - L)L^{-\beta_- - 1} = 0 \quad\Longrightarrow\quad L^* = \frac{\beta_-K}{\beta_- - 1}$$
<p><b>3. Ugyanez a sima illesztésből.</b> A határon $V(S^*) = K - S^*$ és $V'(S^*) = -1$. A második: $\beta_-(K - S^*)/S^* = -1$, ahonnan ugyanaz a $S^*$ jön ki. A sima illesztés tehát az optimális küszöb feltétele: ha $L \ne S^*$, a $V_L$ függvény deriváltja L-ben nem $-1$, és a görbe megtörik.</p>
<p><b>4. Ellenőrzés a variációs egyenlőtlenséggel.</b> A megállási tartományban ($S \lt S^*$) $V = K - S$, és $\mathcal{L}V - rV = -(r - q)S - r(K - S) = qS - rK$. Ez $\le 0$, ha $S \le rK/q$; mivel $S^* \lt K \le rK/q$ (ha $q \le r$), a feltétel teljesül. A folytatási tartományban $V \gt K - S$ a konvexitás miatt.</p>
<p><b>5. Lehívás valószínűsége.</b> A log-árfolyam sodrása $\nu = r - q - \sigma^2/2$. Ha $\nu \gt 0$, az ár „elsodródik” felfelé, és az $S^*$ szintet csak $(S^*/S)^{2\nu/\sigma^2}$ valószínűséggel éri el valaha; ha $\nu \le 0$, biztosan eléri.</p>
</details>
<div class="viz" id="viz-perp"></div>
</section>

<section class="sec" id="c-orosz">
<h2><span class="num">3</span>Öröklejáratú orosz opció</h2>
<p>Az orosz opció lehíváskor az árfolyam addigi maximumát fizeti: $M_t = \max(m, \max_{u \le t}S_u)$, ahol m egy megadott kezdeti „csúcs” (legalább $S_0$). A vevő tehát utólag a legjobb árat kapja; csak azt kell eldöntenie, meddig vár. Az érték most két változótól függ (S és M), de egy numeraire-cserével egyváltozós lesz: elég a $\psi = M/S \ge 1$ arányt figyelni, vagyis hogy az ár hány százalékkal van a csúcs alatt.</p>
<div class="deal" data-deal="rus"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Az ár</span>$$V(S, M) = \sup_\tau\mathbb{E}^Q\big[e^{-r\tau}M_\tau\big] = S\,v\Big(\frac{M}{S}\Big)$$<p>A $v(\psi)$ egyváltozós függvény a részvény mint numeraire szerinti érték. Lehívás: $v(\psi) = \psi$.</p></div>
  <div class="fcard"><span class="flabel">Egyenlet és peremfeltételek</span>$$\tfrac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v' - qv = 0, \qquad v'(1) = 0$$<p>$1 \le \psi \lt \psi^*$ között várunk. A $v'(1) = 0$ (normális visszaverődés) azt fejezi ki, hogy amikor az ár új csúcsot ér el, M nő, de ψ = 1 marad.</p></div>
  <div class="fcard"><span class="flabel">A megoldás</span>$$v(\psi) = A\psi^{\beta_1} + B\psi^{\beta_2}, \qquad v(\psi^*) = \psi^*, \quad v'(\psi^*) = 1$$<p>A két gyök: $\tfrac{1}{2}\sigma^2\beta(\beta - 1) - (r - q)\beta - q = 0$, $\beta_1 \gt 1 \gt 0 \gt \beta_2$.</p></div>
  <div class="fcard"><span class="flabel">A lehívási határ</span>$$(\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)}$$<p>Lehívunk, amikor az ár a csúcs $1/\psi^*$-szorosára esik. A q osztalékhozam kell: q = 0 mellett $\psi^* = \infty$ és az érték végtelen.</p></div>
</div>
<details class="derive"><summary>Levezetés: numeraire-csere, a redukált feladat és a szabad határ</summary>
<p><b>1. Részvény mint numeraire.</b> A Q mértéken $dS = (r - q)S\,dt + \sigma S\,dw$. Legyen $\frac{d\tilde{Q}}{dQ} = e^{-(r-q)T}\frac{S_T}{S_0}$; ez a Girszanov-tétel szerint $\tilde{w} = w - \sigma t$ Wiener-folyamat $\tilde{Q}$ alatt. Ekkor</p>
$$\mathbb{E}^Q\big[e^{-r\tau}M_\tau\big] = S_0\,\mathbb{E}^Q\Big[e^{-q\tau}\cdot e^{-(r-q)\tau}\frac{S_\tau}{S_0}\cdot\frac{M_\tau}{S_\tau}\Big] = S_0\,\mathbb{E}^{\tilde{Q}}\big[e^{-q\tau}\psi_\tau\big]$$
<p><b>2. A ψ dinamikája.</b> Amíg M állandó, az Itô-formulával $d(1/S) = (1/S)\big(-(r - q)\,dt - \sigma\,d\tilde{w}\big)$ a $\tilde{Q}$ mérték alatt, tehát $d\psi = -(r - q)\psi\,dt - \sigma\psi\,d\tilde{w}$. Amikor S új csúcsot ér el, ψ = 1, és M növekedése ψ-t 1-nél tartja: ψ az 1-ben visszavert diffúzió. A generátor $\tfrac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v'$, a diszkont q.</p>
<p><b>3. A redukált feladat.</b> $v(\psi) = \sup_\tau\mathbb{E}_\psi^{\tilde{Q}}[e^{-q\tau}\psi_\tau]$: egydimenziós optimális megállás, jutalom $g(\psi) = \psi$. A visszaverődés miatt a határfeltétel 1-ben $v'(1) = 0$ (különben $e^{-qt}v(\psi_t)$-ben a visszaverődés tagja nem tűnne el, és nem lenne martingál).</p>
<p><b>4. Konstansok.</b> $v'(1) = 0$-ból $A\beta_1 + B\beta_2 = 0$, azaz $B = -A\beta_1/\beta_2$. Az érték- és deriváltillesztésből $A((\psi^*)^{\beta_1} - \tfrac{\beta_1}{\beta_2}(\psi^*)^{\beta_2}) = \psi^*$ és $A\beta_1((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}) = \psi^*$. A kettőt elosztva:</p>
$$(\psi^*)^{\beta_1}(1 - \beta_1) = (\psi^*)^{\beta_2}\,\frac{\beta_1(1 - \beta_2)}{\beta_2} \quad\Longrightarrow\quad (\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)}, \qquad A = \frac{\psi^*}{\beta_1\big((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}\big)}$$
<p><b>5. Miért $\beta_1 \gt 1$?</b> A karakterisztikus polinom $\beta = 1$-ben $-(r - q) - q = -r \lt 0$, a főegyüttható pozitív, ezért az egyik gyök 1 fölött, a másik (a gyökök szorzata $-2q/\sigma^2 \lt 0$ miatt) 0 alatt van. Így a jobb oldal pozitív, és $\psi^* \gt 1$.</p>
<p><b>6. A végeredmény.</b> $V(S, M) = S\,v(M/S)$ a folytatási tartományban ($M/S \lt \psi^*$), és $V = M$, ha $M/S \ge \psi^*$. Különösen $S = M$ esetén $V = S(A + B)$.</p>
</details>
<div class="viz" id="viz-rus"></div>
</section>

<section class="sec" id="c-merton">
<h2><span class="num">4</span>A Merton-féle sztochasztikus kontroll probléma</h2>
<p>Egy befektető vagyonát ($X_t$) folyamatosan osztja meg egy kockázatos részvény (vagy indexalap) és egy kockázatmentes betét között, és közben fogyaszt is. Minden pillanatban két dolgot választ: a vagyon mekkora hányadát ($\pi_t$) tartja részvényben, és milyen ütemben ($c_t$) fogyaszt. A célja az egész életre szóló, a ρ türelmetlenségi rátával diszkontált várható hasznosság maximalizálása. Ez már nem megállási feladat, hanem sztochasztikus kontroll: az irányítás a vagyon dinamikáját változtatja meg.</p>
<div class="deal" data-deal="merton"></div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A vagyon dinamikája</span>$$dX_t = \big[rX_t + \pi_tX_t(\mu - r) - c_t\big]dt + \pi_tX_t\sigma\,dw_t$$<p>A betét r-et hoz, a részvényrész ezen felül a $\mu - r$ kockázati prémiumot, és $\pi\sigma$ szórást visz a vagyonba. A fogyasztás csökkenti a vagyont.</p></div>
  <div class="fcard"><span class="flabel">A cél</span>$$V(x) = \sup_{\pi, c}\mathbb{E}_x\Big[\int_0^\infty e^{-\rho t}U(c_t)\,dt\Big], \quad U(c) = \frac{c^{1-\gamma}}{1 - \gamma}$$<p>ρ a türelmetlenség (mennyire jobb ma fogyasztani, mint holnap), γ a relatív kockázatkerülés.</p></div>
  <div class="fcard"><span class="flabel">HJB-egyenlet</span>$$\rho V = \max_{\pi, c}\Big\{U(c) + V'\big[rx + \pi x(\mu - r) - c\big] + \tfrac{1}{2}V''\pi^2\sigma^2x^2\Big\}$$<p>A dinamikus programozás elve folytonos időben: a „hozam” (ρV) egyenlő a pillanatnyi hasznosság és az értékváltozás várható ütemének maximumával.</p></div>
  <div class="fcard"><span class="flabel">A megoldás</span>$$\pi^* = \frac{\mu - r}{\gamma\sigma^2}, \qquad c^* = \nu x, \qquad \nu = \frac{\rho - (1 - \gamma)\big(r + \frac{\theta^2}{2\gamma}\big)}{\gamma}$$<p>$\theta = (\mu - r)/\sigma$ a Sharpe-arány. Az arány állandó (vagyontól és kortól független), a fogyasztás a vagyon állandó hányada.</p></div>
</div>
<details class="derive"><summary>Levezetés: a HJB-egyenlet és a Merton-megoldás</summary>
<p><b>1. A dinamikus programozás elve.</b> Egy rövid h időre rögzítsük a $(\pi, c)$ irányítást, utána viselkedjünk optimálisan:</p>
$$V(x) \ge U(c)h + \mathbb{E}_x\big[e^{-\rho h}V(X_h)\big] + o(h)$$
<p>és az optimális irányításnál egyenlőség van. Az Itô-formulával $\mathbb{E}[e^{-\rho h}V(X_h)] = V(x) + h\big(-\rho V + V'\,\mathrm{drift} + \tfrac{1}{2}V''\,\mathrm{diff}^2\big) + o(h)$; h-val osztva és $h \to 0$ mellett a HJB-egyenletet kapjuk.</p>
<p><b>2. Elsőrendű feltételek.</b> A kapcsos zárójelben lévő kifejezés c-ben és π-ben külön maximalizálható:</p>
$$U'(c) = V'(x) \Rightarrow c^* = V'(x)^{-1/\gamma}, \qquad x(\mu - r)V' + \pi x^2\sigma^2V'' = 0 \Rightarrow \pi^* = -\frac{V'}{xV''}\cdot\frac{\mu - r}{\sigma^2}$$
<p>A π szerinti maximum létezéséhez $V'' \lt 0$ kell (konkáv értékfüggvény). A $-V'/(xV'')$ hányados az értékfüggvény relatív kockázattűrése.</p>
<p><b>3. Próbafüggvény.</b> A CRRA-hasznosság homogenitása miatt a vagyon megduplázása minden optimális döntést (fogyasztást) megdupláz, ezért $V(x) = A\frac{x^{1-\gamma}}{1 - \gamma}$. Ekkor $-V'/(xV'') = 1/\gamma$, tehát $\pi^* = \frac{\mu - r}{\gamma\sigma^2}$, és $c^* = A^{-1/\gamma}x =: \nu x$.</p>
<p><b>4. A ν meghatározása.</b> Behelyettesítve és $Ax^{1-\gamma}$-val osztva ($A = \nu^{-\gamma}$, így $\nu^{1-\gamma}/A = \nu$):</p>
$$\frac{\rho}{1 - \gamma} = \frac{\nu}{1 - \gamma} + r - \nu + \frac{\theta^2}{2\gamma} \quad\Longrightarrow\quad \nu = \frac{\rho - (1 - \gamma)\big(r + \frac{\theta^2}{2\gamma}\big)}{\gamma}$$
<p><b>5. Feltétel.</b> A megoldás csak $\nu \gt 0$ mellett értelmes; különben a várható hasznosság végtelen (egy türelmes, kockázattűrő befektető a végtelenségig halasztaná a fogyasztást). A log-hasznosság ($\gamma = 1$) speciális eset: $\nu = \rho$, $\pi^* = (\mu - r)/\sigma^2$ (Kelly-kritérium).</p>
<p><b>6. Bizonyossági egyenértékű hozam.</b> Állandó π mellett a vagyon lognormális, és $\mathbb{E}[X_T^{1-\gamma}]^{1/(1-\gamma)} = X_0e^{g(\pi)T}$, ahol</p>
$$g(\pi) = r + \pi(\mu - r) - \tfrac{1}{2}\gamma\sigma^2\pi^2$$
<p>Ez egy lefelé nyíló parabola π-ben, a csúcsa éppen $\pi^*$, a maximuma $r + \theta^2/(2\gamma)$. Így látszik a Merton-arány lényege: a kockázati prémium lineárisan, a kockázat „büntetése” négyzetesen nő a részvényaránnyal.</p>
</details>
<div class="viz" id="viz-merton"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">5</span>A gyakorlatban: portfólió-tanácsadás és beruházási döntés</h2>
<h3>Hogyan valósítja meg egy robotikus tanácsadó a Merton-szabályt?</h3>
<ol class="steps">
  <li><span class="who">Ügyfél</span><b>Kockázati profil.</b> Kérdőívet tölt ki (befektetési cél, időtáv, hogyan reagálna egy 30%-os esésre). Ebből a szolgáltató egy kockázatkerülési szintet (a γ-nak megfelelő kategóriát) rendel hozzá.</li>
  <li><span class="who">Szolgáltató</span><b>Tőkepiaci feltevések.</b> Hosszú távú várható hozamokat, volatilitásokat és korrelációkat becsül az eszközosztályokra. Mivel a μ becslése bizonytalan, ezt óvatosan, gyakran egyensúlyi (CAPM-szerű) hozamokból teszi.</li>
  <li><span class="who">Szolgáltató</span><b>Célarány.</b> A kockázatkerülésből és a piaci feltevésekből kiszámolja a részvényarányt (a Merton-arány többeszközös változata), és korlátokat tesz rá (például 0 és 100% között, hitel nélkül).</li>
  <li><span class="who">Szolgáltató</span><b>Átsúlyozás.</b> Folyamatosan nem lehet kereskedni, ezért sávot használ: ha a részvényarány a célértéktől például 5 százalékpontnál többel eltér, visszaállítja. A pénzbefizetéseket és kivéteket is az átsúlyozásra használja.</li>
  <li><span class="who">Ügyfél</span><b>Kivét (fogyasztás).</b> Nyugdíjas korban a vagyon egy rögzített hányadát veszi ki évente (a ν-szabály), így a kivét a vagyonnal együtt ingadozik, de a vagyon soha nem fogy el.</li>
</ol>
<h3>Reálopció: mikor indítsunk el egy beruházást?</h3>
<ol class="steps">
  <li><span class="who">Vállalat</span><b>A projekt értéke.</b> Megbecsüli a beruházás jelenértékét (S) és annak ingadozását (σ); a beruházási költség (K) ismert. A projekt jövedelme a q osztalékhozamnak felel meg: ennyit veszít évente, amíg vár.</li>
  <li><span class="who">Vállalat</span><b>Küszöb.</b> A beruházási jog egy öröklejáratú amerikai call; a küszöb $S^* = \frac{\beta_+}{\beta_+ - 1}K \gt K$. A hagyományos nettó jelenérték-szabály ($S \gt K$ esetén beruházni) ezért túl korán indít.</li>
  <li><span class="who">Vállalat</span><b>Várakozás.</b> Amíg $S \lt S^*$, a várakozás értéke nagyobb, mint az azonnali beruházás nettó jelenértéke. Nagyobb bizonytalanság (σ) magasabb küszöböt és több várakozást jelent.</li>
  <li><span class="who">Vállalat</span><b>Döntés.</b> Amikor a projekt értéke eléri $S^*$-ot, beruház; a döntést a frissülő becslések alapján rendszeresen felülvizsgálja.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az amerikai putot akkor kell lehívni, amikor pénzben van ($S \lt K$).</b><p class="ok">✓ Csak $S \le S^* \lt K$ esetén: amíg az időérték pozitív, a várakozás többet ér. Az öröklejáratú putnál $S^* = 71{,}43$ (σ = 20%, r = 5%).</p></div>
  <div class="bad"><b>✗ A sima illesztés egy plusz feltevés, amelyet kényelmi okból teszünk.</b><p class="ok">✓ Az optimalitás következménye: bármely más küszöbnél az érték kisebb, és az értékfüggvénynek a küszöbön törése van.</p></div>
  <div class="bad"><b>✗ Az öröklejáratú call is lehívható korán, ha mélyen pénzben van.</b><p class="ok">✓ Osztalékot nem fizető részvényre sosem érdemes lehívni ($S^* = \infty$, $V = S$). Csak osztalékhozam mellett van véges küszöb.</p></div>
  <div class="bad"><b>✗ Az orosz opció értéke mindig véges.</b><p class="ok">✓ Csak $q \gt 0$ mellett. Osztalék nélkül a diszkontált maximum várható értéke a végtelenségig nő a várakozással.</p></div>
  <div class="bad"><b>✗ Az orosz opciónál a csúcson kell lehívni.</b><p class="ok">✓ A csúcsot csak utólag ismerjük fel. Az optimális szabály akkor hív le, amikor az ár a csúcs $1/\psi^*$-szorosára esett; a kifizetés ekkor is a csúcs.</p></div>
  <div class="bad"><b>✗ Merton szerint a fiatalok tartsanak több részvényt, mert hosszabb a horizontjuk.</b><p class="ok">✓ Az alapmodellben π* független a horizonttól és a vagyontól. Az életkorfüggést a modellen kívüli tényezők (a jövőbeli munkajövedelem mint kötvényszerű vagyon) okozzák.</p></div>
  <div class="bad"><b>✗ A HJB-egyenlet megoldása automatikusan az értékfüggvény.</b><p class="ok">✓ Verifikáció kell: a megoldásnak kellően simának kell lennie, és a transzverzalitási (ν > 0) feltételnek teljesülnie kell.</p></div>
  <div class="bad"><b>✗ A kockázatkerülés növelése a fogyasztási rátát is mindig csökkenti.</b><p class="ok">✓ ν-ben a $(1 - \gamma)$ tag előjelet vált γ = 1-nél: a jövedelmi és a helyettesítési hatás versenyez, ezért ν a γ függvényében nem monoton.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Írd fel az általános optimális megállási feladatot és a variációs egyenlőtlenséget! Mit jelent a folytatási és a megállási tartomány?</summary>
<div class="ans">$V(x) = \sup_\tau\mathbb{E}_x[e^{-r\tau}g(X_\tau)]$; $\max(\mathcal{L}V - rV, g - V) = 0$. $\mathcal{C} = \{V \gt g\}$, ott $\mathcal{L}V = rV$ (várunk); $\mathcal{D} = \{V = g\}$, ott megállunk; $\tau^* = \inf\{t: X_t \in \mathcal{D}\}$.</div></details>
<details><summary>Oldd meg a titkárnőproblémát nagy n-re!</summary>
<div class="ans">A k-küszöbű szabály nyerési valószínűsége $P(k) = \frac{k}{n}\sum_{i=k+1}^n\frac{1}{i-1} \approx -x\ln x$ ($x = k/n$); a maximum $x^* = 1/e$, és a nyerési esély is $1/e \approx 36{,}8\%$.</div></details>
<details><summary>Vezesd le az öröklejáratú amerikai put árát és a lehívási küszöböt!</summary>
<div class="ans">$\frac{1}{2}\sigma^2S^2V'' + (r - q)SV' - rV = 0$, $V = S^\beta$: $\frac{1}{2}\sigma^2\beta(\beta-1) + (r-q)\beta - r = 0$. A végtelenben 0, tehát $V = C S^{\beta_-}$. $V(S^*) = K - S^*$, $V'(S^*) = -1$: $S^* = \frac{\beta_-}{\beta_- - 1}K$, $V = (K - S^*)(S/S^*)^{\beta_-}$. Osztalék nélkül $\beta_- = -2r/\sigma^2$, $S^* = \frac{2r}{2r + \sigma^2}K$.</div></details>
<details><summary>Mutasd meg, hogy a sima illesztés az optimális küszöb feltétele!</summary>
<div class="ans">Rögzített L küszöbnél $V_L(S) = (K - L)(S/L)^{\beta_-}$ (a megállási tétel az $e^{-rt}S^{\beta_-}$ martingálra). L szerint maximalizálva $L^* = \beta_-K/(\beta_- - 1)$, ami pontosan a $V'(L) = -1$ feltétel.</div></details>
<details><summary>Miért nem érdemes egy osztalékot nem fizető részvényre szóló öröklejáratú callt lehívni?</summary>
<div class="ans">$q = 0$ mellett $\beta_+ = 1$, így $S^* = \infty$. Szemléletesen: lehívással $S - K$-t kapunk, várakozással legalább $S - Ke^{-rt}$-t, ami több; a kötési ár kifizetését érdemes a végtelenségig halasztani. Az ár $V = S$.</div></details>
<details><summary>Mi az orosz opció, és hogyan lesz a kétváltozós feladatból egyváltozós?</summary>
<div class="ans">Lehíváskor az addigi maximumot fizeti. A részvény mint numeraire ($d\tilde{Q}/dQ = e^{-(r-q)T}S_T/S_0$) mellett $V = S\,\sup_\tau\mathbb{E}^{\tilde{Q}}[e^{-q\tau}\psi_\tau]$, ahol $\psi = M/S \ge 1$ az 1-ben visszavert diffúzió. Így $V(S, M) = S\,v(M/S)$.</div></details>
<details><summary>Milyen feltételek határozzák meg az orosz opció $v(\psi)$ függvényét?</summary>
<div class="ans">$\frac{1}{2}\sigma^2\psi^2v'' - (r - q)\psi v' - qv = 0$ a $(1, \psi^*)$ intervallumon; $v'(1) = 0$ (visszaverődés), $v(\psi^*) = \psi^*$, $v'(\psi^*) = 1$ (érték- és deriváltillesztés). Megoldás $A\psi^{\beta_1} + B\psi^{\beta_2}$, $(\psi^*)^{\beta_1-\beta_2} = \frac{\beta_1(1-\beta_2)}{\beta_2(1-\beta_1)}$.</div></details>
<details><summary>Írd fel a Merton-probléma HJB-egyenletét, és vezesd le az optimális portfólió-arányt!</summary>
<div class="ans">$\rho V = \max_{\pi,c}\{U(c) + V'[rx + \pi x(\mu - r) - c] + \frac{1}{2}V''\pi^2\sigma^2x^2\}$. π szerinti FOC: $\pi^* = -\frac{V'}{xV''}\frac{\mu - r}{\sigma^2}$; $V = Ax^{1-\gamma}/(1-\gamma)$-ra $-V'/(xV'') = 1/\gamma$, tehát $\pi^* = \frac{\mu - r}{\gamma\sigma^2}$.</div></details>
<details><summary>Mennyi az optimális fogyasztási ráta, és mikor létezik megoldás?</summary>
<div class="ans">$c^* = \nu x$, $\nu = \frac{\rho - (1 - \gamma)(r + \theta^2/(2\gamma))}{\gamma}$, $\theta = (\mu - r)/\sigma$. Megoldás csak $\nu \gt 0$ mellett van. Log-hasznosságnál $\nu = \rho$.</div></details>
<details><summary>Számold ki: μ = 8%, r = 3%, σ = 20%, γ = 2, ρ = 4%. Mennyi π* és ν?</summary>
<div class="ans">$\pi^* = 0{,}05/(2 \cdot 0{,}04) = 62{,}5\%$. $\theta = 0{,}25$, $r + \theta^2/(2\gamma) = 0{,}03 + 0{,}015625 = 0{,}045625$; $\nu = (0{,}04 + 0{,}045625)/2 = 4{,}28\%$.</div></details>
</div>
</section>
`;

  // ---------- 1. Titkárnőprobléma ----------
  function vizSec(root) {
    const f = frame(root, 'A titkárnőprobléma: a küszöbszabály és az 1/e', 'n jelölt érkezik véletlen sorrendben. Az első k-t csak megnézzük, utána az első olyat választjuk, aki mindenkinél jobb, akit addig láttunk. Bal oldalon a legjobb jelölt kiválasztásának pontos valószínűsége k/n függvényében (a narancs pont a választott küszöb), jobb oldalon 4000 szimulált kiválasztás kimenete (oszlopok) a pontos valószínűségekkel (fehér pontok).');
    const sN = slider(f.ctr, { label: 'Jelöltek száma n', min: 3, max: 200, step: 1, value: 100, format: n0 }, upd);
    const sX = slider(f.ctr, { label: 'Csak megnézett hányad k/n', min: 0, max: 0.95, step: 0.01, value: 0.37, format: p0 }, upd);
    const [L, R] = twin(f);
    const pk = (n, k) => { if (k === 0) return 1 / n; let s = 0; for (let i = k + 1; i <= n; i++) s += 1 / (i - 1); return k / n * s; };
    function upd() {
      const n = sN.value, k = Math.min(n - 1, Math.round(sX.value * n));
      const curve = []; let best = 0, bk = 0; for (let j = 0; j < n; j++) { const p = pk(n, j); curve.push([j / n, p]); if (p > best) { best = p; bk = j; } }
      const P = pk(n, k);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'k/n (csak megnézett hányad)', format: p0, ticks: 5 }, y: { domain: [0, 0.5], label: 'P(a legjobbat választjuk)', format: p0 },
        legend: [{ label: 'pontos P(k)', color: C1 }, { label: '−x·ln x (nagy n)', color: MUTED }, { label: 'választott k', color: C4 }],
        series: [{ type: 'line', data: Array.from({ length: 99 }, (_, i) => { const x = (i + 1) / 100; return [x, -x * Math.log(x)]; }), color: MUTED, width: 1.4, dash: '4 4', hover: false },
          { type: 'vline', value: 1 / Math.E, color: MUTED, dash: '2 4' }, { type: 'line', data: curve, color: C1, width: 2.4 }, { type: 'points', data: [[k / n, P]], color: C4, r: 7 }],
        tooltip: p => `k/n = ${p0(p[0])}: ${p1(p[1])}` });
      // szimuláció
      const g = rng(4242 + n), M = 4000; let win = 0, none = 0;
      for (let t = 0; t < M; t++) {
        const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); const z = a[i]; a[i] = a[j]; a[j] = z; }
        let mx = -1; for (let i = 0; i < k; i++) if (a[i] > mx) mx = a[i];
        let pick = -1; for (let i = k; i < n; i++) if (a[i] > mx) { pick = a[i]; break; }
        if (pick === n - 1) win++; else if (pick < 0) none++;
      }
      const ex = [P, k / n, 1 - P - k / n], sim = [win / M, none / M, 1 - (win + none) / M], names = ['a legjobb', 'senki', 'nem a legjobb'], cols = [C3, MUTED, C2];
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [-1, 5], label: 'kimenet', format: v => (Math.abs(v / 2 - Math.round(v / 2)) < 1e-9 && names[v / 2]) || '', ticks: 3 }, y: { domain: [0, 1], label: 'Valószínűség', format: p0 },
        legend: [{ label: 'oszlop: szimuláció (4000)', color: C3 }, { label: 'pont: pontos', color: 'var(--text-primary)' }],
        series: sim.map((s, i) => ({ type: 'segment', from: [2 * i, 0], to: [2 * i, s], color: cols[i], width: 40 })).concat([{ type: 'points', data: ex.map((e, i) => [2 * i, e]), color: 'var(--text-primary)', r: 4 }]),
        tooltip: p => `${names[Math.round(p[0] / 2)] || ''}: ${p1(p[1])}` });
      f.out.innerHTML = `<span>k = <b>${k}</b> (n = ${n})</span><span>P(legjobb) = <b>${p1(P)}</b>, szimulálva ${p1(win / M)}</span><span>legjobb küszöb: k = <b>${bk}</b> (${p1(best)})</span><span>n/e = ${n1(n / Math.E)}</span>`;
      const sumTex = k === 0 ? String.raw`P(0) = \frac{1}{n} = ${F(1 / n, 4)}` : String.raw`P(${k}) = \frac{${k}}{${n}}\Big(${n - 1 - k <= 3 ? Array.from({ length: n - k }, (_, j) => `\\frac{1}{${k + j}}`).join(' + ') : `\\frac{1}{${k}} + \\frac{1}{${k + 1}} + \\dots + \\frac{1}{${n - 1}}`}\Big) = ${F(k / n, 3)} \cdot ${F(P / (k / n), 4)} = ${F(P, 4)}`;
      explain(f.calc, null, [
        ['A legjobb jelölt az i-edik helyen van (\\(1/n\\) valószínűséggel), és az előtte lévők közül a legjobb az első k között van (\\(k/(i-1)\\) valószínűséggel). Ezt i-re összegezzük:', sumTex],
        ['Senkit nem választunk, ha a legjobb jelölt az első k között volt (őt senki nem múlja felül); ennek a valószínűsége egyszerűen k/n. Minden más esetben egy nem legjobb jelöltet választunk.', String.raw`P(\text{senki}) = \frac{k}{n} = ${F(k / n, 4)}, \qquad P(\text{nem a legjobb}) = 1 - ${F(P, 4)} - ${F(k / n, 4)} = ${F(1 - P - k / n, 4)}`],
        ['A nagy n közelítés: \\(x = k/n\\) mellett az összeg \\(\\int_x^1 dt/t = -\\ln x\\), és a maximum \\(x^* = 1/e\\):', String.raw`-x\ln x\Big|_{x = ${F(k / n, 3)}} = ${F(k > 0 ? -(k / n) * Math.log(k / n) : 0, 4)}, \qquad \max_x(-x\ln x) = \frac{1}{e} = 0{,}3679`],
        [`A pontos optimum n = ${n} mellett k = ${bk} (${p1(best)}); ez ${n >= 20 ? 'már közel van n/e-hez' : 'kis n-nél még eltér n/e-től'}. A szimulált arány (${p1(win / M)}) a pontos értéktől legfeljebb néhány standard hibával (kb. ${n1(100 * Math.sqrt(P * (1 - P) / M))} százalékpont) tér el.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. Öröklejáratú amerikai opció ----------
  function vizPerp(root) {
    const f = frame(root, 'Öröklejáratú amerikai opció: a lehívási küszöb és a sima illesztés', 'K = 100. Bal oldalon az opció értéke az árfolyam függvényében: kifizetés (szaggatott), optimális érték (kék), és egy általad választott, nem feltétlenül optimális L küszöbhöz tartozó érték (rózsaszín). Jobb oldalon a ma S = 100 árfolyam mellett vett érték a választott küszöb függvényében: a maximum pontosan S*-nál van.');
    let call = 0;
    modeButtons(f, ['Eladási opció (put)', 'Vételi opció (call)'], i => { call = i; if (call && sQ.value < 0.01) sQ.value = 0.03; upd(); });
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0.005, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Osztalékhozam q', min: 0, max: 0.1, step: 0.005, value: 0, format: p1 }, upd);
    const sL = slider(f.ctr, { label: 'Választott küszöb: L / S*', min: 0.6, max: 1.6, step: 0.01, value: 1, format: n2 }, upd);
    const [Lp, Rp] = twin(f);
    const K = 100, S0 = 100;
    function upd() {
      const sig = sS.value, r = sR.value, q = sQ.value, { bp, bm } = perpRoots(sig, r, q), beta = call ? bp : bm;
      const never = call && bp < 1 + 1e-9;
      const Ss = never ? Infinity : beta * K / (beta - 1);
      const g = S => (call ? Math.max(S - K, 0) : Math.max(K - S, 0));
      const VL = (S, L) => (call ? (S >= L ? S - K : (L - K) * Math.pow(S / L, bp)) : (S <= L ? K - S : (K - L) * Math.pow(S / L, bm)));
      const Vopt = S => (never ? S : VL(S, Ss));
      let L = call ? (never ? 100 + 150 * sL.value : sL.value * Ss) : sL.value * Ss;
      if (!call) L = Math.min(L, K - 0.5); else L = Math.max(L, K + 0.5);
      const xmax = call ? Math.max(220, Math.min(400, (isFinite(Ss) ? Ss : 300) * 1.2)) : 160, xmin = call ? 40 : 20;
      const xs = []; for (let i = 0; i <= 240; i++) xs.push(xmin + (xmax - xmin) * i / 240);
      const vmax = Math.max(...xs.map(Vopt), ...xs.map(S => VL(S, L)), ...xs.map(g));
      const ser = [{ type: 'line', data: xs.map(S => [S, g(S)]), color: MUTED, width: 1.4, dash: '4 4', hover: false }, { type: 'line', data: xs.map(S => [S, VL(S, L)]), color: C2, width: 2, dash: '6 4' }, { type: 'line', data: xs.map(S => [S, Vopt(S)]), color: C1, width: 2.4 }];
      if (isFinite(Ss) && Ss >= xmin && Ss <= xmax) ser.push({ type: 'vline', value: Ss, color: C1, dash: '2 4' }, { type: 'points', data: [[Ss, g(Ss)]], color: C1, r: 5 });
      if (L >= xmin && L <= xmax) ser.push({ type: 'points', data: [[L, g(L)]], color: C2, r: 5 });
      ser.push({ type: 'points', data: [[S0, Vopt(S0)]], color: C4, r: 6 });
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [xmin, xmax], label: 'S', format: n0, ticks: 6 }, y: { domain: [0, Math.ceil(vmax * 1.08 / 10) * 10], label: call ? 'Call értéke' : 'Put értéke', format: n0 },
        legend: [{ label: 'kifizetés', color: MUTED }, { label: 'optimális érték', color: C1 }, { label: 'L küszöbbel', color: C2 }, { label: 'S = 100', color: C4 }], series: ser, tooltip: p => `S = ${n1(p[0])}: ${n2(p[1])}` });
      // jobb: V_L(100) a küszöb függvényében
      const Ls = []; if (call) { const hi = never ? 2000 : Math.max(Ss * 2, 300); for (let i = 0; i <= 200; i++) { const l = 100.5 + (hi - 100.5) * i / 200; Ls.push([l, VL(S0, l)]); } }
      else { for (let i = 0; i <= 200; i++) { const l = 10 + (99.5 - 10) * i / 200; Ls.push([l, VL(S0, l)]); } }
      const ymax2 = Math.max(...Ls.map(p => p[1]), never ? S0 : 0) * 1.15 + 0.5;
      const ser2 = [{ type: 'line', data: Ls, color: C2, width: 2.4 }, { type: 'points', data: [[L, VL(S0, L)]], color: C2, r: 6 }];
      if (!never) ser2.push({ type: 'vline', value: Ss, color: C1, dash: '2 4' }, { type: 'points', data: [[Ss, VL(S0, Ss)]], color: C1, r: 5 });
      else ser2.push({ type: 'hline', value: S0, color: C1, dash: '4 4' });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [Ls[0][0], Ls[Ls.length - 1][0]], label: 'választott küszöb L', format: n0, ticks: 5 }, y: { domain: [0, ymax2], label: 'érték S = 100-nál', format: n1 },
        legend: [{ label: 'V_L(100)', color: C2 }, { label: never ? 'felső korlát: S = 100' : 'optimum S*', color: C1 }], series: ser2, tooltip: p => `L = ${n1(p[0])}: ${n3(p[1])}` });
      const nu = r - q - sig * sig / 2, ex = !never && (call ? (nu >= 0 ? 1 : Math.pow(S0 / Ss, -2 * nu / (sig * sig))) : (nu <= 0 ? 1 : Math.pow(Ss / S0, 2 * nu / (sig * sig))));
      const dVL = call ? bp * (L - K) / L : bm * (K - L) / L;
      f.out.innerHTML = `<span>${call ? 'β₊' : 'β₋'} = <b>${n3(beta)}</b></span><span>S* = <b>${never ? '∞ (soha)' : n2(Ss)}</b></span><span>V(100) = <b>${n3(Vopt(S0))}</b></span><span>L = ${n2(L)}: V_L(100) = <b>${n3(VL(S0, L))}</b></span>`;
      const steps = [[`A karakterisztikus egyenlet gyökei (σ = ${p0(sig)}, r = ${p1(r)}, q = ${p1(q)}):`, String.raw`\tfrac{1}{2}\sigma^2\beta(\beta - 1) + (r - q)\beta - r = 0 \;\Rightarrow\; \beta_+ = ${F(bp, 4)}, \quad \beta_- = ${F(bm, 4)}`]];
      if (never) {
        steps.push(['Osztalék nélkül \\(\\beta_+ = 1\\), a küszöb képlete \\(\\beta_+/(\\beta_+ - 1) = \\infty\\): a callt soha nem érdemes lehívni. A jobb oldali görbe L-ben végig nő, és a \\(S = 100\\) felső korláthoz tart.', String.raw`V_L(100) = (L - K)\frac{100}{L} = 100 - \frac{100K}{L} \;\nearrow\; 100 = S \quad (L \to \infty)`],
          ['Szemléletesen: lehívással \\(S - K\\)-t kapunk, ha viszont a részvényt tartjuk és K-t betétben, az többet ér. A kötési ár kifizetését érdemes a végtelenségig halasztani, ezért az opció ára maga a részvényár. Növeld az osztalékhozamot!', null]);
      } else {
        steps.push(['Az optimális küszöb (sima illesztésből vagy L szerinti maximalizálásból):', String.raw`S^* = \frac{\beta}{\beta - 1}K = \frac{${F(beta, 4)}}{${pr(beta - 1, 4)}}\cdot 100 = ${F(Ss, 2)}`],
          ['Az érték ma (S = 100):', call ? String.raw`V(100) = (S^* - K)\Big(\frac{100}{S^*}\Big)^{\beta_+} = ${F(Ss - K, 2)}\cdot ${F(S0 / Ss, 4)}^{${F(bp, 3)}} = ${F(Vopt(S0), 3)}` : String.raw`V(100) = (K - S^*)\Big(\frac{100}{S^*}\Big)^{\beta_-} = ${F(K - Ss, 2)}\cdot ${F(S0 / Ss, 4)}^{${F(bm, 3)}} = ${F(Vopt(S0), 3)}`],
          [`A választott L = ${n2(L)} küszöbbel az érték ${Math.abs(L - Ss) < 0.05 ? 'megegyezik az optimummal' : 'kisebb'}. A görbe meredeksége L-ben ${Math.abs(dVL - (call ? 1 : -1)) < 0.01 ? 'egyenlő a kifizetésével: ez a sima illesztés' : 'nem egyezik a kifizetés meredekségével, ezért a bal oldali rózsaszín görbe L-ben megtörik'}:`, String.raw`V_L(100) = ${F(VL(S0, L), 3)}, \qquad V_L'(L) = ${pr(dVL, 3)} \quad\text{vs.}\quad g'(L) = ${call ? '1' : '-1'}`],
          [`Lehívás valószínűsége (a Q mérték alatt): a log-ár sodrása \\(\\nu = r - q - \\sigma^2/2 = ${F(nu, 4)}\\). ${call ? (nu >= 0 ? 'Mivel ν ≥ 0, az ár előbb-utóbb biztosan eléri a küszöböt.' : 'Mivel ν < 0, a felső küszöböt csak ennyi eséllyel éri el valaha:') : (nu <= 0 ? 'Mivel ν ≤ 0, az ár előbb-utóbb biztosan eléri az alsó küszöböt.' : 'Mivel ν > 0, az alsó küszöböt csak ennyi eséllyel éri el valaha:')}`, String.raw`P(\tau^* \lt \infty) = ${F(ex, 4)}`]);
      }
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Orosz opció ----------
  function vizRus(root) {
    const f = frame(root, 'Orosz opció: mikor hívjuk le a csúcsot?', 'Bal oldalon a v(ψ) redukált értékfüggvény (kék) és a lehívási érték ψ (szaggatott); ψ = M/S azt méri, hányszor van az ár a csúcs alatt. Jobb oldalon egy kockázatsemleges árpálya (S, kék), a futó maximum (M, narancs) és a lehívási határ M/ψ* (rózsaszín szaggatott): amikor S eléri, lehívunk, és M-et kapjuk.');
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.1, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0.01, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const sQ = slider(f.ctr, { label: 'Osztalékhozam q', min: 0.005, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    let seed = 7; actionButton(f, 'Új árfolyampálya', () => { seed++; upd(); });
    const [L, R] = twin(f);
    function upd() {
      const sig = sS.value, r = sR.value, q = sQ.value, Rr = russian(sig, r, q), ps = Rr.ps;
      const xs = []; const xm = Math.max(1.3, ps * 1.25); for (let i = 0; i <= 200; i++) xs.push(1 + (xm - 1) * i / 200);
      const vv = xs.map(x => [x, Rr.v(x)]), ymax = Math.max(...vv.map(p => p[1])) * 1.06;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [1, xm], label: 'ψ = M / S', format: n2, ticks: 5 }, y: { domain: [Math.min(1, Rr.A + Rr.B) * 0.95, ymax], label: 'v(ψ) = V / S', format: n2 },
        legend: [{ label: 'v(ψ)', color: C1 }, { label: 'lehívás: ψ', color: MUTED }, { label: 'ψ*', color: C2 }, { label: 'v(1): S = M', color: C4 }],
        series: [{ type: 'line', data: xs.map(x => [x, x]), color: MUTED, width: 1.4, dash: '4 4', hover: false }, { type: 'line', data: vv, color: C1, width: 2.4 }, { type: 'vline', value: ps, color: C2, dash: '3 4' },
          { type: 'points', data: [[ps, ps]], color: C2, r: 5 }, { type: 'points', data: [[1, Rr.A + Rr.B]], color: C4, r: 6 }], tooltip: p => `ψ = ${n3(p[0])}: ${n4(p[1])}` });
      // árpálya
      const g = rng(1000 + seed * 7919), dt = 1 / 250, Tmax = 40; let S = 100, M = 100, t = 0; const pS = [[0, S]], pM = [[0, M]], pB = [[0, M / ps]]; let tau = null;
      while (t < Tmax) {
        S *= Math.exp((r - q - sig * sig / 2) * dt + sig * Math.sqrt(dt) * normal(g)); t += dt; if (S > M) M = S;
        if (Math.round(t / dt) % 5 === 0) { pS.push([t, S]); pM.push([t, M]); pB.push([t, M / ps]); }
        if (M / S >= ps) { tau = t; pS.push([t, S]); pM.push([t, M]); pB.push([t, M / ps]); break; }
      }
      const tEnd = tau == null ? Tmax : tau, tw = Math.max(1, tEnd * 1.08);
      const ally = pS.concat(pM, pB).map(p => p[1]), lo = Math.min(...ally), hi = Math.max(...ally);
      const ser = [{ type: 'line', data: pB, color: C2, width: 1.6, dash: '5 4' }, { type: 'line', data: pM, color: C4, width: 2 }, { type: 'line', data: pS, color: C1, width: 1.8 }];
      if (tau != null) ser.push({ type: 'vline', value: tau, color: MUTED, dash: '2 4' }, { type: 'points', data: [[tau, M]], color: C4, r: 6 });
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, tw], label: 't (év)', format: tw < 4 ? n1 : n0, ticks: 5 }, y: { domain: [Math.max(0, lo * 0.92), hi * 1.06], label: 'Árfolyam', format: n0 },
        legend: [{ label: 'S', color: C1 }, { label: 'M (csúcs)', color: C4 }, { label: 'M/ψ* határ', color: C2 }], series: ser, tooltip: p => `t = ${n2(p[0])}: ${n2(p[1])}` });
      const pay = tau == null ? null : Math.exp(-r * tau) * M;
      f.out.innerHTML = `<span>ψ* = <b>${n4(ps)}</b> (lehívás ${p1(1 - 1 / ps)}-os esésnél)</span><span>V(100, 100) = <b>${n2(100 * (Rr.A + Rr.B))}</b></span><span>${tau == null ? `${Tmax} év alatt nem hívtuk le` : `τ = <b>${n2(tau)}</b> év, M(τ) = <b>${n2(M)}</b>, diszkontálva ${n2(pay)}`}</span>`;
      explain(f.calc, null, [
        [`A karakterisztikus egyenlet gyökei (σ = ${p0(sig)}, r = ${p1(r)}, q = ${p1(q)}):`, String.raw`\tfrac{1}{2}\sigma^2\beta^2 - \big(\tfrac{1}{2}\sigma^2 + r - q\big)\beta - q = 0 \;\Rightarrow\; \beta_1 = ${F(Rr.g1, 4)}, \quad \beta_2 = ${F(Rr.g2, 4)}`],
        ['A lehívási határ a két illesztési feltételből:', String.raw`(\psi^*)^{\beta_1 - \beta_2} = \frac{\beta_1(1 - \beta_2)}{\beta_2(1 - \beta_1)} = \frac{${F(Rr.g1, 3)}\cdot ${F(1 - Rr.g2, 3)}}{${pr(Rr.g2, 3)}\cdot ${pr(1 - Rr.g1, 3)}} = ${F(Rr.ratio, 4)} \;\Rightarrow\; \psi^* = ${F(Rr.ratio, 4)}^{1/${F(Rr.g1 - Rr.g2, 3)}} = ${F(ps, 4)}`],
        ['Az együtthatók (a \\(v\'(1) = 0\\) feltételből \\(B = -A\\beta_1/\\beta_2\\)):', String.raw`A = \frac{\psi^*}{\beta_1\big((\psi^*)^{\beta_1} - (\psi^*)^{\beta_2}\big)} = ${F(Rr.A, 4)}, \qquad B = ${F(Rr.B, 4)}`],
        [`Az ár S = M = 100 mellett. Az azonnali lehívás 100-at érne; a különbség (${n2(100 * (Rr.A + Rr.B) - 100)}) a várakozás jogának értéke.`, String.raw`V(100, 100) = 100\,v(1) = 100\,(A + B) = ${F(100 * (Rr.A + Rr.B), 2)}`],
        [tau == null ? `Ezen a pályán ${Tmax} év alatt sem esett az ár a csúcs \\(1/\\psi^*\\)-szorosa alá. Kérj új pályát, vagy növeld a volatilitást!` : `Ezen a pályán a csúcs ${n2(M)} volt, és τ = ${n2(tau)} évnél esett az ár a határ alá (${n2(M / ps)}). Ekkor M-et kapjuk; a jelenértéke egyetlen pályán véletlen, sok pálya átlaga adná az árat.`, tau == null ? null : String.raw`e^{-r\tau}M_\tau = e^{-${F(r, 3)}\cdot ${F(tau, 2)}}\cdot ${F(M, 2)} = ${F(pay, 2)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. Merton ----------
  function vizMerton(root) {
    const f = frame(root, 'A Merton-portfólió: mennyit tartsunk részvényben, és mennyit fogyasszunk?', 'Bal oldalon a bizonyossági egyenértékű hozam g(π) a részvényarány függvényében: a csúcsa a Merton-arány π*. Jobb oldalon a gombbal választható: az optimális arány vagy a fogyasztási ráta a kockázatkerülés függvényében, illetve 400 szimulált vagyonpálya 30 évre (100-ról indulva, ν fogyasztással) az optimális aránnyal és 100% részvénnyel: medián (vastag) és 10%, 90%-os kvantilis (vékony szaggatott).');
    let mode = 0;
    const sMu = slider(f.ctr, { label: 'Részvény várható hozama μ', min: 0.02, max: 0.15, step: 0.005, value: 0.08, format: p1 }, upd);
    const sSig = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    const sG = slider(f.ctr, { label: 'Kockázatkerülés γ', min: 0.5, max: 10, step: 0.1, value: 2, format: n1 }, upd);
    const sRho = slider(f.ctr, { label: 'Türelmetlenség ρ', min: 0.005, max: 0.1, step: 0.005, value: 0.04, format: p1 }, upd);
    modeButtons(f, ['Jobb ábra: π*(γ)', 'Jobb ábra: ν(γ)', 'Jobb ábra: vagyonpályák'], i => { mode = i; upd(); });
    const [L, R] = twin(f);
    const Zs = (() => { const g = rng(31337), a = []; for (let p = 0; p < 400; p++) { const z = new Float64Array(360); for (let i = 0; i < 360; i++) z[i] = normal(g); a.push(z); } return a; })();
    function upd() {
      const mu = sMu.value, sig = sSig.value, r = sR.value, gam = sG.value, rho = sRho.value, m = merton(mu, sig, r, gam, rho);
      const pmax = Math.max(2, Math.min(6, Math.abs(m.pi) * 1.5)), pmin = Math.min(-0.5, m.pi - 0.5);
      const gp = p => r + p * (mu - r) - 0.5 * gam * sig * sig * p * p;
      const pts = []; for (let i = 0; i <= 200; i++) { const p = pmin + (pmax - pmin) * i / 200; pts.push([p, gp(p)]); }
      const ys = pts.map(p => p[1]), yl = Math.max(Math.min(...ys), r - 0.1), yh = Math.max(...ys);
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [pmin, pmax], label: 'részvényarány π', format: p0, ticks: 5 }, y: { domain: [yl - 0.005, yh + 0.01], label: 'g(π) bizonyossági egyenértékű hozam', format: p1 },
        legend: [{ label: 'g(π)', color: C1 }, { label: 'π*', color: C4 }, { label: 'π = 100%', color: C2 }, { label: 'r (π = 0)', color: MUTED }],
        series: [{ type: 'hline', value: r, color: MUTED, dash: '3 4' }, { type: 'line', data: pts.map(p => [p[0], Math.max(yl - 0.005, p[1])]), color: C1, width: 2.4 }, { type: 'vline', value: m.pi, color: C4, dash: '4 4' }, { type: 'points', data: [[m.pi, m.ce]], color: C4, r: 6 }, { type: 'points', data: [[1, gp(1)]], color: C2, r: 5 }],
        tooltip: p => `π = ${p0(p[0])}: ${p1(p[1])}` });
      let medEnd = null;
      if (mode < 2) {
        const gs = []; for (let i = 0; i <= 190; i++) gs.push(0.5 + 9.5 * i / 190);
        if (mode === 0) {
          const d = gs.map(g => [g, (mu - r) / (g * sig * sig)]), yh2 = Math.min(Math.max(...d.map(p => p[1])), 5);
          draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 10], label: 'kockázatkerülés γ', format: n0, ticks: 5 }, y: { domain: [Math.min(0, ...d.map(p => p[1])), yh2 * 1.08 + 0.01], label: 'π* részvényarány', format: p0 },
            legend: [{ label: 'π*(γ)', color: C1 }, { label: '100% (hitel nélküli korlát)', color: MUTED }, { label: 'választott γ', color: C4 }],
            series: [{ type: 'hline', value: 1, color: MUTED, dash: '3 4' }, { type: 'line', data: d.map(p => [p[0], Math.min(p[1], yh2 * 1.08)]), color: C1, width: 2.4 }, { type: 'points', data: [[gam, Math.min(m.pi, yh2 * 1.08)]], color: C4, r: 6 }], tooltip: p => `γ = ${n1(p[0])}: ${p0(p[1])}` });
        } else {
          const d = gs.map(g => [g, merton(mu, sig, r, g, rho).nu]), lo = Math.min(...d.map(p => p[1])), hi = Math.max(...d.map(p => p[1]));
          draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0.5, 10], label: 'kockázatkerülés γ', format: n0, ticks: 5 }, y: { domain: [Math.min(0, lo) - 0.005, hi + 0.01], label: 'ν fogyasztási ráta', format: p1 },
            legend: [{ label: 'ν(γ)', color: C1 }, { label: 'ρ (γ = 1)', color: MUTED }, { label: 'választott γ', color: C4 }],
            series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'hline', value: rho, color: MUTED, dash: '4 4' }, { type: 'line', data: d, color: C1, width: 2.4 }, { type: 'points', data: [[gam, m.nu]], color: C4, r: 6 }], tooltip: p => `γ = ${n1(p[0])}: ${p1(p[1])}` });
        }
      } else {
        const nu = Math.max(m.nu, 0), dt = 1 / 12, sim = pi => { const q10 = [], q50 = [], q90 = []; const X = new Float64Array(400).fill(100);
          for (let i = 0; i <= 360; i++) { if (i % 6 === 0) { const s = Array.from(X).sort((a, b) => a - b); q10.push([i / 12, s[40]]); q50.push([i / 12, s[200]]); q90.push([i / 12, s[360]]); }
            if (i < 360) for (let p = 0; p < 400; p++) X[p] *= Math.exp((r + pi * (mu - r) - nu - 0.5 * pi * pi * sig * sig) * dt + pi * sig * Math.sqrt(dt) * Zs[p][i]); }
          return { q10, q50, q90 }; };
        const A = sim(m.pi), B = sim(1); medEnd = [A.q50[A.q50.length - 1][1], B.q50[B.q50.length - 1][1], A.q10[A.q10.length - 1][1], B.q10[B.q10.length - 1][1]];
        const hi = Math.max(...A.q90.map(p => p[1]), ...B.q90.map(p => p[1]));
        draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [0, 30], label: 'év', format: n0, ticks: 6 }, y: { domain: [0, Math.min(hi, 2000) * 1.05], label: 'vagyon', format: n0 },
          legend: [{ label: `π* = ${p0(m.pi)}`, color: C1 }, { label: 'π = 100%', color: C2 }],
          series: [{ type: 'line', data: A.q10, color: fade(C1, 70), width: 1.2, dash: '2 3', hover: false }, { type: 'line', data: A.q90, color: fade(C1, 70), width: 1.2, dash: '2 3', hover: false },
            { type: 'line', data: B.q10, color: fade(C2, 60), width: 1, dash: '4 4', hover: false }, { type: 'line', data: B.q90, color: fade(C2, 60), width: 1, dash: '4 4', hover: false },
            { type: 'line', data: A.q50, color: C1, width: 2.4 }, { type: 'line', data: B.q50, color: C2, width: 2.2 }], tooltip: p => `${n1(p[0])}. év: ${n1(p[1])}` });
      }
      f.out.innerHTML = `<span>Sharpe θ = <b>${n3(m.th)}</b></span><span>π* = <b>${p1(m.pi)}</b></span><span>g(π*) = <b>${p2(m.ce)}</b></span><span>ν = <b>${m.nu > 0 ? p2(m.nu) : 'nincs megoldás (ν ≤ 0)'}</b></span>`;
      const steps = [
        ['A Sharpe-arány és a Merton-arány:', String.raw`\theta = \frac{\mu - r}{\sigma} = \frac{${F(mu - r, 3)}}{${F(sig, 2)}} = ${F(m.th, 4)}, \qquad \pi^* = \frac{\mu - r}{\gamma\sigma^2} = \frac{${F(mu - r, 3)}}{${F(gam, 1)}\cdot ${F(sig * sig, 4)}} = ${pTex(m.pi, 1)}`],
        [`A bizonyossági egyenértékű hozam az optimumban; 100% részvénnyel ${p2(gp(1))}, csak betéttel ${p2(r)}. ${m.pi > 1 ? 'Itt π* > 100%: az optimum hitelből vásárolna részvényt; hitelkorlát mellett π = 100% lenne a legjobb.' : ''}`, String.raw`g(\pi^*) = r + \frac{\theta^2}{2\gamma} = ${F(r, 3)} + \frac{${F(m.th, 4)}^2}{2\cdot ${F(gam, 1)}} = ${pTex(m.ce, 2)}`],
        ['A fogyasztási ráta:', String.raw`\nu = \frac{\rho - (1 - \gamma)\,g(\pi^*)}{\gamma} = \frac{${F(rho, 3)} - ${pr(1 - gam, 2)}\cdot ${F(m.ce, 4)}}{${F(gam, 1)}} = ${pTex(m.nu, 2)}`],
        [m.nu > 0 ? `Az értékfüggvény: \\(V(x) = \\nu^{-\\gamma}x^{1-\\gamma}/(1-\\gamma)\\). Egy 100-as vagyonból az éves fogyasztás ${n2(100 * m.nu)}, a részvényben tartott rész pedig ${n2(100 * m.pi)}.` : 'Itt ν ≤ 0: a befektető annyira türelmes vagy kockázattűrő, hogy a végtelenségig halasztaná a fogyasztást; a feladatnak nincs véges megoldása. Növeld ρ-t vagy γ-t!', m.nu > 0 ? String.raw`c^* = \nu x = ${F(m.nu, 4)}\cdot 100 = ${F(100 * m.nu, 2)}, \qquad \pi^*x = ${F(100 * m.pi, 2)}` : null],
      ];
      if (mode === 0) steps.push(['A jobb ábra: π* fordítottan arányos γ-val. Kétszer kockázatkerülőbb befektető fele annyi részvényt tart; a részvény és a betét közötti arány a vagyontól és az életkortól független (alapmodellben).', null]);
      if (mode === 1) steps.push(['A jobb ábra: γ = 1-nél (log-hasznosság) ν = ρ. A ν a γ-ban nem monoton: nagy γ-nál a fogyasztási ráta a biztos r hozamhoz tart, kis γ-nál a befektető annyira szívesen halasztja a fogyasztást, hogy ν ≤ 0 is lehet (ekkor nincs megoldás). A háttérben a jövedelmi és a helyettesítési hatás versenye áll: γ > 1-nél a magasabb hozam a mai fogyasztást növeli, γ < 1-nél csökkenti.', null]);
      if (mode === 2 && medEnd) steps.push([`A jobb ábra 400 pályája: 30 év után a medián vagyon π*-gal ${n1(medEnd[0])}, 100% részvénnyel ${n1(medEnd[1])}; a 10%-os kvantilis ${n1(medEnd[2])}, illetve ${n1(medEnd[3])}. ${m.pi < 1 ? 'A több részvény magasabb mediánt és szélesebb sávot ad; a kockázatkerülő befektetőnek a szűkebb sáv többet ér.' : 'Itt π* > 100%: a tőkeáttételes stratégia mediánja is és a szórása is nagyobb.'}`, String.raw`\text{medián log-növekedés} = r + \pi(\mu - r) - \nu - \tfrac{1}{2}\pi^2\sigma^2`]);
      explain(f.calc, null, steps);
    }
    upd();
  }
  const p2 = pct(2), pTex = (v, d = 2) => fmtTex(v * 100, d) + '\\%';

  KT.topics['pfm/orok'] = {
    glossary: {
      defs: {
        V: ['V(x)', 'Értékfüggvény: a feladat értéke az x állapotból, optimális viselkedés mellett.'], VL: ['V_L', 'Az érték, ha az L küszöbnél hívunk le (nem feltétlenül optimális).'], g: ['g(x)', 'Jutalom (kifizetés), ha most megállunk.'],
        tau: ['τ', 'Megállási idő (lehívás időpontja); τ* az optimális.'], L: ['𝓛', 'A diffúzió generátora: 𝓛V = bV′ + ½s²V″.'], C: ['𝒞', 'Folytatási tartomány: ahol V > g, ott várunk.'], D: ['𝒟', 'Megállási tartomány: ahol V = g, ott megállunk.'],
        Ss: ['S*', 'Lehívási küszöb (szabad határ) az öröklejáratú opciónál.'], beta: ['β±', 'A karakterisztikus egyenlet gyökei: ½σ²β(β−1) + (r−q)β − r = 0.'], b12: ['β₁, β₂', 'Az orosz opció redukált egyenletének gyökei: ½σ²β(β−1) − (r−q)β − q = 0.'],
        psi: ['ψ', 'ψ = M/S: hányszor van az ár a csúcs alatt (orosz opció); ψ* a lehívási határ.'], M: ['M', 'Az árfolyam futó maximuma (csúcsa) a megadott kezdeti értéktől.'], vpsi: ['v(ψ)', 'Az orosz opció értéke a részvényárban mérve: V = S·v(M/S).'],
        q: ['q', 'Folytonos osztalékhozam.'], r: ['r', 'Kockázatmentes kamatláb.'], sig: ['σ', 'Volatilitás.'], K: ['K', 'Kötési ár.'], mu: ['μ', 'A részvény várható hozama.'], nu: ['ν', 'A Merton-feladatban a fogyasztási ráta (c* = νx); az öröklejáratú opciónál a log-ár sodrása.'],
        pi: ['π', 'Részvényarány: a vagyon részvénybe fektetett hányada; π* = (μ − r)/(γσ²) az optimum.'], gam: ['γ', 'Relatív kockázatkerülés (CRRA-hasznosság paramétere).'], rho: ['ρ', 'Türelmetlenségi ráta: a hasznosság diszkontrátája.'],
        th: ['θ', 'Sharpe-arány: (μ − r)/σ.'], X: ['X', 'Vagyon (Merton); általános megállási feladatban az állapotfolyamat.'], c: ['c', 'Fogyasztási ütem (egységnyi idő alatt).'], U: ['U(c)', 'Hasznosságfüggvény; CRRA: c^{1−γ}/(1−γ).'],
        E: ['𝔼', 'Várható érték.'], Q: ['Q, Q̃', 'Kockázatsemleges mérték, illetve a részvény mint numeraire szerinti mérték.'], w: ['w', 'Wiener-folyamat.'], gpi: ['g(π)', 'Bizonyossági egyenértékű hozam állandó π részvényaránynál.'], AB: ['A, B', 'Az értékfüggvény konstansai.'],
      },
      symbols: [
        [String.raw`V_L(?:'|\(\d+\))?`, 'VL'], [String.raw`(?<![A-Za-z\\{_])V(?![A-Za-z_])`, 'V'], [String.raw`(?<![A-Za-z\\{_])g(?=\((?:X|x|S|L|\\psi)|')`, 'g'], [String.raw`g\(\\pi(?:\^\*)?\)`, 'gpi'],
        [String.raw`\\tau(?:\^\*|_L|_\{L\})?`, 'tau'], [String.raw`\\mathcal\{L\}`, 'L'], [String.raw`\\mathcal\{C\}`, 'C'], [String.raw`\\mathcal\{D\}`, 'D'], [String.raw`S\^\*|L\^\*`, 'Ss'],
        [String.raw`\\beta_(?:\+|-)`, 'beta'], [String.raw`\\beta_(?:1|2)`, 'b12'], [String.raw`\\psi(?:\^\*)?`, 'psi'], [String.raw`(?<![A-Za-z\\{_])M(?:_\\tau|_t)?(?![A-Za-z_])`, 'M'], [String.raw`(?<![A-Za-z\\{_])v\((?:\\psi|1)\)`, 'vpsi'],
        [String.raw`\\sigma(?![A-Za-z_])`, 'sig'], [String.raw`\\mu(?![A-Za-z_])`, 'mu'], [String.raw`\\nu(?![A-Za-z_])`, 'nu'], [String.raw`\\pi(?:\^\*|_t)?(?![A-Za-z_])`, 'pi'], [String.raw`\\gamma(?![A-Za-z_])`, 'gam'], [String.raw`\\rho(?![A-Za-z_])`, 'rho'], [String.raw`\\theta(?![A-Za-z_])`, 'th'],
        [String.raw`(?<![A-Za-z\\{_])X(?:_t|_\\tau|_h|_T)?(?![A-Za-z_])`, 'X'], [String.raw`(?<![A-Za-z\\{_])c(?:\^\*|_t)(?![A-Za-z_])`, 'c'], [String.raw`U\(c\)|U'\(c\)`, 'U'], [String.raw`\\mathbb\{E\}(?:\^\{?(?:Q|\\tilde\{Q\})\}?)?(?:_x|_\{?\\psi\}?)?`, 'E'], [String.raw`\\tilde\{Q\}`, 'Q'],
      ],
      terms: [
        ['optimális megállás', 'Optimális megállás', 'A jutalom várható értékét maximalizáló megállási idő keresése.'], ['megállási idő', 'Megállási idő', 'Olyan véletlen időpont, amelyről a döntés csak az addigi információn múlik.'],
        ['Snell-burkoló', 'Snell-burkoló', 'A diszkontált jutalom feletti legkisebb szupermartingál; az optimális megállás értéke.'], ['folytatási tartomány', 'Folytatási tartomány', 'Ahol V > g: itt érdemes várni.'], ['megállási tartomány', 'Megállási tartomány', 'Ahol V = g: itt meg kell állni.'],
        ['szabad határ', 'Szabad határ', 'A folytatási és megállási tartomány határa; a megoldás része.'], ['szabadhatár', 'Szabadhatár-feladat', 'Differenciálegyenlet ismeretlen helyű határral, ahol két feltétel (érték és derivált) adott.'],
        ['sima illesztés', 'Sima illesztés (smooth fit)', 'Az optimális határon az értékfüggvény deriváltja egyezik a jutaloméval.'], ['variációs egyenlőtlenség', 'Variációs egyenlőtlenség', 'max(𝓛V − rV, g − V) = 0: az optimális megállás jellemzése.'],
        ['öröklejáratú', 'Öröklejáratú (perpetual) opció', 'Lejárat nélküli, bármikor lehívható opció.'], ['orosz opció', 'Orosz opció', 'Öröklejáratú amerikai opció, amely a futó maximumot fizeti (Shepp–Shiryaev).'], ['visszatekintő', 'Visszatekintő (lookback) opció', 'A kifizetés az árfolyam futamidő alatti maximumától vagy minimumától függ.'],
        ['titkárnőprobléma', 'Titkárnőprobléma', 'A legjobb jelölt kiválasztása visszavonhatatlan döntésekkel; optimum: az első n/e jelöltet kihagyni.'], ['dinamikus programozás', 'Dinamikus programozás', 'Bellman elve: az optimális stratégia maradéka is optimális.'],
        ['Hamilton–Jacobi–Bellman', 'Hamilton–Jacobi–Bellman-egyenlet', 'Az értékfüggvény differenciálegyenlete sztochasztikus kontrollban, az irányítás szerinti maximummal.'], ['HJB', 'HJB-egyenlet', 'Hamilton–Jacobi–Bellman-egyenlet.'],
        ['értékfüggvény', 'Értékfüggvény', 'A feladat optimális értéke az állapot függvényében.'], ['sztochasztikus kontroll', 'Sztochasztikus kontroll', 'Véletlen folyamat dinamikájának optimális irányítása.'], ['CRRA', 'CRRA-hasznosság', 'Állandó relatív kockázatkerülésű hasznosság: c^{1−γ}/(1−γ).'],
        ['kockázatkerülés', 'Relatív kockázatkerülés', 'γ = −cU″(c)/U′(c): mennyire fáj az arányos ingadozás.'], ['bizonyossági egyenérték', 'Bizonyossági egyenérték', 'A kockázatos kimenettel azonos hasznosságú biztos érték.'], ['Merton-arány', 'Merton-arány', 'π* = (μ − r)/(γσ²): az optimális részvényarány.'],
        ['Kelly', 'Kelly-kritérium', 'Log-hasznosság melletti optimális arány: (μ − r)/σ².'], ['reálopció', 'Reálopció', 'Valós beruházási döntés (indítás, halasztás, bővítés) opcióként való értékelése.'], ['numeraire', 'Numeraire', 'Az árak mérésére használt pozitív árfolyam (bankszámla, részvény stb.).'],
        ['verifikáció', 'Verifikációs tétel', 'Ha egy elég sima függvény kielégíti a HJB-egyenletet vagy a variációs egyenlőtlenséget, akkor ez az értékfüggvény.'], ['Sharpe-arány', 'Sharpe-arány', '(μ − r)/σ: egységnyi kockázatra jutó többlethozam.'], ['türelmetlenség', 'Türelmetlenségi ráta', 'ρ: a jövőbeli hasznosság diszkontrátája.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizSec(c.querySelector('#viz-sec')); vizPerp(c.querySelector('#viz-perp')); vizRus(c.querySelector('#viz-rus')); vizMerton(c.querySelector('#viz-merton'));
      wireJumps(c);
    },
  };
})();
