/* PFM · 7. fejezet: a Girszanov-tétel (mértékcsere), a Black–Scholes piac folytonos időben: martingálmérték, a kockázat piaci ára,
   önfinanszírozó és megengedett stratégiák, árazás és replikáció a martingálreprezentációval, a Black–Scholes-egyenlet,
   valamint a többrészvényes Black–Scholes piac és a teljesség. Források: Márkus L.: Eszközár folyamatok modellezése, valamint
   európai és amerikai opciók árazása (ELTE, egyetemi előadások, 2023), a mértékcseréről, a folytonos idejű piacról és a
   többrészvényes BS-modellről szóló részek. A példák, a szimulációk és az ábrák sajátok. A BNP Black–Scholes–Merton fejezete
   a képletet és a görögöket alkalmazói szemmel tárgyalja; itt a mértékcserés levezetésre koncentrálunk. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, normCdf, normPdf, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const p0 = pct(0), p1 = pct(1), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const niceUp = (v, s) => Math.ceil(v / s) * s;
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

  function bs(S, K, sig, r, tau) {
    if (tau <= 1e-12) return { call: Math.max(S - K, 0), D: S > K ? 1 : 0, G: 0, Th: 0, d1: S > K ? Infinity : -Infinity, d2: S > K ? Infinity : -Infinity };
    const sq = sig * Math.sqrt(tau), d1 = (Math.log(S / K) + (r + sig * sig / 2) * tau) / sq, d2 = d1 - sq, disc = Math.exp(-r * tau);
    return { call: S * normCdf(d1) - K * disc * normCdf(d2), D: normCdf(d1), G: normPdf(d1) / (S * sq), Th: -S * normPdf(d1) * sig / (2 * Math.sqrt(tau)) - r * K * disc * normCdf(d2), d1, d2 };
  }
  const lnPdf = (s, m, v) => (s <= 0 ? 0 : Math.exp(-((Math.log(s) - m) ** 2) / (2 * v)) / (s * Math.sqrt(2 * Math.PI * v)));

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    dhedge: { w: 900, h: 300, aria: 'Delta-fedezés: az eladott opció replikálása részvénnyel és hitellel',
      nodes: { U: party(125, 70, 'Ügyfél', 'vételi opciót vesz', 'cp', 190), D: party(450, 70, 'Árjegyző (opció eladója)', 'replikál', 'me', 240), B: party(785, 70, 'Bank', 'r = 5% (folytonos)', 'bank', 180), R: party(450, 235, 'Részvénypiac', 'S(0) = 100', 'mkt', 220) },
      edges: [{ from: 'U', to: 'D', label: 'prémium 10,45', color: 'c1', lane: -1 }, { from: 'D', to: 'U', label: 'T-ben (S(T) − 100)⁺', color: 'c3', lane: -1 },
        { from: 'B', to: 'D', label: 'hitel 53,23', color: 'c1', lane: -1 }, { from: 'D', to: 'B', label: 'T-ben hitel + kamat', color: 'c4', lane: -1 },
        { from: 'D', to: 'R', label: 'Δ = 0,6368 db: −63,68', color: 'c2' }],
      caption: 'Az árjegyző eladja a vételi opciót (K = 100, T = 1 év, σ = 20%) 10,45-ért, a Black–Scholes-árért. A kockázatot nem tartja meg: Δ = Φ(d₊) = 0,6368 részvényt vesz 63,68-ért, a különbséget (53,23) hitelből fedezi. Ez a replikáló portfólió kezdőértéke, éppen az opció ára. Később a részvény árának változásával folyamatosan újraszámolja Δ-t és átsúlyoz; a pénzt a bankszámláról veszi, illetve oda teszi (önfinanszírozás). Lejáratkor a portfólió értéke (elméletben) pontosan a kifizetés.' },
    hedgecf: { type: 'cf', n: 2, w: 820, rowH: 104, left: 250, right: 120, ticks: ['t = 0 (S = 100)', 't = ½ (S = 108)', 'T = 1 (S = 112)'],
      rows: [{ name: 'Eladott call', sub: 'K = 100, σ = 20%', flows: [{ t: 0, v: 10.45, text: '+10,45 prémium' }, { t: 2, v: -12, text: '−12,00 kifizetés' }] },
        { name: 'Részvény (delta)', sub: 'Δ: 0,6368 → 0,7857', flows: [{ t: 0, v: -63.68, text: '−63,68 (0,6368 db)' }, { t: 1, v: -16.08, text: '−16,08 (+0,1489 db)' }, { t: 2, v: 88, text: '+88,00 (eladás)' }] },
        { name: 'Bank', sub: 'hitel, 5% folytonos kamat', flows: [{ t: 0, v: 53.23, text: '+53,23' }, { t: 1, v: 16.08, text: '+16,08' }, { t: 2, v: -72.45, text: '−72,45 (tőke + kamat)' }] },
        { name: 'Egyenleg', sub: 'önfinanszírozó: közben 0', flows: [{ t: 2, v: 3.55, text: '+3,55 fedezési eredmény', color: 'c4' }] }],
      caption: 'Ugyanez a fedezés egyetlen árpályán, csak egyszer átsúlyozva (t = ½-ben). Minden időpontban a pénzmozgások összege 0 (önfinanszírozás), kivéve a lejáratot. A +3,55 maradék a diszkrét fedezés hibája: ezen az úton a tényleges ingadozás (a loghozamokból kb. 8,5% évente) jóval kisebb volt, mint az árazásban használt 20%, ezért az opció eladója nyert. Sűrű átsúlyozásnál, és ha a tényleges volatilitás egyezik a σ-val, ez a maradék 0-hoz tart; lásd a fedezési szimulációt lejjebb.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Folyamatok Matematikája I · 7. fejezet</p>
  <h1>A Girszanov-tétel és a Black–Scholes piac</h1>
  <p class="hero-lead">Ha egy Wiener-folyamat valószínűségeit egy alkalmas exponenciális sűrűséggel átsúlyozzuk, a folyamat sodródó Wiener-folyamattá válik: ez a Girszanov-tétel. A Black–Scholes piacon ezzel a mértékcserével tüntetjük el a részvény μ várható hozamát, és kapunk egy kockázatsemleges mértéket, amely szerint a diszkontált részvényár martingál. A martingálreprezentációs tétel ezután minden követeléshez replikáló stratégiát ad, így az ár a diszkontált kifizetés várható értéke ebben a mértékben. A fejezet végén több részvényre is általánosítunk, és megnézzük, mikor teljes a piac.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{\frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2 T}, \ \ \theta = \frac{\mu - r}{\sigma}} \quad\Longrightarrow\quad \htmlClass{c-prem}{C_0 = \mathbb{E}^Q\big[e^{-rT}f(S(T))\big]}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>mértékcsere a kockázat piaci árával</span><span><i class="c-prem-bg"></i>kockázatsemleges árazás</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-gir"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 30 56, 40 12, 55 12 C 70 12, 80 56, 100 56" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/><path d="M20 56 C 45 56, 55 12, 70 12 C 85 12, 95 56, 115 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>1. Girszanov</b><span>átsúlyozás = eltolás</span></a></li>
    <li><a href="#c-piac"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 50 L20 44 L32 47 L44 36 L56 38 L68 28 L80 30 L92 20 L104 22 L114 12" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 50 L114 30" stroke="currentColor" stroke-width="2" opacity=".5" stroke-dasharray="4 4"/></svg><b>2. BS piac</b><span>μ helyett r</span></a></li>
    <li><a href="#c-arazas"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="12" y="22" width="30" height="30" rx="5" fill="none" stroke="currentColor" stroke-width="2" opacity=".5"/><rect x="78" y="22" width="30" height="30" rx="5" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M46 37 H74" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M68 31 L75 37 L68 43" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Replikáció</b><span>martingálreprezentáció</span></a></li>
    <li><a href="#c-pde"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 C 50 54, 70 40, 110 8" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M10 56 H60 L110 10" stroke="currentColor" stroke-width="2" fill="none" opacity=".5" stroke-dasharray="4 4"/></svg><b>4. BS-egyenlet</b><span>Θ + ½σ²S²Γ + rSΔ = rV</span></a></li>
    <li><a href="#c-tobb"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M20 52 L60 12" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M20 52 L100 40" stroke="currentColor" stroke-width="2" opacity=".6"/><path d="M20 52 L84 22" stroke="var(--hero-accent)" stroke-width="2" stroke-dasharray="4 4"/></svg><b>5. Több részvény</b><span>σθ = μ − r𝟏</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-gir">Girszanov-tétel</a><a href="#c-piac">A BS piac</a><a href="#c-arazas">Árazás, replikáció</a><a href="#c-pde">BS-egyenlet</a><a href="#c-tobb">Több részvény</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. Előzmények: a Wiener-folyamat és az Itô-formula a <a href="#/pfm/wiener">6. fejezetben</a>, a diszkrét idejű martingálmérték és replikáció a <a href="#/pfm/martingal">2. fejezetben</a>; a képlet alkalmazói oldala és a görögök a BNP <a href="#/bnp/bsm">Black–Scholes–Merton fejezetében</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Valószínűségi mérték</b><i>probability measure, P, Q</i><p>Egy szabály, amely minden eseményhez valószínűséget rendel. Ugyanazon a kimenetelhalmazon több mérték is lehet: P a „valóságos” (fizikai, historikus), Q egy árazásra használt, kitalált mérték.</p></div>
  <div><b>Ekvivalens mérték</b><i>equivalent measure</i><p>P és Q ekvivalens, ha pontosan ugyanazok az események lehetetlenek mindkettő szerint: $P(A) = 0 \iff Q(A) = 0$. Ilyenkor ugyanazok a dolgok „lehetségesek”, csak más valószínűséggel. Az arbitrázs fogalma ezért nem függ attól, melyik mértéket használjuk.</p></div>
  <div><b>Radon–Nikodym-derivált</b><i>density, $dQ/dP$</i><p>Az a nemnegatív Z valószínűségi változó, amellyel $Q(A) = \mathbb{E}^P[Z\,\mathbf{1}_A]$, és általában $\mathbb{E}^Q[X] = \mathbb{E}^P[ZX]$. Minden kimenetelhez egy súlyt rendel: mennyivel valószínűbb Q szerint, mint P szerint. $\mathbb{E}^P Z = 1$.</p></div>
  <div><b>Sűrűségfolyamat</b><i>density process, L(t)</i><p>$L(t) = \mathbb{E}^P\big(dQ/dP \mid \mathcal{F}_t\big)$: a sűrűség a t-ig látott információ alapján. Nemnegatív P-martingál, $L(0) = 1$, és $\mathcal{F}_t$-n éppen $dQ/dP$.</p></div>
  <div><b>Sztochasztikus exponenciális</b><i>Doléans-Dade exponential, $\mathcal{E}(X)$</i><p>A $dY = Y\,dX$, $Y(0) = 1$ egyenlet megoldása: folytonos X-re $\mathcal{E}(X)(t) = e^{X(t) - \frac{1}{2}[X](t)}$. A $-\tfrac{1}{2}[X]$ az Itô-korrekció; ha X lokális martingál, $\mathcal{E}(X)$ is az.</p></div>
  <div><b>Kockázat piaci ára</b><i>market price of risk, θ</i><p>A részvény többlethozama egységnyi kockázatra: $\theta = (\mu - r)/\sigma$. Ez a Sharpe-mutató folytonos idejű megfelelője, és éppen ennyivel kell eltolni a Wiener-folyamatot a mértékcserénél.</p></div>
  <div><b>Kockázatsemleges mérték</b><i>risk-neutral measure, Q</i><p>Olyan P-vel ekvivalens mérték, amely szerint minden kereskedett eszköz diszkontált ára (lokális) martingál, vagyis minden eszköz várható hozama r. Más néven ekvivalens martingálmérték.</p></div>
  <div><b>Ármérce, numéraire</b><i>numéraire, N(t)</i><p>Egy szigorúan pozitív árú, önfinanszírozó portfólió, amelynek egységében mérjük a többi árat ($V/N$). Az eddigi „diszkontálás” a bankszámla, $B(t) = e^{rt}$ egységében való mérés volt.</p></div>
  <div><b>Önfinanszírozó stratégia</b><i>self-financing</i><p>$dV = \beta\,dB + \gamma\,dS$: az érték csak az árak változásából változik, kívülről nem teszünk be és nem veszünk ki pénzt. A diszkrét idejű definíció folytonos megfelelője.</p></div>
  <div><b>Megengedett stratégia</b><i>admissible strategy</i><p>Önfinanszírozó stratégia, amelynek vesztesége korlátos (egy integrálható változóval alulról becsülhető). Ez zárja ki a „duplázós” stratégiákat, amelyek folytonos időben arbitrázst adnának.</p></div>
  <div><b>Martingálreprezentáció</b><i>martingale representation</i><p>A Wiener-folyamat filtrációjában minden négyzetesen integrálható martingál $M(t) = M(0) + \int_0^t b(s)\,dw(s)$ alakú. Pénzügyileg: minden kifizetés előállítható részvénnyel kereskedve.</p></div>
  <div><b>Teljes piac</b><i>complete market</i><p>Olyan piac, ahol minden (integrálható) követelés replikálható önfinanszírozó stratégiával. Ekkor az ár egyértelmű. A II. alaptétel szerint ez ekvivalens a martingálmérték egyértelműségével.</p></div>
  <div><b>Delta</b><i>Δ = ∂V/∂S</i><p>Az opció árának érzékenysége a részvényárra; a replikáló portfólió ennyi részvényt tart. A Black–Scholes-modellben callra $\Delta = \Phi(d_+)$.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A mértékcsere ötlete Robert Cameron és William Martin 1944-es munkájából ered: ők mutatták meg, hogy a Wiener-mérték egy determinisztikus függvénnyel eltolva ekvivalens mértéket ad, és megadták a sűrűséget. Igor Girszanov 1960-ban általánosította ezt véletlen (adaptált) eltolásra; a sűrűség exponenciális alakját Catherine Doléans-Dade 1970-ben tette általános elméletté, a martingáltulajdonság kényelmes elégséges feltételét pedig Alekszandr Novikov adta 1972-ben. A pénzügyi alkalmazás később jött: Black és Scholes 1973-ban még parciális differenciálegyenlettel dolgozott, Merton ugyanabban az évben a folytonos fedezésre adott érvet. Michael Harrison és David Kreps (1979), majd Harrison és Stanley Pliska (1981) ismerte fel, hogy az ár a diszkontált kifizetés várható értéke egy ekvivalens martingálmérték szerint, és hogy a piac teljessége a martingálreprezentáció kérdése. A numéraire-csere általános elméletét Hélyette Geman, Nicole El Karoui és Jean-Charles Rochet dolgozta ki 1995-ben.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Átsúlyozás = sodrás</strong><p>Ha a felfelé tartó trajektóriáknak kisebb, a lefelé tartóknak nagyobb súlyt adunk, a folyamat átlagosan lefelé sodródik, miközben a trajektóriák és az ingadozás változatlan. A Girszanov-tétel szerint az exponenciális sűrűség pontosan konstans sodrást ad.</p></div>
  <div class="tile t2"><strong>A volatilitás nem változik</strong><p>Mértékcserével a sodrás tetszőlegesen állítható, a diffúziós együttható (a kvadratikus variáció) viszont nem: az trajektóriánként megfigyelhető. Ezért függ az ár σ-tól, és nem függ μ-től.</p></div>
  <div class="tile t3"><strong>Ár = replikációs költség</strong><p>A kockázatsemleges várható érték nem azért az ár, mert a befektetők kockázatsemlegesek, hanem mert a követelés részvényből és kötvényből előállítható, és az előállítás költsége éppen ennyi.</p></div>
</div>

<details class="derive"><summary>Levezetés: miért ad az exponenciális sűrűség konstans sodrást? (Girszanov-tétel konstans θ-ra)</summary>
<p><b>1. A sűrűség.</b> Legyen $Z = \frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2T}$. Mivel $w(T) \sim \mathcal{N}(0, T)$ és $\mathbb{E}e^{aX} = e^{a^2T/2}$ ilyen X-re, $\mathbb{E}^P Z = e^{\theta^2T/2 - \theta^2T/2} = 1$: Q valószínűségi mérték. Z pozitív, ezért Q ekvivalens P-vel.</p>
<p><b>2. A momentumgeneráló függvény Q szerint.</b> Tetszőleges u-ra</p>
$$\mathbb{E}^Q e^{u\,w(T)} = \mathbb{E}^P\big[Z\,e^{u\,w(T)}\big] = \mathbb{E}^P e^{(u - \theta)w(T)}\,e^{-\frac{1}{2}\theta^2T} = e^{\frac{1}{2}(u - \theta)^2T - \frac{1}{2}\theta^2T} = e^{\frac{1}{2}u^2T - u\theta T}$$
<p>Ez a $\mathcal{N}(-\theta T, T)$ eloszlás momentumgeneráló függvénye. Q szerint tehát $w(T)$ várható értéke $-\theta T$, szórásnégyzete változatlanul T, vagyis olyan, mint egy Wiener-folyamat T-ben: $\tilde{w}(T) = w(T) + \theta T$ standard normális.</p>
<p><b>3. A teljes folyamat.</b> Ugyanezt a növekményekre, a feltételes momentumgeneráló függvénnyel végigszámolva kapjuk, hogy $\tilde{w}(t) = w(t) + \theta t$ növekményei Q szerint függetlenek és $\mathcal{N}(0, t - s)$ eloszlásúak: $\tilde{w}$ Q-Wiener-folyamat. Másképp: $\tilde{w}$ folytonos Q-martingál, kvadratikus variációja t (ez mértékfüggetlen), és Lévy tétele miatt Wiener-folyamat.</p>
<p><b>4. Előjel.</b> A jegyzet első megfogalmazásában $Z = e^{\int a\,dw - \frac{1}{2}\int a^2}$ mellett $w + \int a\,ds$ szerepel; a fenti számolás szerint ehhez a sűrűséghez $w - \int a\,ds$ a Q-Wiener-folyamat (ezt adja a jegyzet általános Girszanov-tételének következménye is: $L = \mathcal{E}(\int Y\,dw)$ mellett $w - \int Y\,ds$). A Black–Scholes-alkalmazásban ezért $\frac{dQ}{dP} = e^{-\theta w(T) - \frac{1}{2}\theta^2T}$ a helyes sűrűség, amellyel $w^\mu(t) = w(t) + \theta t$ a Q-Wiener-folyamat.</p>
</details>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kötvény determinisztikusan, állandó r kamattal nő: $dB = rB\,dt$.</b> Ez a kockázatmentes ármérce. Sztochasztikus kamatnál (kamatmodellek) a B is véletlen, és a mértékcsere bonyolultabb, de az elv ugyanaz.</p>
<p><b>2. A részvényár geometriai Brown-mozgás állandó μ-vel és σ-val.</b> Ebből jön a lognormális eloszlás és a zárt képlet. Időfüggő, determinisztikus μ(t), σ(t) esetén a képletek integrálokkal változatlanul működnek; véletlen σ esetén a piac már nem teljes.</p>
<p><b>3. Folytonos, költségmentes kereskedés, tetszőleges (tört) mennyiségben, short is.</b> A replikációhoz folyamatos átsúlyozás kell. Diszkrét kereskedésnél fedezési hiba marad, tranzakciós költségnél a folyamatos fedezés végtelen költségű lenne.</p>
<p><b>4. A filtrációt a Wiener-folyamat generálja (és teljessé tettük).</b> Ez kell a martingálreprezentációhoz, vagyis a teljességhez. Ha a piacon olyan információ is van, amely nem a részvényárból jön (például egy második zajforrás), a piac nem teljes.</p>
<p><b>5. A sűrűség valódi martingál (Novikov-feltétel: $\mathbb{E}e^{\frac{1}{2}\int_0^T\theta^2\,dt} \lt \infty$).</b> Csak ekkor ad $\mathcal{E}(-\int\theta\,dw)(T)$ valószínűségi mértéket. Konstans θ-nál automatikusan teljesül.</p>
<p><b>6. Csak megengedett stratégiákat engedünk meg.</b> Folytonos időben az önfinanszírozás önmagában nem zárja ki az arbitrázst (duplázós stratégia); a veszteség alsó korlátja kell ahhoz, hogy a diszkontált érték szupermartingál legyen.</p>
<p><b>7. A követelés négyzetesen integrálható a martingálmérték szerint.</b> Ekkor létezik a replikáló stratégia, és az ár véges. Az európai call és put ilyen.</p>
</div>
</section>

<section class="sec" id="c-gir">
<h2><span class="num">1</span>A Girszanov-tétel</h2>
<p>Egy sodródó Wiener-folyamat, $X(t) = w(t) + \int_0^t a(s)\,ds$, eloszlása (a folytonos függvények terén) abszolút folytonos a Wiener-mértékre, ha a sodrás „nem túl nagy”; ekkor a sűrűség explicit. Fordítva is gondolkodhatunk: egy Wiener-folyamat egy alkalmasan választott másik mérték szerint sodródó lesz. A diffúziós együttható ezzel szemben nem változtatható: különböző σ-jú folyamatok eloszlásai szingulárisak (diszjunkt halmazokra koncentrálódnak), hiszen σ a kvadratikus variációból egyetlen trajektóriáról is leolvasható.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Girszanov-tétel</span>$$Z(t) = \exp\Big(-\int_0^t\theta(s)\,dw(s) - \frac{1}{2}\int_0^t\theta^2(s)\,ds\Big) \ \text{ P-martingál} \ \Longrightarrow\ \tilde{w}(t) = w(t) + \int_0^t\theta(s)\,ds \ \text{ Q-Wiener-folyamat, } dQ = Z(T)\,dP$$<p>Itt θ adaptált, $\int_0^T\theta^2\,dt \lt \infty$ 1 valószínűséggel. $Z = \mathcal{E}\big(-\int\theta\,dw\big)$ a sztochasztikus exponenciális; $Z(0) = 1$, így a martingáltulajdonság miatt $\mathbb{E}^PZ(T) = 1$.</p></div>
  <div class="fcard"><span class="flabel">Novikov-feltétel</span>$$\mathbb{E}\,e^{\frac{1}{2}\int_0^T\theta^2(s)\,ds} \lt \infty$$<p>Elégséges ahhoz, hogy $\mathcal{E}$ valódi (nem csak lokális) martingál legyen. Az $\tfrac{1}{2}$ éles. A Kazamaki-feltétel ($\sup_t\mathbb{E}e^{\frac{1}{2}X(t)} \lt \infty$) gyengébb, de nehezebb ellenőrizni.</p></div>
  <div class="fcard"><span class="flabel">Sűrűségfolyamat és martingálok</span>$$M \text{ Q-martingál} \iff L\cdot M \text{ P-martingál}$$<p>Ahol $L(t) = \mathbb{E}^P(dQ/dP \mid \mathcal{F}_t)$. Ebből jön a feltételes várható érték mértékcseréje: $\mathbb{E}^Q(X \mid \mathcal{F}_s) = \mathbb{E}^P(L(t)X \mid \mathcal{F}_s)/L(s)$.</p></div>
  <div class="fcard"><span class="flabel">Általános Girszanov-tétel</span>$$M(t) - \int_0^t\frac{d[L, M](s)}{L(s-)} \ \text{ Q-lokális martingál}$$<p>Ha M folytonos P-lokális martingál. Egy P-martingál Q szerint egy korlátos változású taggal tér el a martingáltól: szemimartingál marad.</p></div>
</div>
<p><b>Miért fontos a pénzügyben?</b> A részvényár sodrása μ, de árazáshoz olyan mérték kell, amely szerint a diszkontált ár martingál, vagyis a sodrás r. Girszanov szerint ez egy θ-val eltolt Wiener-folyamatot jelent. Mivel a mértékcsere csak a sodrást változtatja, a volatilitást nem, a kockázatsemleges világban is ugyanaz a σ.</p>
<div class="viz" id="viz-gir"></div>
</section>

<section class="sec" id="c-piac">
<h2><span class="num">2</span>A Black–Scholes piac folytonos időben</h2>
<p>Két eszköz van: a bankszámla (kötvény) és a részvény,</p>
$$dB(t) = rB(t)\,dt, \quad B(t) = B_0e^{rt}, \qquad dS(t) = S(t)\big[\mu\,dt + \sigma\,dw(t)\big], \quad S(t) = S_0e^{(\mu - \sigma^2/2)t + \sigma w(t)}$$
<p>A diszkontált részvényár $\tilde{S}(t) = e^{-rt}S(t)$ (a $B_0 = 1$ normálással). A szorzatszabály szerint (a $e^{-rt}$ korlátos változású, nincs kovariáció-tag):</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Diszkontált ár P szerint</span>$$d\tilde{S} = -re^{-rt}S\,dt + e^{-rt}dS = \tilde{S}\big[(\mu - r)\,dt + \sigma\,dw\big]$$<p>P szerint van sodrás: $\mu - r$, a kockázati prémium. Nem martingál.</p></div>
  <div class="fcard"><span class="flabel">Mértékcsere</span>$$\theta = \frac{\mu - r}{\sigma}, \qquad w^\mu(t) = w(t) + \theta t$$<p>Girszanov szerint $w^\mu$ Wiener-folyamat a $dQ^\mu = e^{-\theta w(T) - \frac{1}{2}\theta^2T}dP$ mérték szerint.</p></div>
  <div class="fcard"><span class="flabel">Diszkontált ár Q szerint</span>$$d\tilde{S} = \sigma\tilde{S}\,dw^\mu, \qquad \tilde{S}(t) = S_0e^{\sigma w^\mu(t) - \frac{\sigma^2}{2}t}$$<p>Sodrás nélküli: Q-martingál (sőt valódi martingál, mert exponenciális martingál). Q a martingálmérték.</p></div>
  <div class="fcard"><span class="flabel">A részvény Q szerint</span>$$dS = S\big[r\,dt + \sigma\,dw^\mu\big]$$<p>A „kockázatsemleges” dinamika: μ helyére r kerül, σ marad. Ezt nevezzük kockázatsemleges egyenletnek.</p></div>
</div>
<h3>Önfinanszírozó stratégiák</h3>
<p>Egy stratégia $\pi = (\beta, \gamma)$ adaptált folyamatpár: β kötvény és γ részvény, értéke $V(t) = \beta(t)B(t) + \gamma(t)S(t)$. Önfinanszírozó, ha $dV = \beta\,dB + \gamma\,dS$ (feltéve $\int|\beta|\,dt \lt \infty$, $\int\gamma^2\,dt \lt \infty$). A szorzatszabály szerint ez azt jelenti, hogy $B\,d\beta + S\,d\gamma + d[\beta, B] + d[\gamma, S] = 0$: az átsúlyozás nem hoz be és nem visz ki pénzt (az önfinanszírozás kovariációs egyenlete). Behelyettesítve:</p>
$$dV = rV\,dt + \gamma S\sigma\,dw^\mu, \qquad d\tilde{V} = \gamma\tilde{S}\sigma\,dw^\mu = \gamma\,d\tilde{S}$$
<p>A μ a dt-s tagból eltűnt: átkerült a martingálmértékbe. A diszkontált érték Q szerint Wiener-integrál, tehát lokális martingál. Ez az egységinvariancia lemma speciális esete: az önfinanszírozás akkor is érvényes, ha minden árat egy másik ármércében (itt B-ben) mérünk.</p>
<div class="viz" id="viz-mpr"></div>
</section>

<section class="sec" id="c-arazas">
<h2><span class="num">3</span>Megengedett stratégiák, árazás, replikáció</h2>
<p><b>Miért kell a megengedettség?</b> A rulettben a tét duplázása biztosan nyer, de korlátlan tőkét és végtelen várható időt igényel; diszkrét, véges horizonton ezért nem működik. Folytonos időben viszont a fogadásokat egyre sűrűbbre lehet tenni, és véges időn belül is előállítható olyan önfinanszírozó stratégia, amely 0-ból indulva biztosan elér egy pozitív szintet: arbitrázs, de közben tetszőlegesen nagy veszteség halmozódhat fel. Ezt zárjuk ki azzal, hogy a stratégia értéke alulról korlátos: $V_\pi(t) \ge -\mathbb{E}^Q(Z \mid \mathcal{F}_t)$ egy integrálható $Z \ge 0$-val ($\pi \in SF(Z)$). Ekkor a diszkontált érték Q-szupermartingál (lokális martingál + alsó korlát + Fatou-lemma), és nem lehet arbitrázs: ez az I. alaptétel folytonos idejű párja.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">Az európai követelés ára</span>$$C(T, f_T) = \mathbb{E}^Q\big[e^{-rT}f_T\big], \qquad V(t) = \mathbb{E}^Q\big[e^{-r(T-t)}f_T \mid \mathcal{F}_t\big]$$<p>Az ár a legkisebb kezdőtőke, amellyel megengedett stratégiával a kifizetés elérhető. A „≥” irány a szupermartingál-tulajdonságból jön, a „≤” irány egy konkrét fedezésből (elégségességi lemma).</p></div>
</div>
<details class="derive"><summary>Levezetés: a replikáló stratégia a martingálreprezentációs tételből (elégségességi lemma)</summary>
<p><b>1. A martingál.</b> Legyen $N(t) = \mathbb{E}^Q\big(e^{-rT}f_T \mid \mathcal{F}_t\big)$. Ez Q-martingál, és a filtrációt a $w^\mu$ generálja, ezért a martingálreprezentációs tétel szerint van olyan adaptált b, $\mathbb{E}^Q\int_0^Tb^2\,ds \lt \infty$, hogy</p>
$$N(t) = N(0) + \int_0^t b(s)\,dw^\mu(s)$$
<p><b>2. A stratégia.</b> Válasszuk $\gamma(t) = \dfrac{b(t)B(t)}{\sigma S(t)}$ részvényt és $\beta(t) = N(t) - \dfrac{b(t)}{\sigma}$ kötvényt (B₀ = 1). Az érték $V = \beta B + \gamma S = N B - \frac{b}{\sigma}B + \frac{b}{\sigma}B = N(t)B(t)$, azaz $\tilde{V} = N$.</p>
<p><b>3. Önfinanszírozás.</b> $dV = N\,dB + B\,dN = N\,dB + Bb\,dw^\mu$. Írjuk $N = \beta + b/\sigma$ alakba: $dV = \beta\,dB + \frac{b}{\sigma}rB\,dt + Bb\,dw^\mu = \beta\,dB + \frac{bB}{\sigma}(r\,dt + \sigma\,dw^\mu) = \beta\,dB + \gamma\,dS$, mert $dS/S = r\,dt + \sigma\,dw^\mu$.</p>
<p><b>4. Végérték és kezdőtőke.</b> $V(T) = N(T)B(T) = e^{-rT}f_T\cdot e^{rT} = f_T$: a stratégia replikál. A kezdőtőke $V(0) = N(0) = \mathbb{E}^Q[e^{-rT}f_T]$. Mivel $N \ge 0$ (nemnegatív kifizetésre), a stratégia $SF(0)$-beli, tehát megengedett. Ez és a szupermartingál-érv együtt adja, hogy az ár pontosan $\mathbb{E}^Q[e^{-rT}f_T]$.</p>
</details>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Általános árazási formula</span>$$C_t(X) = N(t)\,\mathbb{E}^{N}\Big[\frac{X}{N(T)}\,\Big|\,\mathcal{F}_t\Big]$$<p>Bármely $(N, P^N)$ ármérce párral, amelyben minden N-ben mért ár martingál. Teljes piacon az eredmény nem függ az ármérce választásától. $N = B$ a kockázatsemleges, $N = S$ a „részvénymérték” (a CRR-fejezet $p'$-je).</p></div>
  <div class="fcard"><span class="flabel">Mértékek közötti átváltás</span>$$\frac{dP^M}{dP^N}\Big|_{\mathcal{F}_t} = \frac{M(t)/M(0)}{N(t)/N(0)}$$<p>Két ármérce pár sűrűsége az ármércék arányából jön. Például a részvénymértéknél $dQ^S/dQ = \tilde{S}(T)/S_0$.</p></div>
  <div class="fcard"><span class="flabel">II. alaptétel (folytonos idő)</span>$$\text{teljes} \iff Q \text{ egyértelmű} \iff \text{martingálreprezentáció}$$<p>A BS piac teljes, mert a Wiener-filtrációban minden martingál reprezentálható. Ha a filtráció bővebb (például sztochasztikus volatilitás egy második Wiener-folyamattal), több martingálmérték van, és a piac nem teljes.</p></div>
</div>
<h3>Hogyan fedez egy árjegyző a gyakorlatban?</h3>
<div class="deal" data-deal="dhedge"></div>
<div class="deal" data-deal="hedgecf"></div>
<ol class="steps">
  <li><span class="who">Árjegyző, a kötéskor</span><b>Ár.</b> A spot árból, a kamatból, a futamidőből és a piacon jegyzett implikált volatilitásból kiszámolja az árat: $C = \mathbb{E}^Q[e^{-rT}(S(T) - K)^+]$, a BS-képlettel.</li>
  <li><span class="who">Árjegyző</span><b>Kezdeti fedezés.</b> $\Delta = \partial C/\partial S$ részvényt vesz (callnál $\Phi(d_+)$), a különbséget a bankszámláról finanszírozza. A portfólió értéke az opció ára.</li>
  <li><span class="who">Árjegyző, naponta vagy sűrűbben</span><b>Átsúlyozás.</b> Az új árral és a rövidebb hátralévő idővel újraszámolja Δ-t, és a különbséget megveszi vagy eladja. Ez a martingálreprezentációs tétel γ-ja: $\gamma = \partial V/\partial S$.</li>
  <li><span class="who">Kockázatkezelés</span><b>Eredménykövetés.</b> A fedezett pozíció napi eredménye közelítőleg $\tfrac{1}{2}\Gamma S^2(\sigma^2 - \hat{\sigma}^2)\Delta t$, ahol $\hat{\sigma}$ a tényleges, realizált volatilitás: ha kisebb az árazásinál, az opció eladója nyer, ha nagyobb, veszít.</li>
  <li><span class="who">Elszámolás, lejáratkor</span><b>Lezárás.</b> A részvénypozíciót eladja (vagy leszállítja), a kifizetést teljesíti, a hitelt visszafizeti. A maradék a diszkrét fedezés hibája és a volatilitáskülönbség eredménye.</li>
</ol>
<div class="viz" id="viz-hedge"></div>
</section>

<section class="sec" id="c-pde">
<h2><span class="num">4</span>A Black–Scholes-képlet és -egyenlet</h2>
<p><b>A kockázatsemleges részvényár.</b> Mivel Q szerint $dS = S[r\,dt + \sigma\,dw^\mu]$, S(T) Q-eloszlása megegyezik a $dS^{(r)} = S^{(r)}[r\,dt + \sigma\,dw]$ folyamat P-eloszlásával. Így a várható értéket egy „kitalált”, r sodrású részvényre is számolhatjuk P szerint, és a Markov-tulajdonság miatt a feltétel csak a pillanatnyi árra vonatkozik:</p>
$$V(t) = e^{-r(T-t)}\,F\big(T - t, S(t)\big), \qquad F(\tau, s) = \frac{1}{\sqrt{2\pi}}\int_{-\infty}^{\infty}f\Big(s\,e^{(r - \frac{\sigma^2}{2})\tau + \sigma\sqrt{\tau}y}\Big)e^{-\frac{y^2}{2}}\,dy$$
<p>Callra ez az integrál a CRR-fejezetben már kiszámolt Black–Scholes-képletet adja: $C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-)$.</p>
<div class="fgrid">
  <div class="fcard wide"><span class="flabel">A Black–Scholes-egyenlet</span>$$\frac{\partial v}{\partial t} + rs\,\frac{\partial v}{\partial s} + \frac{1}{2}\sigma^2s^2\,\frac{\partial^2 v}{\partial s^2} - rv = 0, \qquad v(T, s) = f(s)$$<p>Az ár $V(t) = v(t, S(t))$. Csak t-től, s-től, r-től és σ-tól függ, μ-től nem. A fedezés $\gamma(t) = \frac{\partial v}{\partial s}(t, S(t))$, a kötvényrész $\beta(t) = e^{-rt}\big(v - S\frac{\partial v}{\partial s}\big)$.</p></div>
</div>
<details class="derive"><summary>Levezetés: az egyenlet az Itô-formulából és a Doob–Meyer-felbontás egyértelműségéből</summary>
<p><b>1. A diszkontált ár martingál.</b> $\tilde{V}(t) = e^{-rt}v(t, S(t))$ Q-martingál (a replikáló portfólió diszkontált értéke).</p>
<p><b>2. Itô-formula.</b> Q szerint $dS = S(r\,dt + \sigma\,dw^\mu)$, $(dS)^2 = \sigma^2S^2dt$, így</p>
$$d\tilde{V} = e^{-rt}\Big(-rv + v_t + rS\,v_s + \tfrac{1}{2}\sigma^2S^2v_{ss}\Big)dt + e^{-rt}\sigma S\,v_s\,dw^\mu$$
<p><b>3. A dt-s tag eltűnik.</b> Egy folytonos martingálnak nincs korlátos változású része (a Doob–Meyer-felbontás egyértelmű), ezért a zárójel 1 valószínűséggel 0. Mivel S(t) lognormális, és a lognormális eloszlás minden pozitív s-nek pozitív sűrűséget ad, a zárójel minden $s \gt 0$-ra 0: ez a BS-egyenlet.</p>
<p><b>4. A fedezés.</b> A martingálrész $e^{-rt}\sigma S\,v_s\,dw^\mu$; ezt összevetve $d\tilde{V} = \gamma\tilde{S}\sigma\,dw^\mu$-vel $\gamma = v_s = \Delta$. Megfordítva, a Feynman–Kac-formula szerint az egyenlet megoldása a fenti várható érték.</p>
<p><b>5. Pénzügyi olvasat.</b> Görög betűkkel $\Theta + rS\Delta + \tfrac{1}{2}\sigma^2S^2\Gamma = rV$: a delta-fedezett portfólió ($V - \Delta S$) a kockázatmentes kamatot hozza, az idő múlásából eredő veszteség (Θ) és a gamma-nyereség kiegyenlítik egymást.</p>
</details>
<div class="viz" id="viz-pde"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">5</span>A többrészvényes Black–Scholes piac és a teljesség</h2>
<p>Most n részvény és d független Wiener-folyamat van, időfüggő (determinisztikus) együtthatókkal:</p>
$$dB = B\,r(t)\,dt, \qquad dS_i = S_i\Big[\mu_i(t)\,dt + \sum_{j=1}^d\sigma_{ij}(t)\,dw_j(t)\Big], \quad i = 1, \ldots, n$$
<p>Tömören $dS = S \circ [\mu\,dt + \sigma\,dw]$ (∘ a koordinátánkénti szorzás). A megoldás explicit és szigorúan pozitív: $S_i(t) = S_i(0)\exp\big(\int_0^t\mu_i\,ds + \int_0^t\sigma_i\,dw - \frac{1}{2}\int_0^t\|\sigma_i\|^2ds\big)$, ahol $\sigma_i$ a σ mátrix i-edik sora.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">A kockázat piaci ára (MPR)</span>$$\sigma(t)\,\theta(t) = \mu(t) - r(t)\mathbf{1}$$<p>Létezik, ha a többlethozam-vektor a σ mátrix képterében van. Ha σ rangja n (például $n = d$ és σ invertálható), mindig létezik: $\theta = \sigma^{-1}(\mu - r\mathbf{1})$. (A jegyzet $-\theta$-val dolgozik.)</p></div>
  <div class="fcard"><span class="flabel">Ha nincs MPR: arbitrázs</span>$$\varphi \perp \operatorname{Im}\sigma, \quad \varphi^T(\mu - r\mathbf{1}) \gt 0$$<p>Ekkor a $\gamma_i = \varphi_i/S_i$ portfólió kockázata $\varphi^T\sigma\,dw = 0$, hozamtöbblete pozitív: kockázatmentes nyereség. Tehát MPR nélkül nincs martingálmérték (I. alaptétel).</p></div>
  <div class="fcard"><span class="flabel">Martingálmérték és teljesség</span>$$\frac{dQ}{dP} = \mathcal{E}\Big(-\int\theta\,dw\Big)(T), \qquad \tilde{w} = w + \int_0^t\theta\,ds$$<p>Ha létezik MPR és teljesül a Novikov-feltétel, $(B, Q)$ ármérce pár. Ha $n = d$ és σ invertálható, a piac teljes a Wiener-filtrációra. Ha $d \gt n$, az MPR nem egyértelmű, és a piac nem teljes.</p></div>
</div>
<p><b>Nem teljes piac: sztochasztikus volatilitás.</b> Legyen $dS = S[\mu\,dt + \sigma(t)\,dw_1]$ és $d\sigma = \sigma\,dw_2$, $w_1, w_2$ függetlenek. Egy részvény és két zajforrás van. A $w_1$ irányú eltolást az MPR meghatározza ($\theta_1 = (\mu - r)/\sigma(t)$), a $w_2$ irányút viszont semmi: bármely alkalmas Y-nal $\tilde{w}_2 = w_2 + \int Y\,ds$ mellett is martingál marad a diszkontált részvényár. Végtelen sok martingálmérték van, ezért a II. alaptétel szerint a piac nem teljes; egy volatilitástól függő követelés nem replikálható csak a részvénnyel és a kötvénnyel. A gyakorlatban ezért kereskednek opciókkal is: egy jegyzett opció hozzávétele teljessé teheti a piacot.</p>
<div class="viz" id="viz-multi"></div>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">6</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A mértékcsere a volatilitást is megváltoztathatja.</b><p class="ok">✓ Csak a sodrást. Különböző σ-jú diffúziók eloszlásai szingulárisak, nincs köztük sűrűség; a σ egy trajektóriáról is leolvasható.</p></div>
  <div class="bad"><b>✗ $dQ/dP = e^{\theta w(T) - \theta^2T/2}$ mellett $w + \theta t$ a Q-Wiener-folyamat.</b><p class="ok">✓ Ehhez a sűrűséghez $w - \theta t$. A BS piacon $dQ/dP = e^{-\theta w(T) - \theta^2T/2}$, és $w^\mu = w + \theta t$.</p></div>
  <div class="bad"><b>✗ A kockázatsemleges árazás azt feltételezi, hogy a befektetők kockázatsemlegesek.</b><p class="ok">✓ Csak replikálhatóságot (és arbitrázsmentességet) feltételez. A Q mérték számolási eszköz; a valóságos várható hozam μ marad.</p></div>
  <div class="bad"><b>✗ Az opció ára a diszkontált várható kifizetés a valóságos P szerint.</b><p class="ok">✓ Q szerint. P szerint (μ sodrással) a „várható kifizetés” más, és nincs olyan stratégia, amely ezt az árat igazolná.</p></div>
  <div class="bad"><b>✗ Minden önfinanszírozó stratégia rendben van, ha a horizont véges.</b><p class="ok">✓ Folytonos időben a duplázós stratégia véges horizonton is arbitrázst adna; alsó veszteségkorlát (megengedettség) kell.</p></div>
  <div class="bad"><b>✗ Ha létezik martingálmérték, a piac teljes.</b><p class="ok">✓ Az I. alaptétel csak az arbitrázsmentességet adja. Teljességhez a martingálmérték egyértelműsége kell (II. alaptétel), ami sztochasztikus volatilitásnál nem teljesül.</p></div>
  <div class="bad"><b>✗ Több részvénynél mindig van MPR.</b><p class="ok">✓ Csak ha $\mu - r\mathbf{1}$ a σ képterében van. Ha két részvény ugyanattól az egy zajtól függ, a Sharpe-mutatóiknak egyezniük kell, különben arbitrázs van.</p></div>
  <div class="bad"><b>✗ A BS-egyenletben a μ is szerepel, csak „kiesik a végén”.</b><p class="ok">✓ Már a levezetésben sem szerepel: a Q szerinti dinamikát használjuk, amelynek sodrása r.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">7</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mondd ki a Girszanov-tételt! Mi a sűrűség, és milyen feltétel kell?</summary>
<div class="ans">Ha θ adaptált, $\int_0^T\theta^2 \lt \infty$ és $Z(t) = \exp(-\int_0^t\theta\,dw - \frac{1}{2}\int_0^t\theta^2ds)$ P-martingál (pl. Novikov-feltétel), akkor $dQ = Z(T)\,dP$ mellett $\tilde{w}(t) = w(t) + \int_0^t\theta\,ds$ Q-Wiener-folyamat.</div></details>
<details><summary>Konstans θ-ra mutasd meg, hogy $w(T)$ Q szerint $\mathcal{N}(-\theta T, T)$!</summary>
<div class="ans">$\mathbb{E}^Qe^{uw(T)} = \mathbb{E}^Pe^{(u-\theta)w(T) - \theta^2T/2} = e^{(u-\theta)^2T/2 - \theta^2T/2} = e^{u^2T/2 - u\theta T}$, ami a $\mathcal{N}(-\theta T, T)$ momentumgeneráló függvénye.</div></details>
<details><summary>Mi a Doléans-exponenciális, és miért szerepel benne $-\frac{1}{2}[X]$?</summary>
<div class="ans">A $dY = Y\,dX$, $Y(0) = 1$ megoldása: $\mathcal{E}(X) = e^{X - \frac{1}{2}[X]}$. Az Itô-formula szerint $d(e^{X - \frac{1}{2}[X]}) = e^{\ldots}(dX - \tfrac{1}{2}d[X] + \tfrac{1}{2}d[X]) = Y\,dX$: a $-\frac{1}{2}[X]$ pont az Itô-korrekciót ejti ki.</div></details>
<details><summary>Vezesd le a diszkontált részvényár dinamikáját P és Q szerint!</summary>
<div class="ans">$d\tilde{S} = \tilde{S}[(\mu - r)dt + \sigma\,dw]$. $\theta = (\mu - r)/\sigma$, $w^\mu = w + \theta t$ mellett $d\tilde{S} = \sigma\tilde{S}\,dw^\mu$, és $dS = S(r\,dt + \sigma\,dw^\mu)$.</div></details>
<details><summary>Mutasd meg, hogy önfinanszírozó stratégia diszkontált értéke Q szerint lokális martingál!</summary>
<div class="ans">$dV = \beta\,dB + \gamma\,dS = r\beta B\,dt + \gamma S(\mu\,dt + \sigma\,dw) = rV\,dt + \gamma S\sigma\,dw^\mu$. Így $d\tilde{V} = e^{-rt}(dV - rV\,dt) = \gamma\tilde{S}\sigma\,dw^\mu$, ami Wiener-integrál.</div></details>
<details><summary>Miért kell a megengedettség? Mit mond a duplázós stratégia?</summary>
<div class="ans">Folytonos időben önfinanszírozó stratégiával 0-ból indulva véges időn belül biztosan elérhető pozitív szint, de közben korlátlan veszteség lehet. Alsó korláttal ($V \ge -\mathbb{E}(Z|\mathcal{F}_t)$) a diszkontált érték szupermartingál, és nincs arbitrázs.</div></details>
<details><summary>Hogyan kapjuk a replikáló stratégiát a martingálreprezentációs tételből?</summary>
<div class="ans">$N(t) = \mathbb{E}^Q(e^{-rT}f_T|\mathcal{F}_t) = N(0) + \int b\,dw^\mu$. $\gamma = bB/(\sigma S)$, $\beta = N - b/\sigma$; ekkor $\tilde{V} = N$, önfinanszírozó, és $V(T) = f_T$.</div></details>
<details><summary>Vezesd le a Black–Scholes-egyenletet!</summary>
<div class="ans">$e^{-rt}v(t, S)$ Q-martingál; Itô-formula Q szerint: a dt-s tag $e^{-rt}(v_t + rSv_s + \frac{1}{2}\sigma^2S^2v_{ss} - rv)$, amelynek 0-nak kell lennie. Végfeltétel $v(T, s) = f(s)$.</div></details>
<details><summary>Két részvény ugyanattól az egy Wiener-folyamattól függ: $\sigma_1 = 20\%$, $\sigma_2 = 30\%$, $\mu_1 = 8\%$, $\mu_2 = 10\%$, $r = 3\%$. Van-e arbitrázs?</summary>
<div class="ans">Sharpe-mutatók: $0{,}05/0{,}2 = 0{,}25$ és $0{,}07/0{,}3 = 0{,}233$. Nem egyeznek, nincs MPR: arbitrázs. Ha 1/0,2 = 5 egységnyi pénzt az elsőbe, −1/0,3 = −3,33 egységnyit a másodikba teszünk (a többit bankba), a kockázat kiesik, a többlethozam $0{,}25 - 0{,}233 = 0{,}017$ évente.</div></details>
<details><summary>Mikor teljes a többrészvényes BS piac? Miért nem teljes a sztochasztikus volatilitású piac?</summary>
<div class="ans">Ha létezik MPR, teljesül a Novikov-feltétel, $n = d$ és σ invertálható: akkor egyértelmű a martingálmérték, és a Wiener-filtrációban minden martingál reprezentálható. Sztochasztikus volatilitásnál a második zajforrás irányában a mértékcsere szabadon választható, több martingálmérték van, ezért a II. alaptétel szerint nem teljes.</div></details>
</div>
</section>
`;

  // ---------- 1. Girszanov: átsúlyozás ----------
  function vizGir(root) {
    const f = frame(root, 'Girszanov-tétel: a trajektóriák átsúlyozása sodrást ad', 'Bal oldalon 40 Wiener-trajektória P szerint; a vonalak vastagsága és fényessége a Z = exp(−θw(T) − θ²T/2) súllyal arányos (a Q szerinti „fontosság”). Jobb oldalon 4000 trajektória w(T) értékeinek hisztogramja P szerint (kék) és Z-vel súlyozva, azaz Q szerint (rózsaszín), valamint az N(−θT, T) sűrűség (zöld).');
    const sTh = slider(f.ctr, { label: 'Eltolás θ (a kockázat piaci ára)', min: -1.5, max: 1.5, step: 0.05, value: 0.6, format: n2 }, upd);
    const sT = slider(f.ctr, { label: 'Időtáv T', min: 0.25, max: 3, step: 0.25, value: 1, format: n2 }, upd);
    const [L, R] = twin(f);
    const STEPS = 50, P = 4000, Z = []; { const g = rng(31337); for (let p = 0; p < P; p++) { const r = new Float64Array(STEPS); for (let i = 0; i < STEPS; i++) r[i] = normal(g); Z.push(r); } }
    function upd() {
      const th = sTh.value, T = sT.value, h = T / STEPS, ends = new Float64Array(P), wts = new Float64Array(P);
      let sw = 0, swx = 0, sw2 = 0, swxx = 0;
      for (let p = 0; p < P; p++) { let w = 0; for (let i = 0; i < STEPS; i++) w += Math.sqrt(h) * Z[p][i]; ends[p] = w; const z = Math.exp(-th * w - th * th * T / 2); wts[p] = z; sw += z; swx += z * w; sw2 += z * z; swxx += z * w * w; }
      const meanZ = sw / P, mQ = swx / sw, vQ = swxx / sw - mQ * mQ, ess = sw * sw / sw2;
      const maxW = Math.max(...Array.from(wts).slice(0, 40)), paths = [];
      for (let p = 0; p < 40; p++) { let w = 0; const d = [[0, 0]]; for (let i = 0; i < STEPS; i++) { w += Math.sqrt(h) * Z[p][i]; d.push([(i + 1) * h, w]); } const k = Math.max(0.08, wts[p] / maxW); paths.push({ type: 'line', data: d, color: fade(C2, Math.round(15 + 80 * k)), width: 0.6 + 2.4 * k, hover: false }); }
      const lim = Math.max(3 * Math.sqrt(T), Math.abs(th) * T + 3 * Math.sqrt(T));
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [-niceUp(lim, 0.5), niceUp(lim, 0.5)], label: 'w(t)', format: n1 },
        legend: [{ label: 'trajektóriák, vastagság ∝ súly', color: C2 }, { label: 'Q-várható érték −θt', color: C4 }],
        series: paths.concat([{ type: 'line', data: [[0, 0], [T, -th * T]], color: C4, width: 2.4, dash: '6 4' }, { type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }]), tooltip: p => `t = ${n2(p[0])}` });
      const bw = (2 * niceUp(lim, 0.5)) / 40, lo = -niceUp(lim, 0.5), hp = new Array(40).fill(0), hq = new Array(40).fill(0);
      for (let p = 0; p < P; p++) { const b = Math.floor((ends[p] - lo) / bw); if (b >= 0 && b < 40) { hp[b] += 1 / P / bw; hq[b] += wts[p] / sw / bw; } }
      const barsP = hp.map((v, i) => ({ type: 'segment', from: [lo + (i + 0.32) * bw, 0], to: [lo + (i + 0.32) * bw, v], color: fade(C1, 75), width: 4 }));
      const barsQ = hq.map((v, i) => ({ type: 'segment', from: [lo + (i + 0.68) * bw, 0], to: [lo + (i + 0.68) * bw, v], color: fade(C2, 85), width: 4 }));
      const dens = []; for (let x = lo; x <= -lo + 1e-9; x += bw / 4) dens.push([x, normPdf((x + th * T) / Math.sqrt(T)) / Math.sqrt(T)]);
      const ym = Math.max(...hp, ...hq, ...dens.map(d => d[1])) * 1.12;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, -lo], label: 'w(T)', format: n1, ticks: 6 }, y: { domain: [0, niceUp(ym, 0.1)], label: 'Sűrűség', format: n1 },
        legend: [{ label: 'P szerint', color: C1 }, { label: 'Q szerint (Z-vel súlyozva)', color: C2 }, { label: 'N(−θT, T)', color: C3 }],
        series: barsP.concat(barsQ, [{ type: 'line', data: dens, color: C3, width: 2.2, hover: false }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>𝔼ᴾZ ≈ <b>${n4(meanZ)}</b> (elmélet: 1)</span><span>𝔼^Q w(T) ≈ <b>${n3(mQ)}</b> (−θT = ${n3(-th * T)})</span><span>𝔻²_Q w(T) ≈ <b>${n3(vQ)}</b> (T = ${n2(T)})</span><span>effektív mintaméret: <b>${n0(ess)}</b> / ${P}</span>`;
      explain(f.calc, null, [
        ['A sűrűség egy trajektória végpontjától függ; például \\(w(T) = 1\\) és \\(w(T) = -1\\) esetén:', String.raw`Z = e^{-\theta w(T) - \frac{1}{2}\theta^2T}: \quad Z\big|_{w(T)=1} = e^{-${pr(th)} - \frac{1}{2}\cdot ${F(th * th, 4)}\cdot ${F(T, 2)}} = ${F(Math.exp(-th - th * th * T / 2), 4)}, \quad Z\big|_{w(T)=-1} = ${F(Math.exp(th - th * th * T / 2), 4)}`],
        ['A súlyok átlaga 1 (ezért Q valószínűségi mérték); a szimulációban:', String.raw`\mathbb{E}^PZ = e^{\frac{1}{2}\theta^2T - \frac{1}{2}\theta^2T} = 1, \qquad \frac{1}{${P}}\sum_p Z_p = ${F(meanZ, 4)}`],
        ['A Q szerinti várható érték és szórásnégyzet súlyozott átlagként: a várható érték \\(-\\theta T\\)-re tolódik, a szórásnégyzet T marad:', String.raw`\mathbb{E}^Qw(T) = \frac{\sum_p Z_p\,w_p(T)}{\sum_p Z_p} = ${F(mQ, 3)} \approx -\theta T = ${F(-th * T, 3)}, \qquad \mathbb{D}^2_Q w(T) = ${F(vQ, 3)} \approx T = ${F(T, 2)}`],
        ['Tehát Q szerint \\(\\tilde{w}(t) = w(t) + \\theta t\\) a 0 várható értékű, t szórásnégyzetű Wiener-folyamat. A trajektóriák ugyanazok, csak a súlyuk más: a θ irányába „menő” utak kisebb súlyt kapnak.', null],
        [`Az effektív mintaméret \\((\\sum Z)^2/\\sum Z^2 = ${n0(ess)}\\) mutatja, mennyi információ marad az átsúlyozás után. Nagy \\(|\\theta|\\sqrt{T}\\) mellett néhány trajektória viszi az egész súlyt: ezért a fontossági mintavételezés (importance sampling) csak mérsékelt eltolásnál hatékony.`, null],
      ]);
    }
    upd();
  }

  // ---------- 2. P és Q: a részvényár eloszlása, az ár ----------
  function vizMPR(root) {
    const f = frame(root, 'Valóságos (P) és kockázatsemleges (Q) eloszlás: melyik adja az árat?', 'Bal oldalon S(T) lognormális sűrűsége P szerint (μ sodrás, kék) és Q szerint (r sodrás, rózsaszín); a sárga vonal a kötési ár. Jobb oldalon a call árának „összetevői”: e^{−rT}(s − K)⁺ szorozva a sűrűséggel; a görbe alatti terület a diszkontált várható kifizetés. Csak a Q szerinti terület egyezik a replikációs költséggel (a Black–Scholes-árral). S₀ = 100, T = 1.');
    const sM = slider(f.ctr, { label: 'Valóságos várható hozam μ', min: -0.1, max: 0.3, step: 0.01, value: 0.12, format: p0 }, upd);
    const sS = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const sK = slider(f.ctr, { label: 'Kötési ár K', min: 60, max: 160, step: 1, value: 110, format: n0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamat r', min: 0, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const [L, R] = twin(f);
    function upd() {
      const mu = sM.value, sig = sS.value, K = sK.value, r = sR.value, T = 1, S0 = 100, v = sig * sig * T;
      const mP = Math.log(S0) + (mu - sig * sig / 2) * T, mQ = Math.log(S0) + (r - sig * sig / 2) * T;
      const hi = S0 * Math.exp(Math.max(mu, r) * T + 3.2 * sig * Math.sqrt(T)), lo = S0 * Math.exp(Math.min(mu, r) * T - 3.2 * sig * Math.sqrt(T));
      const xs = []; for (let i = 0; i <= 240; i++) xs.push(lo + (hi - lo) * i / 240);
      const dP = xs.map(s => [s, lnPdf(s, mP, v)]), dQ = xs.map(s => [s, lnPdf(s, mQ, v)]);
      const disc = Math.exp(-r * T), cP = xs.map(s => [s, disc * Math.max(s - K, 0) * lnPdf(s, mP, v)]), cQ = xs.map(s => [s, disc * Math.max(s - K, 0) * lnPdf(s, mQ, v)]);
      const B = bs(S0, K, sig, r, T), th = (mu - r) / sig;
      const d1m = (Math.log(S0 / K) + (mu + sig * sig / 2) * T) / (sig * Math.sqrt(T)), d2m = d1m - sig * Math.sqrt(T);
      const EP = S0 * Math.exp(mu * T) * normCdf(d1m) - K * normCdf(d2m), naive = disc * EP;
      const ym = Math.max(...dP.map(p => p[1]), ...dQ.map(p => p[1])) * 1.15;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'S(T)', format: n0, ticks: 5 }, y: { domain: [0, ym], label: 'Sűrűség', format: n3 },
        legend: [{ label: 'P (μ)', color: C1 }, { label: 'Q (r)', color: C2 }, { label: 'K', color: C4 }],
        series: [{ type: 'area', data: dP, color: C1, opacity: 0.12 }, { type: 'line', data: dP, color: C1, width: 2.2 }, { type: 'area', data: dQ, color: C2, opacity: 0.12 }, { type: 'line', data: dQ, color: C2, width: 2.2 }, { type: 'vline', value: K, color: C4, dash: '5 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      const ym2 = Math.max(...cP.map(p => p[1]), ...cQ.map(p => p[1]), 1e-4) * 1.15;
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'S(T)', format: n0, ticks: 5 }, y: { domain: [0, ym2], label: 'e^(−rT)(s − K)⁺ · sűrűség', format: n3 },
        legend: [{ label: `P: ${n2(naive)}`, color: C1 }, { label: `Q: ${n2(B.call)} = BS-ár`, color: C2 }],
        series: [{ type: 'area', data: cP, color: C1, opacity: 0.15 }, { type: 'line', data: cP, color: C1, width: 2 }, { type: 'area', data: cQ, color: C2, opacity: 0.25 }, { type: 'line', data: cQ, color: C2, width: 2.2 }, { type: 'vline', value: K, color: C4, dash: '5 4' }], tooltip: p => `S = ${n1(p[0])}: ${n4(p[1])}` });
      f.out.innerHTML = `<span>θ = (μ − r)/σ = <b>${n3(th)}</b></span><span>BS-ár (Q): <b>${n3(B.call)}</b></span><span>„naiv” ár (P): <b>${n3(naive)}</b></span><span>𝔼ᴾS(T) = <b>${n2(S0 * Math.exp(mu * T))}</b>, 𝔼^Q S(T) = <b>${n2(S0 * Math.exp(r * T))}</b></span>`;
      explain(f.calc, null, [
        ['A kockázat piaci ára és a mértékcsere: Q szerint a részvény sodrása μ helyett r.', String.raw`\theta = \frac{\mu - r}{\sigma} = \frac{${F(mu, 2)} - ${F(r, 3)}}{${F(sig, 2)}} = ${F(th, 3)}, \qquad \log S(T) \overset{Q}{\sim} \mathcal{N}\Big(\log S_0 + \big(r - \tfrac{\sigma^2}{2}\big)T,\ \sigma^2T\Big)`],
        ['A Q szerinti diszkontált várható kifizetés a BS-képlet:', String.raw`C = S_0\Phi(d_+) - Ke^{-rT}\Phi(d_-) = 100\cdot ${F(normCdf(B.d1), 4)} - ${F(K, 0)}e^{-${F(r, 3)}}\cdot ${F(normCdf(B.d2), 4)} = ${F(B.call, 3)}`],
        ['Ha (hibásan) a valóságos P szerint számolnánk, ugyanazzal a diszkontálással:', String.raw`e^{-rT}\mathbb{E}^P(S(T) - K)^+ = e^{-rT}\big(S_0e^{\mu T}\Phi(d_+^\mu) - K\Phi(d_-^\mu)\big) = ${F(naive, 3)}`],
        [`A kettő eltér (${n3(naive - B.call)}), ha μ ≠ r. A különbség nem „kockázati prémium” az opcióra: a ${n3(B.call)} az az összeg, amelyből Δ-fedezéssel a kifizetés pontosan előállítható, bármi is μ. ${naive > B.call ? `Aki ${n3(naive)}-ért adná el, a befolyt prémium egy részéből (${n3(B.call)}) fedezne, és a különbséget kockázatmentesen megtartaná.` : `Aki ${n3(naive)}-ért venné meg, az opciót a fedezés megfordításával (short Δ részvény) kockázatmentes nyereséggel tarthatná.`}`, null],
        ['A Girszanov-sűrűséggel súlyozva P szerint is a BS-árat kapjuk: \\(\\mathbb{E}^P[Z\\,e^{-rT}f] = \\mathbb{E}^Q[e^{-rT}f]\\). A sűrűség S(T) függvényében \\(Z = (S(T)/S_0)^{-\\theta/\\sigma}\\cdot\\)konstans: a magas részvényárakat (ahol a call fizet) Q kisebb súllyal veszi, ha μ > r.', null],
      ]);
    }
    upd();
  }

  // ---------- 3. Delta-fedezés szimulációja ----------
  function vizHedge(root) {
    const f = frame(root, 'Delta-fedezés: a replikáló portfólió követi az opció értékét, μ-től függetlenül', 'Eladott call (S₀ = K = 100, T = 1, r = 5%, árazási σ = 20%). Bal oldalon egy árpályán az opció BS-értéke (kék) és a replikáló portfólió értéke (rózsaszín, szaggatott), amelyet n-szer súlyozunk át. Jobb oldalon 1000 árpálya lejáratkori fedezési hibájának (portfólió − kifizetés) hisztogramja. Változtasd μ-t: az eloszlás nem változik. Változtasd a tényleges volatilitást: a hiba átlaga elmozdul.');
    const sK = slider(f.ctr, { label: 'Átsúlyozások száma: n = 2^k, k', min: 1, max: 9, step: 1, value: 5, format: n0 }, upd);
    const sM = slider(f.ctr, { label: 'Valóságos várható hozam μ', min: -0.2, max: 0.4, step: 0.02, value: 0.1, format: p0 }, upd);
    const sV = slider(f.ctr, { label: 'Tényleges (realizált) volatilitás', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    let seed = 1; actionButton(f, 'Új árpálya', () => { seed++; upd(); });
    const [L, R] = twin(f);
    const S0 = 100, K = 100, T = 1, r = 0.05, sig = 0.2, P = 1000, MAXN = 512;
    const Z = []; { const g = rng(8080); for (let p = 0; p < P; p++) { const a = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) a[i] = normal(g); Z.push(a); } }
    function run(z, n, mu, sh, rec) {
      const h = T / n, m = MAXN / n; let S = S0, b0 = bs(S, K, sig, r, T), D = b0.D, cash = b0.call - D * S; const out = rec ? { opt: [[0, b0.call]], port: [[0, b0.call]], S: [[0, S]] } : null;
      for (let i = 1; i <= n; i++) { let zz = 0; for (let j = 0; j < m; j++) zz += z[(i - 1) * m + j]; zz /= Math.sqrt(m); S *= Math.exp((mu - sh * sh / 2) * h + sh * Math.sqrt(h) * zz); cash *= Math.exp(r * h); const tau = T - i * h, b = bs(S, K, sig, r, tau), V = cash + D * S; if (rec) { out.opt.push([i * h, b.call]); out.port.push([i * h, V]); out.S.push([i * h, S]); } if (i < n) { cash -= (b.D - D) * S; D = b.D; } else if (rec) { out.err = V - Math.max(S - K, 0); out.ST = S; } else return V - Math.max(S - K, 0); }
      return out;
    }
    function upd() {
      const k = sK.value, n = 2 ** k, mu = sM.value, sh = sV.value;
      const g = rng(seed * 7919), z1 = new Float64Array(MAXN); for (let i = 0; i < MAXN; i++) z1[i] = normal(g);
      const one = run(z1, n, mu, sh, true), B0 = bs(S0, K, sig, r, T);
      const ys = [...one.opt, ...one.port].map(p => p[1]), yhi = Math.max(...ys, 15) * 1.12;
      draw(L, { width: 380, height: 320, autoFit: false, x: { domain: [0, T], label: 't', format: n2, ticks: 5 }, y: { domain: [Math.min(0, ...ys) - 1, yhi], label: 'Érték', format: n0 },
        legend: [{ label: 'opció BS-értéke', color: C1 }, { label: `portfólió, n = ${n}`, color: C2 }],
        series: [{ type: 'line', data: one.opt, color: C1, width: 2.6 }, { type: 'line', data: one.port, color: C2, width: 2, dash: '6 4' }, { type: 'points', data: n <= 32 ? one.port : [], color: C2, r: 3 }], tooltip: p => `t = ${n2(p[0])}: ${n3(p[1])}` });
      const errs = []; let m = 0, m2 = 0; for (let p = 0; p < P; p++) { const e = run(Z[p], n, mu, sh, false); errs.push(e); m += e; m2 += e * e; } m /= P; const sd = Math.sqrt(m2 / P - m * m);
      const lim = Math.max(1, ...errs.map(Math.abs).sort((a, b) => a - b).slice(0, Math.floor(P * 0.995))), lo = -niceUp(lim, 1), hi = niceUp(lim, 1), nb = 40, bw = (hi - lo) / nb, cnt = new Array(nb).fill(0);
      errs.forEach(e => { const b = Math.min(nb - 1, Math.max(0, Math.floor((e - lo) / bw))); cnt[b]++; });
      const bars = cnt.map((c, i) => ({ type: 'segment', from: [lo + (i + 0.5) * bw, 0], to: [lo + (i + 0.5) * bw, c / P / bw], color: fade(C1, 75), width: 6 }));
      draw(R, { width: 380, height: 320, autoFit: false, x: { domain: [lo, hi], label: 'fedezési hiba T-ben', format: n1, ticks: 6 }, y: { domain: [0, niceUp(Math.max(...cnt) / P / bw * 1.15, 0.05)], label: 'Sűrűség', format: n2 },
        legend: [{ label: '1000 árpálya', color: C1 }, { label: 'átlag', color: C4 }], series: bars.concat([{ type: 'vline', value: m, color: C4, dash: '4 4' }, { type: 'vline', value: 0, color: MUTED, dash: '2 4' }]), tooltip: p => `${n2(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>BS-ár: <b>${n3(B0.call)}</b>, kezdő Δ = <b>${n4(B0.D)}</b></span><span>ezen az úton S(T) = <b>${n2(one.ST)}</b>, hiba: <b>${n3(one.err)}</b></span><span>1000 úton: átlag <b>${n3(m)}</b>, szórás <b>${n3(sd)}</b></span>`;
      explain(f.calc, null, [
        ['A kezdés: a prémiumért Δ részvényt veszünk, a különbséget a bankszámláról vesszük fel.', String.raw`C_0 = ${F(B0.call, 3)}, \quad \Delta_0 = \Phi(d_+) = ${F(B0.D, 4)}, \quad \text{bank}: ${F(B0.call, 3)} - ${F(B0.D, 4)}\cdot 100 = ${F(B0.call - 100 * B0.D, 3)}`],
        [`Minden \\(h = 1/${n}\\) hosszú lépés után a bank kamatozik (\\(e^{rh}\\)), a portfólió értéke \\(\\text{bank} + \\Delta S\\), majd az új \\(\\Delta = \\Phi(d_+)\\)-ra súlyozunk át, a vételt a bankból finanszírozva (önfinanszírozás).`, String.raw`V(t_{i}) = \text{bank}(t_{i-1})e^{rh} + \Delta(t_{i-1})S(t_i), \qquad \text{bank}(t_i) = \text{bank}(t_{i-1})e^{rh} - \big(\Delta(t_i) - \Delta(t_{i-1})\big)S(t_i)`],
        ['Lejáratkor a portfólió és a kifizetés különbsége ezen az úton:', String.raw`V(T) - (S(T) - K)^+ = ${F(one.err, 3)}`],
        [`1000 úton a hiba átlaga ${n3(m)}, szórása ${n3(sd)}. Az n megnégyszerezése nagyjából felezi a szórást (a hiba \\(\\sim 1/\\sqrt{n}\\)). A μ nem számít: a fedezés minden úton működik, akármilyen a valóságos sodrás.`, null],
        [`${Math.abs(sh - sig) < 1e-9 ? 'Most a tényleges volatilitás megegyezik az árazásival (20%), ezért a hiba átlaga 0 körül van. Ha eltérne,' : `A tényleges volatilitás (${p0(sh)}) eltér az árazásitól (20%), ezért`} a hiba átlaga nem 0: közelítőleg \\(\\int\\tfrac{1}{2}\\Gamma S^2(\\sigma^2 - \\hat{\\sigma}^2)e^{r(T-t)}dt\\). Kisebb tényleges volatilitásnál az opció eladója nyer, nagyobbnál veszít. Ezért kereskednek a volatilitással.`, null],
      ]);
    }
    upd();
  }

  // ---------- 4. A BS-egyenlet tagjai ----------
  function vizPDE(root) {
    const f = frame(root, 'A Black–Scholes-egyenlet tagjai a részvényár függvényében: Θ + rSΔ + ½σ²S²Γ − rV = 0', 'Egy európai call (K = 100) esetén a négy tag a részvényár függvényében: az idő múlása (Θ = ∂v/∂t, kék), a sodrás-tag (rSΔ, rózsaszín), a gamma-tag (½σ²S²Γ, zöld) és −rV (sárga). Az összegük (szürke szaggatott) mindenütt 0. A pont a kiválasztott S-nél van.');
    const sS = slider(f.ctr, { label: 'Részvényár S', min: 50, max: 160, step: 1, value: 100, format: n0 }, upd);
    const sT = slider(f.ctr, { label: 'Hátralévő idő τ (év)', min: 0.02, max: 2, step: 0.02, value: 0.5, format: n2 }, upd);
    const sV = slider(f.ctr, { label: 'Volatilitás σ', min: 0.05, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const sR = slider(f.ctr, { label: 'Kamat r', min: 0, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const K = 100;
    function upd() {
      const S = sS.value, tau = sT.value, sig = sV.value, r = sR.value, xs = []; for (let x = 40; x <= 170; x += 0.5) xs.push(x);
      const tm = xs.map(x => { const b = bs(x, K, sig, r, tau); return { x, th: b.Th, dr: r * x * b.D, ga: 0.5 * sig * sig * x * x * b.G, rv: -r * b.call }; });
      const L = k => tm.map(o => [o.x, o[k]]), sum = tm.map(o => [o.x, o.th + o.dr + o.ga + o.rv]);
      const all = tm.flatMap(o => [o.th, o.dr, o.ga, o.rv]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08;
      const b = bs(S, K, sig, r, tau), th = b.Th, dr = r * S * b.D, ga = 0.5 * sig * sig * S * S * b.G, rv = -r * b.call;
      draw(f.plot, { width: 760, height: 340, autoFit: false, x: { domain: [40, 170], label: 'S', format: n0, ticks: 7 }, y: { domain: [lo - pad, hi + pad], label: 'évi érték', format: n1 },
        legend: [{ label: 'Θ = ∂v/∂t', color: C1 }, { label: 'rSΔ', color: C2 }, { label: '½σ²S²Γ', color: C3 }, { label: '−rV', color: C4 }, { label: 'összeg', color: MUTED }],
        series: [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: K, color: MUTED, width: 1, dash: '2 5' }, { type: 'line', data: L('th'), color: C1, width: 2.4 }, { type: 'line', data: L('dr'), color: C2, width: 2.4 }, { type: 'line', data: L('ga'), color: C3, width: 2.4 }, { type: 'line', data: L('rv'), color: C4, width: 2.4 }, { type: 'line', data: sum, color: MUTED, width: 2, dash: '6 4' },
          { type: 'points', data: [[S, th], [S, dr], [S, ga], [S, rv]], color: 'var(--text-primary)', r: 4 }], tooltip: p => `S = ${n1(p[0])}: ${n3(p[1])}` });
      f.out.innerHTML = `<span>V = <b>${n3(b.call)}</b></span><span>Δ = <b>${n4(b.D)}</b></span><span>Γ = <b>${n4(b.G)}</b></span><span>Θ = <b>${n3(th)}</b> / év</span>`;
      explain(f.calc, null, [
        ['A call ára és a görögök a kiválasztott pontban:', String.raw`V = ${F(b.call, 3)}, \quad \Delta = \Phi(d_+) = ${F(b.D, 4)}, \quad \Gamma = \frac{\varphi(d_+)}{S\sigma\sqrt{\tau}} = ${F(b.G, 5)}, \quad \Theta = -\frac{S\varphi(d_+)\sigma}{2\sqrt{\tau}} - rKe^{-r\tau}\Phi(d_-) = ${F(th, 3)}`],
        ['A négy tag:', String.raw`\Theta = ${F(th, 3)}, \quad rS\Delta = ${F(dr, 3)}, \quad \tfrac{1}{2}\sigma^2S^2\Gamma = ${F(ga, 3)}, \quad -rV = ${F(rv, 3)}`],
        ['Az összegük (kerekítéstől eltekintve) 0: ez a Black–Scholes-egyenlet.', String.raw`${F(th, 3)} + ${F(dr, 3)} + ${F(ga, 3)} ${rv < 0 ? '' : '+'} ${F(rv, 3)} = ${F(th + dr + ga + rv, 6)}`],
        ['Olvasat: a delta-fedezett portfólió (V − ΔS) értékének változása \\(\\Theta + \\tfrac{1}{2}\\sigma^2S^2\\Gamma\\) (a sodrás-tag kiesik), és ennek a kockázatmentes hozamnak kell lennie: \\(r(V - S\\Delta)\\). A pénzhez közel, rövid lejáratnál a Θ és a gamma-tag nagy és ellentétes: az idő múlása ott „fizeti” a gamma-nyereséget.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Két részvény: MPR és arbitrázs ----------
  function vizMulti(root) {
    const f = frame(root, 'Két részvény, két zajforrás: létezik-e a kockázat piaci ára?', 'A σ mátrix oszlopai (kék és rózsaszín nyíl; a második részvény korrelációját Cholesky-felbontással állítjuk elő) és a többlethozam-vektor μ − r𝟏 (sárga). Az MPR az a θ, amellyel a két oszlop kombinációja kiadja a sárga vektort (szaggatott paralelogramma). ρ = ±1-nél a két oszlop egy egyenesre esik: ha a sárga vektor nincs rajta, nincs MPR, és arbitrázs van. r = 3%.');
    const sR = slider(f.ctr, { label: 'Korreláció ρ', min: -1, max: 1, step: 0.05, value: 0.5, format: n2 }, upd);
    const s1 = slider(f.ctr, { label: 'σ₁', min: 0.05, max: 0.5, step: 0.01, value: 0.2, format: p0 }, upd);
    const s2 = slider(f.ctr, { label: 'σ₂', min: 0.05, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const m1 = slider(f.ctr, { label: 'μ₁', min: -0.05, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const m2 = slider(f.ctr, { label: 'μ₂', min: -0.05, max: 0.2, step: 0.005, value: 0.1, format: p1 }, upd);
    const r = 0.03;
    function upd() {
      const rho = sR.value, a = s1.value, b = s2.value, e1 = m1.value - r, e2 = m2.value - r, q = Math.sqrt(Math.max(0, 1 - rho * rho));
      const c1 = [a, b * rho], c2 = [0, b * q], deg = q < 1e-9;
      const sh1 = e1 / a, sh2 = e2 / b;
      let th1 = NaN, th2 = NaN, ok = true;
      if (!deg) { th1 = e1 / a; th2 = (e2 - b * rho * th1) / (b * q); } else { ok = Math.abs(sh2 - rho * sh1) < 1e-9; th1 = sh1; th2 = 0; }
      const vals = [c1[0], c1[1], c2[0], c2[1], e1, e2, 0.05].map(Math.abs); if (!deg && ok) vals.push(Math.abs(th1 * c1[1]), Math.abs(th1 * c1[0]));
      const M = niceUp(Math.max(...vals) * 1.25, 0.05);
      const arrow = (v, col, w) => [{ type: 'segment', from: [0, 0], to: v, color: col, width: w }, { type: 'points', data: [v], color: col, r: 5 }];
      const ser = [{ type: 'hline', value: 0, color: MUTED, width: 1, dash: '2 4' }, { type: 'vline', value: 0, color: MUTED, width: 1, dash: '2 4' }];
      if (deg) ser.push({ type: 'line', data: [[-M * 10 * c1[0], -M * 10 * c1[1]], [M * 10 * c1[0], M * 10 * c1[1]]], color: MUTED, width: 1.4, dash: '6 4', hover: false });
      else { const p = [th1 * c1[0], th1 * c1[1]]; ser.push({ type: 'line', data: [[0, 0], p, [e1, e2]], color: C3, width: 1.6, dash: '5 4', hover: false }); }
      ser.push(...arrow(c1, C1, 3), ...arrow(c2, C2, 3), ...arrow([e1, e2], C4, 3));
      draw(f.plot, { width: 560, height: 420, autoFit: false, x: { domain: [-M, M], label: '1. részvény irány', format: n2, ticks: 6 }, y: { domain: [-M, M], label: '2. részvény irány', format: n2 },
        legend: [{ label: 'σ 1. oszlopa (w₁ hatása)', color: C1 }, { label: 'σ 2. oszlopa (w₂ hatása)', color: C2 }, { label: 'μ − r𝟏', color: C4 }, { label: deg ? 'σ képtere (egyenes)' : 'θ-kombináció', color: deg ? MUTED : C3 }],
        series: ser, tooltip: p => `(${n3(p[0])}, ${n3(p[1])})` });
      const nrm = Math.sqrt(th1 * th1 + th2 * th2);
      f.out.innerHTML = deg ? (ok ? `<span>ρ = ${n0(rho)}: a σ szinguláris, de μ − r𝟏 a képtérben van: van MPR (nem egyértelmű)</span>` : `<span><b>Nincs MPR → arbitrázs</b></span><span>Sharpe₁ = <b>${n3(sh1)}</b>, Sharpe₂ = <b>${n3(sh2)}</b></span><span>kockázatmentes többlethozam: <b>${p1(Math.abs(sh1 - rho * sh2))}</b> / év</span>`)
        : `<span>θ₁ = <b>${n3(th1)}</b></span><span>θ₂ = <b>${n3(th2)}</b></span><span>|θ| = <b>${n3(nrm)}</b></span><span>Sharpe₁ = ${n3(sh1)}, Sharpe₂ = ${n3(sh2)}</span>`;
      const steps = [['A volatilitásmátrix (Cholesky-alak: \\(dS_1/S_1\\) csak \\(w_1\\)-től, \\(dS_2/S_2\\) mindkettőtől függ, ρ korrelációval) és a többlethozam:', String.raw`\sigma = \begin{pmatrix} ${F(a, 2)} & 0 \\ ${F(b * rho, 3)} & ${F(b * q, 3)} \end{pmatrix}, \qquad \mu - r\mathbf{1} = \begin{pmatrix} ${F(e1, 3)} \\ ${F(e2, 3)} \end{pmatrix}`]];
      if (!deg) steps.push(
        ['Az MPR a \\(\\sigma\\theta = \\mu - r\\mathbf{1}\\) egyenletrendszer megoldása (alsó háromszögmátrix: előre helyettesítés):', String.raw`\theta_1 = \frac{${F(e1, 3)}}{${F(a, 2)}} = ${F(th1, 3)}, \qquad \theta_2 = \frac{${F(e2, 3)} - ${F(b * rho, 3)}\cdot ${pr(th1, 3)}}{${F(b * q, 3)}} = ${F(th2, 3)}`],
        ['A martingálmérték sűrűsége és a Novikov-feltétel (konstans θ mellett automatikus):', String.raw`\frac{dQ}{dP} = e^{-\theta_1w_1(T) - \theta_2w_2(T) - \frac{1}{2}|\theta|^2T}, \qquad |\theta| = ${F(nrm, 3)}`],
        ['Ahogy ρ → ±1, a σ mátrix szingulárissá válik, és \\(\\theta_2\\) felrobban, hacsak a Sharpe-mutatók nem „összeillők”: a mértékcsere egyre szélsőségesebb. A határesetben vagy nincs MPR (arbitrázs), vagy végtelen sok van.', null]);
      else if (!ok) steps.push(
        ['ρ = ±1: mindkét részvény ugyanattól a \\(w_1\\)-től függ. A második oszlop 0, a képtér egy egyenes; a sárga vektor nincs rajta, mert a Sharpe-mutatók nem egyeznek (ρ = −1-nél az ellentett kell legyen):', String.raw`\frac{\mu_1 - r}{\sigma_1} = ${F(sh1, 3)} \ne ${rho > 0 ? '' : '-'}\frac{\mu_2 - r}{\sigma_2} = ${F(rho * sh2, 3)}`],
        [`Arbitrázs: \\(1/\\sigma_1\\) egységnyi pénzt az első, \\(${rho > 0 ? '-' : '+'}1/\\sigma_2\\) egységnyit a második részvénybe teszünk, a különbséget a bankszámlán tartjuk. A zajtag \\(dw_1 - dw_1 = 0\\), a többlethozam pedig:`, String.raw`\frac{\mu_1 - r}{\sigma_1} ${rho > 0 ? '-' : '+'} \frac{\mu_2 - r}{\sigma_2} = ${F(sh1 - rho * sh2, 4)} \text{ évente, kockázat nélkül}`]);
      else steps.push(['ρ = ±1, de a Sharpe-mutatók összeillenek: a többlethozam a képtérben van, θ₁ = Sharpe₁ jó MPR, de \\(\\theta_2\\) tetszőleges: a martingálmérték nem egyértelmű (a második zaj nem árazott).', null]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  KT.topics['pfm/girszanov'] = {
    glossary: {
      defs: {
        P: ['P', 'A valóságos (fizikai, historikus) valószínűségi mérték.'], Q: ['Q, Q^μ', 'A kockázatsemleges (ekvivalens martingál-) mérték: a diszkontált árak martingálok.'],
        PN: ['P^N', 'Az N ármércéhez tartozó martingálmérték.'], Z: ['Z(t)', 'A mértékcsere sűrűségfolyamata: exp(−∫θ dw − ½∫θ² ds).'], L: ['L(t)', 'Sűrűségfolyamat: 𝔼ᴾ(dQ/dP | 𝓕ₜ).'],
        dQdP: ['dQ/dP', 'Radon–Nikodym-derivált: a kimenetelek Q szerinti súlya P-hez képest.'], Ex: ['𝓔(X)', 'Sztochasztikus (Doléans) exponenciális: e^{X − ½[X]}.'],
        th: ['θ', 'A kockázat piaci ára (MPR): (μ − r)/σ; több részvénynél σθ = μ − r𝟏 megoldása.'], w: ['w(t)', 'Wiener-folyamat P szerint.'], wt: ['w̃, w^μ', 'A Q szerinti Wiener-folyamat: w + ∫θ ds.'],
        mu: ['μ', 'A részvény valóságos várható hozamrátája (P szerinti sodrás).'], sig: ['σ', 'Volatilitás (diffúziós együttható); több részvénynél n × d mátrix.'], r: ['r', 'Kockázatmentes kamatláb (folytonos).'],
        B: ['B(t)', 'Bankszámla (kötvény): B₀e^{rt}.'], S: ['S(t), S₀', 'Részvényár.'], St: ['S̃(t)', 'Diszkontált részvényár: e^{−rt}S(t).'], Sr: ['S^(r)', 'A „kockázatsemleges” részvényár: r sodrású GBM P szerint.'],
        V: ['V(t)', 'A stratégia (portfólió) értéke.'], Vt: ['Ṽ(t)', 'Diszkontált érték: V/B.'], be: ['β(t)', 'A kötvény mennyisége a portfólióban.'], ga: ['γ(t)', 'A részvény mennyisége a portfólióban (delta).'],
        N: ['N(t)', 'Ármérce (numéraire), illetve a levezetésben az 𝔼^Q(e^{−rT}f_T | 𝓕ₜ) martingál.'], b: ['b(t)', 'A martingálreprezentáció integrandusa.'], f: ['f, f_T', 'A követelés kifizetése.'],
        v: ['v(t, s)', 'Az ár a t időpontban, S = s mellett; a BS-egyenlet megoldása.'], Fts: ['F(τ, s)', 'A kifizetés várható értéke τ hátralévő idővel, S = s-ből, r sodrással.'],
        D: ['Δ', 'Delta: ∂v/∂s.'], G: ['Γ', 'Gamma: ∂²v/∂s².'], Th: ['Θ', 'Théta: ∂v/∂t, az idő múlásából eredő értékváltozás.'],
        K: ['K', 'Kötési ár.'], T: ['T', 'Lejárat.'], tau: ['τ', 'Hátralévő idő: T − t.'], d: ['d±', '(log(S/K) + (r ± σ²/2)τ)/(σ√τ).'], Phi: ['Φ', 'Standard normális eloszlásfüggvény.'], phi: ['φ', 'Standard normális sűrűség.'],
        E: ['𝔼^Q, 𝔼ᴾ', 'Várható érték a megadott mérték szerint.'], one: ['𝟏', 'Csupa 1 vektor.'], phiv: ['φ (vektor)', 'A σ képterére merőleges vektor: arbitrázsportfólió.'], rho: ['ρ', 'Korreláció a két részvény hozama között.'],
        Ft: ['𝓕ₜ', 'Filtráció: a t-ig elérhető információ.'], SF: ['SF(Z)', 'Megengedett önfinanszírozó stratégiák: V ≥ −𝔼^Q(Z | 𝓕ₜ).'], C: ['C', 'A követelés ára.'],
      },
      symbols: [
        [String.raw`\\frac\{dQ\}\{dP\}|dQ/dP|\\frac\{dP\^M\}\{dP\^N\}`, 'dQdP'], [String.raw`(?<![A-Za-z\\{_])Q\^\\mu|(?<![A-Za-z\\{_])Q\^S|(?<![A-Za-z\\{_])Q(?![A-Za-z(])`, 'Q'], [String.raw`(?<![A-Za-z\\{_])P\^(?:N|M)`, 'PN'], [String.raw`(?<![A-Za-z\\{_])P(?![A-Za-z(^])`, 'P'],
        [String.raw`(?<![A-Za-z\\{_])Z(?:\((?:t|T)\))?(?![A-Za-z_])`, 'Z'], [String.raw`(?<![A-Za-z\\{_])L\((?:t|s|s-)\)`, 'L'], [String.raw`\\mathcal\{E\}`, 'Ex'],
        [String.raw`\\theta(?:_[12])?(?:\((?:t|s)\))?`, 'th'], [String.raw`\\tilde\{w\}(?:_2)?(?:\(t\)|\(T\))?|w\^\\mu(?:\((?:t|s)\))?`, 'wt'], [String.raw`(?<![A-Za-z\\{_])w(?:_[12])?(?:\((?:t|s|T)\))?(?![A-Za-z^])`, 'w'],
        [String.raw`\\mu(?:_[12i])?(?:\(t\))?(?![A-Za-z])`, 'mu'], [String.raw`\\sigma(?:_\{?[12ij]+\}?)?(?:\(t\))?(?![A-Za-z])`, 'sig'], [String.raw`(?<![A-Za-z\\{_])r(?:\(t\))?(?![A-Za-z_{])`, 'r'],
        [String.raw`(?<![A-Za-z\\{_])B(?:\(t\)|_0)`, 'B'], [String.raw`\\tilde\{S\}(?:\(t\))?`, 'St'], [String.raw`S\^\{\(r\)\}(?:\(t\))?`, 'Sr'], [String.raw`(?<![A-Za-z\\{_])S(?:_[0i])?(?:\((?:t|T|0)\))?(?![A-Za-z^{])`, 'S'],
        [String.raw`\\tilde\{V\}(?:\(t\))?`, 'Vt'], [String.raw`(?<![A-Za-z\\{_])V(?:_\\pi)?\((?:t|T|0)\)`, 'V'], [String.raw`\\beta(?:\(t\))?`, 'be'], [String.raw`\\gamma(?:_i)?(?:\(t\))?`, 'ga'],
        [String.raw`(?<![A-Za-z\\{_])N\((?:t|T|0)\)`, 'N'], [String.raw`(?<![A-Za-z\\{_])b\((?:t|s)\)`, 'b'], [String.raw`(?<![A-Za-z\\{_])f_T|(?<![A-Za-z\\{_])f\(S\(T\)\)`, 'f'],
        [String.raw`(?<![A-Za-z\\{_])v\(t,\s*(?:s|S\(t\))\)|(?<![A-Za-z\\{_])v_(?:t|s|ss)`, 'v'], [String.raw`F\(T - t,\s*S\(t\)\)|F\(\\tau,\s*s\)`, 'Fts'],
        [String.raw`\\Delta(?:_0)?(?![A-Za-z])`, 'D'], [String.raw`\\Gamma`, 'G'], [String.raw`\\Theta`, 'Th'], [String.raw`(?<![A-Za-z\\{_])K(?![A-Za-z_])`, 'K'], [String.raw`\\tau`, 'tau'],
        [String.raw`d_(?:\+|-|\\pm)(?:\^\\mu)?`, 'd'], [String.raw`\\Phi`, 'Phi'], [String.raw`\\varphi(?=\()`, 'phi'], [String.raw`\\varphi(?!\()`, 'phiv'], [String.raw`\\mathbb\{E\}\^(?:Q|P|N)`, 'E'], [String.raw`\\mathbf\{1\}`, 'one'], [String.raw`\\rho`, 'rho'],
        [String.raw`\\mathcal\{F\}_(?:t|s|T)`, 'Ft'], [String.raw`SF\((?:Z|0)\)`, 'SF'], [String.raw`(?<![A-Za-z\\{_])C(?:_0|_t)?(?:\((?:T,\s*f_T|X)\))?(?![A-Za-z])`, 'C'],
      ],
      terms: [
        ['Girszanov', 'Girszanov-tétel', 'Exponenciális sűrűséggel átsúlyozva a Wiener-folyamat sodródó Wiener-folyamat lesz (és fordítva).'], ['Radon–Nikodym', 'Radon–Nikodym-derivált', 'dQ/dP: 𝔼^Q X = 𝔼ᴾ[(dQ/dP)X].'],
        ['ekvivalens mérték', 'Ekvivalens mérték', 'Ugyanazok a nullhalmazai: P(A) = 0 ⇔ Q(A) = 0.'], ['ekvivalens martingálmérték', 'Ekvivalens martingálmérték', 'P-vel ekvivalens mérték, amely szerint a diszkontált árak martingálok.'],
        ['sűrűségfolyamat', 'Sűrűségfolyamat', 'L(t) = 𝔼ᴾ(dQ/dP | 𝓕ₜ), nemnegatív martingál.'], ['Doléans', 'Doléans-exponenciális', '𝓔(X) = e^{X − ½[X]}, a dY = Y dX megoldása.'], ['sztochasztikus exponenciális', 'Sztochasztikus exponenciális', '𝓔(X) = e^{X − ½[X]}.'],
        ['Novikov', 'Novikov-feltétel', '𝔼 exp(½[X](T)) < ∞ ⇒ 𝓔(X) valódi martingál.'], ['Kazamaki', 'Kazamaki-feltétel', 'sup 𝔼 e^{X/2} < ∞ ⇒ 𝓔(X) martingál; gyengébb a Novikovnál.'],
        ['kockázat piaci ára', 'Kockázat piaci ára (MPR)', 'θ = (μ − r)/σ: többlethozam egységnyi kockázatra.'], ['kockázatsemleges', 'Kockázatsemleges mérték', 'Amely szerint minden eszköz várható hozama r.'],
        ['ármérce', 'Ármérce (numéraire)', 'Pozitív árú önfinanszírozó portfólió, amelynek egységében az árakat mérjük.'], ['numéraire', 'Numéraire', 'Az ármérce angol neve.'],
        ['önfinanszírozó', 'Önfinanszírozó stratégia', 'dV = β dB + γ dS: nincs külső pénzmozgás.'], ['megengedett', 'Megengedett stratégia', 'Alulról korlátos veszteségű önfinanszírozó stratégia.'], ['duplázós', 'Duplázós stratégia', 'Veszteség után a tét duplázása: biztos nyereség, de korlátlan veszteségkockázattal.'],
        ['martingálreprezentáció', 'Martingálreprezentációs tétel', 'Wiener-filtrációban minden négyzetesen integrálható martingál Wiener-integrál.'], ['teljes piac', 'Teljes piac', 'Minden követelés replikálható.'],
        ['replikál', 'Replikáció', 'A kifizetés előállítása önfinanszírozó stratégiával.'], ['delta-fedezés', 'Delta-fedezés', 'Δ = ∂V/∂S részvény tartása, folyamatos átsúlyozással.'], ['Feynman–Kac', 'Feynman–Kac-formula', 'A parabolikus PDE megoldása egy diffúzió várható értékeként.'],
        ['Black–Scholes-egyenlet', 'Black–Scholes-egyenlet', 'v_t + rs v_s + ½σ²s² v_ss − rv = 0.'], ['egységinvariancia', 'Egységinvariancia lemma', 'Az önfinanszírozás nem függ attól, milyen ármércében mérjük az árakat.'],
        ['sztochasztikus volatilitás', 'Sztochasztikus volatilitás', 'Véletlenül változó σ; jellemzően nem teljes piacot ad.'], ['implikált volatilitás', 'Implikált volatilitás', 'Az a σ, amellyel a BS-képlet a piaci árat adja.'],
        ['realizált volatilitás', 'Realizált volatilitás', 'A ténylegesen bekövetkezett loghozamok szórása.'], ['tényleges volatilitás', 'Tényleges (realizált) volatilitás', 'A ténylegesen bekövetkezett loghozamok szórása.'],
        ['fontossági mintavételezés', 'Fontossági mintavételezés', 'Monte-Carlo-módszer: más mérték szerint szimulálunk, és a sűrűséggel súlyozunk.'], ['Sharpe-mutató', 'Sharpe-mutató', '(μ − r)/σ.'], ['lokális martingál', 'Lokális martingál', 'Megállítva martingál; maga nem feltétlenül.'],
        ['szupermartingál', 'Szupermartingál', '𝔼(X(t) | 𝓕ₛ) ≤ X(s): átlagosan nem nő.'], ['Cholesky', 'Cholesky-felbontás', 'Pozitív definit mátrix felírása alsó háromszögmátrix és transzponáltja szorzataként.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizGir(c.querySelector('#viz-gir')); vizMPR(c.querySelector('#viz-mpr')); vizHedge(c.querySelector('#viz-hedge')); vizPDE(c.querySelector('#viz-pde')); vizMulti(c.querySelector('#viz-multi'));
      wireJumps(c);
    },
  };
})();
