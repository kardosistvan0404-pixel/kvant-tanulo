/* PKK · 14. tétel: a rendszerkockázat bemutatása, mérési lehetőségei. Mag–periféria modellek, modellkalibráció,
   a magsági mutató definíciója és számítása. Hálózatelméleti alapfogalmak, a rendszerkockázat megjelenése az újabb
   bázeli szabályozásban.
   Források: PKK szóbeli tételsor (2024), PKK fogalomgyűjtemény (rendszerkockázat, fertőzés, kis-világ elmélet,
   skálafüggetlen, véletlen és hierarchikus hálózat, GSIB), Király Júlia: Válságelemzés (Corvinus, 2013: Lehman-csőd,
   hálózatos hatás, SIFI-definíció, a „periféria” likviditása), PKK 12. előadás (Bázel III: SII-pufferek, tőkepufferek,
   rendszerkockázat), Berlinger E. – Daróczi G. – Dömötör B. – Vadász T. (2017): Pénzügyi hálózatok mag–periféria
   szerkezete. A magyar bankközi fedezetlen hitelek piaca, 2003–2012. Közgazdasági Szemle 64, 1160–1185.
   Saját példák és szimulációk; a szakirodalmi modellek (Borgatti–Everett 2000, Craig–von Peter 2014, Furfine 2003,
   Eisenberg–Noe 2001, Adrian–Brunnermeier 2016, Acharya et al. 2017, Brownlees–Engle 2017) saját megfogalmazásban. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', C5 = 'var(--neon-violet)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);
  const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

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
  const show = (s, on) => { s.el.style.display = on ? '' : 'none'; };

  // ---------- hálózati segédfüggvények (irányítatlan hálózatok, szomszédsági halmazokkal) ----------
  const empty = n => Array.from({ length: n }, () => new Set());
  const link = (adj, i, j) => { if (i !== j) { adj[i].add(j); adj[j].add(i); } };
  function genER(n, p, g) { const a = empty(n); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (g() < p) link(a, i, j); return a; }
  function genWS(n, k, beta, g) {
    const a = empty(n);
    for (let i = 0; i < n; i++) for (let d = 1; d <= k / 2; d++) link(a, i, (i + d) % n);
    for (let d = 1; d <= k / 2; d++) for (let i = 0; i < n; i++) {
      const j = (i + d) % n; if (!a[i].has(j) || g() >= beta) continue;
      let t, guard = 0; do { t = Math.floor(g() * n); guard++; } while ((t === i || a[i].has(t)) && guard < 50);
      if (guard < 50) { a[i].delete(j); a[j].delete(i); link(a, i, t); }
    }
    return a;
  }
  function genBA(n, m, g) {
    const a = empty(n), ends = [];
    for (let i = 0; i <= m; i++) for (let j = i + 1; j <= m; j++) { link(a, i, j); ends.push(i, j); }
    for (let v = m + 1; v < n; v++) {
      const tg = new Set(); let guard = 0;
      while (tg.size < m && guard < 500) { tg.add(ends[Math.floor(g() * ends.length)]); guard++; }
      tg.forEach(t => { link(a, v, t); ends.push(v, t); });
    }
    return a;
  }
  function genCP(n, nc, pcc, pcp, ppp, g) {
    const a = empty(n);
    for (let i = 0; i < nc; i++) for (let j = i + 1; j < nc; j++) if (g() < pcc) link(a, i, j);
    for (let i = nc; i < n; i++) {
      let any = false; for (let c = 0; c < nc; c++) if (g() < pcp) { link(a, i, c); any = true; }
      if (!any) link(a, i, Math.floor(g() * nc));
      for (let j = i + 1; j < n; j++) if (g() < ppp) link(a, i, j);
    }
    return a;
  }
  const degs = a => a.map(s => s.size);
  const edgeCount = a => degs(a).reduce((x, y) => x + y, 0) / 2;
  function clustering(a) {
    return a.map(s => { const k = s.size; if (k < 2) return null; const nb = [...s]; let e = 0;
      for (let x = 0; x < k; x++) for (let y = x + 1; y < k; y++) if (a[nb[x]].has(nb[y])) e++;
      return { k, e, c: 2 * e / (k * (k - 1)) }; });
  }
  function bfs(a, s) { const d = new Array(a.length).fill(-1); d[s] = 0; const q = [s]; for (let h = 0; h < q.length; h++) { const v = q[h]; a[v].forEach(w => { if (d[w] < 0) { d[w] = d[v] + 1; q.push(w); } }); } return d; }
  function pathStats(a) {
    let sum = 0, cnt = 0, diam = 0;
    for (let s = 0; s < a.length; s++) bfs(a, s).forEach((d, t) => { if (t > s && d > 0) { sum += d; cnt++; diam = Math.max(diam, d); } });
    return { avg: cnt ? sum / cnt : 0, diam, pairs: cnt, all: a.length * (a.length - 1) / 2 };
  }
  function betweenness(a) { // Brandes-algoritmus, irányítatlan, normálatlan (párok szerint)
    const n = a.length, cb = new Array(n).fill(0);
    for (let s = 0; s < n; s++) {
      const S = [], P = Array.from({ length: n }, () => []), sg = new Array(n).fill(0), d = new Array(n).fill(-1); sg[s] = 1; d[s] = 0; const q = [s];
      for (let h = 0; h < q.length; h++) { const v = q[h]; S.push(v); a[v].forEach(w => { if (d[w] < 0) { d[w] = d[v] + 1; q.push(w); } if (d[w] === d[v] + 1) { sg[w] += sg[v]; P[w].push(v); } }); }
      const dl = new Array(n).fill(0);
      while (S.length) { const w = S.pop(); P[w].forEach(v => { dl[v] += sg[v] / sg[w] * (1 + dl[w]); }); if (w !== s) cb[w] += dl[w]; }
    }
    return cb.map(x => x / 2);
  }
  function eigenvector(a) { const n = a.length; let x = new Array(n).fill(1);
    for (let it = 0; it < 200; it++) { const y = x.map((v, i) => { let s = v; a[i].forEach(j => { s += x[j]; }); return s; }); const m = Math.max(...y) || 1; x = y.map(v => v / m); }
    return x; }
  function layout(a, seed, core) {
    const n = a.length, g = rng(seed), P = [];
    for (let i = 0; i < n; i++) { const r = core && core.has(i) ? 0.12 : 0.38, t = 2 * Math.PI * i / n; P.push([0.5 + r * Math.cos(t) + 0.02 * (g() - 0.5), 0.5 + r * Math.sin(t) + 0.02 * (g() - 0.5)]); }
    const k = 0.85 * Math.sqrt(1 / n);
    for (let it = 0; it < 260; it++) {
      const T = 0.08 * (1 - it / 260) + 0.004, D = P.map(() => [0, 0]);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        let dx = P[i][0] - P[j][0], dy = P[i][1] - P[j][1], d = Math.hypot(dx, dy) || 1e-4; const f = k * k / d;
        dx /= d; dy /= d; D[i][0] += dx * f; D[i][1] += dy * f; D[j][0] -= dx * f; D[j][1] -= dy * f;
        if (a[i].has(j)) { const fa = d * d / k; D[i][0] -= dx * fa; D[i][1] -= dy * fa; D[j][0] += dx * fa; D[j][1] += dy * fa; }
      }
      for (let i = 0; i < n; i++) {
        D[i][0] += 0.6 * k * (0.5 - P[i][0]); D[i][1] += 0.6 * k * (0.5 - P[i][1]);
        const L = Math.hypot(D[i][0], D[i][1]) || 1e-9, s = Math.min(L, T) / L;
        P[i][0] = Math.min(0.97, Math.max(0.03, P[i][0] + D[i][0] * s)); P[i][1] = Math.min(0.97, Math.max(0.03, P[i][1] + D[i][1] * s));
      }
    }
    return P;
  }
  // SVG hálózatrajz: opt.r(i), opt.fill(i), opt.label(i), opt.title(i), opt.hot(i,j), opt.stroke(i)
  function netSvg(el, a, P, opt) {
    const W = 420, H = 330, X = p => 16 + p[0] * (W - 32), Y = p => 14 + p[1] * (H - 28);
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opt.aria || 'Hálózat'}">`;
    for (let i = 0; i < a.length; i++) a[i].forEach(j => { if (j > i) s += `<line class="e${opt.hot && opt.hot(i, j) ? ' hot' : ''}" x1="${X(P[i]).toFixed(1)}" y1="${Y(P[i]).toFixed(1)}" x2="${X(P[j]).toFixed(1)}" y2="${Y(P[j]).toFixed(1)}"/>`; });
    for (let i = 0; i < a.length; i++) {
      const r = opt.r ? opt.r(i) : 7, st = opt.stroke ? opt.stroke(i) : null;
      s += `<g><title>${opt.title ? opt.title(i) : ''}</title><circle cx="${X(P[i]).toFixed(1)}" cy="${Y(P[i]).toFixed(1)}" r="${r.toFixed(1)}" fill="${opt.fill ? opt.fill(i) : C1}"${st ? ` style="stroke:${st};stroke-width:2.5"` : ''}/>`;
      const lb = opt.label ? opt.label(i) : ''; if (lb !== '') s += `<text x="${X(P[i]).toFixed(1)}" y="${(Y(P[i]) + 3.5).toFixed(1)}">${lb}</text>`;
      s += '</g>';
    }
    el.innerHTML = s + '</svg>';
  }
  // Mag–periféria: diszkrét hibapontok (Borgatti–Everett ideális minta, a mag és periféria közti blokk szabad)
  function cpDiscrete(a) {
    const k = degs(a), ord = k.map((v, i) => i).sort((x, y) => k[y] - k[x] || x - y), Z = [edgeCount(a)];
    for (let i = 1; i <= a.length; i++) Z.push(Z[i - 1] + (i - 1) - k[ord[i - 1]]);
    let best = 0; Z.forEach((z, i) => { if (z < Z[best]) best = i; });
    return { ord, Z, best };
  }
  function cpContinuous(a) {
    const n = a.length, L = edgeCount(a) || 1; let c = degs(a).map(v => v / Math.sqrt(2 * L) + 1e-3);
    for (let it = 0; it < 400; it++) for (let i = 0; i < n; i++) { let s = 0, q = 0; for (let j = 0; j < n; j++) if (j !== i) { q += c[j] * c[j]; if (a[i].has(j)) s += c[j]; } c[i] = q > 0 ? Math.min(1, Math.max(0, s / q)) : 0; }
    let sse = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) sse += Math.pow((a[i].has(j) ? 1 : 0) - c[i] * c[j], 2);
    return { c, cn: c.slice(), sse };
  }
  function corr(x, y) { const n = x.length, mx = x.reduce((a, b) => a + b, 0) / n, my = y.reduce((a, b) => a + b, 0) / n; let sxy = 0, sxx = 0, syy = 0;
    for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sxx += (x[i] - mx) ** 2; syy += (y[i] - my) ** 2; } return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0; }

  // A 10 bankos példahálózat (saját): mag A, B, C, D (a C–D kapcsolat hiányzik), periféria E–J, egy periféria–periféria kapcsolat (H–I)
  const EX_EDGES = ['AB', 'AC', 'AD', 'BC', 'BD', 'EA', 'EB', 'FA', 'GB', 'GC', 'HC', 'HD', 'ID', 'IA', 'JB', 'HI'];
  function exNet() { const a = empty(10); EX_EDGES.forEach(e => link(a, LET.indexOf(e[0]), LET.indexOf(e[1]))); return a; }

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    ib: { type: 'cf', n: 1, w: 760, rowH: 140, left: 210, right: 60, rows: [
      { name: 'A bank (hitelező)', sub: 'likviditástöbblete van', flows: [{ t: 0, v: -40, text: '−1 000 000 000 Ft', color: 'c2' }, { t: 1, v: 40, text: '+1 000 180 556 Ft', color: 'c1' }] },
      { name: 'B bank (hitelfelvevő)', sub: 'likviditást igényel', flows: [{ t: 0, v: 40, text: '+1 000 000 000 Ft', color: 'c1' }, { t: 1, v: -40, text: '−1 000 180 556 Ft', color: 'c2' }] }],
      ticks: ['T (kötés és teljesítés napja)', 'T + 1 munkanap'],
      caption: 'Egynapos (overnight), fedezetlen bankközi forinthitel: A bank ma 1 milliárd forintot ad B banknak, holnap visszakapja 6,5%-os éves kamattal. A forint pénzpiacon a kamatot tényleges/360 napszámítással számolják: 1 000 000 000 · 0,065 · 1/360 = 180 556 forint. Nincs biztosíték: ha B másnap nem fizet, A a teljes összeget elveszítheti. Ezért köt A csak olyan partnerrel, akire partnerlimitet állított be, és ezért terjed a bizalomvesztés olyan gyorsan a bankközi piacon.' },
    tier: { w: 900, h: 315, aria: 'Mag–periféria (rétegzett) bankközi piac',
      nodes: { P1: party(120, 60, 'Kis bank 1', 'többletlikviditás', 'mkt', 170), P2: party(120, 230, 'Kis bank 2', 'többletlikviditás', 'mkt', 170),
        K1: party(450, 60, 'Magbank 1', 'pénzpiaci központ', 'bank', 180), K2: party(450, 230, 'Magbank 2', 'pénzpiaci központ', 'bank', 180),
        P3: party(780, 60, 'Kis bank 3', 'forrásigény', 'mkt', 170), P4: party(780, 230, 'Kis bank 4', 'forrásigény', 'mkt', 170) },
      edges: [{ from: 'P1', to: 'K1', label: 'kihelyezés', color: 'c1' }, { from: 'P2', to: 'K2', label: 'kihelyezés', color: 'c1' }, { from: 'P2', to: 'K1', color: 'c1', dash: '5 4' },
        { from: 'K1', to: 'P3', label: 'hitel', color: 'c3' }, { from: 'K2', to: 'P4', label: 'hitel', color: 'c3' }, { from: 'K2', to: 'P3', color: 'c3', dash: '5 4' },
        { from: 'K1', to: 'K2', label: 'kölcsönös ügyletek', color: 'c4', both: true }],
      notes: [{ x: 450, y: 298, text: 'a periféria bankjai egymással nem kötnek' }],
      caption: 'A Craig–von Peter-féle rétegzett (tiering) bankközi piac. A magbankok egymással sűrűn kereskednek, és közvetítenek a periféria felé: a többletlikviditású kis bankok náluk helyezik ki a pénzüket, a forrásigényes kis bankok tőlük vesznek fel. A periféria bankjai egymással nem kötnek ügyletet. A nyilak a pénz útját mutatják (hitelező → hitelfelvevő). Egy magbank bajba kerülése egyszerre sok perifériás bankot ér el.' },
    leh: { w: 900, h: 330, aria: 'A Lehman-csőd terjedési csatornái',
      nodes: { L: party(450, 45, 'Lehman Brothers', 'csőd: 2008. szeptember 15.', 'me', 240), R: party(150, 160, 'Reserve Primary Fund', 'pénzpiaci alap', 'mkt', 210),
        I: party(150, 280, 'Befektetők', 'tömeges visszaváltás', 'mkt', 190), CP: party(450, 280, 'Rövid lejáratú értékpapír-piac', 'befagy', 'mkt', 260),
        D: party(750, 160, 'Derivatív partnerek', 'swapok, CDS-ek', 'bank', 200), A: party(750, 280, 'AIG', 'CDS-eladó, állami mentés', 'bank', 190) },
      edges: [{ from: 'L', to: 'R', label: 'Lehman-papírok leírása', color: 'c2', at: 0.4 }, { from: 'R', to: 'I', label: 'NAV 0,97 $', color: 'c2' }, { from: 'I', to: 'CP', label: 'kivonás', color: 'c4' },
        { from: 'L', to: 'D', label: 'biztosítékok beragadnak', color: 'c2', at: 0.4 }, { from: 'D', to: 'A', label: 'CDS-kifizetés, pótfedezet', color: 'c4' }, { from: 'L', to: 'CP', color: 'muted', dash: '4 4' }],
      caption: 'A Lehman-csőd nem a mérete miatt volt rendszerszintű, hanem a kapcsolatai miatt. A Reserve Primary Fund pénzpiaci alap a Lehman-papírok leírása miatt 1 dollár alá vitte a jegyeinek értékét („broke the buck”), mire a befektetők tömegesen menekültek a pénzpiaci alapokból, és a vállalatok rövid lejáratú finanszírozási piaca befagyott. A derivatív partnerek pozíciói és biztosítékai a csődeljárásban beragadtak; az AIG a CDS-kötelezettségei miatt kapott állami mentést. Király Júlia előadásának kérdése: „Ha lett volna hálózatelemzés Lehman előtt…”' },
    fire: { w: 900, h: 290, aria: 'Kényszereladás mint közvetett fertőzés',
      nodes: { B1: party(130, 100, '1. bank', 'veszteség, tőkehiány', 'bank', 180), M: party(450, 100, 'Eszközpiac', 'árzuhanás', 'mkt', 170),
        B2: party(770, 100, '2. bank', 'ugyanazok az eszközök', 'bank', 190), B3: party(450, 240, '3. bank', 'ugyanazok az eszközök', 'bank', 190) },
      edges: [{ from: 'B1', to: 'M', label: 'kényszereladás', color: 'c2' }, { from: 'M', to: 'B2', label: 'veszteség', color: 'c4', lane: -1 }, { from: 'B2', to: 'M', label: 'újabb eladás', color: 'c2', lane: -1, dash: '5 4' },
        { from: 'M', to: 'B3', label: 'veszteség (piaci értékelés)', color: 'c4' }],
      caption: 'Közvetett fertőzés közös eszközállományon keresztül: a bajba jutott bank tőkeáttétele csökkentésére eszközöket ad el, ez lenyomja az árakat, és a hasonló eszközöket tartó, vele semmilyen szerződéses kapcsolatban nem álló bankok is veszteséget könyvelnek el (piaci értékelés). Ha ettől ők is eladásra kényszerülnek, a spirál folytatódik. Ezt a csatornát a közvetlen kitettségek hálózata nem mutatja.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Pénzügyi Kockázatok Kezelése · 14. tétel</p>
  <h1>Rendszerkockázat, hálózatok és a mag–periféria modell</h1>
  <p class="hero-lead">Egy bank csődje önmagában a bank tulajdonosainak és hitelezőinek baja. Rendszerkockázatról akkor beszélünk, ha a baj továbbterjed, és a pénzügyi rendszer egésze nem tudja ellátni a feladatát. A tétel bemutatja, mi a rendszerkockázat és hogyan mérhető, megtanítja a hálózatelmélet alapfogalmait, részletesen végigveszi a bankközi piacok mag–periféria modelljét, a kalibrációt és a magsági mutatót, végül azt, hogyan jelenik meg mindez a Bázel III szabályozásban.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{Z_i = Z_{i-1} + (i-1) - k_i}, \qquad \htmlClass{c-prem}{\sum_{i\neq j}\big(A_{ij} - c_i\,c_j\big)^2 \to \min_{c}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>diszkrét modell: hibapontok, ha az $i$-edik bank is a magba kerül</span><span><i class="c-prem-bg"></i>folytonos modell: a $c_i$ magsági mutató</span></div>
  </div>
  <ol class="story">
    <li><a href="#t14-def"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><circle cx="20" cy="32" r="8"/><circle cx="100" cy="16" r="8"/><circle cx="100" cy="48" r="8"/></g><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><path d="M28 32 H50 M68 28 L92 18 M68 36 L92 46" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Rendszerkockázat</b><span>fertőzési csatornák</span></a></li>
    <li><a href="#t14-halo"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" opacity=".6"><path d="M20 14 L50 30 L80 12 L104 34 L76 54 L50 30 L26 50 Z"/></g><g fill="var(--hero-accent)"><circle cx="20" cy="14" r="5"/><circle cx="50" cy="30" r="7"/><circle cx="80" cy="12" r="5"/><circle cx="104" cy="34" r="5"/><circle cx="76" cy="54" r="5"/><circle cx="26" cy="50" r="5"/></g></svg><b>2. Hálózatok</b><span>fokszám, klaszter, úthossz</span></a></li>
    <li><a href="#t14-cp"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><circle cx="14" cy="14" r="5"/><circle cx="14" cy="50" r="5"/><circle cx="106" cy="14" r="5"/><circle cx="106" cy="50" r="5"/><circle cx="60" cy="58" r="5"/></g><g stroke="currentColor" opacity=".5"><path d="M14 14 L48 26 M14 50 L48 38 M106 14 L72 26 M106 50 L72 38 M60 58 L60 42"/></g><g fill="var(--hero-accent)"><circle cx="48" cy="26" r="7"/><circle cx="72" cy="26" r="7"/><circle cx="60" cy="40" r="7"/></g></svg><b>3. Mag–periféria</b><span>kalibráció, magsági mutató</span></a></li>
    <li><a href="#t14-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="22" y="38" width="76" height="16" rx="3"/></g><g fill="currentColor" opacity=".5"><rect x="22" y="26" width="76" height="10" rx="3"/><rect x="22" y="14" width="76" height="10" rx="3"/></g></svg><b>4. Bázel III</b><span>G-SIB, O-SII, pufferek</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t14-hatter">Elmélet</a><a href="#t14-def">Rendszerkockázat</a><a href="#t14-meres">Mérés</a><a href="#t14-halo">Hálózatelmélet</a><a href="#t14-bankkozi">Bankközi piac</a>
  <a href="#t14-cp">Mag–periféria modellek</a><a href="#t14-kalib">Kalibráció, magsági mutató</a><a href="#t14-fert">Fertőzés</a><a href="#t14-bazel">Bázel III</a><a href="#t14-folyamat">Folyamat</a><a href="#t14-hibak">Hibák</a><a href="#t14-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A hálózatrajzokon egy bankra mutatva látod az adatait.</p>

<section class="sec" id="t14-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Rendszerkockázat</b><i>systemic risk</i><p>Annak a kockázata, hogy a pénzügyi rendszer egészének vagy egy részének működési zavara miatt a pénzügyi szolgáltatások (fizetés, hitelezés, kockázatmegosztás) akadoznak, és ez súlyosan visszahat a reálgazdaságra (IMF–FSB–BIS, 2009). Nem egy intézmény kockázata, hanem az intézmények kapcsolataiból és közös viselkedéséből fakad.</p></div>
  <div><b>Rendszerszinten jelentős intézmény</b><i>SIFI</i><p>Olyan intézmény, amelynek csődje vagy működési zavara a méreténél, összetettségénél és összekapcsoltságánál fogva az egész rendszert megrendítheti. Globális szinten G-SIB (G-SII), hazai szinten D-SIB (az EU-ban O-SII, „egyéb rendszerszinten jelentős intézmény”).</p></div>
  <div><b>Fertőzés</b><i>contagion</i><p>Az a folyamat, amelyben egy intézmény bajba kerülése másokat is bajba sodor: közvetlenül (a partner nem fizet), vagy közvetetten (eszközárak zuhanása, bizalomvesztés, betétesek és befektetők menekülése).</p></div>
  <div><b>Hálózat (gráf)</b><i>network, graph</i><p>Csúcsok (itt: bankok) és élek (itt: hitelkapcsolatok, kitettségek) halmaza. Az él lehet irányított (ki kinek adott hitelt) és súlyozott (mekkora összeget). Matematikailag egy $A$ szomszédsági mátrix írja le: $A_{ij} = 1$, ha $i$ és $j$ között van kapcsolat.</p></div>
  <div><b>Fokszám</b><i>degree</i><p>Egy csúcs kapcsolatainak száma, $k_i$. Irányított hálózatban külön van kifok (hány partnernek ad hitelt) és befok (hány partnertől vesz fel). A fokszámeloszlás megmutatja, mennyire egyenlőtlen a kapcsolatok eloszlása.</p></div>
  <div><b>Klaszterezettség</b><i>clustering coefficient</i><p>Egy csúcs szomszédai milyen arányban állnak kapcsolatban egymással is: „a barátaim barátai egymásnak is barátai-e?” Értéke 0 és 1 közé esik.</p></div>
  <div><b>Mag–periféria szerkezet</b><i>core–periphery structure</i><p>A hálózat két részre osztható: egy sűrűn összekapcsolt magra és egy perifériára, amelynek tagjai a maggal kapcsolódnak, egymással alig. A bankközi piacokon a mag a közvetítő („pénzpiaci központ”) bankok köre.</p></div>
  <div><b>Magsági mutató</b><i>coreness</i><p>Egy bank folytonos (0 és 1 közötti) mérőszáma arra, hogy mennyire tartozik a maghoz. A folytonos mag–periféria modellben becsült paraméter; a legmagasabb értékű bankok alkotják a magot.</p></div>
  <div><b>Bankközi piac</b><i>interbank market</i><p>Ahol a bankok egymásnak adnak rövid lejáratú (főleg egynapos) hitelt, hogy a napi likviditási többletüket és hiányukat kiegyenlítsék. Lehet fedezetlen (csak partnerlimit véd) vagy fedezett (repó).</p></div>
  <div><b>Makroprudenciális szabályozás</b><i>macroprudential policy</i><p>A rendszer egészének stabilitását célzó szabályozás (szemben a mikroprudenciálissal, amely az egyes intézmények biztonságát nézi). Eszközei: tőkepufferek (anticiklikus, rendszerkockázati, G-SIB és O-SII), hitelkorlátok (LTV, PTI), likviditási előírások.</p></div>
  <div><b>Mikroprudenciális és makroprudenciális nézőpont</b><i>micro vs. macro</i><p>Ami egy bank szintjén okos (válságban eladni, hitelt visszavágni, likviditást felhalmozni), az ha mindenki egyszerre teszi, a rendszer szintjén katasztrófa: ez az „összetétel csapdája”, a makroprudenciális szemlélet kiindulópontja.</p></div>
  <div><b>Hatványeloszlás</b><i>power law</i><p>$P(k) \propto k^{-\gamma}$: a nagy fokszámú csúcsok sokkal gyakoribbak, mint egy véletlen hálózatban. Néhány „csomópont” (hub) rengeteg kapcsolattal, a többség kevéssel. A skálafüggetlen hálózatok ismertetőjegye.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A 2008-as válság előtt a bankszabályozás alapgondolata az volt, hogy ha minden egyes bank elég tőkét tart, akkor a rendszer is biztonságos. A Lehman Brothers 2008. szeptember 15-i csődje megmutatta, hogy ez nem igaz. A Lehman a mérlegfőösszege alapján nem volt kiugró, de a kapcsolatai révén (pénzpiaci alapok, derivatív partnerek, ügyfélvagyon, rövid lejáratú finanszírozás) a csődje napok alatt befagyasztotta a világ pénzpiacait. Király Júlia válságelemző előadásának egyik diája egyetlen mondat: „Ha lett volna hálózatelemzés Lehman előtt…” A szabályozók addig nem látták a teljes kitettségi hálót, és nem tudták, kinek a bukása kinek a bukását okozza.</p>
<p>A válság a perifériát is elérte: Király Júlia elemzése szerint Magyarországon a Lehman előtt csak egy-egy részpiacon (például 2008 márciusában az állampapírpiacon) jelentkezett likviditási feszültség, utána viszont szinte minden pénzpiacon, a befektetők szemében a bankrendszer lett a legsérülékenyebb ágazat, és a finanszírozási likviditás eltűnt. Erre a G20 a rendszerszinten jelentős intézmények (SIFI) szabályozásával válaszolt: „egy intézmény, piac vagy eszköz akkor rendszerszintű, ha csődje vagy működési zavara széles körű bajt okoz, akár közvetlenül, akár egy tágabb fertőzés kiváltójaként” (jelentés a G20 pénzügyminisztereinek és jegybankelnökeinek).</p>
<p>A hálózatelmélet a fizikából és a szociológiából érkezett a pénzügyekbe. Erdős Pál és Rényi Alfréd 1959-ben a véletlen gráfokat írta le, Watts és Strogatz 1998-ban a „kis világ” hálózatokat, Barabási Albert-László és Albert Réka 1999-ben a skálafüggetlen hálózatokat. A szociológiában Borgatti és Everett (2000) formalizálta a mag–periféria szerkezetet. Andrew Haldane, a Bank of England pénzügyi stabilitási igazgatója 2009-ben „robusztus, mégis törékeny” rendszernek nevezte a pénzügyi hálózatot: a sűrű kapcsolatok normál időkben szétterítik a kisebb sokkokat, nagy sokknál viszont éppen ezek viszik szét a bajt. A magyar bankközi piacot Lublóy Ágnes (2006, a VIBER fizetési rendszer), Berlinger, Michaletzky és Szenes (2011), majd Berlinger, Daróczi, Dömötör és Vadász (2017) vizsgálta hálózatként; ez utóbbi a tétel mag–periféria részének fő forrása.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Nem a méret, hanem a kapcsolatok</strong><p>„Túl nagy ahhoz, hogy csődbe engedjék” (too big to fail) mellett ott van a „túl összekapcsolt” (too interconnected to fail) és a „túl sokan vannak” (too many to fail): a rendszerkockázat a szerkezetből fakad.</p></div>
  <div class="tile t2"><strong>A szerkezet mérhető</strong><p>A kitettségek hálózata egy mátrix. Ebből a fokszám, a klaszterezettség, a központiság és a mag–periféria felbontás számszerűen megmutatja, ki a fontos csomópont.</p></div>
  <div class="tile t3"><strong>A szabályozás a rendszert nézi</strong><p>Bázel III: a rendszerszintű bankok többlettőkét tartanak (G-SIB, O-SII puffer), a hitelciklusra anticiklikus puffer, a strukturális kockázatokra rendszerkockázati puffer felel.</p></div>
</div>

<details class="derive"><summary>Levezetés: a diszkrét hibapont-rekurzió, a folytonos modell normálegyenlete és a fertőzési küszöb</summary>
<p><b>1. A diszkrét mag–periféria modell hibapontjai.</b> Legyen az irányítatlan hálózat szomszédsági mátrixa $A$, a csúcsok fokszám szerint csökkenő sorrendben, $k_1 \ge k_2 \ge \dots$. A Borgatti–Everett-féle ideális minta: a magon belül minden kapcsolat létezik, a periférián belül egy sem, a mag és a periféria között bármi lehet. Hibapont minden olyan pár, ahol a valóság eltér az ideálistól: hiányzó mag–mag kapcsolat vagy létező periféria–periféria kapcsolat. Ha minden bank a periférián van, minden létező él hiba:</p>
$$Z_0 = L = \frac{1}{2}\sum_{i} k_i$$
<p>Tegyük most az $i$-edik bankot is a magba (az első $i-1$ már ott van). Legyen $m$ a magbeli szomszédainak száma. (a) A magon belül $i-1$ új párnak kellene kapcsolatnak lennie; ebből $m$ megvan, tehát $(i-1) - m$ új hiba keletkezik. (b) A bank $k_i - m$ perifériás szomszédjával eddig periféria–periféria élt alkotott (hiba volt), most mag–periféria él lett (nem hiba), tehát $k_i - m$ hiba megszűnik. Összesen:</p>
$$Z_i = Z_{i-1} + \big[(i-1) - m\big] - \big[k_i - m\big] = Z_{i-1} + (i-1) - k_i$$
<p>Az $m$ kiesik, ezért a rekurzióhoz csak a fokszámok kellenek. Amíg az új bank fokszáma nagyobb, mint a már magban lévők száma ($k_i > i - 1$), a hibák csökkennek; a magot ott zárjuk le, ahol $Z_i$ minimális. (A fokszám szerinti sorrend nem garantálja a globális optimumot, de jó és gyors közelítés; a cikk szerint egyszerű esetben sem egyértelmű a felbontás.)</p>
<p><b>2. A folytonos modell.</b> Az ideális minta helyett azt várjuk, hogy két bank kapcsolatának „erőssége” a két bank magságának szorzata: $A_{ij} \approx c_i c_j$. Két magbank ($c \approx 1$) szinte biztosan kapcsolódik, két perifériás ($c \approx 0$) szinte biztosan nem. A $c$ vektort a legkisebb négyzetek módszerével becsüljük (az átló nem számít):</p>
$$S(c) = \sum_{i \neq j}\big(A_{ij} - c_i c_j\big)^2 \to \min$$
<p>Rögzítsük az összes $c_j$-t ($j \neq i$), és deriváljunk $c_i$ szerint (minden pár kétszer szerepel, a 2-es szorzó kiesik):</p>
$$\frac{\partial S}{\partial c_i} = -4\sum_{j\neq i}\big(A_{ij} - c_i c_j\big)c_j = 0 \quad\Rightarrow\quad c_i = \frac{\sum_{j\neq i} A_{ij}\,c_j}{\sum_{j\neq i} c_j^2}$$
<p>Ezt bankonként ismételve (koordinátánkénti optimalizálás) a becslés konvergál. Látszik a mutató logikája: egy bank annál inkább mag, minél több és minél „magosabb” partnere van. Ez rokon a sajátvektor-központisággal, de az átlót kihagyja. Irányított hálózatban (Berlinger et al. 2017) két vektor van: $A_{ij} \approx u_i v_j$, ahol $u_i$ a hitelnyújtási, $v_j$ a hitelfelvételi magság; a szorzat skálája önmagában nem egyértelmű ($u_i v_j = (2u_i)(v_j/2)$), ezért a mutatókat a $[0, 1]$ intervallumra korlátozzuk. A szemináriumi Solver-megoldás is így jár el: a korlát a legmagasabb magságú bankoknál köt, ezeknél $c_i = 1$, a koordinátánkénti lépésben pedig a fenti hányadost egyszerűen 0 és 1 közé vágjuk.</p>
<p><b>3. Fertőzés és küszöb (Gai–Kapadia logika).</b> Legyen minden bank eszközállománya 100, ebből a $\theta$ hányad bankközi hitel, amelyet egyenlően oszt el $k_i$ partnere között; tőkéje $E_i$. Ha egy partnere csődbe megy, a vesztesége $\text{LGD}\cdot\theta\cdot 100/k_i$. A bank akkor bukik el, ha $f_i$ csődbe ment partnere után</p>
$$f_i\cdot\frac{\text{LGD}\cdot\theta\cdot 100}{k_i} > E_i \quad\Longleftrightarrow\quad \frac{f_i}{k_i} > \frac{E_i}{\text{LGD}\cdot\theta\cdot 100}$$
<p>Kevés partner (kis $k_i$) esetén egyetlen partner csődje is végzetes lehet: ezek a „sérülékeny” bankok. Sok partner szétteríti a veszteséget, de ha a sokk eléri a nagy fokszámú csomópontokat, onnan mindenhová eljut: ez Haldane „robusztus, mégis törékeny” rendszere.</p>
<p><b>4. Eisenberg–Noe elszámolás.</b> Pontosabb modellben a csődbe ment bank sem nulla, hanem arányosan fizet. Ha $\bar p_i$ a bank összes kötelezettsége, $\Pi_{ji}$ az, hogy $j$ kötelezettségeinek hányad része jár $i$-nek, és $e_i$ a külső eszközei, akkor a kifizetési vektor a fixpont-egyenlet megoldása:</p>
$$p_i = \min\Big(\bar p_i,\ e_i + \sum_j \Pi_{ji}\,p_j\Big)$$
<p>Minden bank vagy teljesen fizet, vagy mindent odaad, amije van. A megoldás iterációval kapható, és egyértelmű, ha a rendszernek van külső eszköze.</p>
</details>

<h3>A modellek feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A kapcsolatok hálózata ismert és stabil.</b> A hálózati mérőszámokhoz tudni kell, ki kinek mennyivel tartozik. A felügyelet a bankok adatszolgáltatásából ismeri a hazai kitettségeket, a határon átnyúló és a bankrendszeren kívüli (árnyékbanki) kapcsolatokat viszont csak részben. Ráadásul a bankközi piac havonta, sőt naponta változik, ezért egy havi hálózat csak pillanatfelvétel.</p>
<p><b>2. Egy kapcsolat akkor számít, ha elég nagy.</b> Berlinger és társai 0,25 milliárd forint feletti kitettségnél tekintettek két bankot kapcsolatban állónak. A küszöb nélkül a sok apró ügylet elfedné a szerkezetet, túl magas küszöb mellett viszont a hálózat szétesik. Az eredmények érzékenyek erre a választásra.</p>
<p><b>3. A mag–periféria modellben a mag és a periféria közötti kapcsolat szabad.</b> A Borgatti–Everett-féle ideális minta csak a mag–mag (legyen kapcsolat) és periféria–periféria (ne legyen) blokkot írja elő. Ettől lehet a modellt valós, ritka hálózatokra illeszteni; a Craig–von Peter-modell ennél szigorúbb: minden magbanknak legalább egy perifériás bankkal hitelezőként és hitelfelvevőként is kapcsolatban kell lennie, mert a mag szerepe a közvetítés.</p>
<p><b>4. A kapcsolat „erőssége” a két bank magságának szorzata.</b> Ez a folytonos modell kulcsfeltevése; ettől lesz egyetlen számsor (vagy irányított esetben kettő) elég a teljes mátrix közelítésére. Ha a hálózatnak több, egymástól elkülönülő magja van (például regionális csoportok), egyetlen szorzatos szerkezet rosszul illeszkedik.</p>
<p><b>5. A fertőzési modellekben a bankok nem reagálnak.</b> A Furfine-típusú szimuláció rögzített mérlegekkel és kitettségekkel számol: a bankok nem vonják vissza a hiteleiket, nem kérnek biztosítékot, a jegybank nem nyújt likviditást. Ez a legrosszabb esetet közelíti a közvetlen csatornán, de kimarad belőle a likviditás felhalmozása, a kényszereladás és a bizalomvesztés, amelyek 2008-ban fontosabbak voltak.</p>
<p><b>6. A piaci alapú mérőszámok normális, stabil eloszlást feltételeznek.</b> A CoVaR, az MES és az SRISK tőzsdei árfolyamokból számol; a zárt képletek együttes normális hozamokkal és állandó korrelációval élnek. Válságban a korrelációk megugranak, a farok vastagabb, ezért a nyugodt időszakban becsült értékek alábecsülik a rendszerkockázatot (lásd 8. és 9. tétel: VaR, vastag farok).</p>
</div>
</section>

<section class="sec" id="t14-def">
<h2><span class="num">1</span>Mi a rendszerkockázat, és hogyan terjed?</h2>
<p>A rendszerkockázatnak (a Bázeli Bizottság és a jegybankok szóhasználatában, Claudio Borio nyomán) két dimenziója van. Az <b>idődimenzió</b> a kockázatok felhalmozódása a ciklus során: fellendülésben a hitelezés gyorsul, a fedezetek értéke nő, a kockázati felárak szűkülnek, és a rendszer egyre sérülékenyebb lesz (prociklikusság). A <b>keresztmetszeti dimenzió</b> azt írja le, hogyan oszlik el a kockázat egy adott pillanatban: ki kinek a kitettje, kik tartanak hasonló eszközöket, kik függenek ugyanattól a finanszírozási forrástól. Az idődimenzióra az anticiklikus tőkepuffer, a keresztmetszetire a rendszerszintű intézmények pufferei és a rendszerkockázati puffer felel.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Közvetlen fertőzés</span>$$\text{csőd}_j \Rightarrow \text{veszteség}_i = \text{LGD}\cdot X_{ij}$$<p>Az $i$ bank $X_{ij}$ hitelt adott a csődbe ment $j$ banknak, és ennek a nem megtérülő részét elveszíti. Ha a veszteség meghaladja a tőkéjét, ő is csődbe megy: dominóhatás.</p></div>
  <div class="fcard"><span class="flabel">Kényszereladás</span>$$\text{eladás} \Rightarrow \Delta P < 0 \Rightarrow \text{mindenki veszít}$$<p>Közös eszközállományon keresztül terjed (lásd az ábrát): szerződéses kapcsolat nélkül is. 2008-ban a jelzálog-alapú értékpapírok piacán ez volt a fő csatorna.</p></div>
  <div class="fcard"><span class="flabel">Likviditás és bizalom</span>$$\text{bizonytalanság} \Rightarrow \text{limitek} \downarrow$$<p>Ha nem tudni, ki a következő, a bankok visszavágják a partnerlimiteket és felhalmozzák a likviditást; a bankközi piac kiszárad. A betétesek és pénzpiaci befektetők megrohanják az intézményeket.</p></div>
</div>
<div class="deal" data-deal="leh"></div>
<div class="deal" data-deal="fire"></div>
<p>A rendszerkockázat forrásai tehát: a <b>méret</b> (egy nagy bank csődjét nehéz pótolni), az <b>összekapcsoltság</b> (kitettségek, közös partnerek), a <b>helyettesíthetetlenség</b> (fizetési, letéti, elszámolási szolgáltatások, amelyeket más nem tud azonnal átvenni), a <b>komplexitás</b> (derivatívák, nehezen értékelhető eszközök, bonyolult csoportszerkezet), a <b>határon átnyúló tevékenység</b> (több jogrendszerben nehéz szanálni) és a <b>közös viselkedés</b> (hasonló modellek, stratégiák, devizahitelezés). Ezek pontosan a bázeli G-SIB-módszertan kategóriái (8. pont). Magyarországi példa Király Júlia elemzéséből: a 2000-es években a bankrendszer 150% körüli hitel/betét aránnyal, külföldi anyabanki forrásból devizahiteleket nyújtott; a „kockázatalapú verseny” és a jenhitelek megjelenése mind ugyanabba az irányba mozdította a rendszert, ami közös, rendszerszintű kitettséget teremtett.</p>
</section>

<section class="sec" id="t14-meres">
<h2><span class="num">2</span>A rendszerkockázat mérési lehetőségei</h2>
<p>Egyetlen „rendszerkockázati szám” nincs; a felügyeletek több megközelítést használnak egymás mellett.</p>
<table class="t"><tr><th>Megközelítés</th><th>Mit mér</th><th>Példa</th></tr>
<tr><td>Indikátor alapú</td><td>a rendszerszintű fontosság mérleg- és tevékenységi adatokból</td><td>Bázeli G-SIB-pontszám, EBA O-SII-pontszám</td></tr>
<tr><td>Hálózati</td><td>a kitettségek szerkezete, központiság, fertőzési útvonalak</td><td>fokszám, közöttiség, mag–periféria felbontás, Furfine- és Eisenberg–Noe-szimuláció</td></tr>
<tr><td>Piaci alapú</td><td>a bank és a rendszer közös farokkockázata tőzsdei árakból</td><td>CoVaR, ΔCoVaR, MES, SRISK</td></tr>
<tr><td>Stresszteszt</td><td>a rendszer veszteségtűrése egy súlyos forgatókönyvben</td><td>EBA/EKB uniós stresszteszt, MNB makro-stresszteszt (15. tétel)</td></tr>
<tr><td>Korai előrejelzés</td><td>a kockázatok felhalmozódása a ciklus során</td><td>hitel/GDP rés, lakásár-túlértékeltség, hitel/betét arány</td></tr></table>
<h3>Koncentráció: a legegyszerűbb szerkezeti mérőszámok</h3>
<p>Mielőtt hálózatot építenénk, érdemes megnézni, mennyire koncentrált a piac. Ha néhány bank adja (vagy veszi fel) a bankközi hitelek nagy részét, azok kiesése egyedül is megbéníthatja a piacot. Legyen $s_i$ az $i$ bank piaci részesedése (például a felvett bankközi hitelek összegéből).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Koncentrációs arányszám</span>$$\text{CR}_m = \sum_{i=1}^{m} s_{(i)}$$<p>A legnagyobb $m$ bank együttes részesedése ($\text{CR}_1$, $\text{CR}_3$, $\text{CR}_5$). Egyszerű, de a többi bank eloszlásáról semmit nem mond.</p></div>
  <div class="fcard"><span class="flabel">Herfindahl–Hirschman-index</span>$$\text{HHI} = \sum_{i=1}^{n} s_i^2$$<p>Az összes részesedés négyzetösszege (százalékban számolva 0 és 10 000 között). $n$ egyforma bank esetén $\text{HHI} = 1/n$ (illetve $10\,000/n$); 1500 alatt a piac jellemzően nem koncentrált, 2500 felett erősen koncentrált. A négyzetre emelés a nagy szereplőket felülsúlyozza.</p></div>
  <div class="fcard"><span class="flabel">Tranzakciós adatból hálózat</span>$$X_{ij}(t) = \sum_{\text{hitel}:\ \text{kezdő} \le t \lt \text{záró}} \text{összeg}$$<p>A bankok ügyletenként jelentik a bankközi hiteleket (jelentő bank, partner, összeg, kezdő- és zárónap). Egy adott napon élő hitelek összege adja az állományi (kitettségi) mátrixot; ebből küszöbbel lesz a 0–1 szomszédsági mátrix.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CoVaR és ΔCoVaR (Adrian–Brunnermeier)</span>$$\Pr\big(X^{\text{rsz}} \le -\text{CoVaR}^{\text{rsz}|i}_q \mid X^i = -\text{VaR}^i_q\big) = q$$<p>A rendszer VaR-ja, feltéve, hogy az $i$ bank éppen a saját VaR-ján van. A $\Delta\text{CoVaR}$ ennek és a medián állapothoz tartozó CoVaR-nak a különbsége: mennyivel nő a rendszer farokkockázata, ha a bank bajba kerül. Együttes normális hozamoknál $\Delta\text{CoVaR} = \rho\,\sigma_{\text{rsz}}\,z_q$.</p></div>
  <div class="fcard"><span class="flabel">MES (Acharya et al.)</span>$$\text{MES}_i = -\mathbb{E}\big[r_i \mid r_m \le -2\%\big]$$<p>Határ-ES: a bank átlagos napi vesztesége azokon a napokon, amikor a piac nagyot esik. Fordított irányú kérdés, mint a CoVaR: mennyit szenved a bank, ha a rendszer van bajban. Normális esetben $\text{MES}_i = \beta_i\cdot\text{ES}_m$.</p></div>
  <div class="fcard"><span class="flabel">SRISK (Brownlees–Engle)</span>$$\text{SRISK}_i = \kappa D_i - (1-\kappa)\,W_i\,(1 - \text{LRMES}_i)$$<p>A várható tőkehiány egy súlyos piaci esés (6 hónap alatt −40%) után: a $\kappa$ (8%) tőkeáttételi elvárás az adósság $D$ és a válság utáni piaci tőkeérték $W(1-\text{LRMES})$ mellett. $\text{LRMES} \approx 1 - e^{-18\,\text{MES}}$. A pozitív SRISK-ek összege a rendszer tőkehiánya.</p></div>
</div>
<div class="viz" id="viz-covar"></div>
</section>

<section class="sec" id="t14-halo">
<h2><span class="num">3</span>Hálózatelméleti alapfogalmak</h2>
<p>A hálózat $n$ csúcsból és $L$ élből áll. A pénzügyi hálózatban a csúcsok intézmények, az élek kitettségek (hitel, betét, derivatív pozíció, fizetési forgalom). Az alábbi mérőszámokat irányítatlan hálózatra írjuk fel; irányított esetben minden fogalomnak van be- és kimenő változata.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szomszédsági mátrix és fokszám</span>$$A_{ij} \in \{0, 1\}, \qquad k_i = \sum_{j} A_{ij}, \qquad \bar k = \frac{2L}{n}$$<p>Az $A$ mátrix $i$-edik sorának összege a bank partnereinek száma. Irányítatlan esetben $A$ szimmetrikus, és a fokszámok összege $2L$ (minden élt két végén számolunk).</p></div>
  <div class="fcard"><span class="flabel">Sűrűség</span>$$\text{sűrűség} = \frac{L}{n(n-1)/2} = \frac{2L}{n(n-1)}$$<p>A létező kapcsolatok aránya az összes lehetséges kapcsolathoz. Irányított esetben a nevező $n(n-1)$. A bankközi piacok ritkák: a magyar fedezetlen piacon a havi hálózatok sűrűsége nagyságrendileg néhány százalék volt.</p></div>
  <div class="fcard"><span class="flabel">Klaszterezettség</span>$$C_i = \frac{2L_i}{k_i(k_i - 1)}$$<p>$L_i$: az $i$ szomszédai közti élek száma, $k_i(k_i-1)/2$: a lehetséges ilyen élek száma. A hálózat átlagos klaszterezettsége a $C_i$-k átlaga. Hierarchikus hálózatban $C(k) \sim k^{-1}$: a nagy bankok szomszédai ritkán kapcsolódnak egymáshoz.</p></div>
  <div class="fcard"><span class="flabel">Úthossz és átmérő</span>$$\ell = \frac{1}{\#\text{pár}}\sum_{i\lt j} d_{ij}$$<p>$d_{ij}$: a legrövidebb út hossza (hány élen át jut el a sokk $i$-ből $j$-be). Az átlagos úthossz azt mutatja, milyen gyorsan terjedhet a fertőzés; az átmérő a leghosszabb legrövidebb út.</p></div>
  <div class="fcard"><span class="flabel">Központiság</span>$$\text{fokszám: } k_i, \quad \text{közöttiség: } \sum_{s\lt t}\frac{\sigma_{st}(i)}{\sigma_{st}}, \quad x_i \propto \sum_j A_{ij}x_j$$<p>Fokszám: hány partnere van. Közöttiség (betweenness): a legrövidebb utak mekkora része halad át rajta (közvetítő szerep). Sajátvektor-központiság: fontos, akinek fontos partnerei vannak.</p></div>
  <div class="fcard"><span class="flabel">Fokszámeloszlás</span>$$\text{véletlen: } P(k) \approx \frac{\bar k^k e^{-\bar k}}{k!}, \qquad \text{skálafüggetlen: } P(k) \propto k^{-\gamma}$$<p>Véletlen hálózatban a fokszám Poisson-eloszlású, minden csúcs „átlagos”. Skálafüggetlenben néhány hub sok kapcsolattal (Barabási–Albert: $\gamma = 3$).</p></div>
</div>
<h3>Négy hálózattípus</h3>
<div class="tiles">
  <div class="tile t1"><strong>Véletlen hálózat (Erdős–Rényi)</strong><p>Minden pár egymástól függetlenül, azonos $p$ valószínűséggel kapcsolódik. „Demokratikus”, lapos szerkezet: Poisson-fokszámeloszlás, rövid utak, de alacsony klaszterezettség ($C \approx p$). Viszonyítási alap.</p></div>
  <div class="tile t2"><strong>Kis világ (Watts–Strogatz)</strong><p>Szabályos, erősen klaszterezett gyűrűből indul, és néhány élt véletlenszerűen átköt. Már kevés átkötés is drasztikusan lerövidíti az utakat, miközben a klaszterezettség magas marad: „hat lépés távolság” (Milgram levélkísérlete).</p></div>
  <div class="tile t3"><strong>Skálafüggetlen (Barabási–Albert)</strong><p>A hálózat nő, és az új csúcs nagyobb eséllyel kapcsolódik a már sok kapcsolattal rendelkezőkhöz (preferenciális kapcsolódás: „a gazdag gazdagabb lesz”). Hatványeloszlás, hubok. Véletlen hibákkal szemben ellenálló, a hubok célzott kiesésére érzékeny.</p></div>
  <div class="tile t1"><strong>Hierarchikus és mag–periféria</strong><p>Hatványeloszlású fokszám mellett a klaszterezettség a fokszámmal csökken ($C(k) \sim k^{-1}$): a nagy csomópontok különálló csoportokat kötnek össze. A bankközi piacok erre hasonlítanak: Berlinger és társai szerint a magyar piac hierarchikus, és a Lehman után a hierarchia erősödött.</p></div>
</div>
<div class="viz" id="viz-net"></div>
</section>

<section class="sec" id="t14-bankkozi">
<h2><span class="num">4</span>A bankközi piac mint hálózat</h2>
<p>A bankok napi likviditási helyzete folyamatosan változik: az egyik banknál több betét folyik be, mint amennyit az ügyfelei elköltenek, a másiknál fordítva. A jegybanki tartalékkövetelmény teljesítéséhez és a fizetések lebonyolításához a többlettel rendelkező bank kihelyezi, a hiányos felveszi a pénzt, jellemzően egy napra. Így alakul ki a bankközi piac hálózata: a csúcsok a bankok, egy irányított él azt jelenti, hogy az egyik hitelt adott a másiknak.</p>
<div class="deal" data-deal="ib"></div>
<h3>Hogyan köttetik egy fedezetlen bankközi ügylet?</h3>
<ol class="steps">
  <li><span class="who">Hitelező bank, kockázatkezelés</span><b>Partnerlimit.</b> A kockázatkezelés minden partnerre fedezetlen limitet állít be (a partner minősítése, tőkéje, piaci jelzései alapján). Limit nélkül a dealer nem köthet; a limit a fertőzés első védvonala.</li>
  <li><span class="who">Treasury dealerek</span><b>Ajánlatkérés és kötés.</b> A dealerek elektronikus kereskedési rendszeren (például Refinitiv/Reuters Dealing) vagy telefonon egyeznek meg: összeg, futamidő (O/N, T/N, 1 hét…), kamat. A beszélgetést rögzítik.</li>
  <li><span class="who">Front office rendszer</span><b>Limitellenőrzés és rögzítés.</b> Az ügyletet rögzítik, a rendszer csökkenti a szabad limitet. Limittúllépésnél jóváhagyás kell.</li>
  <li><span class="who">Back office</span><b>Visszaigazolás.</b> A két fél szabványos (SWIFT) üzenetben visszaigazolja az ügylet adatait; eltérés esetén azonnal tisztázzák.</li>
  <li><span class="who">Jegybanki fizetési rendszer</span><b>Teljesítés.</b> A forintösszeg a jegybank valós idejű bruttó elszámolási rendszerén (VIBER) megy át a két bank jegybanki számlája között, a lejáratkor a tőke és a kamat visszafelé.</li>
  <li><span class="who">Felügyelet, jegybank</span><b>Adatszolgáltatás.</b> A bankok jelentik a bankközi kitettségeiket; ebből rakható össze a hálózat, amelyet a jegybank a pénzügyi stabilitási elemzéseiben vizsgál.</li>
</ol>
<h3>Mit mutatnak az empirikus vizsgálatok?</h3>
<p>A bankközi piacok hálózata a tapasztalatok szerint <b>ritka</b> (a lehetséges kapcsolatok kis része létezik), <b>alacsony klaszterezettségű</b>, a fokszámok hatványeloszlást követnek (néhány bank nagyon sok partnerrel), és jól leírható <b>mag–periféria szerkezettel</b>: Craig és von Peter (2014) a nagyjából 1800 német bank közül mintegy 45-öt talált a magban. Berlinger, Daróczi, Dömötör és Vadász (2017) 109 havi hálózatot vizsgált (2003. január – 2012. január) a magyar fedezetlen forintpiacon, 0,25 milliárd forintos kitettségi küszöbbel. Fő eredményeik:</p>
<div class="tiles">
  <div class="tile t1"><strong>Hierarchikus szerkezet</strong><p>A klaszterezettség a fokszámmal csökken. A $C(k) \sim k^{\alpha}$ kitevő 2008 júliusában 0 és −1 között volt, a Lehman után közelebb került −1-hez: a hierarchia erősödött, a piac a magbankok köré szerveződött.</p></div>
  <div class="tile t2"><strong>Hitelnyújtási és hitelfelvételi magság</strong><p>A két magsági mutató korrelációja általában 0,6–0,8 volt, a válság idején 0,2 körülire esett: a bankok nem tudtak egyszerre kihelyezni és felvenni, a közvetítő szerep megtört.</p></div>
  <div class="tile t3"><strong>A magot a partnerlimitek alakítják</strong><p>A hitelfelvételi magság és a bankra mások által adott implicit partnerlimit korrelációja stabilan 0,8–0,95. A méret, a kamatláb és a futamidő gyengén függ össze vele: a magba a megbízható partner kerül, nem feltétlenül a nagy.</p></div>
</div>
<p>A szerzők következtetése érdekes: ha a magbankok a legfontosabbak rendszerszinten, és oda éppen a legmegbízhatóbb partnerek kerülnek (mert ők kapják a legnagyobb limiteket), akkor a többi bank limitállítása egyfajta önszabályozó mechanizmusként működik.</p>
</section>

<section class="sec" id="t14-cp">
<h2><span class="num">5</span>Mag–periféria modellek</h2>
<p>A mag–periféria modell egy ideális mintát (a „tökéletes” mag–periféria hálózatot) hasonlít a valós hálózathoz, és azt a felbontást keresi, amelyre az eltérés a legkisebb. A modellek abban különböznek, mit írnak elő az ideális mintában, és hogy a magság igen/nem (diszkrét) vagy folytonos.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Diszkrét, szimmetrikus (Borgatti–Everett 2000)</span>$$\delta_{ij} = \begin{cases} 1 & i, j \in \text{mag} \\ 0 & i, j \in \text{periféria} \\ \text{szabad} & \text{különben} \end{cases}$$<p>A csúcsok két diszjunkt halmazra oszlanak. Az illeszkedést a hibapontok száma méri: $\sum |A_{ij} - \delta_{ij}|$ a kötött blokkokban. (Az eredeti cikk az $A$ és $\delta$ közti korrelációt is használja mérőszámként.)</p></div>
  <div class="fcard"><span class="flabel">Rétegzett piac (Craig–von Peter 2014)</span>$$\text{mag–mag: teljes}, \quad \text{per–per: üres}, \quad \text{mag} \leftrightarrow \text{per: kétirányú}$$<p>Irányított, szigorúbb minta: minden magbank legalább egy perifériás bankot hitelez, és legalább egytől hitelt vesz fel (közvetít). A hibát a hibapontok és az összes él számának arányával mérik; az optimumot szekvenciális kereséssel keresik.</p></div>
  <div class="fcard"><span class="flabel">Folytonos (Borgatti–Everett; Boyd et al. 2010)</span>$$A_{ij} \approx c_i c_j \quad\text{vagy}\quad A_{ij} \approx u_i v_j$$<p>Nincs éles határ: minden bank magsági mutatót kap. Irányított esetben külön hitelnyújtási ($u$) és hitelfelvételi ($v$) magság. A Berlinger et al. cikk ezt illesztette a magyar adatokra.</p></div>
</div>
<div class="deal" data-deal="tier"></div>
<h3>Az ideális minta a szomszédsági mátrixban</h3>
<p>Ha a bankokat úgy rendezzük, hogy a magbankok legyenek elöl, a mátrix bal felső blokkja (mag–mag) csupa 1-es, a jobb alsó (periféria–periféria) csupa 0, a két mellékblokk tetszőleges. A valós hálózatban a hibapont kétféle: <b>hiányzó mag–mag kapcsolat</b> (az ideális mintában lennie kellene) és <b>felesleges periféria–periféria kapcsolat</b> (nem kellene lennie). A kalibráció a következő pontban ezt a mátrixot használja.</p>
<p>Miért fontos ez a rendszerkockázat szempontjából? Egy mag–periféria hálózat normál időkben hatékony: a magbankok összegyűjtik és elosztják a likviditást, a kis bankoknak elég egy-két magbankkal kapcsolatot tartaniuk. Ha viszont egy magbank kiesik vagy felhalmozza a likviditást, sok perifériás bank egyszerre veszíti el a forrását, mert egymással nem kötnek. Ezért a magbankok kiemelt felügyelete (és az O-SII puffer) a mag–periféria szerkezet logikus következménye.</p>
</section>

<section class="sec" id="t14-kalib">
<h2><span class="num">6</span>Modellkalibráció és a magsági mutató</h2>
<p><b>Kalibráció</b> itt azt jelenti, hogy a modell szabad paramétereit (diszkrét esetben: ki van a magban, és mekkora a mag; folytonos esetben: a $c_i$ magsági mutatók) úgy választjuk meg, hogy a modell ideális mintája a lehető legjobban illeszkedjen a megfigyelt hálózathoz. A célfüggvény diszkrét esetben a hibapontok száma, folytonos esetben a négyzetes eltérések összege.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Diszkrét kalibráció (Lip 2011 algoritmusa)</span>$$Z_0 = \frac{1}{2}\sum_i k_i, \qquad Z_i = Z_{i-1} + (i - 1) - k_i$$<p>A bankokat fokszám szerint csökkenő sorrendbe rendezzük, és egyenként tesszük a magba. A mag mérete az a $k^*$, ahol $Z$ minimális. A magméret tehát nem bemenet, hanem a kalibráció eredménye.</p></div>
  <div class="fcard"><span class="flabel">A magsági mutató definíciója</span>$$\min_{c}\ \sum_{i \neq j}\big(A_{ij} - c_i c_j\big)^2$$<p>A $c_i$ az $i$ bank magsági mutatója: az a szám, amellyel a hálózat a legjobban közelíthető a magságok szorzataként. Irányított esetben $\min_{u, v}\sum_{i\neq j}(A_{ij} - u_i v_j)^2$.</p></div>
  <div class="fcard"><span class="flabel">Számítási lehetőségek</span>$$c_i \leftarrow \min\Big(1,\ \max\Big(0,\ \frac{\sum_{j\neq i} A_{ij}\,c_j}{\sum_{j\neq i} c_j^2}\Big)\Big)$$<p>Iteratív, koordinátánkénti optimalizálás a $[0, 1]$ korláttal (ezt használja az alábbi ábra); kvázi-Newton (L-BFGS-B, R-ben, a cikk szerint); SVD-alapú közelítés (az átló nélkül ez a sajátvektorhoz közeli); kis hálózatra az Excel Solver is elég (a cikk evolúciós algoritmussal ugyanezt kapta).</p></div>
</div>
<p><b>Példa (saját, 10 bank).</b> A hálózat élei: A–B, A–C, A–D, B–C, B–D, A–E, B–E, A–F, B–G, C–G, C–H, D–H, A–I, D–I, B–J és H–I. A fokszámok csökkenő sorrendben: A 6, B 6, C 4, D 4, H 3, I 3, E 2, G 2, F 1, J 1, összesen 32, tehát 16 él. A rekurzió: $Z_0 = 16$, $Z_1 = 16 + 0 - 6 = 10$, $Z_2 = 10 + 1 - 6 = 5$, $Z_3 = 5 + 2 - 4 = 3$, $Z_4 = 3 + 3 - 4 = 2$, $Z_5 = 2 + 4 - 3 = 3$. A minimum $Z_4 = 2$: a mag {A, B, C, D}, a két hiba a hiányzó C–D kapcsolat és a felesleges H–I kapcsolat. A folytonos modellben (a mutatókat 0 és 1 közé korlátozva) a magsági mutatók: A 1,00, B 1,00, D 0,84, C 0,77, I 0,58, H 0,53, E 0,48, G 0,42, F 0,23, J 0,23; a négyzetes eltérések összege 14,03. Az ábrán ezt a példát és egy szimulált, zajos bankközi piacot is kalibrálhatsz.</p>
<div class="viz" id="viz-cp"></div>
<p><b>Mire kell figyelni a kalibrációnál?</b> (1) A diszkrét felbontás egyszerű esetben sem egyértelmű: a példában a $\{A, B, C, D\}$ helyett más, ugyanannyi hibát adó mag is elképzelhető, ha a fokszámok egyenlők. (2) A küszöb (mekkora kitettség számít kapcsolatnak) és az időszak (napi, havi hálózat) megválasztása befolyásolja az eredményt. (3) Ritka hálózatban a mag–periféria modell mindig talál „valamilyen” magot; azt, hogy a szerkezet valóban mag–periféria-e, véletlen hálózatokkal (azonos sűrűséggel vagy fokszámsorozattal) való összevetés mutatja meg. (4) A folytonos mutató a diszkrétnél stabilabb: egy kapcsolat megjelenése vagy eltűnése csak kicsit mozdítja.</p>
</section>

<section class="sec" id="t14-fert">
<h2><span class="num">7</span>Fertőzés a hálózatban: szimuláció</h2>
<p>A hálózat szerkezete akkor válik igazán fontossá, ha szimuláljuk, mi történik egy bank csődjekor. A legegyszerűbb a <b>Furfine-féle (2003) szekvenciális szimuláció</b>: (1) feltesszük, hogy egy bank csődbe megy; (2) a hitelezői elveszítik a kitettségük nem megtérülő részét ($\text{LGD}\cdot X_{ij}$); (3) akinek a vesztesége meghaladja a tőkéjét, az is csődbe megy; (4) ismételjük, amíg nincs újabb csőd. Az eredmény a csődhullám mérete és a „körök” száma. A szimulációt minden bankra egyenként lefuttatva megkapjuk, kinek a csődje okozná a legnagyobb kárt: ez a bank rendszerszintű fontosságának hálózati mérőszáma.</p>
<div class="viz" id="viz-cont"></div>
<p>A szimuláció tanulsága a „robusztus, mégis törékeny” jelenség: magas tőkeszint mellett a hálózat elnyeli a sokkot, de egy küszöb alatt hirtelen, nem fokozatosan omlik össze. A skálafüggetlen és a mag–periféria hálózat egy véletlen kis bank csődjét jól tűri, egy nagy csomópont csődjét sokkal rosszabbul, mint a véletlen hálózat. A valóságban a közvetlen csatorna általában kisebb hullámot ad, mint amilyen 2008-ban történt; a különbséget a likviditási és bizalmi csatornák (kényszereladás, limitvágás) okozzák, amelyeket ez a modell nem tartalmaz.</p>
</section>

<section class="sec" id="t14-bazel">
<h2><span class="num">8</span>A rendszerkockázat az újabb bázeli szabályozásban</h2>
<p>A PKK 12. előadás összefoglalója szerint a Bázel III (2010) a válság tanulságaira válaszolt: a nem megfelelő veszteségviselésre a tőke minőségének és mennyiségének erősítésével, a túl nagy bankokra a tőkeáttétel korlátozásával és a rendszerszintű intézmények (SII) puffereivel, a túlzott rövid finanszírozásra likviditási mutatókkal (LCR, NSFR), a prociklikusságra tőkepufferekkel és a rendszerkockázat csökkentésével. Az EU-ban ez a CRR/CRD csomag; Magyarországon a pufferekről a Hpt. 86–96. §-a rendelkezik, a makroprudenciális hatóság az MNB.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Tőkefenntartási puffer</span>$$2{,}5\%\ \text{CET1}$$<p>Minden banknak. Ha a bank a pufferbe „belenyúl”, korlátozzák az osztalékfizetést és a bónuszokat. Rendszerkockázati szempontból: a veszteség ne azonnal a minimumot érintse.</p></div>
  <div class="fcard"><span class="flabel">Anticiklikus tőkepuffer (CCyB)</span>$$0\text{–}2{,}5\%,\ \text{hitel/GDP rés alapján}$$<p>Az idődimenzió eszköze: hitelboomban felépítik, válságban felszabadítják, hogy a bankok ne vágják vissza a hitelezést. Bázeli viszonyítás: a rés 2 százalékpont alatt 0%, 10 felett 2,5%, közte lineáris.</p></div>
  <div class="fcard"><span class="flabel">G-SIB/G-SII puffer</span>$$1\%,\ 1{,}5\%,\ 2\%,\ 2{,}5\%,\ (3{,}5\%)$$<p>A globálisan rendszerszintű bankoknak, a pontszámuk szerinti „kosár” alapján. Évente az FSB teszi közzé a listát (2026-ban 29 bank). Mellé tőkeáttételi többletkövetelmény (a puffer fele) és TLAC jár.</p></div>
  <div class="fcard"><span class="flabel">O-SII (D-SIB) puffer</span>$$\text{EU: legfeljebb } 3\%$$<p>A hazai rendszerszintű bankoknak; a nemzeti hatóság (Magyarországon az MNB) évente azonosítja őket az EBA módszertana szerint (méret, helyettesíthetőség, komplexitás, összekapcsoltság, egyenként 25%; küszöb általában 350 bázispont).</p></div>
  <div class="fcard"><span class="flabel">Rendszerkockázati puffer (SyRB)</span>$$\text{tipikusan } 0\text{–}3\%,\ \text{felette engedéllyel}$$<p>Hosszú távú, nem ciklikus strukturális kockázatokra (például koncentráció, közös kitettség egy szektorra); kitettségek egy részére is előírható. A CRD V óta a G-SII/O-SII pufferrel összeadódik.</p></div>
  <div class="fcard"><span class="flabel">Kombinált pufferkövetelmény</span>$$\text{CCB} + \text{CCyB} + \max(\text{G-SII}, \text{O-SII}) + \text{SyRB}$$<p>A minimum (4,5% CET1, 6% Tier 1, 8% összes tőke) és a 2. pilléres többlet fölé. A G-SII és O-SII puffer közül a nagyobb érvényes.</p></div>
</div>
<h3>A G-SIB-pontszám</h3>
<p>A Bázeli Bizottság indikátor alapú módszertana (2011, módosítva 2013-ban és 2018-ban) öt, egyenként 20%-os súlyú kategóriát használ. Minden indikátorra kiszámolják, hogy a bank értéke a minta (a világ nagyjából 75 legnagyobb bankja) összegének hány bázispontja, ezeket kategórián belül súlyozzák, majd összeadják:</p>
$$\text{pontszám} = \sum_{\text{kategória}} 20\%\cdot \sum_{\text{indikátor}} w\cdot\frac{\text{bank értéke}}{\text{minta összege}}\cdot 10\,000\ \text{bp}$$
<table class="t"><tr><th>Kategória (20%)</th><th>Indikátorok</th></tr>
<tr><td>Méret</td><td>a tőkeáttételi mutató szerinti teljes kitettség</td></tr>
<tr><td>Összekapcsoltság</td><td>pénzügyi rendszeren belüli eszközök, kötelezettségek, kibocsátott értékpapírok</td></tr>
<tr><td>Helyettesíthetőség, pénzügyi infrastruktúra</td><td>letétkezelt eszközök, fizetési forgalom, jegyzett kibocsátások, kereskedési volumen (a kategória legfeljebb 500 bp-ot adhat)</td></tr>
<tr><td>Komplexitás</td><td>tőzsdén kívüli derivatívák névértéke, kereskedési és értékesíthető értékpapírok, 3. szintű (modellel értékelt) eszközök</td></tr>
<tr><td>Határon átnyúló tevékenység</td><td>külföldi követelések és kötelezettségek</td></tr></table>
<p>A 130 bázispont feletti bank G-SIB. A kosarak: 130–229 bp: 1%, 230–329: 1,5%, 330–429: 2%, 430–529: 2,5%, 530–629: 3,5% (ez a kosár szándékosan üres, hogy a bankokat visszatartsa a további növekedéstől). Az ábrán egy képzeletbeli bank pontszámát és a teljes pufferkövetelményét állíthatod össze.</p>
<div class="viz" id="viz-buf"></div>
<p><b>További elemek.</b> A <b>TLAC</b> (teljes veszteségviselő képesség) a G-SIB-eknek a kockázattal súlyozott eszközök legalább 18%-ának megfelelő, szanáláskor leírható vagy átalakítható forrást ír elő, hogy a bank adófizetői pénz nélkül is szanálható legyen (az EU-ban ennek megfelelője az MREL). A <b>tőkeáttételi mutató</b> 3%-os minimuma kockázattól független korlát; a G-SIB-eknek a G-SIB puffer fele többletként jár hozzá. A <b>likviditási mutatók</b> (LCR: 30 napos stressz kiáramlás fedezése likvid eszközökkel; NSFR: stabil forrás a hosszú eszközökre) a 2008-as finanszírozási likviditási válságra adott válaszok. A <b>nagykockázat-vállalási</b> szabály a G-SIB-ek egymás közti kitettségét a tőkéjük 15%-ára korlátozza, közvetlenül a hálózati fertőzés ellen. A <b>központi szerződő felek</b> (12. tétel) kötelezővé tétele a derivatív-hálózatot csillag alakúra alakította, ami a kitettségeket nettósítja, de a CCP-t rendszerszintű csomóponttá teszi.</p>
</section>

<section class="sec" id="t14-folyamat">
<h2><span class="num">9</span>Hogyan azonosítja és kezeli a hatóság a rendszerkockázatot?</h2>
<ol class="steps">
  <li><span class="who">MNB, EKB, ESRB</span><b>Adatgyűjtés és monitoring.</b> A bankok jelentik a mérlegüket, a nagykockázataikat és a bankközi kitettségeiket; a jegybank ebből rakja össze a hálózatot, és figyeli a korai jelzőket (hitel/GDP rés, lakásárak, hitel/betét arány, devizakitettség).</li>
  <li><span class="who">Bázeli Bizottság, FSB</span><b>G-SIB-azonosítás.</b> A nagyjából 75 legnagyobb bank év végi adataiból kiszámolják a pontszámokat, a felügyeleti mérlegelés után az FSB novemberben közzéteszi a listát és a kosarakat; a többletkövetelmény bő egy évvel később lép életbe.</li>
  <li><span class="who">Nemzeti hatóság (MNB)</span><b>O-SII-azonosítás.</b> Az EBA iránymutatása szerinti pontszám (méret, helyettesíthetőség, komplexitás, összekapcsoltság), kiegészítő mutatók és szakértői döntés alapján évente kijelölik a hazai rendszerszintű bankokat, és meghatározzák a pufferüket.</li>
  <li><span class="who">Makroprudenciális hatóság</span><b>Elemzés és stresszteszt.</b> Hálózati fertőzés-szimuláció, makro-stresszteszt, piaci alapú mutatók (CoVaR, SRISK); a pénzügyi stabilitási jelentésben nyilvánosan is bemutatják.</li>
  <li><span class="who">Makroprudenciális hatóság, ESRB</span><b>Eszközök beállítása.</b> Anticiklikus puffer negyedéves felülvizsgálata, rendszerkockázati puffer, hitelkorlátok (LTV, PTI: Magyarországon 2011-ben devizafüggő korlátokkal), likviditási és devizafinanszírozási előírások. Az ESRB értesítést kap, és ajánlást adhat.</li>
  <li><span class="who">Bankok</span><b>Megfelelés.</b> A bankok tőketervezésében megjelenik a kombinált pufferkövetelmény; ha nem teljesítik, korlátozzák a kifizetéseiket, és tőkehelyreállítási tervet készítenek. A szanálási hatóság szanálási tervet és MREL-követelményt ír elő.</li>
</ol>
</section>

<section class="sec" id="t14-hibak">
<h2><span class="num">10</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A rendszerkockázat a legnagyobb bankok kockázata.</b><p class="ok">✓ A rendszer egészének működési zavara; a méret mellett az összekapcsoltság, a helyettesíthetetlenség, a komplexitás és a közös viselkedés is forrása (too interconnected, too many to fail).</p></div>
  <div class="bad"><b>✗ Ha minden bank biztonságos, a rendszer is az.</b><p class="ok">✓ Az egyénileg ésszerű lépések (eladás, limitvágás, likviditás felhalmozása) együtt felerősítik a válságot: ezért kell makroprudenciális nézőpont.</p></div>
  <div class="bad"><b>✗ A mag–periféria modellben a mag és a periféria között nem lehet kapcsolat.</b><p class="ok">✓ Éppen ellenkezőleg: a Borgatti–Everett-mintában ez a blokk szabad, a Craig–von Peter-modellben pedig kötelező (a magbankok közvetítenek). A periféria bankjai között nem lehet kapcsolat.</p></div>
  <div class="bad"><b>✗ A mag mérete a modell bemenete.</b><p class="ok">✓ A kalibráció eredménye: a diszkrét modellben a hibapontokat minimalizáló $k^*$, a folytonos modellben pedig nincs is éles határ.</p></div>
  <div class="bad"><b>✗ A magsági mutató ugyanaz, mint a fokszám.</b><p class="ok">✓ Összefügg vele, de a partnerek magságát is figyelembe veszi: egy kevés, de magbeli partnerrel rendelkező bank magsága nagyobb lehet, mint egy sok perifériás partnerrel rendelkezőé.</p></div>
  <div class="bad"><b>✗ A skálafüggetlen hálózat mindig törékenyebb, mint a véletlen.</b><p class="ok">✓ Véletlen hibákkal szemben ellenállóbb (a legtöbb csúcs kicsi), célzott támadással (a hub kiesése) szemben érzékenyebb.</p></div>
  <div class="bad"><b>✗ A CoVaR és az MES ugyanazt méri.</b><p class="ok">✓ A CoVaR a rendszer kockázata, feltéve hogy a bank bajban van (a bank hozzájárulása); az MES a bank vesztesége, feltéve hogy a rendszer bajban van (a bank érzékenysége).</p></div>
  <div class="bad"><b>✗ A G-SII és az O-SII puffer összeadódik.</b><p class="ok">✓ A kettő közül a nagyobb érvényes; a rendszerkockázati puffer (CRD V óta) hozzáadódik.</p></div>
</div>
</section>

<section class="sec" id="t14-quiz">
<h2><span class="num">11</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Egy 10 bankos hálózatban 16 kapcsolat van. Mennyi a sűrűség és az átlagos fokszám?</summary>
<div class="ans">Sűrűség: $2\cdot 16/(10\cdot 9) = 32/90 = 0{,}356$; átlagos fokszám: $2\cdot 16/10 = 3{,}2$.</div></details>
<details><summary>Egy banknak 4 partnere van, és ezek között 2 kapcsolat létezik. Mennyi a bank klaszterezettségi együtthatója?</summary>
<div class="ans">$C = 2\cdot 2/(4\cdot 3) = 1/3 \approx 0{,}33$: a lehetséges 6 szomszéd–szomszéd kapcsolatból 2 létezik.</div></details>
<details><summary>A fokszámok csökkenő sorrendben: 5, 4, 3, 2, 2, 1, 1 (9 él). Mekkora a diszkrét modell szerinti mag és a hibapontok száma?</summary>
<div class="ans">$Z_0 = 9$, $Z_1 = 9 + 0 - 5 = 4$, $Z_2 = 4 + 1 - 4 = 1$, $Z_3 = 1 + 2 - 3 = 0$, $Z_4 = 0 + 3 - 2 = 1$. A mag az első három bank, 0 hibaponttal (tökéletes mag–periféria szerkezet).</div></details>
<details><summary>Hogyan definiáljuk a magsági mutatót, és hogyan számolható?</summary>
<div class="ans">A folytonos mag–periféria modellben $A_{ij} \approx c_i c_j$; a $c$ vektor a $\sum_{i\neq j}(A_{ij} - c_ic_j)^2$ minimalizálója (irányított esetben $u_iv_j$, hitelnyújtási és hitelfelvételi magság). Számítás: iteratív $c_i = \sum_j A_{ij}c_j/\sum_{j\neq i}c_j^2$ frissítés, kvázi-Newton (L-BFGS-B), SVD-alapú közelítés vagy Solver. A mutatót 0 és 1 közé korlátozzák (a legmagasabb magságú bankoknál a korlát köt: c = 1).</div></details>
<details><summary>Mi a különbség a véletlen, a kis világ, a skálafüggetlen és a hierarchikus hálózat között?</summary>
<div class="ans">Véletlen: független élek, Poisson-fokszám, rövid utak, alacsony klaszterezettség. Kis világ: magas klaszterezettség és rövid utak (Watts–Strogatz átkötés). Skálafüggetlen: preferenciális kapcsolódás, hatványeloszlású fokszám, hubok. Hierarchikus: hatványeloszlás mellett a klaszterezettség a fokszámmal csökken, $C(k)\sim k^{-1}$.</div></details>
<details><summary>Egy bank és a bankrendszer napi hozamának korrelációja 0,6, a rendszer szórása 1,5%. Mennyi a ΔCoVaR 95%-on (normális eloszlás)?</summary>
<div class="ans">$\Delta\text{CoVaR} = \rho\,\sigma_{\text{rsz}}\,z_{0{,}95} = 0{,}6\cdot 1{,}5\%\cdot 1{,}645 = 1{,}48\%$.</div></details>
<details><summary>Egy bank adóssága 900, piaci tőkeértéke 60 milliárd euró, LRMES = 40%, κ = 8%. Mennyi az SRISK?</summary>
<div class="ans">$0{,}08\cdot 900 - 0{,}92\cdot 60\cdot 0{,}6 = 72 - 33{,}12 = 38{,}88$ milliárd euró várható tőkehiány.</div></details>
<details><summary>A hitel/GDP rés 6 százalékpont. Mekkora a bázeli viszonyítási anticiklikus puffer?</summary>
<div class="ans">$(6 - 2)/(10 - 2)\cdot 2{,}5\% = 1{,}25\%$.</div></details>
<details><summary>Egy bank G-SIB-pontszáma 280 bázispont, O-SII puffere 2%, az anticiklikus puffer 1%, nincs rendszerkockázati puffer. Mennyi a kombinált pufferkövetelmény?</summary>
<div class="ans">280 bp a 2. kosár: 1,5%. $\max(1{,}5\%; 2\%) = 2\%$. Kombinált: $2{,}5\% + 1\% + 2\% = 5{,}5\%$ CET1, a 4,5%-os minimum és a 2. pilléres többlet felett.</div></details>
<details><summary>Mit jelent, hogy a pénzügyi hálózat „robusztus, mégis törékeny”?</summary>
<div class="ans">A sűrű kapcsolatok normál időkben szétterítik a kis sokkokat (diverzifikáció), de egy küszöb felett éppen ezek viszik szét a nagy sokkot az egész rendszerben (Haldane 2009; Gai–Kapadia 2010). A csődhullám mérete nem fokozatosan, hanem ugrásszerűen nő.</div></details>
</div>
</section>
`;

  // ---------- 2. CoVaR, MES, SRISK ----------
  function vizCoVaR(root) {
    const f = frame(root, 'Piaci alapú rendszerkockázati mérőszámok: CoVaR, MES és SRISK', 'Szimulált napi hozamok (1500 nap) egy bankra és a bankrendszerre, együttes normális eloszlással. CoVaR módban a bank rossz napjait, MES módban a piac rossz napjait emeljük ki. Jobbra az SRISK: a várható tőkehiány egy súlyos piaci esés után (milliárd euró).');
    let mode = 0; modeButtons(f, ['CoVaR: ha a bank bajban van', 'MES: ha a piac zuhan'], i => { mode = i; upd(); });
    const sR = slider(f.ctr, { label: 'Korreláció ρ', min: 0, max: 0.95, step: 0.05, value: 0.6, format: n2 }, upd);
    const sI = slider(f.ctr, { label: 'A bank napi szórása σ_i', min: 0.01, max: 0.05, step: 0.001, value: 0.025, format: p1 }, upd);
    const sM = slider(f.ctr, { label: 'A rendszer napi szórása σ_rsz', min: 0.008, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    const sD = slider(f.ctr, { label: 'Adósság D (milliárd euró)', min: 100, max: 2000, step: 10, value: 900, format: n0 }, upd);
    const sW = slider(f.ctr, { label: 'Piaci tőkeérték W (milliárd euró)', min: 10, max: 300, step: 5, value: 60, format: n0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>';
    const g0 = rng(1414), Z = Array.from({ length: 1500 }, () => [normal(g0), normal(g0)]);
    function upd() {
      const rho = sR.value, si = sI.value, sm = sM.value, D = sD.value, W = sW.value, z = 1.6449, kap = 0.08;
      const pts = Z.map(([a, b]) => { const x = si * a; return [x, sm * (rho * a + Math.sqrt(1 - rho * rho) * b)]; });
      const varI = -z * si, varS = -z * sm, covar = sm * z * (rho + Math.sqrt(1 - rho * rho)), covarMed = sm * z * Math.sqrt(1 - rho * rho), dCo = covar - covarMed;
      const beta = rho * si / sm, a = -0.02 / sm, tail = sm * normPdf(a) / normCdf(a), mes = beta * tail, lrmes = 1 - Math.exp(-18 * mes);
      const srisk = kap * D - (1 - kap) * W * (1 - lrmes);
      const [L, R] = f.plot.children;
      const hi = mode === 0 ? pts.filter(p => p[0] <= varI) : pts.filter(p => p[1] <= -0.02), lo = mode === 0 ? pts.filter(p => p[0] > varI) : pts.filter(p => p[1] > -0.02);
      const xm = 4.2 * si, ym = 4.2 * sm;
      const lines = mode === 0
        ? [{ type: 'vline', value: varI, color: C2, dash: '6 4', width: 1.6 }, { type: 'hline', value: varS, color: MUTED, dash: '4 4' }, { type: 'hline', value: -covar, color: C4, dash: '6 4', width: 2 }]
        : [{ type: 'hline', value: -0.02, color: C2, dash: '6 4', width: 1.6 }, { type: 'vline', value: -mes, color: C4, dash: '6 4', width: 2 }];
      draw(L, { width: 400, height: 320, autoFit: false, x: { domain: [-xm, xm], label: 'A bank napi hozama', format: p0 }, y: { domain: [-ym, ym], label: 'A rendszer napi hozama', format: p1 },
        legend: mode === 0 ? [{ label: 'Bank ≤ VaR', color: C2, point: true }, { label: 'Rendszer VaR', color: MUTED }, { label: 'CoVaR', color: C4 }] : [{ label: 'Piac ≤ −2%', color: C2, point: true }, { label: '−MES', color: C4 }],
        series: [{ type: 'points', data: lo, color: MUTED, r: 1.8, ring: false, opacity: 0.35, hover: false }, { type: 'points', data: hi, color: C2, r: 2.6, ring: false, opacity: 0.85, hover: false }].concat(lines) });
      const mx = Math.max(kap * D, (1 - kap) * W * (1 - lrmes), Math.abs(srisk), 1);
      R.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Elvárt tőke: κ·D', kap * D, mx, n1(kap * D))}${pbar('Tőke a válság után: (1−κ)·W·(1−LRMES)', (1 - kap) * W * (1 - lrmes), mx, n1((1 - kap) * W * (1 - lrmes)), false, 'mut')}${pbar(srisk > 0 ? 'SRISK: tőkehiány' : 'SRISK ≤ 0: nincs hiány', Math.abs(srisk), mx, n1(srisk), true, srisk > 0 ? 'neg' : '')}</div>
        <p class="scap">LRMES (6 havi −40%-os piaci esés esetén várható árfolyamesés): <b>${p1(lrmes)}</b>. Tőkeáttétel (D + W)/W: <b>${n1((D + W) / W)}</b>.</p>`;
      f.out.innerHTML = `<span>Bank VaR (95%): <b>${p2(-varI)}</b></span><span>CoVaR: <b>${p2(covar)}</b> (medián: ${p2(covarMed)})</span><span>ΔCoVaR: <b>${p2(dCo)}</b></span><span>MES: <b>${p2(mes)}</b></span><span>SRISK: <b>${n1(srisk)}</b></span>`;
      explain(f.calc, null, [
        ['<b>A rendszer hozama a bank hozamának függvényében</b>: együttes normális eloszlásnál a feltételes eloszlás is normális.', String.raw`X^{\text{rsz}} \mid X^i = x \ \sim\ \mathcal{N}\Big(\rho\frac{\sigma_{\text{rsz}}}{\sigma_i}x,\ \sigma_{\text{rsz}}^2(1-\rho^2)\Big)`],
        ['<b>CoVaR</b>: tegyük a bankot a saját 95%-os VaR-jára (\\(x = -1{,}645\\,\\sigma_i\\)), és vegyük a rendszer feltételes eloszlásának 5%-os kvantilisét.', String.raw`\text{CoVaR} = \sigma_{\text{rsz}}\,z\,\big(\rho + \sqrt{1-\rho^2}\big) = ${F(sm * 100, 2)}\%\cdot 1{,}645\cdot(${F(rho, 2)} + ${F(Math.sqrt(1 - rho * rho), 3)}) = ${F(covar * 100, 2)}\%`],
        ['<b>ΔCoVaR</b>: a különbség a medián állapothoz (\\(x = 0\\)) képest. Ez a bank hozzájárulása a rendszer farokkockázatához; nem függ a bank saját szórásától.', String.raw`\Delta\text{CoVaR} = \rho\,\sigma_{\text{rsz}}\,z = ${F(rho, 2)}\cdot ${F(sm * 100, 2)}\%\cdot 1{,}645 = ${F(dCo * 100, 2)}\%`],
        ['<b>MES</b>: a bank átlagos hozama azokon a napokon, amikor a piac 2%-nál többet esik. Normálisnál \\(\\beta_i\\) szorozva a piac feltételes átlagos esésével.', String.raw`\beta_i = \rho\frac{\sigma_i}{\sigma_{\text{rsz}}} = ${F(beta, 3)}, \quad \mathbb{E}[-r_m \mid r_m \le -2\%] = \sigma_{\text{rsz}}\frac{\varphi(a)}{\Phi(a)} = ${F(tail * 100, 2)}\%, \quad \text{MES} = ${F(mes * 100, 2)}\%`],
        ['<b>SRISK</b>: hosszú távú MES (LRMES), majd a 8%-os tőkeelvárás és a válság utáni tőkeérték különbsége.', String.raw`\text{LRMES} = 1 - e^{-18\cdot ${F(mes, 4)}} = ${F(lrmes, 3)}, \qquad \text{SRISK} = 0{,}08\cdot ${F(D, 0)} - 0{,}92\cdot ${F(W, 0)}\cdot ${F(1 - lrmes, 3)} = ${F(srisk, 1)}`],
        [`Próbáld ki: a ρ = 0 beállításnál a ΔCoVaR nulla, akármilyen kockázatos is a bank önmagában. Növeld az adósságot vagy csökkentsd a piaci tőkeértéket: az SRISK a tőkeáttétellel gyorsan nő, ezért a nagy, erősen tőkeáttételes, a piaccal együtt mozgó bankok kerülnek a lista élére.`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Hálózattípusok és alapfogalmak ----------
  function vizNet(root) {
    const f = frame(root, 'Hálózattípusok és mérőszámaik (30 bank)', 'Balra a hálózat (a csúcs mérete a választott központiság), jobbra a fokszámeloszlás. Egy csúcsra mutatva látod a fokszámát, klaszterezettségét és központiságát. A véletlen hálózatnál a pontok a Poisson-eloszlás szerinti várható darabszámot mutatják.');
    let type = 0, cen = 0, seed = 7;
    modeButtons(f, ['Véletlen (Erdős–Rényi)', 'Kis világ (Watts–Strogatz)', 'Skálafüggetlen (Barabási–Albert)', 'Mag–periféria'], i => { type = i; upd(); });
    modeButtons(f, ['Méret: fokszám', 'Méret: közöttiség', 'Méret: sajátvektor'], i => { cen = i; upd(); });
    const sK = slider(f.ctr, { label: 'Átlagos fokszám (véletlen hálózat)', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const sB = slider(f.ctr, { label: 'Átkötési valószínűség β (gyűrű, k = 4)', min: 0, max: 1, step: 0.01, value: 0.1, format: n2 }, upd);
    const sM = slider(f.ctr, { label: 'Az új csúcs kapcsolatainak száma m', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'Magbankok száma', min: 2, max: 10, step: 1, value: 6, format: n0 }, upd);
    const nb = document.createElement('div'); nb.className = 'controls'; nb.innerHTML = '<button class="btn">Új véletlen minta</button>'; f.ctr.after(nb);
    nb.firstChild.addEventListener('click', () => { seed += 11; upd(); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div class="net"></div><div></div>';
    function upd() {
      [sK, sB, sM, sC].forEach((s, i) => show(s, i === type));
      const n = 30, g = rng(seed + 1000 * type);
      const a = type === 0 ? genER(n, sK.value / (n - 1), g) : type === 1 ? genWS(n, 4, sB.value, g) : type === 2 ? genBA(n, sM.value, g) : genCP(n, sC.value, 0.9, 0.22, 0.015, g);
      const k = degs(a), L = edgeCount(a), cl = clustering(a), ps = pathStats(a), bt = betweenness(a), ev = eigenvector(a);
      const cvals = cl.filter(x => x).map(x => x.c), Cavg = cvals.length ? cvals.reduce((x, y) => x + y, 0) / n : 0, dens = 2 * L / (n * (n - 1)), kbar = 2 * L / n;
      const cm = cen === 0 ? k : cen === 1 ? bt : ev, cmx = Math.max(...cm) || 1;
      const P = layout(a, seed + type, type === 3 ? new Set(Array.from({ length: sC.value }, (_, i) => i)) : null);
      const top = cm.indexOf(Math.max(...cm));
      netSvg(f.plot.children[0], a, P, { aria: 'Hálózat',
        r: i => 4 + 9 * Math.sqrt(cm[i] / cmx), fill: i => (i === top ? C4 : type === 3 && i < sC.value ? C3 : C1),
        title: i => `${i + 1}. bank: fokszám ${k[i]}, klaszterezettség ${cl[i] ? n2(cl[i].c) : '–'}, közöttiség ${n1(bt[i])}, sajátvektor ${n2(ev[i])}`, label: () => '' });
      const kmax = Math.max(...k), cnt = new Array(kmax + 1).fill(0); k.forEach(v => cnt[v]++);
      const ser = cnt.map((c, d) => ({ type: 'segment', from: [d, 0], to: [d, c], color: C1, width: Math.max(4, Math.min(16, 220 / (kmax + 1))) }));
      let ymax = Math.max(...cnt);
      if (type === 0) { const pois = []; let pk = Math.exp(-kbar); for (let d = 0; d <= kmax + 2; d++) { pois.push([d, n * pk]); pk *= kbar / (d + 1); } ymax = Math.max(ymax, ...pois.map(p => p[1])); ser.push({ type: 'points', data: pois, color: C4, r: 3.5, name: 'Poisson' }); }
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-0.6, kmax + (type === 0 ? 2.6 : 0.6)], label: 'Fokszám k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, Math.ceil(ymax * 1.15) + 0.5], label: 'Bankok száma', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') },
        series: ser.concat(cnt.map((c, d) => ({ type: 'points', data: [[d, c]], color: C1, r: 0.1, ring: false }))), tooltip: p => `k = ${n0(p[0])}: ${n1(p[1])} bank` });
      const cr = type === 0 ? sK.value / (n - 1) : dens, lr = kbar > 1 ? Math.log(n) / Math.log(kbar) : NaN;
      f.out.innerHTML = `<span>Élek: <b>${L}</b></span><span>Sűrűség: <b>${n3(dens)}</b></span><span>Átlagos fokszám: <b>${n2(kbar)}</b></span><span>Klaszterezettség: <b>${n3(Cavg)}</b></span><span>Átlagos úthossz: <b>${n2(ps.avg)}</b> (átmérő ${ps.diam})</span><span>Legnagyobb fokszám: <b>${kmax}</b></span>`;
      const ct = cl[top], names = ['fokszámú', 'közöttiségű', 'sajátvektor-központiságú'];
      explain(f.calc, null, [
        ['<b>Sűrűség és átlagos fokszám</b>: az élek száma az összes lehetséges párhoz, illetve csúcsonként kétszer számolva.', String.raw`\text{sűrűség} = \frac{2\cdot ${L}}{30\cdot 29} = ${F(dens, 3)}, \qquad \bar k = \frac{2\cdot ${L}}{30} = ${F(kbar, 2)}`],
        [`<b>A legnagyobb ${names[cen]} bank</b> (sárga, ${top + 1}. bank) klaszterezettsége: a ${ct ? ct.k : k[top]} szomszédja között ${ct ? ct.e : 0} él van.`, ct ? String.raw`C = \frac{2\cdot ${ct.e}}{${ct.k}\cdot ${ct.k - 1}} = ${F(ct.c, 3)}` : null],
        ['<b>Átlagos klaszterezettség</b> (a 0 vagy 1 fokszámú csúcsok 0-val számítanak) és a véletlen hálózat viszonyítási értéke, \\(C_{\\text{vél}} \\approx p\\).', String.raw`\bar C = ${F(Cavg, 3)} \quad\text{vs.}\quad C_{\text{vél}} \approx ${F(cr, 3)}`],
        [`<b>Átlagos úthossz</b> a ${ps.pairs} összekötött párra (az összes ${ps.all} párból), és a véletlen hálózat közelítése, \\(\\ell \\approx \\ln n/\\ln \\bar k\\).`, String.raw`\ell = ${F(ps.avg, 2)} \quad\text{vs.}\quad \frac{\ln 30}{\ln ${F(kbar, 2)}} = ${isFinite(lr) ? F(lr, 2) : '\\infty'}`],
        [type === 1 ? `Próbáld ki: β = 0-nál szabályos gyűrű (klaszterezettség 0,5, hosszú utak). Már β ≈ 0,05–0,1 is rövid utakat ad, miközben a klaszterezettség alig csökken: ez a kis világ.`
          : type === 2 ? `Próbáld ki: a fokszámeloszlás jobbra elnyúlt, néhány hub sok kapcsolattal. A közöttiség szerinti méretnél látszik, hogy a legrövidebb utak nagy része néhány hubon megy át: ezek kiesése szétszabdalja a hálózatot.`
          : type === 3 ? `Próbáld ki: a magbankok (zöld) egymással szinte teljesen összekötöttek, a periféria csak hozzájuk kapcsolódik. A klaszterezettség a nagy fokszámú bankoknál alacsony, mert a perifériás szomszédaik nem kötnek egymással: ez a hierarchikus szerkezet ismertetőjegye.`
          : `Próbáld ki: kis átlagos fokszámnál (1–1,5) a hálózat szétesik, kb. 1 felett megjelenik egy nagy összefüggő komponens (Erdős–Rényi fázisátmenet). A fokszámeloszlás közel Poisson.`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. Mag–periféria kalibráció ----------
  function vizCP(root) {
    const f = frame(root, 'Mag–periféria kalibráció: hibapontok és magsági mutató', 'Balra a szomszédsági mátrix fokszám szerint rendezve (a lila keret a mag). Kék: létező kapcsolat; piros: felesleges periféria–periféria kapcsolat; sárga keret: hiányzó mag–mag kapcsolat. Jobbra a hibapontok száma a magméret függvényében. Alul a folytonos modell magsági mutatói.');
    let mode = 0, seed = 3;
    const sk = slider(f.ctr, { label: 'Magméret k (a fokszám szerinti első k bank)', min: 0, max: 10, step: 1, value: 4, format: n0 }, () => upd(false));
    const sN = slider(f.ctr, { label: 'Zaj: eltérés az ideális mintától', min: 0, max: 0.4, step: 0.01, value: 0.1, format: n2 }, () => upd(true));
    const sT = slider(f.ctr, { label: 'A valódi mag mérete (szimuláció)', min: 3, max: 10, step: 1, value: 6, format: n0 }, () => upd(true));
    modeButtons(f, ['Példa: 10 bank', 'Szimulált bankközi piac: 24 bank'], i => { mode = i; upd(true); });
    const nb = document.createElement('div'); nb.className = 'controls'; nb.innerHTML = '<button class="btn">Optimális magméret</button><button class="btn">Új szimulált minta</button>'; f.ctr.after(nb);
    nb.children[0].addEventListener('click', () => { sk.value = cur.d.best; upd(false); });
    nb.children[1].addEventListener('click', () => { seed += 7; if (mode === 1) upd(true); });
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div class="adj"></div><div></div>';
    const low = document.createElement('div'); low.className = 'plot'; f.plot.after(low);
    let cur = null;
    function build() {
      if (mode === 0) { const a = exNet(); return { a, names: LET.slice(0, 10), truth: null }; }
      const n = 24, nc = sT.value, e = sN.value, g = rng(seed * 31 + Math.round(e * 100) + nc * 1000), b = genCP(n, nc, 1 - e, 0.32, e / 2, g);
      const perm = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = Math.floor(g() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
      const a = empty(n); b.forEach((s, i) => s.forEach(j => link(a, perm[i], perm[j])));
      return { a, names: LET.slice(0, n), truth: new Set(Array.from({ length: nc }, (_, i) => perm[i])) };
    }
    function upd(rebuild) {
      show(sN, mode === 1); show(sT, mode === 1); nb.children[1].style.display = mode === 1 ? '' : 'none';
      if (rebuild || !cur) { const b = build(); b.d = cpDiscrete(b.a); b.c = cpContinuous(b.a); cur = b; const inp = sk.el.querySelector('input'); inp.max = b.a.length; sk.value = b.d.best; }
      const { a, names, truth, d, c } = cur, n = a.length, kk = Math.min(sk.value, n), core = new Set(d.ord.slice(0, kk)), k = degs(a);
      // mátrix
      const cs = 300 / n, off = 22, ord = d.ord; let s = `<svg viewBox="0 0 ${off + 300 + 4} ${off + 300 + 4}" role="img" aria-label="Szomszédsági mátrix">`;
      ord.forEach((v, r) => { s += `<text class="ml" x="${off - 4}" y="${off + r * cs + cs / 2 + 3.5}" text-anchor="end">${names[v]}</text><text class="ml" x="${off + r * cs + cs / 2}" y="${off - 6}" text-anchor="middle">${names[v]}</text>`; });
      let miss = [], extra = [];
      ord.forEach((u, r) => ord.forEach((v, q) => {
        const x = off + q * cs, y = off + r * cs, has = a[u].has(v);
        if (u === v) { s += `<rect class="dg" x="${x + 0.5}" y="${y + 0.5}" width="${cs - 1}" height="${cs - 1}"/>`; return; }
        const cc = r < kk && q < kk, pp = r >= kk && q >= kk;
        if (has) s += `<rect class="${pp ? 'er' : 'on'}" x="${x + 0.5}" y="${y + 0.5}" width="${cs - 1}" height="${cs - 1}"><title>${names[u]}–${names[v]}${pp ? ': felesleges periféria–periféria kapcsolat' : ''}</title></rect>`;
        else if (cc) s += `<rect class="ms" x="${x + 1.5}" y="${y + 1.5}" width="${cs - 3}" height="${cs - 3}"><title>${names[u]}–${names[v]}: hiányzó mag–mag kapcsolat</title></rect>`;
        if (r < q) { if (has && pp) extra.push(names[u] + '–' + names[v]); if (!has && cc) miss.push(names[u] + '–' + names[v]); }
      }));
      if (kk > 0) s += `<rect class="cb" x="${off}" y="${off}" width="${kk * cs}" height="${kk * cs}"/>`;
      f.plot.children[0].innerHTML = s + '</svg>';
      const Zd = d.Z.map((z, i) => [i, z]), zmax = Math.max(...d.Z);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-0.5, n + 0.5], label: 'Magméret k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, zmax * 1.12 + 1], label: 'Hibapontok száma Z', format: n0 },
        legend: [{ label: 'Z(k)', color: C1 }, { label: 'választott k', color: C4 }, { label: 'optimum k*', color: C3, point: true }],
        series: [{ type: 'line', data: Zd, color: C1, width: 2, hover: false }, { type: 'points', data: Zd, color: C1, r: 3 }, { type: 'vline', value: kk, color: C4, dash: '6 4', width: 1.6 }, { type: 'points', data: [[d.best, d.Z[d.best]]], color: C3, r: 6 }],
        tooltip: p => `k = ${n0(p[0])}: ${n0(p[1])} hibapont` });
      const ordc = c.cn.map((v, i) => i).sort((x, y) => c.cn[y] - c.cn[x]);
      low.innerHTML = `<div class="dbars pos" style="width:100%">${ordc.map(i => pbar(`${names[i]}${truth && truth.has(i) ? ' ★' : ''} · k = ${k[i]}`, c.cn[i], 1, n2(c.cn[i]), false, core.has(i) ? '' : 'mut')).join('')}</div><p class="scap">A sávok a [0, 1] intervallumra korlátozott magsági mutatót mutatják; színes sáv: a diszkrét modell magjában van a választott k mellett, szürke: periféria. A betű a bank, k a fokszáma${truth ? '; ★: a szimuláció valódi magjában van' : ''}.</p>`;
      const rc = corr(k, c.c), Zk = d.Z[kk];
      let hit = ''; if (truth) { const fc = new Set(d.ord.slice(0, d.best)); let ok = 0; truth.forEach(v => { if (fc.has(v)) ok++; }); hit = `<span>A valódi magból megtalálva: <b>${ok}/${truth.size}</b></span>`; }
      f.out.innerHTML = `<span>Hibapontok k = ${kk} mellett: <b>${Zk}</b></span><span>Optimum: <b>k* = ${d.best}</b>, Z = ${d.Z[d.best]}</span><span>Mag: <b>${d.ord.slice(0, kk).map(i => names[i]).join(', ') || '–'}</b></span>${hit}<span>Fokszám–magság korreláció: <b>${n2(rc)}</b></span>`;
      const show8 = Math.min(n, Math.max(4, Math.min(6, d.best + 2))), kseq = d.ord.slice(0, show8).map(i => k[i]);
      explain(f.calc, null, [
        ['<b>Kiinduló hibaszám</b>: ha minden bank perifériás, minden létező él hibapont (periféria–periféria kapcsolat).', String.raw`Z_0 = \frac{1}{2}\sum_i k_i = \frac{${k.reduce((x, y) => x + y, 0)}}{2} = ${d.Z[0]}`],
        [`<b>Rekurzió</b> a fokszám szerint csökkenő sorrendben, az optimum környékéig (az első ${show8} bank fokszáma: ${kseq.join(', ')}). Ha a következő bank fokszáma nagyobb, mint a magban már lévők száma, a hiba csökken.`, (() => { const it = d.Z.slice(1, show8 + 1).map((z, i) => String.raw`Z_{${i + 1}} = ${d.Z[i]} + ${i} - ${kseq[i]} = ${z}`), rows = []; for (let q = 0; q < it.length; q += 3) rows.push(it.slice(q, q + 3).join(',\\quad ')); return String.raw`\begin{gathered}${rows.join(',\\\\[3pt] ')}${show8 < n ? ',\\ \\dots' : ''}\end{gathered}`; })()],
        [`<b>A választott k = ${kk} hibapontjai</b>: ${miss.length} hiányzó mag–mag kapcsolat${miss.length ? ' (' + miss.slice(0, 8).join(', ') + (miss.length > 8 ? ', …' : '') + ')' : ''} és ${extra.length} felesleges periféria–periféria kapcsolat${extra.length ? ' (' + extra.slice(0, 8).join(', ') + (extra.length > 8 ? ', …' : '') + ')' : ''}.`, String.raw`Z_{${kk}} = ${miss.length} + ${extra.length} = ${Zk}`],
        ['<b>Folytonos modell</b>: a magsági mutatót iteratívan becsüljük, minden bankra a többiek rögzítésével (a négyzetes hiba deriváltja nulla), az eredményt 0 és 1 közé vágva.', String.raw`c_i = \frac{\sum_{j\neq i} A_{ij}c_j}{\sum_{j\neq i}c_j^2} \to [0, 1]: \quad ${ordc.slice(0, 3).map(i => String.raw`c_{\text{${names[i]}}} = ${F(c.c[i], 3)}`).join(',\\ ')}, \qquad \sum_{i\neq j}(A_{ij} - c_ic_j)^2 = ${F(c.sse, 2)}`],
        [mode === 0 ? `Próbáld ki: a k = 5 választásnál H is a magba kerül; ekkor a H–I él már nem hiba, de a magban 3 hiányzó kapcsolat lesz (H–A, H–B mellett a C–D), így Z = 3. Figyeld meg: D magsága nagyobb, mint C-é, pedig a fokszámuk azonos, mert D perifériás partnerei (H, I) maguk is magasabb magságúak.`
          : `Próbáld ki: kis zajnál a kalibráció pontosan megtalálja a valódi magot. Növeld a zajt 0,3 fölé: a hibapontok görbéje laposabb lesz, az optimum bizonytalanná válik, a magsági mutató viszont fokozatosan változik, és továbbra is jól rangsorolja a bankokat.`, null],
      ]);
    }
    upd(true);
  }

  // ---------- 7. Fertőzés-szimuláció ----------
  function vizCont(root) {
    const f = frame(root, 'Csődhullám a bankközi hálózatban (Furfine-típusú szimuláció, 25 bank)', 'Minden bank eszközállománya 100, ebből a θ hányad bankközi hitel, egyenlően elosztva a partnerei között. A kiinduló csőd (piros) után a hitelezők elveszítik a kitettségük LGD-részét; aki a tőkéjénél többet veszít, a következő körben elbukik (a szám a kör sorszáma). Jobbra: mekkora hullámot indít az egyes bankok csődje, a fokszámuk szerint.');
    let type = 1;
    modeButtons(f, ['Véletlen hálózat', 'Skálafüggetlen hálózat', 'Mag–periféria hálózat'], i => { type = i; upd(); }, 1);
    const sS = slider(f.ctr, { label: 'Az első csődbe menő bank (fokszám szerinti sorszám)', min: 1, max: 25, step: 1, value: 1, format: n0 }, upd);
    const sE = slider(f.ctr, { label: 'Tőke E (az eszközök %-a)', min: 1, max: 12, step: 0.5, value: 4, format: v => n1(v) + '%' }, upd);
    const sT = slider(f.ctr, { label: 'Bankközi eszközök aránya θ', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sL = slider(f.ctr, { label: 'Veszteségráta LGD', min: 0.1, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    f.plot.className = 'plot twin'; f.plot.innerHTML = '<div class="net"></div><div></div>';
    const NETS = [0, 1, 2].map(t => { const g = rng(2024 + t), a = t === 0 ? genER(25, 4 / 24, g) : t === 1 ? genBA(25, 2, g) : genCP(25, 5, 1, 0.3, 0.01, g); return { a, P: layout(a, 50 + t, t === 2 ? new Set([0, 1, 2, 3, 4]) : null) }; });
    function cascade(a, start, E, th, lgd) {
      const n = a.length, k = degs(a), rnd = new Array(n).fill(-1), loss = new Array(n).fill(0); rnd[start] = 0; let r = 0, front = [start];
      while (front.length) { const nx = [];
        front.forEach(j => a[j].forEach(i => { if (rnd[i] < 0) loss[i] += lgd * th * 100 / k[i]; }));
        for (let i = 0; i < n; i++) if (rnd[i] < 0 && loss[i] > E + 1e-12) { rnd[i] = r + 1; nx.push(i); }
        front = nx; r++; }
      return { rnd, loss, rounds: Math.max(...rnd) };
    }
    function upd() {
      const { a, P } = NETS[type], n = a.length, k = degs(a), ord = k.map((v, i) => i).sort((x, y) => k[y] - k[x] || x - y);
      const start = ord[sS.value - 1], E = sE.value, th = sT.value, lgd = sL.value, res = cascade(a, start, E, th, lgd), failed = res.rnd.filter(r => r >= 0).length;
      netSvg(f.plot.children[0], a, P, { aria: 'Csődhullám',
        r: i => 6 + 1.1 * Math.sqrt(k[i]) * 2, fill: i => (res.rnd[i] === 0 ? C2 : res.rnd[i] > 0 ? C4 : 'var(--surface-2)'), stroke: i => (res.rnd[i] < 0 ? C1 : null),
        hot: (i, j) => (res.rnd[i] >= 0 && res.rnd[j] >= 0), label: i => (res.rnd[i] >= 0 ? String(res.rnd[i]) : ''),
        title: i => `${i + 1}. bank: fokszám ${k[i]}, partnerenkénti kitettség ${n1(th * 100 / k[i])}, veszteség ${n1(res.loss[i])}, tőke ${n1(E)}${res.rnd[i] >= 0 ? ', csőd a(z) ' + res.rnd[i] + '. körben' : ''}` });
      const all = ord.map(i => [k[i], cascade(a, i, E, th, lgd).rnd.filter(r => r >= 0).length / n]);
      const kmax = Math.max(...k);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [0, kmax + 1], label: 'A kiinduló bank fokszáma', format: n0 }, y: { domain: [0, 1.08], label: 'Csődbe ment bankok aránya', format: p0 },
        legend: [{ label: 'egy-egy bank csődje', color: C1, point: true }, { label: 'a választott bank', color: C2, point: true }],
        series: [{ type: 'points', data: all, color: C1, r: 4, opacity: 0.8 }, { type: 'points', data: [[k[start], failed / n]], color: C2, r: 7 }], tooltip: p => `fokszám ${n0(p[0])}: ${p0(p[1])}` });
      const avg = all.reduce((s, p) => s + p[1], 0) / n, thr = E / (lgd * th * 100);
      f.out.innerHTML = `<span>Csődbe ment: <b>${failed} / ${n}</b> bank</span><span>Körök: <b>${res.rounds}</b></span><span>Átlagos hullám (bármely bank): <b>${p0(avg)}</b></span><span>Bukási küszöb: a partnerek <b>${p0(thr)}</b>-ánál több csődje</span>`;
      const vulnK = Math.floor(1 / thr - 1e-9);
      explain(f.calc, null, [
        [`<b>Kitettség partnerenként</b>: a kiinduló bank (a rajzon a ${start + 1}., fokszáma ${k[start]}) minden partnere a saját bankközi eszközeinek \\(1/k_i\\) részét adta neki.`, String.raw`X_{i,\text{partner}} = \frac{\theta\cdot 100}{k_i} = \frac{${F(th * 100, 0)}}{k_i}`],
        ['<b>Bukási feltétel</b>: az \\(i\\) bank akkor megy csődbe, ha a csődbe ment partnerei (\\(f_i\\)) miatti veszteség meghaladja a tőkéjét.', String.raw`f_i\cdot\frac{\text{LGD}\cdot\theta\cdot 100}{k_i} > E \iff \frac{f_i}{k_i} > \frac{${F(E, 1)}}{${F(lgd, 2)}\cdot ${F(th * 100, 0)}} = ${F(thr, 3)}`],
        [vulnK >= 1 ? `<b>Sérülékeny bankok</b>: akinek legfeljebb ${vulnK} partnere van, annak egyetlen partner csődje is végzetes (\\(1/k_i > ${F(thr, 3)}\\)). Ezek továbbviszik a hullámot.` : `<b>Nincs sérülékeny bank</b>: még az egyetlen partnerrel rendelkező bank is túléli egy partner csődjét, mert \\(1 \\le ${F(thr, 3)}\\cdot k_i\\).`, null],
        [`<b>Eredmény</b>: ${res.rounds} kör alatt ${failed} bank ment csődbe. Körönként: ${Array.from({ length: res.rounds + 1 }, (_, r) => `${r}. kör: ${res.rnd.filter(x => x === r).length}`).join('; ')}.`, null],
        ['Próbáld ki: a skálafüggetlen hálózatban állítsd az első csődöt a legnagyobb fokszámú bankra (1.), majd egy kicsire (20–25.). Utána növeld a tőkét 4%-ról 6%-ra: a hullám egy küszöbnél hirtelen omlik össze, nem fokozatosan (robusztus, mégis törékeny). A mag–periféria hálózatban egy magbank csődje szinte az egész perifériát magával rántja.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. G-SIB-pontszám és pufferek ----------
  function vizBuf(root) {
    const f = frame(root, 'G-SIB-pontszám és a kombinált pufferkövetelmény', 'Egy képzeletbeli bank részesedése a bázeli minta összegéből kategóriánként (%). A pontszám bázispontban; a kosár határozza meg a G-SIB puffert. Alul a teljes CET1-követelmény a kockázattal súlyozott eszközök %-ában.');
    const cats = [['Méret', 2.4], ['Összekapcsoltság', 3.0], ['Helyettesíthetőség', 2.0], ['Komplexitás', 3.4], ['Határon átnyúló tev.', 3.0]];
    const ss = cats.map(([l, v]) => slider(f.ctr, { label: `${l}: részesedés a mintából`, min: 0, max: 9, step: 0.1, value: v, format: x => n1(x) + '%' }, upd));
    const sO = slider(f.ctr, { label: 'O-SII puffer (nemzeti hatóság)', min: 0, max: 3, step: 0.25, value: 1, format: x => n2(x) + '%' }, upd);
    const sG = slider(f.ctr, { label: 'Hitel/GDP rés (százalékpont)', min: -10, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const sY = slider(f.ctr, { label: 'Rendszerkockázati puffer', min: 0, max: 5, step: 0.5, value: 0, format: x => n1(x) + '%' }, upd);
    const low = document.createElement('div'); low.className = 'plot'; f.plot.after(low);
    const B = [[130, 1], [230, 1.5], [330, 2], [430, 2.5], [530, 3.5], [630, 4.5]];
    function upd() {
      const sc = ss.map((s, i) => 100 * (i === 2 ? Math.min(s.value, 5) : s.value)), score = sc.reduce((x, y) => x + 0.2 * y, 0);
      let bk = -1; B.forEach(([t], i) => { if (score >= t) bk = i; }); const gsib = bk >= 0 ? B[Math.min(bk, 4)][1] + (bk > 4 ? 1 : 0) : 0;
      const gap = sG.value, ccyb = gap <= 2 ? 0 : gap >= 10 ? 2.5 : (gap - 2) / 8 * 2.5, osii = sO.value, syrb = sY.value, sys = Math.max(gsib, osii), tot = 4.5 + 2.5 + ccyb + sys + syrb;
      const segs = [['nem G-SIB', 0, 130], ['1. kosár · 1%', 130, 230], ['2. · 1,5%', 230, 330], ['3. · 2%', 330, 430], ['4. · 2,5%', 430, 530], ['5. · 3,5%', 530, 630]];
      f.plot.innerHTML = `<div class="gscale">${segs.map(([t, a, b], i) => `<span class="${i === bk + 1 ? 'on' : ''}" style="flex:${b - a}">${t}</span>`).join('')}<b style="left:${Math.min(99, score / 630 * 100).toFixed(1)}%">${n0(score)} bp</b></div>
        <p class="scap">Kategóriapontszámok (bázispont):</p><div class="dbars pos" style="width:100%">${cats.map(([l], i) => pbar(l + ' (20%)', sc[i], 900, n0(sc[i]) + ' bp' + (i === 2 && ss[2].value > 5 ? ' (plafon)' : ''), false, '')).join('')}</div>`;
      const mx = 14;
      low.innerHTML = `<p class="scap">CET1-követelmény a kockázattal súlyozott eszközök %-ában:</p><div class="dbars pos" style="width:100%">${pbar('CET1 minimum', 4.5, mx, '4,50%', false, 'mut')}${pbar('Tőkefenntartási puffer', 2.5, mx, '2,50%')}${pbar('Anticiklikus puffer', ccyb, mx, n2(ccyb) + '%')}${pbar(`max(G-SII ${n1(gsib)}%; O-SII ${n2(osii)}%)`, sys, mx, n2(sys) + '%')}${pbar('Rendszerkockázati puffer', syrb, mx, n2(syrb) + '%')}${pbar('Összes CET1-követelmény', tot, mx, n2(tot) + '%', true, 'neg')}</div><p class="scap">A 2. pilléres többletkövetelmény (P2R) és a felügyeleti elvárás (P2G) ehhez jön még hozzá; a tőkeáttételi mutató 3%-os minimumához a G-SIB-ek a G-SIB puffer felét adják többletként (itt: ${n2(3 + gsib / 2)}%).</p>`;
      f.out.innerHTML = `<span>Pontszám: <b>${n0(score)} bp</b></span><span>${bk >= 0 ? `G-SIB, <b>${bk + 1}. kosár</b>` : '<b>Nem G-SIB</b> (130 bp alatt)'}</span><span>G-SIB puffer: <b>${n1(gsib)}%</b></span><span>Anticiklikus: <b>${n2(ccyb)}%</b></span><span>Összes CET1: <b>${n2(tot)}%</b></span>`;
      explain(f.calc, null, [
        ['<b>Kategóriapontszám</b>: a bank részesedése a minta összegéből, bázispontban (1% = 100 bp). A helyettesíthetőség legfeljebb 500 bp-ot adhat.', String.raw`${cats.map(([l], i) => String.raw`\text{${l.split(' ')[0]}: } ${F(sc[i], 0)}`).join(',\\quad ')}\ \text{(bp)}`],
        ['<b>Összpontszám</b>: az öt kategória egyenlő, 20%-os súllyal.', String.raw`0{,}2\cdot(${sc.map(v => F(v, 0)).join(' + ')}) = ${F(score, 0)}\ \text{bp}`],
        [`<b>Kosár</b>: ${bk >= 0 ? `${F(score, 0)} bp a ${B[bk][0]}–${B[bk][0] + 99} bp sávba esik, ez a ${bk + 1}. kosár, ${n1(gsib)}% többlet CET1.` : 'a pontszám 130 bp alatt van, a bank nem globálisan rendszerszintű.'}`, null],
        ['<b>Anticiklikus puffer</b> a bázeli viszonyítással: a hitel/GDP rés 2 és 10 százalékpont között lineárisan 0-ról 2,5%-ra nő.', String.raw`\text{CCyB} = ${gap <= 2 ? String.raw`0\ (\text{rés} \le 2)` : gap >= 10 ? String.raw`2{,}5\%\ (\text{rés} \ge 10)` : String.raw`\frac{${F(gap, 1)} - 2}{8}\cdot 2{,}5\% = ${F(ccyb, 3)}\%`}`],
        ['<b>Kombinált követelmény</b>: a G-SII és az O-SII puffer közül a nagyobb, a rendszerkockázati puffer hozzáadódik.', String.raw`4{,}5\% + 2{,}5\% + ${F(ccyb, 2)}\% + \max(${F(gsib, 1)}\%;\ ${F(osii, 2)}\%) + ${F(syrb, 1)}\% = ${F(tot, 2)}\%`],
        ['Próbáld ki: növeld a méretet és a komplexitást, amíg a bank átlépi a 330 bp-ot. Figyeld meg, hogy a helyettesíthetőség 5% fölött már nem növeli a pontszámot (plafon), és hogy egy magas O-SII puffer mellett a G-SIB-kosár emelkedése csak akkor számít, ha meghaladja azt.', null],
      ]);
    }
    upd();
  }

  KT.topics['pkk/t14'] = {
    glossary: {
      defs: {
        A: ['Szomszédsági mátrix (A)', 'A_ij = 1, ha az i és j bank között van kapcsolat (kitettség), különben 0.'], k: ['Fokszám (k_i)', 'Az i bank kapcsolatainak (partnereinek) száma.'],
        kbar: ['Átlagos fokszám', 'k̄ = 2L/n.'], L: ['Élek száma (L)', 'A hálózat kapcsolatainak száma.'], Li: ['L_i', 'Az i bank szomszédai közötti élek száma.'], n: ['n', 'A csúcsok (bankok) száma.'],
        C: ['Klaszterezettség (C_i)', 'A szomszédok közti létező kapcsolatok aránya a lehetségeshez: 2L_i/(k_i(k_i − 1)).'], d: ['d_ij', 'A legrövidebb út hossza i és j között.'], ell: ['ℓ', 'Átlagos legrövidebb úthossz.'],
        Z: ['Hibapontok száma (Z_i)', 'Az eltérések száma az ideális mag–periféria mintától, ha a fokszám szerinti első i bank van a magban.'],
        c: ['Magsági mutató (c_i)', 'A folytonos mag–periféria modellben: A_ij ≈ c_i·c_j; minél nagyobb, annál inkább mag a bank.'], u: ['u_i', 'Hitelnyújtási (kimenő) magság irányított hálózatban.'], v: ['v_j', 'Hitelfelvételi (bejövő) magság irányított hálózatban.'],
        dl: ['δ_ij', 'Az ideális mag–periféria minta eleme: mag–mag 1, periféria–periféria 0, egyébként szabad.'], sg: ['σ_st', 'Az s és t közötti legrövidebb utak száma; σ_st(i): ezek közül az i-n áthaladók.'], x: ['x_i', 'Sajátvektor-központiság.'],
        rho: ['ρ', 'A bank és a rendszer hozamának korrelációja.'], sig: ['σ', 'Napi hozamszórás (σ_i: bank, σ_rsz: rendszer).'], CoVaR: ['CoVaR', 'A rendszer VaR-ja, feltéve hogy a bank a saját VaR-ján van.'], dCoVaR: ['ΔCoVaR', 'A CoVaR növekedése a medián állapothoz képest: a bank hozzájárulása a rendszerkockázathoz.'],
        VaR: ['VaR', 'Kockáztatott érték: adott valószínűséggel nem lépi túl a veszteség.'], MES: ['MES', 'Határ-ES: a bank átlagos vesztesége a piac rossz napjain.'], LRMES: ['LRMES', 'Hosszú távú MES: a bank várható árfolyamesése egy 6 havi, 40%-os piaci esésben; ≈ 1 − e^(−18·MES).'],
        SRISK: ['SRISK', 'Várható tőkehiány súlyos piaci esés után: κD − (1−κ)W(1−LRMES).'], D: ['D', 'A bank adóssága (könyv szerinti kötelezettségei).'], W: ['W', 'A bank piaci tőkeértéke (kapitalizáció).'], kap: ['κ', 'Prudenciális tőkeelvárás az SRISK-ben (8%; a szakirodalomban k).'],
        z: ['z_q', 'A standard normális eloszlás kvantilise (95%-on 1,645).'], beta: ['β_i', 'A bank bétája a rendszerhez: ρσ_i/σ_rsz.'], X: ['X', 'Hozam vagy kitettség; X_ij: i kitettsége j felé.'], r: ['r', 'Napi hozam (r_i: bank, r_m: piac).'],
        CR: ['CR_m', 'Koncentrációs arányszám: a legnagyobb m szereplő együttes piaci részesedése.'], HHI: ['HHI', 'Herfindahl–Hirschman-index: a piaci részesedések négyzetösszege.'], s: ['s_i', 'Az i bank piaci részesedése; s_(i): a részesedések csökkenő sorrendben.'], LGD: ['LGD', 'Nemteljesítéskori veszteségráta: a kitettség el nem térülő része.'], th: ['θ', 'A bankközi eszközök aránya a teljes eszközállományban.'], E: ['E_i', 'A bank tőkéje (ugyanabban az egységben, mint az eszközök).'], f: ['f_i', 'Az i bank csődbe ment partnereinek száma.'],
        p: ['p_i', 'Eisenberg–Noe: az i bank tényleges kifizetése; p̄_i: összes kötelezettsége.'], Pi: ['Π_ji', 'A j bank kötelezettségeinek az i bankra jutó hányada.'], e: ['e_i', 'A bank külső (nem bankközi) eszközei.'], Ex: ['𝔼', 'Várható érték.'], Nf: ['φ, Φ', 'A standard normális sűrűség- és eloszlásfüggvény.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])A_\{ij\}`, 'A'], [String.raw`(?<![A-Za-z\\{_])k_(?:i|1|\{i-1\})(?![A-Za-z_])`, 'k'], [String.raw`\\bar k`, 'kbar'], [String.raw`(?<![A-Za-z\\{_])L_i(?![A-Za-z_])`, 'Li'], [String.raw`(?<![A-Za-z\\{_])L(?![A-Za-z_\\])`, 'L'],
        [String.raw`(?<![A-Za-z\\{_])C(?:_i|_\{\\text\{vél\}\}|\(k\))?(?![A-Za-z_])|\\bar C`, 'C'], [String.raw`d_\{ij\}`, 'd'], [String.raw`\\ell`, 'ell'], [String.raw`(?<![A-Za-z\\{_])Z_(?:\{(?:[^{}]|\{[^{}]*\})*\}|[0-9i])`, 'Z'],
        [String.raw`(?<![A-Za-z\\{_])c_(?:i|j|\{\\text\{[A-Z]\}\})(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{_])u_i(?![A-Za-z_])`, 'u'], [String.raw`(?<![A-Za-z\\{_])v_j(?![A-Za-z_])`, 'v'], [String.raw`\\delta_\{ij\}`, 'dl'], [String.raw`\\sigma_\{st\}(?:\(i\))?`, 'sg'],
        [String.raw`\\rho`, 'rho'], [String.raw`\\sigma(?:_i|_\{\\text\{rsz\}\})?`, 'sig'], [String.raw`\\Delta\\text\{CoVaR\}`, 'dCoVaR'], [String.raw`\\text\{CoVaR\}(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?(?:_q)?`, 'CoVaR'], [String.raw`\\text\{VaR\}(?:\^i)?(?:_q)?`, 'VaR'],
        [String.raw`\\text\{LRMES\}(?:_i)?`, 'LRMES'], [String.raw`\\text\{MES\}(?:_i)?`, 'MES'], [String.raw`\\text\{SRISK\}(?:_i)?`, 'SRISK'], [String.raw`(?<![A-Za-z\\{_])D_i(?![A-Za-z_])`, 'D'], [String.raw`(?<![A-Za-z\\{_])W(?:_i)?(?![A-Za-z_])`, 'W'], [String.raw`\\kappa`, 'kap'],
        [String.raw`z_(?:q|\{0\{,\}95\})`, 'z'], [String.raw`\\beta_i`, 'beta'], [String.raw`X\^\{\\text\{rsz\}\}|X\^i|X_\{ij\}`, 'X'], [String.raw`(?<![A-Za-z\\{_])r_(?:i|m)(?![A-Za-z_])`, 'r'],
        [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{CR\}_m`, 'CR'], [String.raw`\\text\{HHI\}`, 'HHI'], [String.raw`s_\{\(i\)\}|(?<![A-Za-z\\{_])s_i(?![A-Za-z_])`, 's'], [String.raw`\\theta`, 'th'], [String.raw`(?<![A-Za-z\\{_])E_i(?![A-Za-z_])`, 'E'], [String.raw`(?<![A-Za-z\\{_])f_i(?![A-Za-z_])`, 'f'],
        [String.raw`\\bar p_i|(?<![A-Za-z\\{_])p_(?:i|j)(?![A-Za-z_])`, 'p'], [String.raw`\\Pi_\{ji\}`, 'Pi'], [String.raw`(?<![A-Za-z\\{_])e_i(?![A-Za-z_])`, 'e'], [String.raw`\\mathbb\{E\}`, 'Ex'], [String.raw`\\varphi|\\Phi`, 'Nf'],
      ],
      terms: [
        ['rendszerkockázat', 'Rendszerkockázat', 'A pénzügyi rendszer egészének vagy egy részének működési zavara, amely súlyosan visszahat a reálgazdaságra.'], ['fertőzés', 'Fertőzés', 'Egy intézmény bajának továbbterjedése másokra, közvetlenül vagy közvetetten.'],
        ['mag–periféria', 'Mag–periféria szerkezet', 'Sűrűn összekapcsolt mag és egymással alig, a maggal igen kapcsolódó periféria.'], ['magsági mutató', 'Magsági mutató', 'A folytonos mag–periféria modell becsült paramétere: A_ij ≈ c_i·c_j.'],
        ['klaszterezettség', 'Klaszterezettség', 'A szomszédok egymás közti kapcsolatainak aránya.'], ['sűrűség', 'Sűrűség', 'A létező kapcsolatok aránya az összes lehetségeshez.'], ['fokszám', 'Fokszám', 'Egy csúcs kapcsolatainak száma.'],
        ['közöttiség', 'Közöttiség (betweenness)', 'A legrövidebb utak mekkora része halad át a csúcson.'], ['sajátvektor-központiság', 'Sajátvektor-központiság', 'Fontos, akinek fontos szomszédai vannak: x = λ⁻¹Ax.'],
        ['skálafüggetlen', 'Skálafüggetlen hálózat', 'Hatványeloszlású fokszám, preferenciális kapcsolódás, hubok (Barabási–Albert).'], ['kis világ', 'Kis világ hálózat', 'Rövid utak és magas klaszterezettség (Watts–Strogatz).'],
        ['véletlen hálózat', 'Véletlen hálózat', 'Független, azonos valószínűségű élek; Poisson-fokszám (Erdős–Rényi).'], ['hierarchikus', 'Hierarchikus hálózat', 'A klaszterezettség a fokszámmal csökken: C(k) ~ 1/k.'],
        ['G-SIB', 'G-SIB', 'Globálisan rendszerszinten jelentős bank; az FSB évente közzétett listája.'], ['O-SII', 'O-SII', 'Egyéb (hazai) rendszerszinten jelentős intézmény; a nemzeti hatóság jelöli ki.'], ['SIFI', 'SIFI', 'Rendszerszinten jelentős pénzügyi intézmény.'],
        ['anticiklikus', 'Anticiklikus tőkepuffer', 'Hitelboomban felépített, válságban felszabadított tőkepuffer (0–2,5%).'], ['rendszerkockázati puffer', 'Rendszerkockázati puffer', 'Strukturális, nem ciklikus rendszerkockázatokra előírt tőkepuffer.'],
        ['makroprudenciális', 'Makroprudenciális szabályozás', 'A pénzügyi rendszer egészének stabilitását célzó szabályozás.'], ['kényszereladás', 'Kényszereladás', 'Tőke- vagy likviditáshiány miatti eszközeladás, amely lenyomja az árakat.'],
        ['partnerlimit', 'Partnerlimit', 'Az egy partnerrel szemben vállalható legnagyobb (fedezetlen) kitettség.'], ['TLAC', 'TLAC', 'Teljes veszteségviselő képesség: szanáláskor leírható forrás (G-SIB-eknek RWA 18%-a).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.deals(c, DEALS);
      vizCoVaR(c.querySelector('#viz-covar')); vizNet(c.querySelector('#viz-net')); vizCP(c.querySelector('#viz-cp')); vizCont(c.querySelector('#viz-cont')); vizBuf(c.querySelector('#viz-buf'));
      wireJumps(c);
    },
  };
})();
