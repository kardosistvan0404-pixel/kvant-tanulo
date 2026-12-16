/* PFM · 3. fejezet: amerikai opciók, optimális megállítás. Megállási idő, Snell-burkoló, optimális megállítás, az amerikai opció
   fair ára és fedezése (elégségességi lemma), racionális lehívás, a vételi opció korai lehívásának kérdése, Doob–Meyer-felbontás,
   kvadratikus karakterisztika. Források: Márkus L.: Eszközár folyamatok modellezése, valamint európai és amerikai opciók árazása
   (ELTE, egyetemi előadások, 2023), az amerikai opciókról szóló rész. A példák, számok és szimulációk sajátok. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, rng } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s, niceDn = (v, s) => Math.floor(v / s) * s;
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

  // rekombináló binomiális fa: Snell-burkoló (diszkontált), európai érték, lehívási tartomány
  function snell(a, b, r, K, T, put) {
    const ps = (r - a) / (b - a), R = 1 + r, S = (t, j) => 100 * Math.pow(1 + b, j) * Math.pow(1 + a, t - j);
    const pay = (t, j) => Math.max(put ? K - S(t, j) : S(t, j) - K, 0), ft = (t, j) => pay(t, j) / Math.pow(R, t);
    const Z = [], E = [], cont = [], ex = [];
    for (let t = T; t >= 0; t--) {
      Z[t] = []; E[t] = []; cont[t] = []; ex[t] = [];
      for (let j = 0; j <= t; j++) {
        if (t === T) { Z[t][j] = E[t][j] = ft(t, j); cont[t][j] = null; ex[t][j] = pay(t, j) > 0; continue; }
        const c = ps * Z[t + 1][j + 1] + (1 - ps) * Z[t + 1][j]; cont[t][j] = c; Z[t][j] = Math.max(ft(t, j), c);
        ex[t][j] = pay(t, j) > 0 && ft(t, j) >= c - 1e-12; E[t][j] = ps * E[t + 1][j + 1] + (1 - ps) * E[t + 1][j];
      }
    }
    return { ps, R, S, pay, ft, Z, E, cont, ex };
  }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    amput: { w: 900, h: 300, aria: 'Amerikai eladási opció: kötés, fedezés és lehívás',
      nodes: { V: party(125, 70, 'Opció vevője', 'amerikai put, K = 100', 'mkt', 200), E: party(450, 70, 'Opció kiírója', 'fedez: short részvény + betét', 'me', 240), K: party(785, 70, 'Bank (betét)', 'B(t) = 1,05ᵗ', 'bank', 180), R: party(450, 235, 'Részvénypiac', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'V', to: 'E', label: 'prémium 5,06', color: 'c3', lane: -1 }, { from: 'E', to: 'V', label: 'lehíváskor K − S(τ)', color: 'c2', lane: -1 },
        { from: 'E', to: 'K', label: 'betét 36,28', color: 'c1', lane: -1 }, { from: 'K', to: 'E', label: 'kivét lehíváskor', color: 'c3', lane: -1 },
        { from: 'R', to: 'E', label: '0,312 db short: +31,22', color: 'c4' }],
      caption: 'A 0. időpontban (S(0) = 100, a = −10%, b = 20%, r = 5%, T = 3): a kiíró megkapja az amerikai put fair árát (5,06), fedezetlenül elad (shortol) 0,312 részvényt (+31,22), és a kettő összegét, 36,28-at betétbe teszi. A vevő bármikor lehívhatja az opciót; a kiíró fedező portfóliója minden időpontban legalább a lehívási értéket éri.' },
    amcf: { type: 'cf', n: 3, w: 760, rowH: 128, left: 210, right: 80, ticks: ['0', '1: lehívás', '2', '3'],
      rows: [{ name: 'Az opció', sub: 'prémium (+), lehívás (−)', flows: [{ t: 0, v: 5.06, text: '+5,06' }, { t: 1, v: -10, text: '−10,00' }] },
        { name: 'Részvény (short)', sub: 'eladás (+), visszavásárlás (−)', flows: [{ t: 0, v: 31.22, text: '+31,22' }, { t: 1, v: -28.1, text: '−28,10' }] },
        { name: 'Betét', sub: 'befizetés (−), kivét (+)', flows: [{ t: 0, v: -36.28, text: '−36,28' }, { t: 1, v: 38.1, text: '+38,10' }] }],
      caption: 'A kiíró pénzmozgásai, ha az ár az 1. időpontban 90-re esik, és a vevő racionálisan azonnal lehív. A lehívás: a vevő 100-ért eladja a kiírónak a 90-et érő részvényt, a kiíró nettó 10-et fizet. A betétből (38,10) visszavásárolja a short részvényeket (28,10), és kifizeti a 10-et: minden oszlop összege nulla. Az ügylet az 1. időpontban véget ér, a 2. és 3. időpontban már nincs pénzmozgás.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 3. fejezet</p>
  <h1>Amerikai opciók és optimális megállítás: a Snell-burkoló</h1>
  <p class="hero-lead">Az amerikai opció a lejáratáig bármikor lehívható. A tulajdonosnak tehát nem csak azt kell eldöntenie, hogy lehív-e, hanem azt is, hogy mikor; és ezt a döntést csak az addig ismert információ alapján hozhatja meg. Ebből lesz az optimális megállítás problémája. Megoldása a Snell-burkoló: visszafelé haladva minden csomópontban a lehívás és a továbbtartás közül a jobbat választjuk. Az amerikai opció fedezéséhez pedig a Snell-burkoló Doob–Meyer-felbontása adja a martingált.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{Z(t) = \max\big\{\tilde{f}_t,\ \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)\big\}}, \qquad \htmlClass{c-prem}{C(f, T) = \sup_{\tau \in \mathcal{T}}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>Snell-burkoló: lehívás vagy továbbtartás, amelyik többet ér</span><span><i class="c-prem-bg"></i>fair ár: a legjobb megállítással elérhető diszkontált várható kifizetés</span></div>
  </div>
  <ol class="story">
    <li><a href="#a-megall"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L28 30 L48 36 L68 18" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M68 18 L88 28 L110 14" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" fill="none" opacity=".5"/><circle cx="68" cy="18" r="5" fill="var(--hero-accent)"/></svg><b>1. Megállási idő</b><span>csak a múlt alapján</span></a></li>
    <li><a href="#a-snell"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 50 L40 30 L70 40 L100 14" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M10 44 L40 24 L70 24 L100 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Snell-burkoló</b><span>legkisebb majoráns</span></a></li>
    <li><a href="#a-ar"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="16" width="34" height="34" fill="currentColor" opacity=".45"/><path d="M54 33 H72" stroke="var(--hero-accent)" stroke-width="2.5"/><rect x="76" y="16" width="30" height="34" fill="var(--hero-accent)"/></svg><b>3. Ár, fedezés</b><span>sup E*, minimális hedge</span></a></li>
    <li><a href="#a-doob"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 40 L35 28 L60 36 L85 22 L110 30" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 54 H50 L50 48 H80 L80 42 H110" stroke="currentColor" stroke-width="2" fill="none" opacity=".6"/></svg><b>4. Doob–Meyer</b><span>martingál − növekvő</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#a-hatter">Elmélet</a><a href="#a-megall">Megállási idő</a><a href="#a-snell">Snell-burkoló</a><a href="#a-ar">Ár és fedezés</a><a href="#a-call">Korai lehívás</a><a href="#a-doob">Doob–Meyer</a><a href="#a-folyamat">Lehívás a gyakorlatban</a><a href="#a-hibak">Hibák</a><a href="#a-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója.</p>

<section class="sec" id="a-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Európai, amerikai, bermudai opció</b><i>exercise style</i><p>A név nem földrajzot jelent, hanem azt, hogy mikor lehet lehívni. Európai: csak lejáratkor. Amerikai: a lejáratig bármikor. Bermudai (Bermuda opció): előre rögzített időpontokban (a név a kettő közti „félúton” fekvő szigetre utal). Diszkrét idejű modellben az amerikai opció valójában bermudai, mert csak a kereskedési időpontokban lehet lehívni; a gyakorlatban is gyakran ilyennel kereskednek.</p></div>
  <div><b>Belső érték és folytatási érték</b><i>intrinsic, continuation value</i><p>A belső érték az azonnali lehívással kapott összeg, $f_t$ (putnál $(K - S(t))^+$). A folytatási érték az, amennyit az opció ér, ha most nem hívjuk le, hanem a legjobb módon tovább tartjuk. Az amerikai opció értéke a kettő maximuma.</p></div>
  <div><b>Véletlen időpont</b><i>random time</i><p>Nemnegatív egész értékű valószínűségi változó, τ(ω): pályánként más-más időpont, például „amikor az ár először 80 alá esik”.</p></div>
  <div><b>Megállási idő</b><i>stopping time, Markov-időpont</i><p>Olyan véletlen időpont, amelyről minden t-ben, a t-ig ismert információból el lehet dönteni, hogy bekövetkezett-e már: $\{\tau \le t\} \in \mathcal{F}_t$. Egy szint első elérése ilyen; az utolsó elérése nem, mert ahhoz a jövőt is ismerni kellene.</p></div>
  <div><b>Megállított folyamat</b><i>stopped process</i><p>$X(\tau)(\omega) = X(\tau(\omega), \omega)$: a folyamat értéke abban az időpontban, amikor megállítottuk. Az amerikai opció kifizetése $f_\tau$, ha τ-ban hívják le.</p></div>
  <div><b>A megállási idők halmazai</b><i>𝒯, 𝒯ₜ</i><p>$\mathcal{T}$ a 0 és T közötti megállási idők halmaza, $\mathcal{T}_t$ ezek közül a t-nél nem korábbiaké. A lehívási idő mindig megállási idő, és minden megállási idő lehet lehívási idő.</p></div>
  <div><b>Szupermartingál, majoráns</b><i>supermartingale</i><p>Szupermartingál: $\mathbb{E}(Z(t+1) \mid \mathcal{F}_t) \le Z(t)$, várhatóan csökken. Z majorálja X-et, ha minden t-re $Z(t) \ge X(t)$.</p></div>
  <div><b>Snell-burkoló</b><i>Snell envelope</i><p>Egy adaptált X(t) folyamatot majoráló szupermartingálok közül a legkisebb. Visszafelé rekurzióval kapjuk: $Z(T) = X(T)$, $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$. Az optimális megállítás értéke.</p></div>
  <div><b>Doob–Meyer-felbontás</b><i>Doob–Meyer decomposition</i><p>Minden integrálható adaptált folyamat egyértelműen felbontható egy martingál és egy előrejelezhető folyamat összegére. Szupermartingálnál: $Z(t) = M(t) - A(t)$, ahol A növekvő, 0-ból induló.</p></div>
  <div><b>Racionális lehívási idő</b><i>rational exercise time</i><p>Az a τ megállási idő, amelyben a minimális fedező portfólió értéke éppen a lehívási érték: $V_\pi(\tau) = f_\tau$. Ha a vevő ekkor hív le, a kiírónak semmi sem marad; ha máskor, a kiírónak marad.</p></div>
  <div><b>Korai lehívási prémium</b><i>early exercise premium</i><p>Az amerikai és az ugyanolyan európai opció árának különbsége. Nemnegatív, mert az amerikai opció tulajdonosa megteheti, hogy lejáratig vár.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>Az optimális megállítás kérdése a szekvenciális statisztikából nőtt ki: Abraham Wald az 1940-es években azt vizsgálta, mikor álljunk le a mintavétellel. J. Laurie Snell 1952-ben mutatta meg, hogy a legjobb megállítási stratégia értéke a róla elnevezett burkoló, a legkisebb majoráló szupermartingál. Joseph Doob 1953-as könyvében szerepel a diszkrét idejű felbontás; Paul-André Meyer az 1960-as évek elején terjesztette ki folytonos időre, ahol a bizonyítás nagyságrendekkel nehezebb. A pénzügyekben Robert Merton 1973-ban látta be, hogy osztalékot nem fizető részvényre szóló amerikai vételi opciót soha nem éri meg korán lehívni, így ára az európaiéval egyezik; az amerikai eladási opcióra viszont nincs zárt képlet. Ezért terjedtek el a numerikus módszerek: Brennan és Schwartz 1977-ben véges differenciákkal, Cox, Ross és Rubinstein 1979-ben binomiális fával árazott amerikai opciót, éppen azzal a visszafelé rekurzióval, amely a Snell-burkoló.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Mikor, nem csak hogy</strong><p>Az amerikai opció egy egész követelésfolyamat, $f_t$, t = 1, …, T. A tulajdonos megállási időt választ, és a lehető legjobbat akarja: a fair ár a lehívási idők feletti szuprémum.</p></div>
  <div class="tile t2"><strong>Visszafelé, csomópontonként</strong><p>A lejáratkor az érték a kifizetés. Korábban: hívjuk le, ha a belső érték nagyobb, mint a diszkontált várható továbbtartás. Ez a Snell-burkoló, és ez adja az optimális lehívási időt is.</p></div>
  <div class="tile t3"><strong>A fedezés martingálja</strong><p>A Snell-burkoló szupermartingál, nem martingál, ezért nem lehet egyből replikálni. A Doob–Meyer-felbontás martingál-részét replikáljuk; a növekvő rész az, amit a kiíró kivehet, ha a vevő nem optimálisan hív le.</p></div>
</div>

<details class="derive"><summary>Levezetés: a Snell-burkoló tulajdonságai és az optimális megállítás</summary>
<p><b>1. Szupermartingál és majoráns.</b> A definícióból $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$ legalább akkora, mint mindkét tag: $Z(t) \ge X(t)$ (majorál) és $Z(t) \ge \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)$ (szupermartingál). Z adaptált, mert $\mathcal{F}_t$-mérhető mennyiségek maximuma.</p>
<p><b>2. A legkisebb ilyen.</b> Legyen Y egy másik X-et majoráló szupermartingál. T-ben $Y(T) \ge X(T) = Z(T)$. Ha $Y(t+1) \ge Z(t+1)$, akkor $Y(t) \ge \mathbb{E}(Y(t+1) \mid \mathcal{F}_t) \ge \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)$ és $Y(t) \ge X(t)$, tehát $Y(t) \ge Z(t)$. Visszafelé indukcióval minden t-re $Y \ge Z$.</p>
<p><b>3. Az optimális megállítás.</b> Legyen $\nu_t = \min\{s \ge t : X(s) = Z(s)\}$, az az első t-nél nem korábbi időpont, amikor a burkoló „a lehívásból kapja az értékét”. A jegyzet tétele szerint $\nu_t \in \mathcal{T}_t$ és</p>
$$Z(t) = \mathbb{E}(X(\nu_t) \mid \mathcal{F}_t) = \sup_{\tau \in \mathcal{T}_t}\mathbb{E}(X(\tau) \mid \mathcal{F}_t), \qquad \mathbb{E}Z(0) = \mathbb{E}X(\nu_0) = \sup_{\tau \in \mathcal{T}}\mathbb{E}X(\tau)$$
<p><b>4. A bizonyítás ötlete (visszafelé indukció).</b> T-ben triviális. t−1-ben egy tetszőleges $\tau \in \mathcal{T}_{t-1}$ megállási időt két részre bontunk: a $\{\tau = t-1\}$ eseményen a kifizetés $X(t-1) \le Z(t-1)$; a $\{\tau \ge t\}$ eseményen (amely $\mathcal{F}_{t-1}$-mérhető!) τ megegyezik a $\max(\tau, t) \in \mathcal{T}_t$ megállási idővel, amire az indukciós feltevés szerint $\mathbb{E}(X(\tau) \mid \mathcal{F}_t) \le Z(t)$, így $\mathbb{E}(X(\tau) \mid \mathcal{F}_{t-1}) \le \mathbb{E}(Z(t) \mid \mathcal{F}_{t-1}) \le Z(t-1)$. Tehát a szuprémum legfeljebb Z(t−1). Fordítva: $\nu_{t-1}$ ott áll meg (t−1-ben), ahol $X(t-1) \ge \mathbb{E}(Z(t) \mid \mathcal{F}_{t-1})$, máshol $\nu_{t-1} = \nu_t$, és mindkét részen éppen Z(t−1)-et kapjuk. A közönséges várható értékre vonatkozó állítás nem triviális (a szuprémum várható értéke általában nem a várható értékek szuprémuma), de itt a szuprémumot egy konkrét $\nu_t$ eléri, és ebből következik.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. Diszkrét idő és véges horizont (t = 0, 1, …, T).</b> A Snell-burkoló így véges visszafelé rekurzióval kiszámítható, és minden megállási idő korlátos. Folytonos időben a burkoló létezése és a Doob–Meyer-felbontás mélyebb eredmény, és az optimális lehívási határ egy parciális differenciálegyenlet szabad határa lesz.</p>
<p><b>2. A lehívásról csak a t-ig ismert információ alapján lehet dönteni.</b> Ezért kell a lehívási időnek megállási időnek lennie. Ha a tulajdonos ismerné a jövőt, a pálya maximumánál hívna le, és ezt az értéket semmilyen kereskedési stratégia nem tudná fedezni.</p>
<p><b>3. Létezik martingálmérték, és a piac teljes (minden martingál előállítható a reprezentációval).</b> A bináris piacon ez teljesül. Ez kell ahhoz, hogy a Doob–Meyer-felbontás martingál-részét önfinanszírozó stratégiával replikálni lehessen; a jegyzet megjegyzi, hogy a bizonyítás csak a reprezentáció létezését használja, a piac binárisságát nem.</p>
<p><b>4. Nincs osztalék, tranzakciós költség, és a kamat nemnegatív.</b> Ezen múlik az az állítás, hogy a vételi opciót nem éri meg korán lehívni. Osztalék (vagy a short eladás költsége, ami tőkekivonásnak tekinthető) mellett a korai lehívás optimális lehet.</p>
<p><b>5. A lehívási kifizetés adaptált: $f_t = \varphi_t(S(0), \dots, S(t))$.</b> A kifizetés csak az addigi áraktól függhet, különben a lehívási érték sem lenne ismert a lehívás pillanatában.</p>
<p><b>6. A fedezésnek minden időpontban és minden kimenetben teljesülnie kell: $V_\pi(t) \ge f_t$.</b> Mivel a kiíró nem tudja, mikor hívnak le, a fedező portfóliónak bármely megállási időben legalább a lehívási értéket kell érnie. Ehhez elég, hogy minden t-ben teljesüljön, mert minden ω-ra τ(ω) valamelyik t.</p>
</div>
</section>

<section class="sec" id="a-megall">
<h2><span class="num">1</span>Megállási idők: mit lehet eldönteni a múltból?</h2>
<p>Egy τ véletlen időpont <b>megállási idő</b> az $\mathcal{F}_t$ filtrációra, ha minden t-re $\{\tau \le t\} \in \mathcal{F}_t$: a t-edik időpontban, a teljes addigi információ birtokában el tudjuk dönteni, hogy a megállás bekövetkezett-e már. A diszkrét időben ez ekvivalens azzal, hogy minden t-re $\{\tau = t\} \in \mathcal{F}_t$. Folytonos időben is ezt szokás megkövetelni; jobbról folytonos filtrációnál ez ekvivalens a $\{\tau \lt t\} \in \mathcal{F}_t$ feltétellel.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Megállási idő</span>$$\tau = \min\{t : S(t) \ge H\}$$<p>Egy szint, görbe vagy zárt halmaz első elérése adaptált folyamatnál (elég általános feltételek mellett) megállási idő: amikor elérjük, tudjuk.</p></div>
  <div class="fcard"><span class="flabel">Nem megállási idő</span>$$\tau = \max\{t : S(t) \ge H\}, \quad \tau = \arg\max_t S(t)$$<p>Az utolsó elérés és a maximum időpontja nem az: ahhoz, hogy tudjuk, „ez volt az utolsó”, a jövőt is ismerni kellene.</p></div>
  <div class="fcard"><span class="flabel">Műveletek</span>$$\tau \wedge \sigma,\ \ \tau \vee \sigma,\ \ \tau + \sigma,\ \ \tau \equiv t$$<p>Megállási idők minimuma, maximuma, összege megállási idő; a konstans időpont is az. A bizonyításban a $\max(\tau, t)$ megállási időt használjuk.</p></div>
</div>
<p>Az alábbi ábrán egy 12 lépéses árpályán választhatsz szabályt, és a „jelen” időpontot mozgathatod. A program a definíciót közvetlenül ellenőrzi: végigpróbálja a pálya összes lehetséges folytatását (legfeljebb $2^{12}$ darab), és megnézi, hogy mindegyikben ugyanaz-e a válasz a „bekövetkezett-e már a megállás” kérdésre.</p>
<div class="viz" id="viz-stop"></div>
</section>

<section class="sec" id="a-snell">
<h2><span class="num">2</span>A Snell-burkoló és a lehívási tartomány</h2>
<p>Az amerikai opció lehívási értékeinek diszkontált folyamatára, $X(t) = \tilde{f}_t = f_t/B(t)$, alkalmazzuk a Snell-burkolót a P* martingálmérték szerint. A bináris fán a feltételes várható érték a két utód p*-gal súlyozott átlaga, így a rekurzió csomópontonként:</p>
<div class="fcard wide">$$Z(t) = \max\Big\{\underbrace{\tilde{f}_t}_{\text{lehívás}},\ \ \underbrace{p^*Z_{\text{fel}}(t+1) + q^*Z_{\text{le}}(t+1)}_{\text{továbbtartás}}\Big\}, \qquad Z(T) = \tilde{f}_T$$<p>Nem diszkontált egységben ugyanez: az opció értéke a belső érték és a diszkontált várható továbbtartási érték maximuma, $V(t) = \max\{f_t,\ (p^*V_{\text{fel}} + q^*V_{\text{le}})/(1+r)\}$. Azokban a csomópontokban, ahol a lehívás nyer, a burkoló a kifizetésből „kapja az értékét”: ez a <b>lehívási tartomány</b>, és az optimális lehívási idő a tartomány első elérése: $\tau^* = \nu_0 = \min\{s : Z(s) = \tilde{f}_s\}$.</p></div>
<p>Putnál a lehívási tartomány egy alsó tartomány: ha az ár egy kritikus szint alá esik, érdemes azonnal lehívni, mert a K kötési árat (a pénzt) korábban kapjuk meg, és kamatozhat; a további várakozással elérhető nagyobb kifizetés nem éri meg a kamatveszteséget. A kritikus szint a lejárathoz közeledve emelkedik, és lejáratkor eléri K-t.</p>
<div class="viz" id="viz-region"></div>
</section>

<section class="sec" id="a-ar">
<h2><span class="num">3</span>Az amerikai opció fair ára és fedezése</h2>
<p>Az amerikai opció egy $\mathcal{F}_t$-adaptált $f = \{f_t\}_{t=1,\dots,T}$ folyamat, $f_t = \varphi_t(S(0), \dots, S(t))$, ahol $\varphi_t$ a t-kori kifizetésfüggvény. Ha τ a lehívási idő, az eladó $f_\tau$-t fizet. A π stratégia <b>amerikai típusú $(v, f, T)$-hedge</b>, ha $V_\pi(0) = v$ és minden t-re $V_\pi(t) \ge f_t$; <b>minimális</b>, ha valamely τ megállási időre $V_\pi(\tau) = f_\tau$. Az opció fair ára $C(f, T)$: azoknak a $v \gt 0$ kezdőtőkéknek az infimuma, amelyből létezik önfinanszírozó amerikai típusú $(v, f, T)$-hedge.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Alsó korlát</span>$$v \ \ge\ \sup_{\tau \in \mathcal{T}}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big]$$<p>Az önfinanszírozó stratégia diszkontált értéke martingál, várható értéke megállási időben is $v/B(0)$ (véges horizont, korlátos τ). A hedge-feltételből $\tilde{V}(\tau) \ge \tilde{f}_\tau$ minden τ-ra, tehát a várható értékekre is; τ-ban szuprémumot véve kapjuk.</p></div>
  <div class="fcard"><span class="flabel">Elégségességi lemma amerikai opcióra</span>$$v = \sup_{\tau}\mathbb{E}^*\big[(1+r)^{-\tau}f_\tau\big] \Rightarrow \exists\ \text{minimális hedge}$$<p>A Snell-burkoló $Z(t)$ Doob–Meyer-felbontásának $M(t)$ martingálját replikáljuk az előző fejezet módszerével: $\tilde{V}_{\pi^*}(t) = M(t)$.</p></div>
  <div class="fcard"><span class="flabel">Racionális lehívás</span>$$\tau^* = \min\{s : Z(s) = \tilde{f}_s\}, \qquad V_{\pi^*}(\tau^*) = f_{\tau^*}$$<p>Az optimális megállítás egyben racionális lehívási idő: ott a fedező portfólió pontosan a kifizetést éri, mert $A(\tau^*) = 0$.</p></div>
</div>
<p>A jegyzet a diszkonttényezőt $\alpha = 1/(1+r)$-rel jelöli ($\sup_\tau \mathbb{E}^*(\alpha^\tau f_\tau)$); itt a martingál reprezentáció α(t) együtthatójával való összekeverés elkerülése végett $(1+r)^{-\tau}$-t írunk.</p>
<details class="derive"><summary>Levezetés: az amerikai elégségességi lemma bizonyítása a Doob–Meyer-felbontással</summary>
<p><b>1. A burkoló.</b> $X(t) = \tilde{f}_t$-re a Snell-burkoló $Z(t)$ szupermartingál, $Z(t) \ge \tilde{f}_t$, és a (1.5) egyenlet szerint $B(0)Z(0) = B(0)\sup_\tau \mathbb{E}^*\tilde{f}_\tau = v$.</p>
<p><b>2. Felbontás.</b> Doob–Meyer szerint $Z(t) = M(t) - A(t)$, M martingál, A előrejelezhető, növekvő, $A(0) = 0$. Mivel $\mathcal{F}_0$ triviális, $M(0) = Z(0) = v/B(0)$.</p>
<p><b>3. Replikálás.</b> M-re martingál reprezentációt alkalmazunk, és az előző fejezet $\gamma(t) = \alpha(t)B(t)/S(t-1)$, $\beta(t) = \tilde{V}(t-1) - (1+r)\alpha(t)$ stratégiájával $\tilde{V}_{\pi^*}(t) = M(t)$.</p>
<p><b>4. Hedge.</b> $V_{\pi^*}(t) = M(t)B(t) = [Z(t) + A(t)]B(t) \ge Z(t)B(t) = \sup_{t \le \tau \le T}\mathbb{E}^*\big((1+r)^{t-\tau}f_\tau \mid \mathcal{F}_t\big) \ge f_t$, az utolsó lépésben a $\tau \equiv t$ megállási időt választva. t = 0-ban $A(0) = 0$ miatt egyenlőség: $V_{\pi^*}(0) = v$.</p>
<p><b>5. Minimális.</b> A $\{\tau^* = t\}$ eseményen minden korábbi s-re a burkoló a továbbtartásból kapja az értékét: $Z(s) = \mathbb{E}^*(Z(s+1) \mid \mathcal{F}_s)$. Beírva a felbontást: $M(s) - A(s) = \mathbb{E}^*(M(s+1) - A(s+1) \mid \mathcal{F}_s) = M(s) - A(s+1)$ (A előrejelezhető), tehát $A(s+1) = A(s)$, és $A(0) = 0$ miatt $A(\tau^*) = 0$. Így $V_{\pi^*}(\tau^*) = Z(\tau^*)B(\tau^*) = \tilde{f}_{\tau^*}B(\tau^*) = f_{\tau^*}$.</p>
</details>
<h3>Hogyan néz ki ez egy konkrét ügyletnél?</h3>
<p>Háromlépéses amerikai put: S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, p* = 0,5. A Snell-burkoló a gyökérben 5,06, az ugyanilyen európai put 3,83: a korai lehívási prémium 1,23. Ha az ár az első lépésben 90-re esik, a belső érték (10) nagyobb, mint a továbbtartás (9,68), ezért a racionális vevő azonnal lehív.</p>
<div class="deal" data-deal="amput"></div>
<div class="deal" data-deal="amcf"></div>
<div class="viz" id="viz-dm"></div>
</section>

<section class="sec" id="a-call">
<h2><span class="num">4</span>Miért nem éri meg korán lehívni a vételi opciót?</h2>
<p>Tegyük fel, hogy t-ben $S(t) \gt K$. Lehívással most $S(t) - K$ a nyereség. Ehelyett kölcsönvehetünk egy részvényt, és eladjuk S(t)-ért (short). T-ben vissza kell adnunk a részvényt, de ehhez megvehetjük $\min(S(T), K)$ áron: ha $S(T) \gt K$, lehívjuk az opciót, ha nem, a piacon vesszük meg. Ez legfeljebb K, aminek t-beli jelenértéke legfeljebb $(1+r)^{-(T-t)}K$. A nyereség t-beli értéken legalább</p>
<div class="fcard wide">$$S(t) - (1+r)^{-(T-t)}K \ \gt\ S(t) - K \qquad (r \gt 0,\ t \lt T)$$<p>Vagyis a korai lehívás helyett mindig van jobb. A vételi opció korai lehívása soha nem kedvező, ha nincs tőkekivonás (osztalék, a short eladás költsége). Ezért osztalékot nem fizető részvényre szóló amerikai call ára megegyezik az európaiéval; a fenti ábrán ezt a „Call” gombbal ellenőrizheted: a lehívási tartomány csak a lejáratkori oszlop. A putnál a helyzet fordított: ott a K-t kapjuk, és ezt korábban megkapni a kamat miatt előnyös lehet.</p></div>
</section>

<section class="sec" id="a-doob">
<h2><span class="num">5</span>A Doob–Meyer-felbontás diszkrét időben</h2>
<p>A diszkrét idejű eredmény Joseph L. Doob nevéhez fűződik; Paul-André Meyer általánosította folytonos idejű folyamatokra. A tétel: legyen X(t) diszkrét idejű, $\mathcal{F}_t$-adaptált, $\mathbb{E}|X(t)| \lt \infty$, $T \lt \infty$. Ekkor $X(t) - X(0) = M(t) + A(t)$, ahol M martingál, A előrejelezhető, $M(0) = A(0) = 0$, és a felbontás egyértelmű.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A konstrukció</span>$$\Delta A(t) = \mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) - X(t-1), \qquad \Delta M(t) = X(t) - \mathbb{E}(X(t) \mid \mathcal{F}_{t-1})$$<p>ΔA a várható (előre látható) növekmény, ΔM a meglepetés. Összegük ΔX; ΔA $\mathcal{F}_{t-1}$-mérhető, ΔM feltételes várható értéke 0.</p></div>
  <div class="fcard"><span class="flabel">Egyértelműség</span>$$M - M' = A' - A\ \ \text{martingál és előrejelezhető} \Rightarrow \text{állandó}$$<p>Ha Y martingál és előrejelezhető, akkor $Y(t-1) = \mathbb{E}(Y(t) \mid \mathcal{F}_{t-1}) = Y(t)$, tehát állandó, és a kezdőértéke 0.</p></div>
  <div class="fcard"><span class="flabel">Szub- és szupermartingál</span>$$\text{szub: } \Delta A \ge 0, \qquad \text{szuper: } X = M - A,\ \Delta A \ge 0$$<p>Szubmartingálnál $\mathbb{E}(\Delta X \mid \mathcal{F}_{t-1}) = \Delta A \ge 0$, A növekvő. Szupermartingálnál A csökkenő; ezért inkább $X = M - A$ alakot írunk növekvő A-val.</p></div>
  <div class="fcard"><span class="flabel">Kvadratikus karakterisztika</span>$$M^2 = \text{martingál} + \langle M\rangle, \qquad \Delta\langle M\rangle(t) = \mathbb{E}\big((\Delta M(t))^2 \mid \mathcal{F}_{t-1}\big)$$<p>Négyzetesen integrálható M martingálra $M^2$ szubmartingál (Jensen-egyenlőtlenség), Doob–Meyer-felbontásának növekvő része a kvadratikus karakterisztika (előrejelezhető kvadratikus variáció). A Wiener-folyamatnál $\langle w\rangle(t) = t$ lesz.</p></div>
</div>
<details class="derive"><summary>Levezetés: a kvadratikus karakterisztika képlete</summary>
<p>Legyen $X = M^2$. A Jensen-egyenlőtlenség szerint $\mathbb{E}(M^2(t) \mid \mathcal{F}_{t-1}) \ge \big(\mathbb{E}(M(t) \mid \mathcal{F}_{t-1})\big)^2 = M^2(t-1)$, tehát X szubmartingál. A felbontás növekvő része:</p>
$$\Delta A(t) = \mathbb{E}(M^2(t) - M^2(t-1) \mid \mathcal{F}_{t-1}) = \mathbb{E}(M^2(t) + M^2(t-1) \mid \mathcal{F}_{t-1}) - 2M^2(t-1)$$
<p>Itt $2M^2(t-1) = 2M(t-1)\,\mathbb{E}(M(t) \mid \mathcal{F}_{t-1}) = 2\,\mathbb{E}(M(t)M(t-1) \mid \mathcal{F}_{t-1})$ a martingál tulajdonság miatt, így teljes négyzetet kapunk:</p>
$$\Delta A(t) = \mathbb{E}\big((M(t) - M(t-1))^2 \mid \mathcal{F}_{t-1}\big) = \mathbb{E}\big((\Delta M(t))^2 \mid \mathcal{F}_{t-1}\big)$$
<p>Példa: az alapmartingálra P* mellett $\mathbb{E}^*((\rho - r)^2) = p^*(b-r)^2 + q^*(a-r)^2 = (b-r)(r-a)$, így $\langle m\rangle(t) = t\,(b-r)(r-a)$: determinisztikus, lineárisan nő, mint a Wiener-folyamatnál.</p>
</details>
<p>A fenti ábra (3. szakasz) éppen a Snell-burkoló felbontását mutatja egy pályán: amíg a vevő nem hagyja ki az optimális lehívást, A = 0 és $Z = M$; ha a lehívási tartományban tovább tartja az opciót, A minden ilyen lépésben nő, és ennyivel ér többet a kiíró fedező portfóliója a burkolónál.</p>
</section>

<section class="sec" id="a-folyamat">
<h2><span class="num">6</span>Hogyan zajlik egy amerikai opció lehívása a gyakorlatban?</h2>
<p>A tőzsdei részvényopciók (például az amerikai részvényopciók) jellemzően amerikai típusúak, az indexopciók gyakran európaiak. Egy tőzsdei amerikai opció élete:</p>
<ol class="steps">
  <li><span class="who">Vevő és kiíró, t = 0</span><b>Kötés a tőzsdén.</b> A vevő megbízást ad a brókerének, a kiíró (eladó) ellenoldali megbízással találkozik; a prémiumot a vevő fizeti. A kiíró letétet (margin) helyez el, mert kötelezettséget vállalt.</li>
  <li><span class="who">Elszámolóház</span><b>Központi szerződő fél.</b> Az elszámolóház (például az amerikai OCC) mindkét félnek a szerződő partnere lesz: a vevőnek ő tartozik, a kiíró neki tartozik. Így a vevőnek nem kell a konkrét kiíró hitelképességében bíznia.</li>
  <li><span class="who">Kiíró, minden kereskedési napon</span><b>Fedezés és letét.</b> A kiíró (jellemzően árjegyző bank) a modellje szerinti deltával fedez, és a napi elszámolásban a letétjét az opció piaci értékéhez igazítják.</li>
  <li><span class="who">Vevő, τ-ban</span><b>Lehívási döntés és értesítés.</b> A vevő a napi határidő előtt értesíti a brókerét, hogy lehív (exercise notice). Ez a döntés csak az addig ismert információn alapulhat: τ megállási idő.</li>
  <li><span class="who">Elszámolóház</span><b>Kijelölés (assignment).</b> Az elszámolóház a lehívást véletlenszerűen (vagy előre rögzített szabály szerint) hozzárendeli egy short pozíciót tartó taghoz, az pedig egy ügyfeléhez: ő lesz a teljesítő kiíró.</li>
  <li><span class="who">Vevő és kiíró, τ után</span><b>Teljesítés.</b> Fizikai teljesítésnél putnál a vevő átadja a részvényt, és K-t kap; callnál K-t fizet, és részvényt kap. A részvényügylet a szokásos elszámolási ciklusban (néhány munkanap, az USA-ban T+1) teljesül. Pénzbeli elszámolásnál csak a belső értéket fizetik.</li>
  <li><span class="who">Elszámolóház, lejáratkor</span><b>Automatikus lehívás.</b> Ha a vevő lejáratig nem hívott le, a lejáratkor (egy minimális összegnél) pénzben lévő opciókat jellemzően automatikusan lehívják.</li>
</ol>
</section>

<section class="sec" id="a-hibak">
<h2><span class="num">7</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ Az amerikai opció ára az európai opció ára plusz a legnagyobb belső érték.</b><p class="ok">✓ Az ár a megállási idők feletti szuprémum, $\sup_\tau \mathbb{E}^*[(1+r)^{-\tau}f_\tau]$, amit visszafelé rekurzióval (Snell-burkoló) számolunk. A pálya maximumánál lehívni nem megállási idő.</p></div>
  <div class="bad"><b>✗ Ha a belső érték pozitív, érdemes lehívni.</b><p class="ok">✓ Csak ha nagyobb a továbbtartás diszkontált várható értékénél. Putnál csak a kritikus szint alatt, callnál (osztalék nélkül) soha lejárat előtt.</p></div>
  <div class="bad"><b>✗ Az amerikai call drágább az európainál.</b><p class="ok">✓ Osztalékot nem fizető részvényre (és r ≥ 0 mellett) egyenlők, mert a korai lehívás soha nem optimális. Osztalékkal az amerikai call drágább lehet.</p></div>
  <div class="bad"><b>✗ A Snell-burkoló martingál.</b><p class="ok">✓ Szupermartingál: ahol a lehívás szigorúan jobb, ott $Z(t) \gt \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)$. A fedezéshez ezért kell a Doob–Meyer-felbontás.</p></div>
  <div class="bad"><b>✗ A Doob–Meyer-felbontásban A tetszőleges adaptált folyamat lehet.</b><p class="ok">✓ A <b>előrejelezhető</b>; ezen múlik az egyértelműség. Adaptált A-val a felbontás nem lenne egyértelmű (például A = X − X(0), M = 0).</p></div>
  <div class="bad"><b>✗ Megállási idő minden olyan τ, amely egy pályán jól definiált.</b><p class="ok">✓ Az is kell, hogy $\{\tau \le t\}$ a t-ig ismert információból eldönthető legyen. Az utolsó elérés vagy a maximum időpontja nem ilyen.</p></div>
</div>
</section>

<section class="sec" id="a-quiz">
<h2><span class="num">8</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Definiáld a megállási időt! Megállási idő-e: (a) az első időpont, amikor S ≥ 120; (b) az utolsó időpont, amikor S ≥ 120; (c) τ ≡ 5?</summary>
<div class="ans">τ megállási idő, ha minden t-re $\{\tau \le t\} \in \mathcal{F}_t$. (a) igen (első elérés), (b) nem (a jövőt is ismerni kellene), (c) igen (determinisztikus).</div></details>
<details><summary>Írd fel a Snell-burkoló rekurzióját, és sorold fel a tulajdonságait!</summary>
<div class="ans">$Z(T) = X(T)$, $Z(t) = \max\{X(t), \mathbb{E}(Z(t+1) \mid \mathcal{F}_t)\}$. Adaptált, szupermartingál, majorálja X-et, és az ilyenek közül a legkisebb. $Z(t) = \sup_{\tau \in \mathcal{T}_t}\mathbb{E}(X(\tau) \mid \mathcal{F}_t) = \mathbb{E}(X(\nu_t) \mid \mathcal{F}_t)$, $\nu_t = \min\{s \ge t : X(s) = Z(s)\}$.</div></details>
<details><summary>Számold ki az amerikai put árát: S(0) = 100, K = 100, a = −10%, b = 20%, r = 5%, T = 2!</summary>
<div class="ans">$p^* = 0{,}5$. T = 2: S = 144, 108, 81; kifizetés 0, 0, 19. t = 1, S = 120: $\max(0, 0) = 0$. S = 90: belső 10, továbbtartás $(0{,}5\cdot 0 + 0{,}5\cdot 19)/1{,}05 = 9{,}05$, tehát lehívás: 10. Gyökér: $\max(0, (0{,}5\cdot 0 + 0{,}5\cdot 10)/1{,}05) = 4{,}76$. Az európai put: $0{,}25\cdot 19/1{,}05^2 = 4{,}31$; a korai lehívási prémium 0,45.</div></details>
<details><summary>Miért nem éri meg korán lehívni egy osztalékot nem fizető részvényre szóló amerikai callt?</summary>
<div class="ans">Lehívás helyett shortolhatjuk a részvényt: S(t)-t kapunk, és T-ben legfeljebb K-ért (az opcióval vagy a piacon) visszavásárolunk, aminek t-beli értéke $(1+r)^{-(T-t)}K \lt K$. A nyereség így legalább $S(t) - (1+r)^{-(T-t)}K \gt S(t) - K$.</div></details>
<details><summary>Mondd ki a Doob–Meyer-felbontást, és add meg a konstrukciót!</summary>
<div class="ans">Integrálható adaptált X-re $X(t) - X(0) = M(t) + A(t)$, M martingál, A előrejelezhető, $M(0) = A(0) = 0$, egyértelmű. $\Delta A(t) = \mathbb{E}(X(t) \mid \mathcal{F}_{t-1}) - X(t-1)$, $\Delta M(t) = X(t) - \mathbb{E}(X(t) \mid \mathcal{F}_{t-1})$.</div></details>
<details><summary>Hogyan fedezi a kiíró az amerikai opciót, és mi történik, ha a vevő nem a racionális időpontban hív le?</summary>
<div class="ans">A Snell-burkoló $Z = M - A$ felbontásának M martingálját replikálja: $\tilde{V} = M$. Mivel $V = (Z + A)B \ge ZB \ge f$, bármikor teljesíteni tud. A racionális lehívásig A = 0, így ott $V = f$. Ha a vevő a lehívási tartományban tovább vár, A nő, és a kiíró portfóliója többet ér a burkolónál: a különbséget kiveheti (fogyaszthatja).</div></details>
<details><summary>Mi a kvadratikus karakterisztika, és mennyi az alapmartingálé P* mellett?</summary>
<div class="ans">Négyzetesen integrálható M martingálra $M^2$ Doob–Meyer-felbontásának növekvő, előrejelezhető része: $\Delta\langle M\rangle(t) = \mathbb{E}((\Delta M(t))^2 \mid \mathcal{F}_{t-1})$. Az alapmartingálra $\langle m\rangle(t) = t\,(b-r)(r-a)$.</div></details>
</div>
</section>
`;

  // ---------- 1. Megállási idő? ----------
  function vizStop(root) {
    const f = frame(root, 'Megállási idő-e? A definíció ellenőrzése az összes lehetséges folytatáson', 'A pálya a „jelen” t időpontig ismert (folytonos vonal), utána a jövő (halvány szaggatott). Egy τ véletlen időpont akkor megállási idő, ha minden t-ben el lehet dönteni, hogy τ ≤ t teljesül-e, akárhogy folytatódik is a pálya. S(0) = 100, minden lépés ×1,1 vagy ×0,9.');
    let rule = 0, seed = 7;
    const RULES = ['Első alkalom, hogy S ≥ H', 'Első két egymás utáni esés vége', 'Rögzített időpont: τ ≡ 6', 'A maximum időpontja', 'Utolsó alkalom, hogy S ≥ H'];
    modeButtons(f, RULES, i => { rule = i; upd(); });
    const sT = slider(f.ctr, { label: 'A jelen időpont t', min: 0, max: 12, step: 1, value: 4, format: n0 }, upd);
    const sH = slider(f.ctr, { label: 'Szint H', min: 100, max: 140, step: 1, value: 115, format: n0 }, upd);
    actionButton(f, 'Új véletlen pálya', () => { seed++; upd(); });
    const T = 12, U = 1.1, D = 0.9;
    const pricesOf = moves => { const P = [100]; moves.forEach((m, k) => P.push(P[k] * (m ? U : D))); return P; };
    function tauOf(P, H) {
      if (rule === 0) { for (let t = 0; t <= T; t++) if (P[t] >= H - 1e-9) return t; return T; }
      if (rule === 1) { for (let t = 2; t <= T; t++) if (P[t] < P[t - 1] && P[t - 1] < P[t - 2]) return t; return T; }
      if (rule === 2) return 6;
      if (rule === 3) { let k = 0; for (let t = 1; t <= T; t++) if (P[t] > P[k] + 1e-9) k = t; return k; }
      let k = 0; for (let t = 0; t <= T; t++) if (P[t] >= H - 1e-9) k = t; return k;
    }
    function upd() {
      const g = rng(seed * 2654435761 % 4294967296), moves = Array.from({ length: T }, () => (g() < 0.5 ? 1 : 0)), P = pricesOf(moves), H = sH.value, t = sT.value;
      const tau = tauOf(P, H);
      // a definíció: minden folytatásra ugyanaz-e {τ ≤ t}?
      const decide = tt => { const n = T - tt; let yes = 0, no = 0; for (let c = 0; c < (1 << n); c++) { const mv = moves.slice(0, tt); for (let k = 0; k < n; k++) mv.push((c >> k) & 1); const tt2 = tauOf(pricesOf(mv), H); if (tt2 <= tt) yes++; else no++; } return { yes, no, n: 1 << n }; };
      const d = decide(t), all = Array.from({ length: T + 1 }, (_, k) => decide(k)), bad = all.map((q, k) => (q.yes && q.no ? k : -1)).filter(k => k >= 0);
      const known = P.slice(0, t + 1).map((v, k) => [k, v]), fut = P.slice(t).map((v, k) => [k + t, v]);
      const lo = niceDn(Math.min(...P, H) - 5, 10), hi = niceUp(Math.max(...P, H) + 5, 10);
      const ser = [{ type: 'line', data: fut, color: fade(MUTED, 70), width: 1.6, dash: '4 4', hover: false }, { type: 'line', data: known, color: C1, width: 2.6 }, { type: 'points', data: known, color: C1, r: 4 }, { type: 'vline', value: t, color: C4, dash: '3 4' }];
      if (rule === 0 || rule === 4) ser.splice(0, 0, { type: 'hline', value: H, color: C2, dash: '6 4' });
      ser.push({ type: 'points', data: [[tau, P[tau]]], color: C2, r: 8 });
      const leg = [{ label: 'ismert múlt', color: C1 }, { label: 'jövő (most még ismeretlen)', color: MUTED }, { label: 'τ (a teljes pályán)', color: C2, point: true }, { label: 'jelen: t', color: C4 }];
      draw(f.plot, { width: 760, height: 300, autoFit: false, x: { domain: [0, T], label: 'Időpont', ticks: 7, format: n0 }, y: { domain: [lo, hi], label: 'Ár S', format: n0 }, legend: leg, series: ser, tooltip: p => `t = ${n0(p[0])}: S = ${n2(p[1])}` });
      const verdict = d.yes && d.no ? '<b>nem dönthető el</b> (a jövőtől függ)' : d.yes ? '<b>igaz</b>, és ez biztos' : '<b>hamis</b>, és ez biztos';
      f.out.innerHTML = `<span>τ ezen a pályán: <b>${tau}</b></span><span>{τ ≤ ${t}}: ${verdict}</span><span>${bad.length ? `Ezen a pályán nem dönthető el: t = ${bad.join(', ')}` : 'Ezen a pályán minden t-ben eldönthető'}</span>`;
      const meaning = ['τ az az első időpont, amikor az ár eléri vagy meghaladja H-t (ha soha, akkor τ = T). A τ ≤ t kérdés csak az eddigi árakon múlik: elértük-e már H-t.', 'τ az első olyan időpont, amikor az ár két egymás utáni lépésben esett (ha soha, τ = T). A τ ≤ t kérdéshez elég az eddigi pálya.', 'τ ≡ 6 nem véletlen: τ ≤ t pontosan akkor igaz, ha t ≥ 6, ezt mindig tudjuk.', 'τ a pálya maximumának (első) időpontja. Ahhoz, hogy tudjuk, a maximum már elmúlt-e, tudnunk kellene, hogy az ár később sem megy feljebb.', 'τ az utolsó időpont, amikor az ár legalább H (ha soha, τ = 0). Ahhoz, hogy tudjuk, ez már megtörtént-e, tudnunk kellene, hogy az ár később nem tér vissza H fölé.'][rule];
      explain(f.calc, null, [
        [meaning, null],
        [`A jelen t = ${t} időpontban a pálya első ${t} lépése ismert, a hátralévő ${T - t} lépés \\(2^{${T - t}} = ${d.n}\\) féleképpen folytatódhat. Mindegyik folytatásra kiszámoljuk τ-t:`, String.raw`\#\{\tau \le ${t}\} = ${d.yes}, \qquad \#\{\tau \gt ${t}\} = ${d.no}`],
        [d.yes && d.no ? `Mindkét eset előfordul, tehát az \\(\\{\\tau \\le ${t}\\}\\) esemény nem \\(\\mathcal{F}_{${t}}\\)-mérhető: τ <b>nem megállási idő</b>.` : `Minden folytatásban ugyanaz a válasz, tehát ebben az időpontban az \\(\\{\\tau \\le ${t}\\}\\) esemény eldönthető. Megállási időhöz ennek minden t-re és minden pályán teljesülnie kell.`, null],
        [rule <= 2 ? 'Ennél a szabálynál bármely pályán és bármely t-ben eldönthető: megállási idő, így lehívási szabály is lehet.' : 'Próbálj ki több pályát és több t-t: lesz olyan, ahol a válasz a jövőtől függ. Ez a szabály nem megállási idő: ilyen lehívási stratégiát nem lehet a gyakorlatban végrehajtani. Megfigyelheted azt is, hogy ha az ár már túl messze van (például H-t a hátralévő lépésekben már nem érheti el), akkor véletlenül eldönthetővé válhat; a definíció azonban minden t-re és minden pályára megköveteli.', null],
      ]);
    }
    upd();
  }

  // ---------- 2. Lehívási tartomány ----------
  function vizRegion(root) {
    const f = frame(root, 'A lehívási tartomány a binomiális fán (Snell-burkoló P* szerint)', 'Minden pont egy csomópont (időpont, részvényár). Rózsaszín: itt a lehívás a jobb (a burkoló a kifizetésből kapja az értékét); kék: itt érdemes tovább tartani; szürke: a kifizetés nulla. A sárga vonal a kritikus ár (a legmagasabb lehívási csomópont az adott időpontban): putnál ez alatt érdemes lehívni. A „Véletlen pálya” egy P* szerinti árpályát rajzol, és megjelöli az optimális lehívási időt. S(0) = 100.');
    let put = true, seed = 3, showPath = false;
    modeButtons(f, ['Amerikai put', 'Amerikai call'], i => { put = i === 0; upd(); });
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r (lépésenként)', min: 0, max: 0.06, step: 0.005, value: 0.02, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.2, max: -0.03, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.07, max: 0.25, step: 0.01, value: 0.12, format: p0 }, upd);
    const sN = slider(f.ctr, { label: 'Lépések száma T', min: 2, max: 14, step: 1, value: 10, format: n0 }, upd);
    actionButton(f, 'Véletlen pálya (P*)', () => { showPath = true; seed++; upd(); });
    function upd() {
      const K = sK.value, r = sR.value, a = sA.value, b = sB.value, T = sN.value, s = snell(a, b, r, K, T, put);
      const exP = [], coP = [], zeroP = [], edges = [], crit = [];
      for (let t = 0; t <= T; t++) {
        let cr = null;
        for (let j = 0; j <= t; j++) {
          const S = s.S(t, j), pt = [t, S];
          if (s.pay(t, j) <= 0) zeroP.push(pt); else if (s.ex[t][j]) { exP.push(pt); if (put) cr = cr === null ? S : Math.max(cr, S); else cr = cr === null ? S : Math.min(cr, S); } else coP.push(pt);
          if (t < T) { edges.push({ type: 'segment', from: pt, to: [t + 1, s.S(t + 1, j + 1)], color: fade(MUTED, 35), width: 1 }, { type: 'segment', from: pt, to: [t + 1, s.S(t + 1, j)], color: fade(MUTED, 35), width: 1 }); }
        }
        if (cr !== null && t < T) crit.push([t, cr]);
      }
      const am = s.Z[0][0], eu = s.E[0][0];
      const ser = edges.concat([{ type: 'line', data: crit, color: C4, width: 2.2, hover: false }, { type: 'points', data: zeroP, color: MUTED, r: 4 }, { type: 'points', data: coP, color: C1, r: 5 }, { type: 'points', data: exP, color: C2, r: 5 }]);
      let pathTxt = '';
      if (showPath) {
        // P* szerinti pálya; az optimális megállítás a lehívási tartomány első elérése (vagy T)
        const g = rng(seed * 97 + 11), J = [0], pts = [[0, 100]];
        for (let t = 0; t < T; t++) { J.push(J[t] + (g() < s.ps ? 1 : 0)); pts.push([t + 1, s.S(t + 1, J[t + 1])]); }
        let tau = T; for (let t = 0; t < T; t++) if (s.ex[t][J[t]]) { tau = t; break; }
        const jT = J[tau];
        ser.push({ type: 'line', data: pts, color: C3, width: 2.4, hover: false }, { type: 'points', data: [[tau, s.S(tau, jT)]], color: C3, r: 8 });
        pathTxt = `<span>A pályán τ* = <b>${tau}</b>, S(τ*) = <b>${n2(s.S(tau, jT))}</b>, kifizetés <b>${n2(s.pay(tau, jT))}</b></span>`;
      }
      const Smax = 100 * Math.pow(1 + b, T), Smin = 100 * Math.pow(1 + a, T);
      draw(f.plot, { width: 760, height: 360, autoFit: false, x: { domain: [-0.3, T + 0.3], label: 'Időpont t', ticks: Math.min(T + 1, 8), format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [niceDn(Smin - 5, 10), niceUp(Smax + 5, 10)], label: 'Részvényár S', format: n0 },
        legend: [{ label: 'lehívás optimális', color: C2, point: true }, { label: 'továbbtartás', color: C1, point: true }, { label: 'kifizetés 0', color: MUTED, point: true }, { label: 'kritikus ár', color: C4 }].concat(showPath ? [{ label: 'P* szerinti pálya, τ*', color: C3 }] : []),
        series: ser, tooltip: p => { const t = Math.round(p[0]); let j = -1; for (let q = 0; q <= t; q++) if (Math.abs(s.S(t, q) - p[1]) < 1e-6) j = q; return j < 0 ? '' : `t = ${t}, S = ${n2(p[1])}: érték ${n3(s.Z[t][j] * Math.pow(s.R, t))}, belső ${n2(s.pay(t, j))}`; } });
      f.out.innerHTML = `<span>p* = <b>${n4(s.ps)}</b></span><span>Amerikai: <b>${n3(am)}</b></span><span>Európai: <b>${n3(eu)}</b></span><span>Korai lehívási prémium: <b>${n3(am - eu)}</b></span>${pathTxt}`;
      // egy szemléltető csomópont: a legmagasabb lehívási csomópont a legkorábbi olyan oszlopban, ahol van; különben egy továbbtartási csomópont
      let node = null; for (let t = 0; t < T && !node; t++) for (let j = t; j >= 0; j--) if (s.ex[t][j]) { node = [t, j]; break; }
      if (!node) { const t = Math.max(0, T - 1); let jb = 0, best = -1; for (let j = 0; j <= t; j++) if (s.pay(t, j) > best) { best = s.pay(t, j); jb = j; } node = [t, jb]; }
      const [tn, jn] = node, Vu = s.Z[tn + 1][jn + 1] * Math.pow(s.R, tn + 1), Vd = s.Z[tn + 1][jn] * Math.pow(s.R, tn + 1), cont = s.cont[tn][jn] * Math.pow(s.R, tn), intr = s.pay(tn, jn);
      explain(f.calc, null, [
        ['A martingálmérték, és a lejáratkori oszlopban az érték a kifizetés:', String.raw`p^* = \frac{${F(r, 3)} - (${F(a, 2)})}{${F(b, 2)} - (${F(a, 2)})} = ${F(s.ps, 4)}, \qquad V(T) = ${put ? '(K - S(T))^{+}' : '(S(T) - K)^{+}'}`],
        [`Visszafelé minden csomópontban a belső érték és a továbbtartás maximuma. Például a t = ${tn} időpontban, S = ${n2(s.S(tn, jn))} mellett (a két utód értéke ${n3(Vu)} és ${n3(Vd)}):`, String.raw`\text{belső: } ${F(intr, 3)}, \qquad \text{továbbtartás: } \frac{${F(s.ps, 4)}\cdot ${F(Vu, 3)} + ${F(1 - s.ps, 4)}\cdot ${F(Vd, 3)}}{${F(s.R, 3)}} = ${F(cont, 3)} \ \Rightarrow\ ${intr >= cont - 1e-12 && intr > 0 ? '\\text{lehívás}' : '\\text{továbbtartás}'}`],
        ['A gyökérben kapott érték az amerikai opció fair ára; az európai ugyanez a rekurzió a maximum nélkül (mindig továbbtartás). A különbség a korai lehívási prémium:', String.raw`C_{\text{am}} = ${F(am, 3)}, \qquad C_{\text{eu}} = ${F(eu, 3)}, \qquad C_{\text{am}} - C_{\text{eu}} = ${F(am - eu, 3)} \ge 0`],
        [put ? 'Putnál a lehívási tartomány az alsó csomópontokból áll: ha az ár elég mélyre esett, a K-t érdemes most megkapni és kamatoztatni. A kritikus ár a lejárathoz közeledve emelkedik; a rácson cikcakkos, mert páros és páratlan lépésszámnál más árszinteken vannak csomópontok (sok lépéssel, finom rácson simán emelkedő görbe lesz belőle). Növeld r-t: a tartomány nő (a pénz korábbi megszerzése többet ér); r = 0 mellett eltűnik, és az amerikai put ára az európaiéval egyezik.' : 'Callnál (osztalék nélkül, r ≥ 0) egyetlen lejárat előtti csomópontban sem optimális a lehívás: a rózsaszín (lehívási) pontok csak a lejáratkori oszlopban vannak, és az amerikai ár megegyezik az európaival.', null],
        ['A „Véletlen pálya” gomb a P* szerint generált pályán megmutatja az optimális megállítást: τ* a lehívási tartomány első elérése (ha nem éri el, a lejárat). Ez megállási idő, mert csak az eddigi árakon múlik.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Doob–Meyer a Snell-burkolóra egy pályán ----------
  function vizDM(root) {
    const f = frame(root, 'A Snell-burkoló Doob–Meyer-felbontása egy pályán: Z = M − A', 'Amerikai put, minden mennyiség diszkontált (kötvényegységben, B(0) = 1). Z a burkoló (az opció értéke), f̃ a diszkontált belső érték, M a replikált martingál (a kiíró fedező portfóliójának diszkontált értéke), A a növekvő rész. A pálya végig követhető akkor is, ha a vevő nem hív le τ*-ban.');
    let preset = 0, seed = 5;
    modeButtons(f, ['Le, le, le, …', 'Le, fel, le, fel, …', 'Fel, le, le, le, …', 'Véletlen pálya (P*)'], i => { preset = i; if (i === 3) seed++; upd(); });
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 80, max: 120, step: 1, value: 100, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamatláb r', min: 0.005, max: 0.08, step: 0.005, value: 0.05, format: p1 }, upd);
    const sA = slider(f.ctr, { label: 'Lefelé hozam a', min: -0.2, max: -0.03, step: 0.01, value: -0.1, format: p0 }, upd);
    const sB = slider(f.ctr, { label: 'Felfelé hozam b', min: 0.09, max: 0.25, step: 0.01, value: 0.2, format: p0 }, upd);
    const T = 6;
    function upd() {
      const K = sK.value, r = sR.value, a = sA.value, b = sB.value, s = snell(a, b, r, K, T, true);
      let moves;
      if (preset === 0) moves = Array(T).fill(0); else if (preset === 1) moves = Array.from({ length: T }, (_, k) => k % 2); else if (preset === 2) moves = [1, 0, 0, 0, 0, 0];
      else { const g = rng(seed * 131 + 7); moves = Array.from({ length: T }, () => (g() < s.ps ? 1 : 0)); }
      const J = [0]; moves.forEach((m, k) => J.push(J[k] + m));
      const Z = [], ft = [], A = [0], M = [];
      for (let t = 0; t <= T; t++) { Z.push(s.Z[t][J[t]]); ft.push(s.ft(t, J[t])); }
      for (let t = 1; t <= T; t++) A.push(A[t - 1] + (s.Z[t - 1][J[t - 1]] - s.cont[t - 1][J[t - 1]]));
      for (let t = 0; t <= T; t++) M.push(Z[t] + A[t]);
      let tau = T; for (let t = 0; t <= T; t++) if (s.ex[t][J[t]]) { tau = t; break; }
      const all = Z.concat(ft, M, A), hi = Math.max(...all), step = hi > 20 ? 5 : hi > 8 ? 2 : 1;
      draw(f.plot, { width: 760, height: 320, autoFit: false, x: { domain: [0, T], label: 'Időpont t', ticks: T + 1, format: n0 }, y: { domain: [0, niceUp(hi * 1.08 + 0.01, step)], label: 'Diszkontált érték', format: n0 },
        legend: [{ label: 'Z: Snell-burkoló', color: C1 }, { label: 'f̃: belső érték', color: C2 }, { label: 'M: martingál-rész', color: C3 }, { label: 'A: növekvő rész', color: C4 }, { label: 'τ*', color: MUTED }],
        series: [{ type: 'vline', value: tau, color: MUTED, dash: '3 4' }, { type: 'line', data: ft.map((v, t) => [t, v]), color: C2, width: 2, dash: '6 4' }, { type: 'line', data: A.map((v, t) => [t, v]), color: C4, width: 2.2 },
          { type: 'line', data: M.map((v, t) => [t, v]), color: C3, width: 2.4 }, { type: 'line', data: Z.map((v, t) => [t, v]), color: C1, width: 2.8 }, { type: 'points', data: Z.map((v, t) => [t, v]), color: C1, r: 4 }],
        tooltip: p => `t = ${n0(p[0])}: ${n3(p[1])}` });
      const P = J.map((j, t) => s.S(t, j));
      f.out.innerHTML = `<span>Pálya: <b>${P.map(n1).join(' → ')}</b></span><span>τ* = <b>${tau}</b></span><span>A(T) = <b>${n3(A[T])}</b></span>`;
      const tA = Math.min(tau, T - 1), jA = J[tA], dA = s.Z[tA][jA] - s.cont[tA][jA], Bt = Math.pow(s.R, tau);
      const firstUp = A.findIndex(v => v > 1e-12);
      explain(f.calc, null, [
        ['A Snell-burkoló visszafelé (diszkontált egységben), és a Doob–Meyer-felbontás növekvő részének lépése:', String.raw`Z(t) = \max\{\tilde{f}_t,\ \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t)\}, \qquad \Delta A(t+1) = Z(t) - \mathbb{E}^*(Z(t+1) \mid \mathcal{F}_t) \ge 0`],
        [`A pálya ${tau < T ? `a t = ${tau} időpontban éri el először a lehívási tartományt` : 'nem éri el lejárat előtt a lehívási tartományt'}: τ* = ${tau}. Addig minden csomópontban a továbbtartás volt a jobb, ott ΔA = 0, tehát A(τ*) = 0, és M(τ*) = Z(τ*) = f̃(τ*):`, String.raw`Z(${tau}) = ${F(Z[tau], 4)}, \quad \tilde{f}_{${tau}} = ${F(ft[tau], 4)}, \quad A(${tau}) = ${F(A[tau], 4)}, \quad V(${tau}) = M(${tau})B(${tau}) = ${F(M[tau] * Bt, 3)} = f_{${tau}}`],
        [tau < T ? `Ha a vevő τ*-ban nem hív le, a következő lépésben A nő azzal, amennyivel a lehívás jobb volt a továbbtartásnál (t = ${tA}, S = ${n2(s.S(tA, jA))}):` : 'Ezen a pályán A végig 0 marad: a vevő lejáratkor hív le (vagy a kifizetés 0), és a fedező portfólió pontosan a burkolót követi.', tau < T ? String.raw`\Delta A(${tA + 1}) = Z(${tA}) - \mathbb{E}^*(Z(${tA + 1}) \mid \mathcal{F}_{${tA}}) = ${F(s.Z[tA][jA], 4)} - ${F(s.cont[tA][jA], 4)} = ${F(dA, 4)}` : null],
        [`A kiíró az M martingált replikálja, ezért portfóliója minden időpontban \\(V = MB = (Z + A)B \\ge ZB \\ge f\\): bármikor teljesíteni tud. ${firstUp > 0 ? `A t = ${firstUp} időponttól A pozitív: ennyit (diszkontált egységben) a kiíró kivehet a portfólióból, és még mindig fedezett marad.` : ''}`, String.raw`M(T) = Z(T) + A(T) = ${F(Z[T], 4)} + ${F(A[T], 4)} = ${F(M[T], 4)}`],
        ['Próbáld ki a „Le, le, le” pályát: itt τ* korán bekövetkezik, és ha a vevő mégis vár, A minden lépésben nő. A „Fel, le, le” pályán a lehívási tartomány később jön.', null],
      ]);
    }
    upd();
  }

  KT.topics['pfm/amerikai'] = {
    glossary: {
      defs: {
        tau: ['τ', 'Megállási idő (lehívási idő): {τ ≤ t} ∈ 𝓕_t minden t-re.'], taus: ['τ*', 'Optimális (racionális) lehívási idő: a lehívási tartomány első elérése, min{s : Z(s) = f̃_s}.'],
        nu: ['ν_t', 'Az első t-nél nem korábbi időpont, amikor X(s) = Z(s); optimális megállítás t-től.'], Tset: ['𝒯, 𝒯_t', 'A [0, T]-beli megállási idők halmaza, illetve ezek közül a t-nél nem korábbiaké.'],
        Z: ['Z(t)', 'Snell-burkoló: a legkisebb X-et majoráló szupermartingál; az amerikai opció (diszkontált) értéke.'], X: ['X(t)', 'Az adaptált folyamat, amelyet megállítunk (itt a diszkontált lehívási érték).'],
        M: ['M(t)', 'A Doob–Meyer-felbontás martingál része; amerikai opciónál a replikált diszkontált érték.'], A: ['A(t)', 'A Doob–Meyer-felbontás előrejelezhető (szupermartingálnál növekvő) része, A(0) = 0.'],
        ft: ['f_t, f_τ', 'Az amerikai opció t-beli (τ-beli) lehívási értéke: φ_t(S(0), …, S(t)).'], ftt: ['f̃_t', 'Diszkontált lehívási érték: f_t/B(t).'], phi: ['φ_t', 'A t-kori kifizetésfüggvény (Borel-mérhető, t + 1 változós).'],
        C: ['C(f, T)', 'Az amerikai opció fair ára: a legkisebb kezdőtőke, amelyből létezik amerikai típusú hedge.'], V: ['V(t), V_π(t)', 'A (fedező) portfólió értéke t-ben.'], Vt: ['Ṽ(t)', 'Diszkontált értékfolyamat: V(t)/B(t).'],
        B: ['B(t)', 'A kötvény ára: (1 + r)ᵗB(0).'], S: ['S(t)', 'A részvény ára t-ben.'], K: ['K', 'Kötési ár.'], H: ['H', 'Egy árszint (az első/utolsó elérés példáiban).'], r: ['r', 'Periódusonkénti kamatláb.'],
        ps: ['p*', 'A martingálmérték szerinti felfelé lépési valószínűség: (r − a)/(b − a).'], qs: ['q*', '1 − p*.'], Es: ['𝔼*', 'Várható érték a P* martingálmérték szerint.'], E: ['𝔼', 'Várható érték.'],
        Ft: ['𝓕_t', 'A t-ig ismert információ (σ-algebra).'], QM: ['⟨M⟩(t)', 'Kvadratikus karakterisztika: M² Doob–Meyer-felbontásának növekvő része; Δ⟨M⟩ = 𝔼((ΔM)² | 𝓕_{t−1}).'],
        al: ['α(t)', 'A martingál reprezentáció együtthatója (előző fejezet); γ(t) = α(t)B(t)/S(t − 1).'], gm: ['γ(t)', 'A t-edik periódusban tartott részvény darabszáma.'], bt: ['β(t)', 'A t-edik periódusban tartott kötvény darabszáma.'],
        m: ['m(t)', 'Alapmartingál: Σ(ρ(s) − r).'], w: ['w', 'Wiener-folyamat.'], D: ['Δ', 'Differencia: ΔX(t) = X(t) − X(t − 1).'], Cam: ['C_am, C_eu', 'Az amerikai, illetve az európai opció ára.'],
      },
      symbols: [
        [String.raw`\\tau\^\*|\\tau\^\{\*\}`, 'taus'], [String.raw`\\tau(?![A-Za-z])`, 'tau'], [String.raw`\\nu_(?:t|0|\{t-1\})|\\nu(?![A-Za-z])`, 'nu'], [String.raw`\\mathcal\{T\}(?:_t|_\{t-1\})?`, 'Tset'],
        [String.raw`(?<![A-Za-z\\{_])Z(?:_\{\\text\{(?:fel|le)\}\})?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*|\\tau)\)`, 'Z'], [String.raw`(?<![A-Za-z\\{_])X\((?:t(?:\s*[+-]\s*1)?|s|\d|T|\\tau|\\nu_t|\\nu_0|\\nu_\{t-1\})\)`, 'X'],
        [String.raw`(?<![A-Za-z\\{_])M(?:'|\^2)?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*)\)`, 'M'], [String.raw`(?<![A-Za-z\\{_])A(?:')?\((?:t(?:\s*[+-]\s*1)?|s(?:\s*\+\s*1)?|\d|T|\\tau\^\*)\)`, 'A'],
        [String.raw`\\tilde\{f\}_(?:t|s|T|\\tau(?:\^\*)?|\{\\tau(?:\^\*)?\})`, 'ftt'], [String.raw`\\tilde\{V\}(?:_\{\\pi\^\*\})?(?:\((?:t(?:\s*-\s*1)?|\\tau)\))?`, 'Vt'], [String.raw`f_(?:t|\\tau(?:\^\*)?|\{\\tau(?:\^\*)?\})`, 'ft'],
        [String.raw`\\varphi_(?:t|\\tau)`, 'phi'], [String.raw`C\(f,\s*T\)`, 'C'], [String.raw`C_\{\\text\{(?:am|eu)\}\}`, 'Cam'], [String.raw`V_(?:\\pi|\{\\pi\^\*\})(?:\((?:t|0|\\tau(?:\^\*)?)\))?|(?<![A-Za-z\\{_])V\((?:t|T|\d)\)`, 'V'],
        [String.raw`(?<![A-Za-z\\{_])B\((?:t|0|T|\\tau\^\*)\)`, 'B'], [String.raw`(?<![A-Za-z\\{_])S\((?:t(?:\s*-\s*1)?|0|T|\\tau)\)`, 'S'], [String.raw`p\^\*`, 'ps'], [String.raw`q\^\*`, 'qs'],
        [String.raw`\\mathbb\{E\}\^\*`, 'Es'], [String.raw`\\mathbb\{E\}(?!\^)`, 'E'], [String.raw`\\mathcal\{F\}_(?:\{t-1\}|\{t-2\}|t|0|s|T|\{\d+\})`, 'Ft'], [String.raw`\\langle M\\rangle(?:\(t\))?|\\langle m\\rangle(?:\(t\))?|\\langle w\\rangle(?:\(t\))?`, 'QM'],
        [String.raw`\\alpha\((?:t|s)\)|\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\gamma\(t\)`, 'gm'], [String.raw`\\beta\(t\)`, 'bt'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`(?<![A-Za-z\\{_])H(?![A-Za-z_])`, 'H'],
      ],
      terms: [
        ['megállási idő', 'Megállási idő', 'Véletlen időpont, amelyről a t-ig ismert információból eldönthető, hogy bekövetkezett-e: {τ ≤ t} ∈ 𝓕_t.'],
        ['snell-burkoló', 'Snell-burkoló', 'A legkisebb majoráló szupermartingál: Z(t) = max{X(t), 𝔼(Z(t + 1) | 𝓕_t)}.'],
        ['doob–meyer', 'Doob–Meyer-felbontás', 'X = X(0) + M + A egyértelműen, M martingál, A előrejelezhető.'],
        ['szupermartingál', 'Szupermartingál', 'Várhatóan csökkenő folyamat: 𝔼(Z(t + 1) | 𝓕_t) ≤ Z(t).'], ['szubmartingál', 'Szubmartingál', 'Várhatóan növekvő folyamat.'],
        ['lehívási tartomány', 'Lehívási tartomány', 'Azok a csomópontok, ahol a belső érték legalább a továbbtartás értéke, és pozitív.'],
        ['belső érték', 'Belső érték', 'Az azonnali lehívással kapott összeg, f_t.'], ['folytatási érték', 'Folytatási érték', 'Az opció értéke, ha most nem hívjuk le: 𝔼*(Z(t + 1) | 𝓕_t) (diszkontáltan).'],
        ['továbbtartás', 'Továbbtartás', 'Az opció megtartása lehívás nélkül; értéke a diszkontált várható következő érték.'],
        ['racionális lehívás', 'Racionális lehívási idő', 'Olyan megállási idő, amelyben a minimális fedező portfólió értéke éppen a kifizetés.'],
        ['korai lehívási prémium', 'Korai lehívási prémium', 'Az amerikai és az európai opció árának különbsége (≥ 0).'],
        ['kvadratikus karakterisztika', 'Kvadratikus karakterisztika', 'M² Doob–Meyer-felbontásának növekvő része, ⟨M⟩.'],
        ['bermudai', 'Bermudai opció', 'Előre rögzített időpontokban lehívható opció.'], ['majorál', 'Majoráns', 'Z majorálja X-et, ha minden t-re Z(t) ≥ X(t).'],
        ['kritikus ár', 'Kritikus ár', 'Az az árszint, amely alatt (putnál) az azonnali lehívás optimális.'], ['elszámolóház', 'Elszámolóház', 'Központi szerződő fél: mindkét félnek ő a partnere, garantálja a teljesítést.'],
        ['martingálmérték', 'Martingálmérték', 'Az a P* mérték, amely mellett a diszkontált árak martingálok.'], ['előrejelezhető', 'Előrejelezhető folyamat', 'Minden t-re 𝓕_{t−1}-mérhető.'], ['adaptált', 'Adaptált folyamat', 'Minden t-re 𝓕_t-mérhető.'],
        ['önfinanszírozó', 'Önfinanszírozó stratégia', 'Átrendezéskor a portfólió értéke nem változik.'], ['fair ár', 'Fair ár', 'A legkisebb kezdőtőke, amellyel a követelés fedezhető.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizStop(c.querySelector('#viz-stop')); vizRegion(c.querySelector('#viz-region')); vizDM(c.querySelector('#viz-dm'));
      wireJumps(c);
    },
  };
})();
