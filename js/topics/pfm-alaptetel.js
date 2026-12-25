/* PFM · 4. fejezet: az eszközárazás I. és II. alaptétele. Erős és gyenge arbitrázs, a nem bináris, véges Ω-n leírható piac,
   az I. alaptétel (nincs arbitrázs ⇔ létezik ekvivalens martingálmérték) a szeparációs bizonyítással, a megállási idős martingál-
   kritérium, a piac teljessége és a II. alaptétel (teljes ⇔ egyértelmű martingálmérték ⇔ martingál reprezentáció), árazás nem teljes
   piacon, általánosítások (Dalang–Morton–Willinger, Delbaen–Schachermayer). Források: Márkus L.: Eszközár folyamatok modellezése,
   valamint európai és amerikai opciók árazása (ELTE, egyetemi előadások, 2023). A példák, számok és ábrák sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const pr = (v, d = 2) => (v < 0 ? `(${F(v, d)})` : F(v, d));
  const sg = (v, d = 2) => (v < 0 ? `- ${F(-v, d)}` : `+ ${F(v, d)}`);

  function modeButtons(f, labels, onPick, start = 0, where) {
    const box = document.createElement('div'); box.className = 'controls';
    const bs = labels.map((l, i) => { const b = document.createElement('button'); b.className = 'btn' + (i === start ? ' on' : ''); b.textContent = l;
      b.addEventListener('click', () => { bs.forEach(x => x.classList.toggle('on', x === b)); onPick(i); }); box.appendChild(b); return b; });
    (where || f.ctr).before(box); return bs;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    arb: { w: 900, h: 300, aria: 'Arbitrázs egy túlárazott opcióval',
      nodes: { V: party(125, 70, 'Opció vevője', 'a piac, 11-et fizet', 'mkt', 200), E: party(450, 70, 'Arbitrazsőr', 'eladja és replikálja', 'me', 220), K: party(785, 70, 'Bank', 'hitel, r = 5%', 'bank', 180), R: party(450, 235, 'Részvénypiac', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'opcióár 11,00', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'T-ben (S(1) − 100)⁺', color: 'c2', lane: -1 },
        { from: 'K', to: 'E', label: 'hitel 57,14', color: 'c1', lane: -1 }, { from: 'E', to: 'K', label: 'T-ben 60,00', color: 'c4', lane: -1 },
        { from: 'E', to: 'R', label: '0,667 db részvény: 66,67', color: 'c4' }],
      caption: 'Egyperiódusú bináris piac (a = −10%, b = 20%, r = 5%). A vételi opció fair ára 9,52, de valaki 11-et fizet érte. Az arbitrazsőr eladja, és a replikáló portfóliót (0,667 részvény, 57,14 hitel) 9,52-ből felépíti: azonnal 1,48 marad nála, és T-ben a portfólió mindkét állapotban pontosan a kifizetést adja. Kezdőtőke nélkül, kockázat nélkül nyert: arbitrázs. Ez a mechanizmus kényszeríti az árakat a martingálmérték szerinti értékre.' },
    arbcf: { type: 'cf', n: 1, w: 760, rowH: 120, left: 230, right: 120, ticks: ['0', '1 (felfelé lépés után)'],
      rows: [{ name: 'Opció (eladott)', sub: 'ár (+), kifizetés (−)', flows: [{ t: 0, v: 11, text: '+11,00' }, { t: 1, v: -20, text: '−20,00' }] },
        { name: 'Részvény (0,667 db)', sub: 'vétel (−), eladás (+)', flows: [{ t: 0, v: -66.67, text: '−66,67' }, { t: 1, v: 80, text: '+80,00' }] },
        { name: 'Hitel', sub: 'felvét (+), törlesztés (−)', flows: [{ t: 0, v: 57.14, text: '+57,14' }, { t: 1, v: -60, text: '−60,00' }] },
        { name: 'Nettó', sub: 'az arbitrazsőr', flows: [{ t: 0, v: 1.48, text: '+1,48 most', color: 'c3' }] }],
      caption: 'Pénzmozgások, ha az ár felfelé lép (S(1) = 120): a nettó T-ben −20 + 80 − 60 = 0. Ha lefelé lép (S(1) = 90): az opció nem fizet, a részvény 60-at ér, ebből a 60 hitel törleszthető, a nettó ismét 0. Az 1,48 nyereség a 0. időpontban biztos.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 4. fejezet</p>
  <h1>Az eszközárazás alaptételei: arbitrázs, martingálmérték, teljesség</h1>
  <p class="hero-lead">Eddig a bináris piacon dolgoztunk, ahol a martingálmérték egyetlen képlettel adódott. Most elhagyjuk a binárisságot: a részvényár véges sok értéket vehet fel. Két kérdésre felel a két alaptétel. Mikor létezik egyáltalán martingálmérték? Pontosan akkor, ha nincs arbitrázs. Mikor egyértelmű? Pontosan akkor, ha a piac teljes, azaz minden követelés replikálható. A bizonyítás geometriai: a nulla tőkéből elérhető kifizetések altere és a „biztos nyereségek” halmaza közé egy hipersík fér, és ennek normálvektora a martingálmérték.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\nexists\ \text{arbitrázs} \iff \exists\, Q \sim P:\ \tfrac{S(t)}{B(t)}\ Q\text{-martingál}}, \qquad \htmlClass{c-prem}{\text{teljes} \iff Q\ \text{egyértelmű}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>I. alaptétel: arbitrázsmentesség és martingálmérték</span><span><i class="c-prem-bg"></i>II. alaptétel: teljesség és egyértelműség</span></div>
  </div>
  <ol class="story">
    <li><a href="#e-arb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M14 44 H106" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M60 44 V14" stroke="var(--hero-accent)" stroke-width="3"/><path d="M52 22 L60 12 L68 22" stroke="var(--hero-accent)" stroke-width="3" fill="none"/></svg><b>1. Arbitrázs</b><span>semmiből biztos nyereség</span></a></li>
    <li><a href="#e-elso"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 54 L110 10" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="62" y="34" width="40" height="22" fill="currentColor" opacity=".35"/></svg><b>2. I. alaptétel</b><span>szeparáló hipersík</span></a></li>
    <li><a href="#e-tri"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 56 L100 56 L60 8 Z" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M36 40 L84 28" stroke="var(--hero-accent)" stroke-width="3"/></svg><b>3. Sok mérték</b><span>nem teljes piac</span></a></li>
    <li><a href="#e-masodik"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 56 L100 56 L60 8 Z" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><circle cx="60" cy="34" r="6" fill="var(--hero-accent)"/></svg><b>4. II. alaptétel</b><span>egyetlen mérték</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#e-hatter">Elmélet</a><a href="#e-arb">Arbitrázs</a><a href="#e-elso">I. alaptétel</a><a href="#e-tri">Trinomiális piac</a><a href="#e-masodik">II. alaptétel</a><a href="#e-teljes">Teljessé tétel</a><a href="#e-altal">Általánosítások</a><a href="#e-folyamat">Arbitrázs a gyakorlatban</a><a href="#e-hibak">Hibák</a><a href="#e-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="e-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Véges Ω-n leírható piac</b><i>finite market</i><p>Diszkrét idő, véges horizont, és a részvényár csak véges sok értéket vehet fel (a bináris modellben $2^T$ pályát, a háromértékű, ternáris modellben $3^T$-t). Ekkor az összes lehetséges pálya véges halmaz: $\Omega = \{\omega_1, \dots, \omega_d\}$, és minden pálya pozitív valószínűségű.</p></div>
  <div><b>Valószínűségi változó mint vektor</b><i>random variable as vector</i><p>Véges Ω-n egy X valószínűségi változó egyszerűen a d lehetséges értéke: $(X(\omega_1), \dots, X(\omega_d)) \in \mathbb{R}^d$. Egy Q mérték is vektor: $(q_1, \dots, q_d)$, $q_i \gt 0$, $\sum q_i = 1$, és a várható érték skalárszorzat: $\mathbb{E}_Q X = \langle X, q\rangle$.</p></div>
  <div><b>Erős arbitrázs</b><i>arbitrage</i><p>Önfinanszírozó stratégia, amely 0-ból indul ($V_\pi(0) = 0$), soha nem veszít ($P(V_\pi(t) \ge 0) = 1$ minden t-re), és a végén pozitív valószínűséggel nyer: $P(V_\pi(T) \gt 0) \gt 0$. Köznyelven: „ingyen ebéd”.</p></div>
  <div><b>Gyenge arbitrázs</b><i>weak arbitrage</i><p>0-ból indul, a végén biztosan nem negatív, és várhatóan pozitív, de közben negatív is lehet. Véges horizonton gyenge arbitrázsból erős is készíthető (lemma).</p></div>
  <div><b>Elérhető követelés</b><i>attainable claim</i><p>Olyan X kifizetés, amelyet valamely önfinanszírozó stratégia végső tőkéje pontosan előállít: $X = V_\pi(T)$. A 0-ból elérhetők halmaza $\Sigma_0$, ez lineáris altér.</p></div>
  <div><b>Ekvivalens martingálmérték</b><i>equivalent martingale measure, EMM</i><p>Olyan Q, amely P-vel ekvivalens (véges Ω-n: minden pálya pozitív Q-valószínűségű), és amely mellett a diszkontált ár $S(t)/B(t)$ martingál. A bináris piacon ez volt P*.</p></div>
  <div><b>Teljes piac</b><i>complete market</i><p>Minden valószínűségi változó (minden követelés) elérhető, azaz replikálható önfinanszírozó stratégiával. Teljes piacon minden derivatívának egyetlen arbitrázsmentes ára van.</p></div>
  <div><b>Lineáris altér, konvex halmaz</b><i>subspace, convex set</i><p>Altér: zárt az összeadásra és a számmal szorzásra (például egy origón átmenő egyenes vagy sík). Konvex: bármely két pontjával a köztük lévő szakaszt is tartalmazza.</p></div>
  <div><b>Szeparáló hipersík</b><i>separating hyperplane</i><p>Ha egy altér és egy tőle diszjunkt (kompakt) konvex halmaz adott, van olyan lineáris funkcionál ℓ, amely az altéren 0, a konvex halmazon pozitív. Ez a Hahn–Banach-tételen alapuló szeparációs tétel; $\mathbb{R}^d$-ben ℓ skalárszorzat egy q vektorral (Riesz-reprezentáció).</p></div>
  <div><b>Indikátor</b><i>χ_A</i><p>$\chi_A(\omega) = 1$, ha ω ∈ A, egyébként 0. Az $\mathbb{E}(X\chi_A) = \mathbb{E}(Y\chi_A)$ minden $A \in \mathcal{F}_t$-re pontosan azt jelenti, hogy $\mathbb{E}(Y \mid \mathcal{F}_t) = X$ (ha X $\mathcal{F}_t$-mérhető).</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az arbitrázsmentes árazás gondolata Stephen Ross 1970-es évekbeli munkáiból ered: megfigyelte, hogy az arbitrázs hiánya ekvivalens azzal, hogy létezik pozitív „állapotár” minden lehetséges jövőbeli állapotra, vagyis egy kockázatsemleges mérték. A martingálelméleti megfogalmazás J. Michael Harrison és David Kreps (1979), valamint Harrison és Stanley Pliska (1981) cikkeiben jelent meg; az utóbbi bizonyította véges Ω-n mindkét alaptételt. A véges értékkészlet feltételét Robert Dalang, Andrew Morton és Walter Willinger hagyta el 1990-ben; a bizonyításuk igen nehézkes volt, egyszerűbbet Walter Schachermayer (1992) és L. C. G. Rogers (1994) adott. Folytonos időben az arbitrázsmentesség nem elég: Freddy Delbaen és Schachermayer 1994-ben a „no free lunch with vanishing risk” feltétellel mondta ki a megfelelő tételt. Az „alaptétel” név (Fundamental Theorem of Asset Pricing) Dybvigtől és Rosstól származik.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Nincs ingyen ebéd ⇔ van árazó mérték</strong><p>Ha nincs arbitrázs, akkor létezik olyan mérték, amely szerint minden diszkontált ár martingál, és fordítva. Az árak tehát mindig felírhatók valamilyen kockázatsemleges várható értékként.</p></div>
  <div class="tile t2"><strong>Egy mérték ⇔ mindent lehet replikálni</strong><p>Ha minden követelés elérhető, a martingálmérték egyértelmű; ha egyértelmű, minden elérhető. Két kimenethez két eszköz kell; három kimenetnél egy részvény és egy kötvény kevés.</p></div>
  <div class="tile t3"><strong>Nem teljes piacon: ársáv</strong><p>Ha sok martingálmérték van, egy nem elérhető követelés arbitrázsmentes ára egy intervallumba esik, amelynek két vége a felülről, illetve alulról fedező legolcsóbb, illetve legdrágább portfólió értéke.</p></div>
</div>

<details class="derive"><summary>Levezetés: az I. alaptétel bizonyítása (mindkét irány)</summary>
<p><b>(⇒) Ha van martingálmérték, nincs arbitrázs.</b> Önfinanszírozó stratégiára a diszkontált értékfolyamat növekménye $\Delta\tilde{V}(t) = \gamma(t)\Delta\tilde{S}(t)$ (ugyanaz a számolás, mint a bináris esetben, csak a mérhetőséget használja). Q mellett $\Delta\tilde{S}$ martingáldifferencia, γ előrejelezhető, így $\tilde{V}$ Q-martingál, és $\mathbb{E}_Q\tilde{V}(T) = \tilde{V}(0)$. Ha $V_\pi(0) = 0$, akkor $\mathbb{E}_Q V_\pi(T) = 0$. Egy nemnegatív, nulla várható értékű változó Q-szerint 1 valószínűséggel 0, és mivel Q ~ P, P szerint is: $P(V_\pi(T) \gt 0) = 0$. Nincs tehát arbitrázs.</p>
<p><b>(⇐) Ha nincs arbitrázs, van martingálmérték. 1. lépés: két halmaz.</b> $\Sigma_0 = \{Z : \exists\pi \in \text{SF},\ V_\pi(0) = 0,\ V_\pi(T) = Z\}$ a 0-ból elérhető végső tőkék halmaza; ez lineáris altér, mert önfinanszírozó stratégiák lineáris kombinációja is önfinanszírozó. $\Sigma_1 = \{Z \ge 0 : \mathbb{E}Z \ge 1\}$ konvex. Ha nincs arbitrázs, diszjunktak: egy közös elem gyenge arbitrázs lenne, abból pedig (a lemma szerint) erős is készíthető.</p>
<p><b>2. lépés: szeparálás.</b> $\mathbb{R}^d$-ben van ℓ lineáris funkcionál, $\ell(X) = \langle X, q\rangle$, amelyre $\ell = 0$ a $\Sigma_0$-n és $\ell \gt 0$ a $\Sigma_1$-en. Normáljuk úgy, hogy $\sum q_i = 1$. Az i-edik egységvektor alkalmas $c \gt 1/P(\omega_i)$ többszöröse $\Sigma_1$-ben van, ezért $q_i = \ell(e_i) \gt 0$: a $Q(\omega_i) = q_i$ hozzárendelés P-vel ekvivalens valószínűségi mérték, és $\mathbb{E}_Q X = \ell(X)$, tehát $\mathbb{E}_Q Z = 0$ minden $Z \in \Sigma_0$-ra.</p>
<p><b>3. lépés: Q martingálmérték.</b> A megállási idős kritérium (lásd a 2. szakaszt) szerint elég, hogy minden τ megállási időre $\mathbb{E}_Q\big(S(\tau)/B(\tau) - S(0)/B(0)\big) = 0$, ehhez pedig az, hogy ez a változó $\Sigma_0$-ban van. A stratégia: $\gamma(t) = \chi_{\{\tau \gt t-1\}}$ (τ-ig tartunk egy részvényt), $\beta(t) = \frac{S(\tau)}{B(\tau)}\chi_{\{\tau \le t-1\}} - \frac{S(0)}{B(0)}$ (az elején a részvényt hitelből vesszük, τ-ban eladjuk, és a bevételt kötvénybe tesszük). Ez előrejelezhető, önfinanszírozó, 0-ból indul, és</p>
$$V_\pi(T) = B(T)\Big(\frac{S(\tau)}{B(\tau)} - \frac{S(0)}{B(0)}\Big) \in \Sigma_0 \quad\Longrightarrow\quad \mathbb{E}_Q\frac{S(\tau)}{B(\tau)} = \frac{S(0)}{B(0)}$$
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Az Ω véges: diszkrét idő, véges horizont, véges sok lehetséges ár.</b> Így minden valószínűségi változó egy $\mathbb{R}^d$-beli vektor, a mérhetőséggel nem kell foglalkozni, és a szeparáció véges dimenzióban elemi. Végtelen Ω-n (Dalang–Morton–Willinger) a tétel igaz marad, de a bizonyítás sokkal nehezebb, folytonos időben pedig erősebb feltétel kell.</p>
<p><b>2. Minden pálya pozitív valószínűségű.</b> Így az „1 valószínűséggel” és a „minden ω-ra” ugyanazt jelenti, és az ekvivalens mérték egyszerűen az, amely minden pályának pozitív súlyt ad. Ha egy pálya nulla valószínűségű lenne, kihagyhatnánk Ω-ból.</p>
<p><b>3. A stratégiák önfinanszírozók, nincs tranzakciós költség és korlátozás.</b> Ettől lesz $\Sigma_0$ lineáris altér. Short-tilalom vagy költségek mellett csak konvex kúp lenne, és az alaptételek módosulnak (például a martingálmérték helyett szupermartingál-mérték kell).</p>
<p><b>4. Véges a horizont (T &lt; ∞).</b> A gyenge arbitrázsból erőset készítő lemma ezen múlik: van egy utolsó időpont, amikor az érték negatív lehet. Végtelen horizonton a „duplázó” stratégiák miatt a tétel nem feltétlenül igaz.</p>
<p><b>5. Van egy kockázatmentes eszköz (kötvény), és azzal diszkontálunk.</b> A kötvény a numéraire; a martingál tulajdonság a kötvényegységben mért árakra vonatkozik. Másik numéraire-rel másik martingálmérték adódna (ez a mértékcsere egyik alapgondolata).</p>
<p><b>6. A teljességhez: legalább annyi független eszköz, ahány lehetséges kimenet van lépésenként.</b> Egy periódusban k kimenet esetén a kifizetések k dimenziós teret alkotnak; ezt a kötvény és a részvények kifizetésvektorainak ki kell feszíteniük. A bináris piacon két kimenethez két eszköz elég.</p>
</div>
</section>

<section class="sec" id="e-arb">
<h2><span class="num">1</span>Az arbitrázs fajtái</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Erős arbitrázs</span>$$V_\pi(0) = 0,\quad P(V_\pi(t) \ge 0) = 1\ \forall t,\quad P(V_\pi(T) \gt 0) \gt 0$$<p>Kezdőtőke nélkül, veszteség kockázata nélkül, pozitív valószínűséggel pozitív hozam.</p></div>
  <div class="fcard"><span class="flabel">Gyenge arbitrázs</span>$$V_\pi(0) = 0,\quad V_\pi(T) \ge 0,\quad \mathbb{E}V_\pi(T) \gt 0$$<p>Közben negatív is lehet, csak a végén biztosan nemnegatív. Egy π stratégia <b>megengedett</b>, ha értéke végig nemnegatív.</p></div>
  <div class="fcard"><span class="flabel">Lemma</span>$$T \lt \infty:\ \text{gyenge arbitrázs} \Rightarrow \text{erős arbitrázs}$$<p>Végtelen horizonton ez már nem feltétlenül igaz.</p></div>
</div>
<details class="derive"><summary>Levezetés: gyenge arbitrázsból erős arbitrázs („levágás”)</summary>
<p>Ha a gyenge arbitrázs értéke végig nemnegatív, kész vagyunk. Különben van egy <b>utolsó</b> időpont, $t_0$, amikor az érték pozitív valószínűséggel negatív: van olyan $x \lt 0$, hogy $A = \{V_\pi(t_0) = x\}$-re $P(A) \gt 0$, és $t \gt t_0$-ra $V_\pi(t) \ge 0$. Az ötlet: a stratégia $t_0$ után A-n x-ről legalább 0-ra növeli az értéket; ezt a növelést tartsuk meg, minden mást „vágjunk le”. Az új stratégia A-n kívül és $t \le t_0$-ra azonosan 0; ha $t \gt t_0$ és ω ∈ A:</p>
$$\bar\beta(t) = \beta(t) - \frac{x}{B(t_0)}, \qquad \bar\gamma(t) = \gamma(t)$$
<p>Ez előrejelezhető ($\chi_A$ $\mathcal{F}_{t_0}$-mérhető), önfinanszírozó (a $t_0 + 1$-edik átrendezésnél $\beta(t_0+1)B(t_0) + \gamma(t_0+1)S(t_0) - x = V_\pi(t_0) - x = 0$), 0-ból indul, és $t \gt t_0$-ra A-n $V_{\bar\pi}(t) = V_\pi(t) - x\,B(t)/B(t_0) \gt 0$. Tehát $P(V_{\bar\pi}(T) \gt 0) \ge P(A) \gt 0$, és sehol nem negatív: erős arbitrázs. Kezdőtőke nélkül kölcsönvettük a hiányzó |x| összeget kötvényben, és a stratégia többi része visszafizeti.</p>
</details>
<p>A bináris piacon már láttuk, hogy $r \le a$ vagy $b \le r$ esetén van arbitrázs: az elsőben hitelből részvényt veszünk, a másodikban a részvényt shortoljuk és betétbe tesszük. A következő ügylet egy gyakorlatiasabb arbitrázst mutat: egy derivatíva ára tér el a replikálás költségétől.</p>
<div class="deal" data-deal="arb"></div>
<div class="deal" data-deal="arbcf"></div>
</section>

<section class="sec" id="e-elso">
<h2><span class="num">2</span>Az eszközárazás I. alaptétele</h2>
<div class="fcard wide">$$\text{Véges } \Omega\text{-n leírható diszkrét idejű kötvény–részvény piacon:}\qquad \nexists\ \text{arbitrázs} \iff \exists\ Q \sim P\ \text{martingálmérték}$$<p>„There is no free lunch on the market.” A martingálmérték nem feltétlenül egyértelmű; a tétel csak a létezésről szól.</p></div>
<p>A bizonyításban egy hasznos martingál-kritérium is szerepel: ha egy adaptált, integrálható Y folyamat várható értéke nemcsak rögzített időpontokban, hanem <b>minden megállási időben</b> is ugyanannyi, akkor Y martingál.</p>
<details class="derive"><summary>Levezetés: a megállási idős martingál-kritérium</summary>
<p>Legyen t rögzített és $A \in \mathcal{F}_t$. A $\tau_A = t$ (ha ω ∈ A), $\tau_A = T$ (különben) véletlen időpont megállási idő: s &lt; t-re $\{\tau_A \le s\} = \emptyset$, $t \le s \lt T$-re $= A \in \mathcal{F}_t \subseteq \mathcal{F}_s$, s = T-re $= \Omega$. A konstans T is megállási idő, ezért</p>
$$\mathbb{E}\big(Y(t)\chi_A + Y(T)\chi_{\bar A}\big) = \mathbb{E}Y(\tau_A) = \mathbb{E}Y(0) = \mathbb{E}Y(T) = \mathbb{E}\big(Y(T)\chi_A + Y(T)\chi_{\bar A}\big)$$
<p>A közös tagot elhagyva $\mathbb{E}(Y(t)\chi_A) = \mathbb{E}(Y(T)\chi_A)$ minden $A \in \mathcal{F}_t$-re, ami a feltételes várható érték definíciója szerint $Y(t) = \mathbb{E}(Y(T) \mid \mathcal{F}_t)$: Y martingál.</p>
</details>
<p><b>A bizonyítás geometriája két állapot esetén.</b> Egy periódus, két kimenet (fel, le): minden kifizetés egy pont a síkon, $(X_{\text{fel}}, X_{\text{le}})$. A 0-ból elérhető kifizetések $\Sigma_0$ altere egy origón átmenő egyenes: γ részvény hitelből, $\gamma S_0\big((1+b) - (1+r),\ (1+a) - (1+r)\big)$. A $\Sigma_1$ halmaz a pozitív síknegyed „távoli” része. Ha az egyenes átmegy a pozitív síknegyeden, van arbitrázs; ha nem, a két halmaz szétválasztható, és a szeparáló egyenes normálvektora éppen $(p^*, q^*)$.</p>
<div class="viz" id="viz-geo"></div>
</section>

<section class="sec" id="e-tri">
<h2><span class="num">3</span>Nem bináris piac: a trinomiális modell</h2>
<p>Most legyen egy periódus és három lehetséges hozam: $b \gt c \gt a$ (fel, közép, le). Egy Q mérték három valószínűség, $(q_u, q_m, q_d)$, amelyek a háromszög (szimplex) pontjai. A martingálfeltétel egyetlen lineáris egyenlet:</p>
<div class="fcard wide">$$q_u b + q_m c + q_d a = r, \qquad q_u + q_m + q_d = 1, \qquad q_u, q_m, q_d \gt 0$$<p>Két egyenlet, három ismeretlen: a megoldások egy szakaszt alkotnak a háromszög belsejében. Ha ez a szakasz nem üres (vagyis $a \lt r \lt b$), nincs arbitrázs (I. alaptétel), de végtelen sok martingálmérték van, tehát a piac nem teljes (II. alaptétel). Egy nem elérhető követelés minden ekvivalens martingálmérték szerint más árat kap: az arbitrázsmentes árak egy nyílt intervallumot alkotnak.</p></div>
<div class="viz" id="viz-tri"></div>
<p>A szakasz végpontjai nem valódi (ekvivalens) martingálmértékek, mert ott valamelyik állapot valószínűsége 0. Az ársáv két vége azonban fontos jelentésű: a felső vég a <b>felülről fedezés</b> (szuperreplikáció) költsége, vagyis a legolcsóbb olyan portfólióé, amely minden állapotban legalább a kifizetést adja; az alsó vég a legdrágább olyan portfólió értéke, amely minden állapotban legfeljebb a kifizetést adja. Ez a jegyzeten túlmutató, de standard eredmény (a felülről fedezés dualitása).</p>
</section>

<section class="sec" id="e-masodik">
<h2><span class="num">4</span>Teljesség és az eszközárazás II. alaptétele</h2>
<p>Egy piac <b>teljes</b>, ha tetszőleges X valószínűségi változóhoz létezik olyan $\pi_X$ önfinanszírozó stratégia, amely végső tőkeként előállítja: $X = V_{\pi_X}(T)$. A bináris piac teljes: a martingál reprezentációval minden X-hez megkonstruáltuk a replikáló stratégiát. Az ugró és a sztochasztikus volatilitású modellek általában nem teljesek.</p>
<div class="fcard wide">$$\text{Ha létezik } Q^* \text{ martingálmérték, akkor ekvivalens:}\quad (1)\ \text{a piac teljes} \iff (2)\ Q^*\ \text{az egyetlen martingálmérték} \iff (3)\ M(t) = M_0 + \sum_{s=1}^{t}\alpha(s)\Delta m(s)\ \ \forall M$$<p>A (3)-ban $\Delta m(s) = \tilde{S}(s) - \tilde{S}(s-1)$, ami a bináris alapmartingál-differencia $S(s-1)/B(s)$-szerese; ez $\mathcal{F}_{s-1}$-mérhető, így beolvasztható α(s)-be.</p></div>
<details class="derive"><summary>Levezetés: a II. alaptétel bizonyításának lépései</summary>
<p><b>(1 ⇒ 2)</b> Ha két különböző martingálmérték van, $Q^*(A) \ne Q^{**}(A)$ valamely A-ra. A teljesség miatt $\chi_A$ elérhető: $V_\pi(T) = \chi_A$. Mindkét mérték szerint $\tilde{V}_\pi$ martingál, ezért $\mathbb{E}^*\chi_A = B(T)\tilde{V}_\pi(0) = \mathbb{E}^{**}\chi_A$, azaz $Q^*(A) = Q^{**}(A)$: ellentmondás.</p>
<p><b>(2 ⇒ 1)</b> Legyen $\Sigma_2 = \{X : \mathbb{E}^*X = 0\}$. Mindig $\Sigma_0 \subseteq \Sigma_2$. Ha $\Sigma_0 \ne \Sigma_2$, van $x \ne 0$, $x \in \Sigma_2$, $x \perp \Sigma_0$. Kis ε-ra $q^* - \varepsilon x$ minden koordinátája pozitív; normálva egy $q^{**}$ mértéket kapunk, amely szintén merőleges $\Sigma_0$-ra, így (ugyanúgy, mint az I. alaptételnél) martingálmérték. Az egyértelműség miatt $q^{**} = q^*$, amiből x a $q^*$ számszorosa és rá merőleges, tehát x = 0: ellentmondás. Így $\Sigma_0 = \Sigma_2$. Ekkor tetszőleges Y-ra $Y - \mathbb{E}^*Y \in \Sigma_2 = \Sigma_0$ elérhető 0-ból, és a kötvényállományt $\mathbb{E}^*(Y/B(T))$-vel megnövelve Y-t állítjuk elő: a piac teljes.</p>
<p><b>(1 ⇒ 3)</b> Legyen $X = M(T)B(T)$, és π egy X-et előállító stratégia. $\tilde{V}_\pi$ martingál, és $\tilde{V}_\pi(t) = \mathbb{E}^*(M(T) \mid \mathcal{F}_t) = M(t)$, így $\Delta M(t) = \Delta\tilde{V}_\pi(t) = \gamma(t)\Delta\tilde{S}(t)$: a reprezentáció α = γ-val.</p>
<p><b>(3 ⇒ 1)</b> Tetszőleges X-re $M(t) = \mathbb{E}^*(X/B(T) \mid \mathcal{F}_t)$, és a reprezentációból a stratégia $\gamma(t) = \alpha(t)$, $\beta(t) = M(t) - \gamma(t)\tilde{S}(t)$. Ez előrejelezhető, önfinanszírozó, és $V_\pi(t) = M(t)B(t)$, tehát $V_\pi(T) = X$. Ugyanaz a konstrukció, mint az elégségességi lemmánál.</p>
</details>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Következmény: bináris piac</span>$$\text{martingál reprezentáció} \Rightarrow \text{teljes},\ P^*\ \text{egyértelmű}$$<p>A bináris piacon mindhárom ekvivalens állítás teljesül.</p></div>
  <div class="fcard"><span class="flabel">Árazás véges, teljes piacon</span>$$C_{f_T} = \mathbb{E}^*\big[(1+r)^{-T}f_T\big]$$<p>Az elégségességi lemma bizonyítása csak a reprezentáció létezését használta, a binárisságot nem; ugyanez igaz az amerikai opciók árazására.</p></div>
  <div class="fcard"><span class="flabel">Nem teljes piacon</span>$$C \in \Big(\inf_{Q}\mathbb{E}_Q\big[\tilde{f}_T\big]B(0),\ \sup_{Q}\mathbb{E}_Q\big[\tilde{f}_T\big]B(0)\Big)$$<p>Nem elérhető követelésnél minden ekvivalens martingálmérték egy-egy arbitrázsmentes árat ad; elérhetőnél mind ugyanazt.</p></div>
</div>
</section>

<section class="sec" id="e-teljes">
<h2><span class="num">5</span>A piac teljessé tétele egy újabb eszközzel</h2>
<p>A trinomiális piacon három kimenet van, de csak két eszköz: a kötvény és a részvény. A kifizetésvektoraik egy kétdimenziós síkot feszítenek ki $\mathbb{R}^3$-ban, ezért egy általános követelés nem replikálható, csak közelíthető. Ha egy harmadik, független kifizetésű eszközzel (például egy vételi opcióval) is lehet kereskedni, a három vektor kifeszíti az egész teret: a piac teljessé válik, és minden követelés egyértelműen árazható. A harmadik eszköz piaci ára egyben kiválasztja a martingálmértéket a szakaszról. Ezért mondják, hogy a gyakorlatban a likvid opciók árai „teljessé teszik” a piacot, és ezekhez kalibrálják a modelleket.</p>
<div class="viz" id="viz-compl"></div>
</section>

<section class="sec" id="e-altal">
<h2><span class="num">6</span>Általánosítások</h2>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Dalang–Morton–Willinger (1990)</span>$$\exists\,Q \sim P:\ S\ Q\text{-martingál} \iff V_\pi(T) - V_\pi(0) \ge 0 \Rightarrow V_\pi(T) = V_\pi(0)$$<p>Diszkrét idő, véges horizont, de tetszőleges (nemnegatív valós) árak, d részvény, r = 0. A Q választható korlátos Radon–Nikodym-deriválttal: $dQ/dP \lt C$. A nehézség az egylépéses feltételes valószínűségek mérhető konstrukciója.</p></div>
  <div class="fcard"><span class="flabel">Delbaen–Schachermayer (1994)</span>$$\text{NFLVR} \iff \exists\,Q \sim P:\ S\ \sigma\text{-martingál}$$<p>Folytonos időben, szemimartingál árfolyamatra a „no free lunch with vanishing risk” (nincs ingyen ebéd eltűnő kockázattal) feltétel az arbitrázsmentesség megfelelője.</p></div>
  <div class="fcard"><span class="flabel">„No good deal” piacok</span>$$\text{nincs aránytalanul jó ügylet}$$<p>A valóságban az is problémás, ha igen kis kockázattal aránytalanul nagy nyereség érhető el. Az ezt is kizáró modellek („no good deal”, Cochrane és Saá-Requejo) szűkebb ársávot adnak nem teljes piacon.</p></div>
</div>
</section>

<section class="sec" id="e-folyamat">
<h2><span class="num">7</span>Hogyan tűnik el egy arbitrázs a gyakorlatban?</h2>
<ol class="steps">
  <li><span class="who">Arbitrazsőr (bank, alap)</span><b>Az eltérés észlelése.</b> Árazómodell vagy egyszerű paritás (például put–call paritás) alapján összeveti a jegyzett árat a replikálás költségével; az eltérésnek nagyobbnak kell lennie a tranzakciós költségeknél és az árrésnél.</li>
  <li><span class="who">Arbitrazsőr</span><b>A replikáló portfólió kiszámítása.</b> Megállapítja, melyik oldal drága: azt eladja, a replikáló portfóliót (részvény, hitel vagy betét) megveszi.</li>
  <li><span class="who">Arbitrazsőr és piac</span><b>Egyidejű végrehajtás.</b> A lábakat egyszerre (gyakran algoritmussal, „csomagban”) köti meg, hogy közben ne mozduljon az ár; a nyereség a kötés pillanatában rögzül.</li>
  <li><span class="who">Arbitrazsőr</span><b>Tartás és átrendezés.</b> Több periódusnál a replikáló stratégiát önfinanszírozóan igazítja; letétet tart a short lábakra.</li>
  <li><span class="who">Piac</span><b>Az árak visszaállnak.</b> Sok szereplő teszi ugyanezt: a drága eszközt eladják, az olcsót veszik, így az árak a replikálás költsége felé mozdulnak, és az arbitrázs eltűnik. Ezért feltételezhetjük modellben, hogy nincs arbitrázs, és ezért léteznek a martingálmértékek.</li>
  <li><span class="who">Arbitrazsőr, lejáratkor</span><b>Lezárás.</b> A replikáló portfólió pontosan fedezi az eladott kötelezettséget; a kezdeti különbözet a nyereség.</li>
</ol>
</section>

<section class="sec" id="e-hibak">
<h2><span class="num">8</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Arbitrázsmentes piacon a martingálmérték egyértelmű.</b><p class="ok">✓ Az I. alaptétel csak a létezést adja. Egyértelmű pontosan akkor, ha a piac teljes (II. alaptétel).</p></div>
  <div class="bad"><b>✗ Nem teljes piacon nincs arbitrázsmentes ár.</b><p class="ok">✓ Van, de nem egyetlen: egy nem elérhető követelés minden ekvivalens martingálmértékhez más arbitrázsmentes árat kap, és ezek egy intervallumot alkotnak.</p></div>
  <div class="bad"><b>✗ Az arbitrázs olyan ügylet, amely várhatóan nyereséges.</b><p class="ok">✓ Kezdőtőke nélkül, <b>egyetlen kimenetben sem</b> veszít, és pozitív valószínűséggel nyer. A várhatóan nyereséges, de kockázatos ügylet nem arbitrázs.</p></div>
  <div class="bad"><b>✗ A martingálmérték bármilyen mérték lehet, amely mellett a diszkontált ár martingál.</b><p class="ok">✓ P-vel ekvivalensnek kell lennie: véges Ω-n minden pályának pozitív valószínűséget ad. A szakasz végpontjai (valamelyik állapot 0 súlyú) nem ekvivalens mértékek.</p></div>
  <div class="bad"><b>✗ Teljes piachoz elég sok részvény.</b><p class="ok">✓ Független kifizetésű eszközökből kell legalább annyi, ahány kimenet van lépésenként. Két egymás többszörösét fizető részvény nem ad új irányt.</p></div>
</div>
</section>

<section class="sec" id="e-quiz">
<h2><span class="num">9</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Definiáld az erős és a gyenge arbitrázst! Miért elég gyengét találni véges horizonton?</summary>
<div class="ans">Erős: $V(0) = 0$, $V(t) \ge 0$ minden t-re, $P(V(T) \gt 0) \gt 0$. Gyenge: $V(0) = 0$, $V(T) \ge 0$, $\mathbb{E}V(T) \gt 0$. Véges horizonton az utolsó negatív értékű időpont után „levágással” erős arbitrázs készíthető.</div></details>
<details><summary>Mondd ki az I. alaptételt, és bizonyítsd a könnyebb irányt!</summary>
<div class="ans">Véges Ω-n: nincs arbitrázs ⇔ létezik ekvivalens martingálmérték. (⇐ a könnyebb, a martingálmérték létezéséből:) $\tilde{V}$ Q-martingál, ezért 0-ból indulva $\mathbb{E}_QV(T) = 0$; nemnegatív V(T) esetén Q-szerint, és Q ~ P miatt P-szerint is V(T) = 0 majdnem biztosan.</div></details>
<details><summary>Mi a $\Sigma_0$ és a $\Sigma_1$ halmaz, és milyen szerepük van a bizonyításban?</summary>
<div class="ans">$\Sigma_0$: a 0-ból önfinanszírozóan elérhető végső tőkék (lineáris altér). $\Sigma_1$: a nemnegatív, legalább 1 várható értékű változók (konvex). Arbitrázsmentességnél diszjunktak, így szeparálhatók; a szeparáló funkcionál normált vektora a martingálmérték.</div></details>
<details><summary>Trinomiális piac: b = 20%, c = 2%, a = −10%, r = 5%. Add meg a martingálmértékek halmazát, és egy K = 100-as call ársávját (S(0) = 100)!</summary>
<div class="ans">$0{,}2q_u + 0{,}02q_m - 0{,}1q_d = 0{,}05$, $q_u + q_m + q_d = 1$. A szakasz végpontjai: $(1/6, 5/6, 0)$ és $(1/2, 0, 1/2)$. A kifizetés (20, 2, 0), az ár $(20q_u + 2q_m)/1{,}05$, amely a végpontokban 4,76 és 9,52; az arbitrázsmentes árak a (4,76; 9,52) nyílt intervallum.</div></details>
<details><summary>Mondd ki a II. alaptételt! Miért teljes a bináris piac, és miért nem a trinomiális?</summary>
<div class="ans">Ha van martingálmérték: teljes ⇔ egyértelmű ⇔ minden martingál reprezentálható. Bináris: a reprezentációs tétel teljesül, tehát teljes. Trinomiális (egy részvénnyel): végtelen sok martingálmérték van, tehát nem teljes; a kötvény és a részvény kifizetései csak egy síkot feszítenek ki a háromdimenziós térben.</div></details>
<details><summary>Bizonyítsd, hogy teljes piacon a martingálmérték egyértelmű!</summary>
<div class="ans">Ha $Q^*(A) \ne Q^{**}(A)$, a $\chi_A$ replikálható: $V_\pi(T) = \chi_A$. Mindkét mérték szerint $\mathbb{E}\chi_A = B(T)\tilde{V}_\pi(0)$, tehát $Q^*(A) = Q^{**}(A)$, ellentmondás.</div></details>
<details><summary>Hogyan lehet egy nem teljes piacot teljessé tenni, és mit jelent ez a modellek kalibrálására?</summary>
<div class="ans">Újabb, független kifizetésű eszköz (például egy likvid opció) bevonásával, amíg a kifizetésvektorok kifeszítik a teret. Az új eszköz piaci ára kiválasztja a martingálmértéket: a gyakorlatban a modell paramétereit (és így a mértéket) a jegyzett opcióárakhoz kalibrálják.</div></details>
</div>
</section>
`;

  // ---------- 2. A bizonyítás geometriája két állapotra ----------
  function vizGeo(root) {
    const f = frame(root, 'Az I. alaptétel geometriája két kimenet esetén', 'Minden pont egy lehetséges végső kifizetés: vízszintesen a „fel”, függőlegesen a „le” állapotban. Az egyenes a 0 tőkéből elérhető kifizetések Σ₀ altere (γ részvény hitelből); a satírozott tartomány Σ₁ (nemnegatív, legalább 1 várható értékű kifizetések). A sárga nyíl a szeparáló egyenes normálvektora (q_u, q_d), normálva: ez a martingálmérték. S(0) = 100.');
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: -0.15, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: 0.1, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sP = slider(f.ctr, { label: 'Fizikai valószínűség p (Σ₁ alakja)', min: 0.1, max: 0.9, step: 0.05, value: 0.6, format: n2 }, upd);
    function upd() {
      const r = sR.value, a = Math.min(sA.value, sB.value - 0.01), b = sB.value, p = sP.value, L = 2.5;
      const du = b - r, dd = a - r, nrm = Math.hypot(du, dd) || 1, ex = du / nrm * L * 1.5, ey = dd / nrm * L * 1.5;
      const arb = (du >= 0 && dd >= 0) || (du <= 0 && dd <= 0);
      const s1 = []; for (let x = 0; x <= L + 1e-9; x += L / 100) s1.push([x, Math.max(0, (1 - p * x) / (1 - p))]);
      const ser = [{ type: 'area', data: s1, base: L, color: C2, opacity: 0.18 }, { type: 'line', data: s1.filter(q => q[1] > 0), color: C2, width: 1.5, hover: false },
        { type: 'hline', value: 0, color: MUTED, dash: '' }, { type: 'vline', value: 0, color: MUTED, dash: '' },
        { type: 'segment', from: [-ex, -ey], to: [ex, ey], color: C1, width: 3 }];
      let qu = null, qd = null;
      if (!arb) {
        qu = (r - a) / (b - a); qd = (b - r) / (b - a);
        const k = 1.2 / Math.hypot(qu, qd);
        ser.push({ type: 'segment', from: [0, 0], to: [qu * k, qd * k], color: C4, width: 3 }, { type: 'points', data: [[qu * k, qd * k]], color: C4, r: 6 });
        ser.push({ type: 'segment', from: [-qd * L * 2, qu * L * 2], to: [qd * L * 2, -qu * L * 2], color: C4, width: 1.2, dash: '5 4' });
      } else {
        // az egyenes nemnegatív síknegyedbe eső pontja: egy arbitrázs-kifizetés
        const sgn = du + dd >= 0 ? 1 : -1, m = Math.max(Math.abs(du), Math.abs(dd)) || 1;
        ser.push({ type: 'points', data: [[sgn * du / m * 1.6, sgn * dd / m * 1.6]], color: C2, r: 7 });
      }
      draw(f.plot, { width: 560, height: 460, autoFit: false, x: { domain: [-L, L], label: 'Kifizetés a „fel” állapotban', format: n1, ticks: 6 }, y: { domain: [-L, L], label: 'Kifizetés a „le” állapotban', format: n1 },
        legend: [{ label: 'Σ₀: 0-ból elérhető (egyenes)', color: C1 }, { label: 'Σ₁: „biztos nyereség” tartomány', color: C2 }].concat(arb ? [] : [{ label: 'normálvektor ∝ (p*, q*)', color: C4 }]),
        series: ser, tooltip: pt => `(${n2(pt[0])}; ${n2(pt[1])})` });
      f.out.innerHTML = arb ? `<span><b>Van arbitrázs:</b> a Σ₀ egyenes átmegy a pozitív síknegyeden</span><span>${du >= 0 ? 'Hitelből részvényt venni' : 'A részvényt shortolni és betétbe tenni'} nem veszíthet</span>` : `<span><b>Nincs arbitrázs</b></span><span>q_u = p* = <b>${n4(qu)}</b>, q_d = q* = <b>${n4(qd)}</b></span>`;
      const steps = [
        ['A 0-ból elérhető kifizetések: γ darab részvényt veszünk hitelből (γ < 0: short, a bevétel betétbe). A végső tőke a két állapotban:', String.raw`V_\gamma(1) = \gamma S_0\big((1+b) - (1+r),\ (1+a) - (1+r)\big) = \gamma\cdot 100\cdot(${F(du, 2)},\ ${F(dd, 2)})`],
        ['Ez egy origón átmenő egyenes (lineáris altér, Σ₀). Arbitrázs pontosan akkor van, ha az egyenesen van a nemnegatív síknegyedbe eső, nem nulla pont, vagyis ha a két koordináta azonos előjelű (vagy valamelyik 0):', String.raw`(b - r)\cdot(a - r) = ${F(du, 2)}\cdot ${pr(dd, 2)} = ${F(du * dd, 4)}\ ${du * dd < 0 ? '\\lt 0 \\ \\Rightarrow\\ \\text{nincs arbitrázs}' : '\\ge 0 \\ \\Rightarrow\\ \\text{arbitrázs}'}`],
      ];
      if (!arb) steps.push(['A szeparáló egyenes az, amely tartalmazza Σ₀-t, és Σ₁ a pozitív oldalára esik. A normálvektora merőleges az irányvektorra; pozitív koordinátájú, és 1-re normálva éppen a bináris martingálmérték:', String.raw`q \perp (b - r,\ a - r) \ \Rightarrow\ q \propto (r - a,\ b - r), \qquad (q_u, q_d) = \Big(\frac{${F(r - a, 2)}}{${F(b - a, 2)}},\ \frac{${F(b - r, 2)}}{${F(b - a, 2)}}\Big) = (${F(qu, 4)},\ ${F(qd, 4)})`],
        ['Ellenőrzés: ebben a mértékben minden Σ₀-beli kifizetés várható értéke 0, tehát a diszkontált részvényár martingál:', String.raw`\mathbb{E}_Q V_\gamma(1) = \gamma\cdot 100\,\big(${F(qu, 4)}\cdot ${F(du, 2)} + ${F(qd, 4)}\cdot ${pr(dd, 2)}\big) = 0`]);
      else steps.push([`Az egyenes iránya ${du >= 0 ? '(b − r ≥ 0 és a − r ≥ 0)' : '(b − r ≤ 0 és a − r ≤ 0)'} a pozitív síknegyedbe mutat, így metszi Σ₁-et: nincs olyan pozitív q, amelyre a Σ₀ minden pontján \\(\\langle X, q\\rangle = 0\\). Nincs martingálmérték, és van arbitrázs (I. alaptétel). A p slider csak Σ₁ alakját változtatja, a következtetést nem.`, null]);
      steps.push(['Próbáld ki: vidd r-t b fölé vagy a alá: az egyenes „befordul” a pozitív síknegyedbe. A fizikai p semmit nem változtat azon, hogy van-e arbitrázs, és a martingálmértéken sem.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 3. Trinomiális piac: martingálmértékek és ársáv ----------
  function vizTri(root) {
    const f = frame(root, 'Trinomiális piac: a martingálmértékek szakasza és egy vételi opció arbitrázsmentes ársávja', 'Bal oldalon a valószínűségi háromszög: vízszintesen q_u, függőlegesen q_d, a középső állapoté q_m = 1 − q_u − q_d. A kék szakasz a martingálmértékek halmaza. Jobb oldalon a K kötési árú call ára a szakasz mentén (q_u függvényében). Két kimenetnél (bináris) a középső állapot nem létezik, és a szakasz egyetlen pontra zsugorodik. S(0) = 100.');
    let mode = 0;
    modeButtons(f, ['Három kimenet (trinomiális)', 'Két kimenet (bináris)'], i => { mode = i; upd(); });
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: -0.12, max: 0.25, step: 0.01, value: 0.05, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sC = slider(f.ctr, { label: 'Középső hozam c', min: -0.08, max: 0.15, step: 0.01, value: 0.02, format: p0 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.3, max: -0.01, step: 0.01, value: -0.1, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 125, step: 1, value: 100, format: n0 }, upd);
    const [L, Rr] = twin(f);
    function upd() {
      const r = sR.value, b = sB.value, a = sA.value, c = Math.max(Math.min(sC.value, b - 0.01), a + 0.01), K = sK.value, R = 1 + r;
      const Su = 100 * (1 + b), Sm = 100 * (1 + c), Sd = 100 * (1 + a), fu = Math.max(Su - K, 0), fm = Math.max(Sm - K, 0), fd = Math.max(Sd - K, 0);
      // a szakasz: q_u = s, q_d = (r − c − s(b − c))/(a − c); a bináris esetben q_m = 0
      const qdOf = s => (r - c - s * (b - c)) / (a - c), seg = [];
      if (mode === 0) {
        // a martingál-egyenes metszéspontjai a háromszög oldalaival (q_u = 0, q_d = 0, q_m = 0), ezek közül az érvényesek
        const cand = [0, (r - c) / (b - c), (r - a) / (b - a)].map(x => [x, qdOf(x)]).filter(([x, y]) => isFinite(x) && isFinite(y) && x >= -1e-12 && y >= -1e-12 && 1 - x - y >= -1e-12);
        cand.sort((u, v) => u[0] - v[0]);
        if (cand.length && cand[cand.length - 1][0] - cand[0][0] > 1e-9) seg.push(cand[0], cand[cand.length - 1]);
      }
      else if (a < r && r < b) { const ps = (r - a) / (b - a); seg.push([ps, 1 - ps]); }
      const price = q => (q[0] * fu + (1 - q[0] - q[1]) * fm + q[1] * fd) / R;
      const ok = seg.length > 0 && !(mode === 0 && seg.length < 2 && !(a < r && r < b));
      const tri = [[0, 0], [1, 0], [0, 1], [0, 0]];
      const serL = [{ type: 'line', data: tri, color: MUTED, width: 1.5, hover: false }];
      const lineAll = []; for (let s = -0.2; s <= 1.2; s += 0.01) lineAll.push([s, qdOf(s)]);
      if (mode === 0) serL.push({ type: 'line', data: lineAll, color: C1, width: 1.2, dash: '5 4', hover: false });
      if (seg.length > 1) serL.push({ type: 'line', data: seg, color: C1, width: 4 }, { type: 'points', data: [seg[0], seg[seg.length - 1]], color: C1, r: 6, opacity: 0.25 });
      else if (seg.length === 1) serL.push({ type: 'points', data: seg, color: C1, r: 7 });
      draw(L, { width: 380, height: 360, autoFit: false, x: { domain: [-0.05, 1.05], label: 'q_u', format: n2, ticks: 6 }, y: { domain: [-0.05, 1.05], label: 'q_d', format: n1 },
        legend: [{ label: 'martingálmértékek', color: C1 }], series: serL, tooltip: pt => `q_u = ${n3(pt[0])}, q_d = ${n3(pt[1])}, q_m = ${n3(1 - pt[0] - pt[1])}` });
      let lo = null, hi = null;
      if (ok) {
        const pr_ = seg.map(q => [q[0], price(q)]); const ps_ = pr_.map(q => q[1]); lo = Math.min(...ps_); hi = Math.max(...ps_);
        const yHi = Math.max(1, hi) * 1.25, xs = seg.map(q => q[0]), xLo = Math.min(...xs), xHi = Math.max(...xs), pad = Math.max(0.05, (xHi - xLo) * 0.1);
        const serR = [{ type: 'hline', value: lo, color: C3, dash: '4 4' }, { type: 'hline', value: hi, color: C2, dash: '4 4' }];
        if (pr_.length > 1) serR.push({ type: 'line', data: pr_, color: C1, width: 3 }, { type: 'points', data: [pr_[0], pr_[pr_.length - 1]], color: C1, r: 6, opacity: 0.25 });
        else serR.push({ type: 'points', data: pr_, color: C1, r: 7 });
        draw(Rr, { width: 380, height: 360, autoFit: false, x: { domain: [Math.max(-0.02, xLo - pad), Math.min(1.02, xHi + pad)], label: 'q_u a szakasz mentén', format: n2, ticks: 4 }, y: { domain: [0, yHi], label: 'Call ára', format: n1 },
          legend: [{ label: 'ár a mérték szerint', color: C1 }, { label: 'felülről fedezés', color: C2 }, { label: 'alulról fedezés', color: C3 }], series: serR, tooltip: pt => `q_u = ${n3(pt[0])}: ${n3(pt[1])}` });
      } else Rr.innerHTML = '<p class="small" style="padding:40px 12px">Nincs ekvivalens martingálmérték, ezért arbitrázsmentes ár sincs. Az I. alaptétel szerint ilyenkor van arbitrázs.</p>';
      // felülről és alulról fedezés: két állapotban pontosan, a harmadikban ellenőrizve (két eszköz, LP csúcsai)
      const S = mode === 0 ? [Su, Sm, Sd] : [Su, Sd], fv = mode === 0 ? [fu, fm, fd] : [fu, fd], names = mode === 0 ? ['fel', 'közép', 'le'] : ['fel', 'le'];
      let sup = null, sub = null;
      for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
        const g = (fv[i] - fv[j]) / (S[i] - S[j]), bR = fv[i] - g * S[i], cost = g * 100 + bR / R, val = S.map(x => g * x + bR);
        if (val.every((v, k) => v >= fv[k] - 1e-9) && (!sup || cost < sup.cost)) sup = { g, bR, cost, i, j };
        if (val.every((v, k) => v <= fv[k] + 1e-9) && (!sub || cost > sub.cost)) sub = { g, bR, cost, i, j };
      }
      f.out.innerHTML = ok ? (mode === 0 && seg.length > 1 ? `<span>Végtelen sok martingálmérték</span>${hi - lo < 1e-9 ? `<span>A követelés elérhető, egyetlen ár: <b>${n3(lo)}</b></span>` : `<span>Arbitrázsmentes ársáv: <b>(${n3(lo)}; ${n3(hi)})</b></span>`}` : `<span>Egyetlen martingálmérték: q_u = <b>${n4(seg[0][0])}</b></span><span>Egyetlen ár: <b>${n3(lo)}</b></span>`) : '<span><b>Arbitrázs:</b> r nincs a és b között</span>';
      const e0 = seg[0], e1 = seg[seg.length - 1];
      const steps = [[`A három (két) állapot árai és a K = ${n0(K)} kötési árú call kifizetése:`, mode === 0 ? String.raw`S_u = ${F(Su)},\ f_u = ${F(fu)}; \quad S_m = ${F(Sm)},\ f_m = ${F(fm)}; \quad S_d = ${F(Sd)},\ f_d = ${F(fd)}` : String.raw`S_u = ${F(Su)},\ f_u = ${F(fu)}; \quad S_d = ${F(Sd)},\ f_d = ${F(fd)}`]];
      if (!ok) steps.push(['A martingálfeltétel szerint a várható hozam r; ez csak akkor teljesülhet pozitív valószínűségekkel, ha r a legkisebb és a legnagyobb hozam között van. Most nincs így, tehát nincs ekvivalens martingálmérték, és van arbitrázs.', String.raw`r = ${F(r, 2)} \notin (${F(a, 2)},\ ${F(b, 2)})`]);
      else if (mode === 0) {
        steps.push(['A martingálfeltétel és a valószínűségek összege két egyenlet három ismeretlenre; q_u-t szabadon hagyva q_d kifejezhető:', String.raw`q_u\cdot ${F(b, 2)} + q_m\cdot ${pr(c, 2)} + q_d\cdot ${pr(a, 2)} = ${F(r, 2)}, \quad q_m = 1 - q_u - q_d \ \Rightarrow\ q_d = \frac{${F(r - c, 2)} - q_u\cdot ${F(b - c, 2)}}{${F(a - c, 2)}}`]);
        steps.push(['A pozitivitási feltételek a q_u-t egy intervallumra szorítják; a végpontokban valamelyik állapot valószínűsége 0 (ezek nem ekvivalens mértékek, csak a lezárás pontjai):', String.raw`(q_u, q_m, q_d) \in \big((${F(e0[0], 4)}, ${F(1 - e0[0] - e0[1], 4)}, ${F(e0[1], 4)}),\ (${F(e1[0], 4)}, ${F(1 - e1[0] - e1[1], 4)}, ${F(e1[1], 4)})\big)`]);
        steps.push(['A call ára a mérték szerinti diszkontált várható kifizetés; ez q_u-ban lineáris, így a szélső értékeit a végpontokban veszi fel:', String.raw`C(Q) = \frac{q_u\cdot ${F(fu)} + q_m\cdot ${F(fm)} + q_d\cdot ${F(fd)}}{${F(R, 2)}} \in (${F(lo, 3)},\ ${F(hi, 3)})`]);
      } else steps.push(['Két állapotnál a két egyenlet egyértelműen meghatározza a mértéket, és az ár egyetlen szám (a piac teljes):', String.raw`q_u = p^* = \frac{${F(r, 2)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(seg[0][0], 4)}, \qquad C = \frac{${F(seg[0][0], 4)}\cdot ${F(fu)} + ${F(1 - seg[0][0], 4)}\cdot ${F(fd)}}{${F(R, 2)}} = ${F(lo, 3)}`]);
      if (ok && sup && sub) steps.push([`Ellenőrzés fedezéssel (két eszközzel két állapotot lehet pontosan eltalálni). A legolcsóbb felülről fedező portfólió a „${names[sup.i]}” és „${names[sup.j]}” állapotban egyezik a kifizetéssel, a legdrágább alulról fedező a „${names[sub.i]}” és „${names[sub.j]}” állapotban; az értékük a sáv két vége:`, String.raw`\text{felülről: } \gamma = ${F(sup.g, 4)},\ \text{ára } ${F(sup.cost, 3)}; \qquad \text{alulról: } \gamma = ${F(sub.g, 4)},\ \text{ára } ${F(sub.cost, 3)}`]);
      steps.push([mode === 0 ? 'Ha valaki a sávon kívüli áron kínálná az opciót, arbitrázs lenne: drágábban eladva a felülről fedező portfólióval, olcsóbban megvéve az alulról fedezővel. A sávon belüli ár önmagában nem arbitrázs, de a választás már nem a modellből, hanem a piac (a befektetők kockázati preferenciái) alapján dől el. Állítsd K-t 90 alá: az opció mindhárom állapotban pénzben van, a kifizetés S − K a részvényár lineáris függvénye, tehát kötvénnyel és részvénnyel replikálható (elérhető), és a sáv egyetlen pontra zsugorodik: elérhető követelést minden martingálmérték ugyanúgy áraz.' : 'Válts vissza három kimenetre: a pont szakasszá nyúlik, és az ár sávvá. A különbség a középső állapot, amelyet egy részvény és egy kötvény már nem tud külön lefedni.', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 5. Teljessé tétel egy opcióval ----------
  function vizCompl(root) {
    const f = frame(root, 'Replikálás a trinomiális piacon két, illetve három eszközzel', 'Egy célkövetelést próbálunk előállítani. Két eszközzel (kötvény, részvény) csak a legjobb közelítés érhető el (legkisebb négyzetek): a hiba nem nulla, a követelés nem elérhető. Ha egy K₂ kötési árú vételi opcióval is lehet kereskedni, a három kifizetésvektor kifeszíti a teret: a replikálás pontos, és az ár egyértelmű. Az opció piaci árát egy, a martingálmértékek szakaszáról választott mérték adja. S(0) = 100, b = 20%, c = 2%, a = −10%, r = 5%.');
    let assets = 1, target = 0;
    modeButtons(f, ['Kötvény + részvény', 'Kötvény + részvény + call'], i => { assets = i; upd(); }, 1);
    modeButtons(f, ['Cél: put (K = 105)', 'Cél: digitális (10, ha S > 100)', 'Cél: terpesz (straddle, K = 102)'], i => { target = i; upd(); });
    const sL = slider(f.ctr, { label: 'A piac mértéke a szakaszon (0: egyik vég, 1: másik vég)', min: 0.05, max: 0.95, step: 0.05, value: 0.5, format: n2 }, upd);
    const sK2 = slider(f.ctr, { label: 'A kereskedett call kötési ára K₂', min: 100, max: 118, step: 1, value: 100, format: n0 }, upd);
    const b = 0.2, c = 0.02, a = -0.1, r = 0.05, R = 1 + r, S = [100 * (1 + b), 100 * (1 + c), 100 * (1 + a)], NAMES = ['fel', 'közép', 'le'];
    const solve3 = (M, y) => { // Cramer-szabály 3×3
      const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
      const D = det(M); return { D, x: [0, 1, 2].map(k => det(M.map((row, i) => row.map((v, j) => (j === k ? y[i] : v)))) / D) };
    };
    function upd() {
      const lam = sL.value, K2 = sK2.value;
      // a martingálmértékek szakaszának végpontjai: q_d = 0 és q_m = 0
      const e0 = [(r - c) / (b - c), 1 - (r - c) / (b - c), 0], ps = (r - a) / (b - a), e1 = [ps, 0, 1 - ps], q = e0.map((v, i) => (1 - lam) * v + lam * e1[i]);
      const tgt = S.map(s => (target === 0 ? Math.max(105 - s, 0) : target === 1 ? (s > 100 ? 10 : 0) : Math.abs(s - 102)));
      const call = S.map(s => Math.max(s - K2, 0)), callPrice = q.reduce((acc, qi, i) => acc + qi * call[i], 0) / R;
      let w, rep, cost, D = null;
      if (assets === 1) {
        const sol = solve3(S.map((s, i) => [R, s, call[i]]), tgt); D = sol.D; w = sol.x; rep = S.map((s, i) => w[0] * R + w[1] * s + w[2] * call[i]); cost = w[0] + w[1] * 100 + w[2] * callPrice;
      } else {
        // legkisebb négyzetek: (X'X)w = X'y, X = [R, s]
        const X = S.map(s => [R, s]), a11 = X.reduce((acc, x) => acc + x[0] * x[0], 0), a12 = X.reduce((acc, x) => acc + x[0] * x[1], 0), a22 = X.reduce((acc, x) => acc + x[1] * x[1], 0);
        const b1 = X.reduce((acc, x, i) => acc + x[0] * tgt[i], 0), b2 = X.reduce((acc, x, i) => acc + x[1] * tgt[i], 0), det = a11 * a22 - a12 * a12;
        w = [(a22 * b1 - a12 * b2) / det, (a11 * b2 - a12 * b1) / det, 0]; rep = S.map(s => w[0] * R + w[1] * s); cost = w[0] + w[1] * 100;
      }
      const err = Math.sqrt(rep.reduce((acc, v, i) => acc + (v - tgt[i]) ** 2, 0));
      const eq = q.reduce((acc, qi, i) => acc + qi * tgt[i], 0) / R;
      const ser = [];
      S.forEach((s, i) => { const x = i * 2; ser.push({ type: 'segment', from: [x - 0.3, 0], to: [x - 0.3, tgt[i]], color: C2, width: 22 }, { type: 'segment', from: [x + 0.3, 0], to: [x + 0.3, rep[i]], color: C1, width: 22 }); });
      ser.push({ type: 'hline', value: 0, color: MUTED, dash: '' });
      const all = tgt.concat(rep), yLo = Math.min(0, ...all) - 1, yHi = Math.max(...all) * 1.2 + 1;
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [-1, 5], label: 'Állapot: fel (balra), közép, le (jobbra)', ticks: 3, format: v => { const k = Math.round(v / 2); return Math.abs(v - 2 * k) < 1e-9 && k >= 0 && k <= 2 ? NAMES[k] : ''; } }, y: { domain: [yLo, yHi], label: 'Kifizetés', format: n0 },
        legend: [{ label: 'célkövetelés', color: C2 }, { label: assets === 1 ? 'replikáló portfólió' : 'legjobb közelítés', color: C1 }], series: ser, tooltip: () => '' });
      f.out.innerHTML = `<span>Hiba (euklideszi): <b>${n3(err)}</b></span><span>${assets === 1 ? 'Pontos replikálás, ár' : 'A közelítő portfólió ára'}: <b>${n3(cost)}</b></span><span>Mérték: q = (<b>${q.map(n3).join('; ')}</b>)</span>${assets === 1 ? `<span>A call piaci ára: <b>${n3(callPrice)}</b></span>` : ''}`;
      const steps = [['A martingálmértékek szakaszáról a piac egy pontot „választ” (a csúszka); ebből adódik a kereskedett opció ára is:', String.raw`q = ${F(1 - lam, 2)}\cdot(${e0.map(v => F(v, 3)).join(', ')}) + ${F(lam, 2)}\cdot(${e1.map(v => F(v, 3)).join(', ')}) = (${q.map(v => F(v, 3)).join(', ')})`],
        ['A célkövetelés kifizetése a három állapotban:', String.raw`f = (${tgt.map(v => F(v)).join(',\ ')})`]];
      if (assets === 1) {
        steps.push([`A három eszköz kifizetésmátrixa (oszlopok: kötvény, részvény, call K₂ = ${n0(K2)}), és a w súlyokra a lineáris egyenletrendszer. A determináns ${Math.abs(D) > 1e-9 ? 'nem nulla, ezért egyértelmű a megoldás' : 'nulla: a call nem ad új irányt'}:`, String.raw`\begin{pmatrix} ${R.toFixed(2).replace('.', '{,}')} & ${F(S[0])} & ${F(call[0])} \\ ${R.toFixed(2).replace('.', '{,}')} & ${F(S[1])} & ${F(call[1])} \\ ${R.toFixed(2).replace('.', '{,}')} & ${F(S[2])} & ${F(call[2])} \end{pmatrix} w = f, \qquad \det = ${F(D, 2)}, \qquad w = (${w.map(v => F(v, 4)).join(',\ ')})`]);
        steps.push(['A replikáló portfólió ára a súlyok és a mai árak szorzata; ez egyezik a választott mérték szerinti diszkontált várható kifizetéssel, mert a mérték mindhárom eszközt helyesen árazza:', String.raw`${F(w[0], 4)}\cdot 1 + ${pr(w[1], 4)}\cdot 100 + ${pr(w[2], 4)}\cdot ${F(callPrice, 3)} = ${F(cost, 3)} = \mathbb{E}_Q\big[f\big]/(1+r) = ${F(eq, 3)}`]);
        steps.push(['Mozgasd a mérték csúszkáját: a call ára változik, és vele a célkövetelés ára is, de mindig pontos a replikálás. Teljes piacon az egyik opció ára meghatározza a többiét. Ha K₂ ≥ 102, a call csak a „fel” állapotban fizet; a kifizetésvektor akkor is független marad, amíg nem nulla.', null]);
      } else {
        steps.push(['Két eszköz kifizetésvektora: kötvény (1,05; 1,05; 1,05) és részvény (120; 102; 90). Ezek csak egy síkot feszítenek ki a háromdimenziós térben; a célt erre a síkra vetítjük (legkisebb négyzetek):', String.raw`w = (X^\top X)^{-1}X^\top f = (${F(w[0], 4)},\ ${F(w[1], 4)}), \qquad \text{közelítés: } (${rep.map(v => F(v)).join(',\ ')})`]);
        steps.push(['A hiba nem nulla, tehát a követelés nem elérhető: a piac nem teljes. Az ára ezért nem egyetlen szám: a martingálmérték választásától függ (a csúszkával), ami egy ársávot ad:', String.raw`\|f - Xw\| = ${F(err, 3)}, \qquad \mathbb{E}_Q[f]/(1+r) = ${F(eq, 3)}\ \text{(a választott Q mellett)}`]);
      }
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topics['pfm/alaptetel'] = {
    glossary: {
      defs: {
        S0set: ['Σ₀', 'A 0 kezdőtőkéből önfinanszírozó stratégiával elérhető végső tőkék halmaza; lineáris altér.'], S1set: ['Σ₁', 'A nemnegatív, legalább 1 várható értékű változók halmaza; konvex.'], S2set: ['Σ₂', 'A Q* szerint 0 várható értékű változók altere.'],
        Q: ['Q', 'Valószínűségi mérték; martingálmérték, ha mellette S(t)/B(t) martingál, és ekvivalens P-vel.'], Qs: ['Q*, Q**', 'Martingálmértékek (a II. alaptétel bizonyításában kettő, amelyről belátjuk, hogy egyenlők).'],
        q: ['q, q_i', 'A Q mérték vektora véges Ω-n: q_i = Q(ω_i) > 0, Σq_i = 1.'], qu: ['q_u, q_m, q_d', 'A trinomiális modell martingálmérték-valószínűségei (fel, közép, le).'],
        EQ: ['𝔼_Q', 'Várható érték Q szerint; véges Ω-n skalárszorzat: ⟨X, q⟩.'], Es: ['𝔼*, 𝔼**', 'Várható érték Q*, illetve Q** szerint.'], E: ['𝔼', 'Várható érték (P szerint).'], ell: ['ℓ', 'Szeparáló lineáris funkcionál: Σ₀-n 0, Σ₁-en pozitív.'],
        chi: ['χ_A', 'Az A esemény indikátora.'], om: ['ω_i, Ω', 'Az elemi kimenetek (pályák) és halmazuk; |Ω| = d < ∞.'], V: ['V_π(t)', 'A π stratégia értéke t-ben.'], Vt: ['Ṽ(t)', 'Diszkontált értékfolyamat.'],
        St: ['S̃(t)', 'Diszkontált részvényár: S(t)/B(t).'], S: ['S(t)', 'Részvényár.'], B: ['B(t)', 'Kötvényár.'], bt: ['β(t), β̄(t)', 'Kötvényállomány (az eredeti, illetve a levágott stratégiában).'], gm: ['γ(t), γ̄(t)', 'Részvényállomány.'],
        al: ['α(s)', 'A martingál reprezentáció együtthatója.'], m: ['Δm(s)', 'A diszkontált részvényár növekménye: S̃(s) − S̃(s − 1).'], M: ['M(t)', 'Q*-martingál.'], tau: ['τ, τ_A', 'Megállási idő; τ_A = t A-n, T különben.'],
        Y: ['Y(t)', 'Adaptált, integrálható folyamat (a martingál-kritériumban).'], x: ['x', 'Az utolsó negatív érték (levágás), illetve egy Σ₀-ra merőleges vektor (II. alaptétel).'], t0: ['t₀', 'Az utolsó időpont, amikor az érték pozitív valószínűséggel negatív.'],
        r: ['r', 'Kamatláb.'], a: ['a', 'A legkisebb hozam.'], b: ['b', 'A legnagyobb hozam.'], fT: ['f_T', 'Származtatott követelés.'], ft: ['f̃_T', 'Diszkontált követelés.'], C: ['C_{f_T}', 'A követelés ára.'],
        ps: ['p*, q*', 'A bináris martingálmérték: (r − a)/(b − a) és (b − r)/(b − a).'], Su: ['S_u, S_m, S_d', 'A trinomiális modell lehetséges árai (fel, közép, le).'], fu: ['f_u, f_m, f_d', 'A kifizetés a három állapotban.'],
        SF: ['SF', 'Az önfinanszírozó stratégiák halmaza.'], pi: ['π, π̄', 'Stratégia, illetve a levágott (erős arbitrázs) stratégia.'],
      },
      symbols: [
        [String.raw`\\Sigma_0`, 'S0set'], [String.raw`\\Sigma_1`, 'S1set'], [String.raw`\\Sigma_2`, 'S2set'], [String.raw`Q\^\{\*\*\}|Q\^\*`, 'Qs'], [String.raw`\\mathbb\{E\}_Q`, 'EQ'], [String.raw`\\mathbb\{E\}\^\{\*\*\}|\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}(?![_^])`, 'E'],
        [String.raw`(?<![A-Za-z\\{_])Q(?![A-Za-z^_])`, 'Q'], [String.raw`q_(?:u|m|d)(?![A-Za-z])`, 'qu'], [String.raw`q_i|q\^\{\*\*\}|(?<![A-Za-z\\{_])q(?=\s*[\\,)\-=])`, 'q'], [String.raw`\\ell(?![A-Za-z])`, 'ell'], [String.raw`\\chi_(?:A|\{\\bar A\}|\{\\\{[^}]*\\\}\})`, 'chi'],
        [String.raw`\\omega_(?:i|1|d)`, 'om'], [String.raw`V_(?:\\pi|\{\\pi_X\}|\{\\bar\\pi\}|\\gamma)(?:\((?:t|0|T|1|t_0)\))?`, 'V'], [String.raw`\\tilde\{V\}(?:_\\pi)?(?:\((?:t|0|T)\))?`, 'Vt'], [String.raw`\\tilde\{S\}(?:\((?:t|s|s-1)\))?`, 'St'],
        [String.raw`(?<![A-Za-z\\{_])S\((?:t|0|T|\\tau|s|s-1|t_0)\)`, 'S'], [String.raw`(?<![A-Za-z\\{_])B\((?:t|0|T|\\tau|t_0|s)\)`, 'B'], [String.raw`\\bar\\beta\(t\)|\\beta\((?:t|t_0\+1)\)`, 'bt'], [String.raw`\\bar\\gamma\(t\)|\\gamma\((?:t|t_0\+1)\)`, 'gm'],
        [String.raw`\\alpha\(s\)`, 'al'], [String.raw`\\Delta m\(s\)`, 'm'], [String.raw`(?<![A-Za-z\\{_])M\((?:t|T)\)|M_0`, 'M'], [String.raw`\\tau_A|\\tau(?![A-Za-z])`, 'tau'], [String.raw`(?<![A-Za-z\\{_])Y\((?:t|0|T|\\tau_A)\)`, 'Y'], [String.raw`t_0`, 't0'],
        [String.raw`f_T|f_\{T\}`, 'fT'], [String.raw`\\tilde\{f\}_T`, 'ft'], [String.raw`C_\{f_T\}`, 'C'], [String.raw`p\^\*|q\^\*(?!\*)`, 'ps'], [String.raw`S_(?:u|m|d)`, 'Su'], [String.raw`f_(?:u|m|d)`, 'fu'], [String.raw`\\text\{SF\}`, 'SF'], [String.raw`\\bar\\pi|\\pi(?![A-Za-z])`, 'pi'],
      ],
      terms: [
        ['erős arbitrázs', 'Erős arbitrázs', '0-ból indul, soha nem negatív, és pozitív valószínűséggel pozitív a végén.'], ['gyenge arbitrázs', 'Gyenge arbitrázs', '0-ból indul, a végén nemnegatív és várhatóan pozitív; közben negatív is lehet.'],
        ['arbitrázs', 'Arbitrázs', 'Kockázat nélküli nyereség kezdőtőke nélkül.'], ['martingálmérték', 'Martingálmérték', 'P-vel ekvivalens mérték, amely mellett a diszkontált árak martingálok.'],
        ['ekvivalens mérték', 'Ekvivalens mértékek', 'Ugyanazok az események nulla valószínűségűek; véges Ω-n: minden pálya pozitív súlyú mindkettőben.'], ['teljes piac', 'Teljes piac', 'Minden követelés replikálható önfinanszírozó stratégiával.'],
        ['elérhető', 'Elérhető követelés', 'Önfinanszírozó stratégia végső tőkéjeként pontosan előállítható kifizetés.'], ['megengedett', 'Megengedett stratégia', 'Értéke végig nemnegatív (1 valószínűséggel).'],
        ['szeparáló', 'Szeparáció', 'Diszjunkt altér és konvex halmaz közé hipersík (lineáris funkcionál) fektethető.'], ['lineáris altér', 'Lineáris altér', 'Origón átmenő, összeadásra és skalárszorzásra zárt halmaz.'],
        ['trinomiális', 'Trinomiális (ternáris) modell', 'Lépésenként három lehetséges hozam: nem teljes piac egy részvénnyel.'], ['felülről fedez', 'Felülről fedezés (szuperreplikáció)', 'Portfólió, amely minden állapotban legalább a kifizetést adja; a legolcsóbb ára az ársáv felső vége.'],
        ['ársáv', 'Arbitrázsmentes ársáv', 'Nem elérhető követelés lehetséges arbitrázsmentes árainak intervalluma.'], ['numéraire', 'Numéraire', 'Az eszköz, amelynek egységében az árakat mérjük.'],
        ['önfinanszírozó', 'Önfinanszírozó stratégia', 'Átrendezéskor a portfólió értéke nem változik.'], ['előrejelezhető', 'Előrejelezhető folyamat', 'Minden t-re 𝓕_{t−1}-mérhető.'], ['megállási idő', 'Megállási idő', '{τ ≤ t} ∈ 𝓕_t minden t-re.'],
        ['indikátor', 'Indikátor', 'χ_A = 1 az A eseményen, 0 különben.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizGeo(c.querySelector('#viz-geo')); vizTri(c.querySelector('#viz-tri')); vizCompl(c.querySelector('#viz-compl'));
      wireJumps(c);
    },
  };
})();
