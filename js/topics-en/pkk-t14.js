/* English version of js/topics/pkk-t14.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex, normCdf, normPdf, normInv, rng, normal } = KTPlot.enc;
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
    let s = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${opt.aria || 'Network'}">`;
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
      { name: 'Bank A (lender)', sub: 'has surplus liquidity', flows: [{ t: 0, v: -40, text: 'HUF −1,000,000,000', color: 'c2' }, { t: 1, v: 40, text: 'HUF +1,000,180,556', color: 'c1' }] },
      { name: 'Bank B (borrower)', sub: 'needs liquidity', flows: [{ t: 0, v: 40, text: 'HUF +1,000,000,000', color: 'c1' }, { t: 1, v: -40, text: 'HUF −1,000,180,556', color: 'c2' }] }],
      ticks: ['T (trade and settlement date)', 'T + 1 business day'],
      caption: 'An overnight unsecured interbank loan in forints: bank A gives 1 billion forints to bank B today and gets it back tomorrow with interest at 6.5% a year. In the forint money market interest is calculated with the actual/360 day count: 1,000,000,000 · 0.065 · 1/360 = 180,556 forints. There is no collateral: if B does not pay the next day, A can lose the whole amount. This is why A deals only with counterparties for which it has set a counterparty limit, and why a loss of confidence spreads so fast in the interbank market.' },
    tier: { w: 900, h: 315, aria: 'Core–periphery (tiered) interbank market',
      nodes: { P1: party(120, 60, 'Small bank 1', 'surplus liquidity', 'mkt', 170), P2: party(120, 230, 'Small bank 2', 'surplus liquidity', 'mkt', 170),
        K1: party(450, 60, 'Magbank 1', 'money centre', 'bank', 180), K2: party(450, 230, 'Magbank 2', 'money centre', 'bank', 180),
        P3: party(780, 60, 'Small bank 3', 'needs funding', 'mkt', 170), P4: party(780, 230, 'Small bank 4', 'needs funding', 'mkt', 170) },
      edges: [{ from: 'P1', to: 'K1', label: 'placement', color: 'c1' }, { from: 'P2', to: 'K2', label: 'placement', color: 'c1' }, { from: 'P2', to: 'K1', color: 'c1', dash: '5 4' },
        { from: 'K1', to: 'P3', label: 'loan', color: 'c3' }, { from: 'K2', to: 'P4', label: 'loan', color: 'c3' }, { from: 'K2', to: 'P3', color: 'c3', dash: '5 4' },
        { from: 'K1', to: 'K2', label: 'mutual deals', color: 'c4', both: true }],
      notes: [{ x: 450, y: 298, text: 'the banks of the periphery do not deal with each other' }],
      caption: 'The tiered interbank market of Craig and von Peter. The core banks trade densely with each other and intermediate towards the periphery: small banks with surplus liquidity place their money with them, and small banks in need of funding borrow from them. The banks of the periphery do not deal with each other. The arrows show the path of the money (lender → borrower). If a core bank gets into trouble, this reaches many peripheral banks at once.' },
    leh: { w: 900, h: 330, aria: 'The channels through which the Lehman default spread',
      nodes: { L: party(450, 45, 'Lehman Brothers', 'default: 15 September 2008', 'me', 240), R: party(150, 160, 'Reserve Primary Fund', 'money market fund', 'mkt', 210),
        I: party(150, 280, 'Investors', 'mass redemptions', 'mkt', 190), CP: party(450, 280, 'Commercial paper market', 'freezes', 'mkt', 260),
        D: party(750, 160, 'Derivative counterparties', 'swaps, CDSs', 'bank', 200), A: party(750, 280, 'AIG', 'CDS seller, state rescue', 'bank', 190) },
      edges: [{ from: 'L', to: 'R', label: 'write-off of Lehman paper', color: 'c2', at: 0.4 }, { from: 'R', to: 'I', label: 'NAV 0.97 $', color: 'c2' }, { from: 'I', to: 'CP', label: 'withdrawal', color: 'c4' },
        { from: 'L', to: 'D', label: 'collateral gets stuck', color: 'c2', at: 0.4 }, { from: 'D', to: 'A', label: 'CDS payment, additional margin', color: 'c4' }, { from: 'L', to: 'CP', color: 'muted', dash: '4 4' }],
      caption: 'The Lehman default was systemic not because of its size but because of its connections. The Reserve Primary Fund, a money market fund, had to write off its Lehman paper, which took the value of its shares below 1 dollar (it “broke the buck”); investors then fled money market funds en masse, and the short-term funding market of companies froze. The positions and collateral of the derivative counterparties got stuck in the bankruptcy proceedings; AIG received a state rescue because of its CDS obligations. The question in Júlia Király\'s lecture: “If there had been network analysis before Lehman…”' },
    fire: { w: 900, h: 290, aria: 'Fire sales as indirect contagion',
      nodes: { B1: party(130, 100, '1. bank', 'loss, capital shortfall', 'bank', 180), M: party(450, 100, 'Asset market', 'price collapse', 'mkt', 170),
        B2: party(770, 100, '2. bank', 'the same assets', 'bank', 190), B3: party(450, 240, '3. bank', 'the same assets', 'bank', 190) },
      edges: [{ from: 'B1', to: 'M', label: 'fire sale', color: 'c2' }, { from: 'M', to: 'B2', label: 'loss', color: 'c4', lane: -1 }, { from: 'B2', to: 'M', label: 'further sales', color: 'c2', lane: -1, dash: '5 4' },
        { from: 'M', to: 'B3', label: 'loss (marking to market)', color: 'c4' }],
      caption: 'Indirect contagion through common asset holdings: the bank in trouble sells assets to reduce its leverage, this pushes prices down, and banks that hold similar assets but have no contractual relationship with it also record a loss (marking to market). If this forces them to sell as well, the spiral continues. The network of direct exposures does not show this channel.' },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Financial Risk Management · Topic 14</p>
  <h1>Systemic risk, networks and the core–periphery model</h1>
  <p class="hero-lead">The default of one bank is in itself the trouble of the bank's owners and creditors. We speak of systemic risk when the trouble spreads and the financial system as a whole cannot perform its task. This topic presents what systemic risk is and how it can be measured, teaches the basic concepts of network theory, goes through the core–periphery model of interbank markets in detail, with its calibration and the coreness measure, and finally shows how all this appears in the Basel III regulation.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{Z_i = Z_{i-1} + (i-1) - k_i}, \qquad \htmlClass{c-prem}{\sum_{i\neq j}\big(A_{ij} - c_i\,c_j\big)^2 \to \min_{c}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>discrete model: error points if the $i$-th bank also joins the core</span><span><i class="c-prem-bg"></i>continuous model: the coreness measure $c_i$</span></div>
  </div>
  <ol class="story">
    <li><a href="#t14-def"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><circle cx="20" cy="32" r="8"/><circle cx="100" cy="16" r="8"/><circle cx="100" cy="48" r="8"/></g><circle cx="60" cy="32" r="10" fill="var(--hero-accent)"/><path d="M28 32 H50 M68 28 L92 18 M68 36 L92 46" stroke="var(--hero-accent)" stroke-width="2.5"/></svg><b>1. Systemic risk</b><span>channels of contagion</span></a></li>
    <li><a href="#t14-halo"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" opacity=".6"><path d="M20 14 L50 30 L80 12 L104 34 L76 54 L50 30 L26 50 Z"/></g><g fill="var(--hero-accent)"><circle cx="20" cy="14" r="5"/><circle cx="50" cy="30" r="7"/><circle cx="80" cy="12" r="5"/><circle cx="104" cy="34" r="5"/><circle cx="76" cy="54" r="5"/><circle cx="26" cy="50" r="5"/></g></svg><b>2. Networks</b><span>degree, clustering, path length</span></a></li>
    <li><a href="#t14-cp"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="currentColor" opacity=".35"><circle cx="14" cy="14" r="5"/><circle cx="14" cy="50" r="5"/><circle cx="106" cy="14" r="5"/><circle cx="106" cy="50" r="5"/><circle cx="60" cy="58" r="5"/></g><g stroke="currentColor" opacity=".5"><path d="M14 14 L48 26 M14 50 L48 38 M106 14 L72 26 M106 50 L72 38 M60 58 L60 42"/></g><g fill="var(--hero-accent)"><circle cx="48" cy="26" r="7"/><circle cx="72" cy="26" r="7"/><circle cx="60" cy="40" r="7"/></g></svg><b>3. Core–periphery</b><span>calibration, coreness</span></a></li>
    <li><a href="#t14-bazel"><svg viewBox="0 0 120 64" aria-hidden="true"><g fill="var(--hero-accent)"><rect x="22" y="38" width="76" height="16" rx="3"/></g><g fill="currentColor" opacity=".5"><rect x="22" y="26" width="76" height="10" rx="3"/><rect x="22" y="14" width="76" height="10" rx="3"/></g></svg><b>4. Basel III</b><span>G-SIB, O-SII, buffers</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#t14-hatter">Theory</a><a href="#t14-def">Systemic risk</a><a href="#t14-meres">Measurement</a><a href="#t14-halo">Network theory</a><a href="#t14-bankkozi">Interbank market</a> <a href="#t14-cp">Core–periphery models</a><a href="#t14-kalib">Calibration, coreness</a><a href="#t14-fert">Contagion</a><a href="#t14-bazel">Basel III</a><a href="#t14-folyamat">Process</a><a href="#t14-hibak">Mistakes</a><a href="#t14-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or a symbol in a formula, and its definition appears. In the network drawings, point at a bank to see its data.</p>

<section class="sec" id="t14-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Systemic risk</b><i>a disruption of the whole system</i><p>The risk that, because of a disruption of all or part of the financial system, financial services (payments, lending, risk sharing) falter, and this has serious effects on the real economy (IMF–FSB–BIS, 2009). It is not the risk of one institution; it arises from the connections and the common behaviour of institutions.</p></div>
  <div><b>Systemically important financial institution</b><i>SIFI</i><p>An institution whose default or disruption can shake the whole system because of its size, complexity and interconnectedness. At the global level it is a G-SIB (G-SII), at the domestic level a D-SIB (in the EU an O-SII, “other systemically important institution”).</p></div>
  <div><b>Contagion</b><i>direct and indirect</i><p>The process in which trouble at one institution drags others into trouble too: directly (the counterparty does not pay) or indirectly (collapsing asset prices, loss of confidence, flight of depositors and investors).</p></div>
  <div><b>Network (graph)</b><i>nodes and edges</i><p>A set of nodes (here: banks) and edges (here: loan relationships, exposures). An edge can be directed (who lent to whom) and weighted (how much). Mathematically it is described by an adjacency matrix $A$: $A_{ij} = 1$ if there is a link between $i$ and $j$.</p></div>
  <div><b>Degree</b><i>number of links</i><p>The number of links of a node, $k_i$. In a directed network there are separate out-degrees (to how many counterparties it lends) and in-degrees (from how many it borrows). The degree distribution shows how unequally the links are distributed.</p></div>
  <div><b>Clustering</b><i>clustering coefficient</i><p>The proportion of a node's neighbours that are also linked to each other: “are the friends of my friends also friends of each other?” Its value lies between 0 and 1.</p></div>
  <div><b>Core–periphery structure</b><i>dense core, sparse periphery</i><p>The network can be divided into two parts: a densely connected core, and a periphery whose members are linked to the core but hardly to each other. In interbank markets the core is the group of intermediary (“money centre”) banks.</p></div>
  <div><b>Coreness measure</b><i>coreness</i><p>A continuous measure (between 0 and 1) of how much a bank belongs to the core. It is an estimated parameter of the continuous core–periphery model; the banks with the highest values form the core.</p></div>
  <div><b>Interbank market</b><i>banks lending to banks</i><p>Where banks lend to each other for the short term (mainly overnight) to balance their daily liquidity surpluses and deficits. It can be unsecured (protected only by a counterparty limit) or secured (repo).</p></div>
  <div><b>Macroprudential regulation</b><i>macroprudential policy</i><p>Regulation aimed at the stability of the system as a whole (as opposed to microprudential regulation, which looks at the safety of individual institutions). Its tools: capital buffers (countercyclical, systemic risk, G-SIB and O-SII), lending limits (LTV, PTI), liquidity requirements.</p></div>
  <div><b>Microprudential and macroprudential viewpoint</b><i>micro vs. macro</i><p>What is sensible at the level of one bank (selling in a crisis, cutting back lending, hoarding liquidity) is a disaster at the level of the system if everyone does it at the same time: this is the “fallacy of composition”, the starting point of the macroprudential approach.</p></div>
  <div><b>Power law distribution</b><i>power law</i><p>$P(k) \propto k^{-\gamma}$: nodes with a large degree are much more frequent than in a random network. A few “hubs” have a great many links, the majority only a few. It is the hallmark of scale-free networks.</p></div>
</div>

<h3>A little history</h3>
<p>Before the 2008 crisis the basic idea of bank regulation was that if every single bank holds enough capital, the system is safe too. The default of Lehman Brothers on 15 September 2008 showed that this is not true. Lehman was not exceptional in terms of total assets, but through its connections (money market funds, derivative counterparties, client assets, short-term funding) its default froze the money markets of the world within days. One slide of Júlia Király's lecture analysing the crisis is a single sentence: “If there had been network analysis before Lehman…” Until then regulators did not see the full web of exposures and did not know whose fall would cause whose.</p>
<p>The crisis reached the periphery too: according to Júlia Király's analysis, in Hungary before Lehman liquidity tension appeared only in individual submarkets (for example in the government bond market in March 2008), but afterwards in almost every money market; in the eyes of investors the banking system became the most vulnerable sector, and funding liquidity disappeared. The G20 answered with the regulation of systemically important financial institutions (SIFIs): “an institution, market or instrument is systemic if its failure or malfunction causes widespread distress, either as a direct impact or as a trigger for broader contagion” (report to the finance ministers and central bank governors of the G20).</p>
<p>Network theory came to finance from physics and sociology. Pál Erdős and Alfréd Rényi described random graphs in 1959, Watts and Strogatz “small-world” networks in 1998, and Albert-László Barabási and Réka Albert scale-free networks in 1999. In sociology, Borgatti and Everett (2000) formalised the core–periphery structure. Andrew Haldane, the executive director for financial stability at the Bank of England, called the financial network a “robust-yet-fragile” system in 2009: dense connections spread smaller shocks in normal times, but in a large shock it is exactly these that carry the trouble everywhere. The Hungarian interbank market was examined as a network by Ágnes Lublóy (2006, the VIBER payment system), Berlinger, Michaletzky and Szenes (2011), and then Berlinger, Daróczi, Dömötör and Vadász (2017); the last of these is the main source of the core–periphery part of this topic.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Not the size but the connections</strong><p>Besides “too big to fail” there are also “too interconnected to fail” and “too many to fail”: systemic risk arises from the structure.</p></div>
  <div class="tile t2"><strong>The structure can be measured</strong><p>The network of exposures is a matrix. From it the degree, clustering, centrality and the core–periphery partition show in numbers who the important nodes are.</p></div>
  <div class="tile t3"><strong>Regulation looks at the system</strong><p>Basel III: systemically important banks hold additional capital (G-SIB and O-SII buffers), the countercyclical buffer deals with the credit cycle, and the systemic risk buffer with structural risks.</p></div>
</div>

<details class="derive"><summary>Derivation: the recursion of the discrete error points, the normal equation of the continuous model and the contagion threshold</summary>
<p><b>1. The error points of the discrete core–periphery model.</b> Let the adjacency matrix of the undirected network be $A$, with the nodes in decreasing order of degree, $k_1 \ge k_2 \ge \dots$. The ideal pattern of Borgatti and Everett: every link exists within the core, none within the periphery, and anything is allowed between the core and the periphery. An error point is every pair where reality differs from the ideal: a missing core–core link or an existing periphery–periphery link. If every bank is in the periphery, every existing edge is an error:</p>
$$Z_0 = L = \frac{1}{2}\sum_{i} k_i$$
<p>Now put the $i$-th bank into the core as well (the first $i-1$ are already there). Let $m$ be the number of its neighbours in the core. (a) Within the core, $i-1$ new pairs should be linked; $m$ of these exist, so $(i-1) - m$ new errors arise. (b) With its $k_i - m$ peripheral neighbours the bank formed periphery–periphery edges until now (errors), and these have now become core–periphery edges (not errors), so $k_i - m$ errors disappear. Altogether:</p>
$$Z_i = Z_{i-1} + \big[(i-1) - m\big] - \big[k_i - m\big] = Z_{i-1} + (i-1) - k_i$$
<p>$m$ cancels, so the recursion needs only the degrees. As long as the degree of the new bank is larger than the number of those already in the core ($k_i > i - 1$), the errors decrease; we close the core where $Z_i$ is minimal. (The order by degree does not guarantee the global optimum, but it is a good and fast approximation; according to the paper, the partition is not unique even in simple cases.)</p>
<p><b>2. The continuous model.</b> Instead of the ideal pattern we expect the “strength” of the link between two banks to be the product of their corenesses: $A_{ij} \approx c_i c_j$. Two core banks ($c \approx 1$) are almost certainly linked, two peripheral ones ($c \approx 0$) almost certainly not. We estimate the vector $c$ with the method of least squares (the diagonal does not count):</p>
$$S(c) = \sum_{i \neq j}\big(A_{ij} - c_i c_j\big)^2 \to \min$$
<p>Fix all $c_j$ ($j \neq i$) and differentiate with respect to $c_i$ (every pair appears twice, the factor 2 cancels):</p>
$$\frac{\partial S}{\partial c_i} = -4\sum_{j\neq i}\big(A_{ij} - c_i c_j\big)c_j = 0 \quad\Rightarrow\quad c_i = \frac{\sum_{j\neq i} A_{ij}\,c_j}{\sum_{j\neq i} c_j^2}$$
<p>Repeating this bank by bank (coordinate-wise optimisation), the estimate converges. The logic of the measure is visible: a bank is the more core, the more partners it has and the more “core” these are. This is related to eigenvector centrality but leaves out the diagonal. In a directed network (Berlinger et al. 2017) there are two vectors: $A_{ij} \approx u_i v_j$, where $u_i$ is the lending and $v_j$ the borrowing coreness; the scale of the product is not unique in itself ($u_i v_j = (2u_i)(v_j/2)$), so we restrict the measures to the interval $[0, 1]$. The Solver solution of the seminar also does this: the bound is binding for the banks with the highest coreness, for these $c_i = 1$, and in the coordinate-wise step we simply clip the above quotient between 0 and 1.</p>
<p><b>3. Contagion and threshold (Gai–Kapadia logic).</b> Let every bank have assets of 100, of which the proportion $\theta$ is interbank loans, distributed equally among its $k_i$ partners; its capital is $E_i$. If one of its partners defaults, its loss is $\text{LGD}\cdot\theta\cdot 100/k_i$. The bank fails after $f_i$ defaulted partners if</p>
$$f_i\cdot\frac{\text{LGD}\cdot\theta\cdot 100}{k_i} > E_i \quad\Longleftrightarrow\quad \frac{f_i}{k_i} > \frac{E_i}{\text{LGD}\cdot\theta\cdot 100}$$
<p>With few partners (small $k_i$) even the default of a single partner can be fatal: these are the “vulnerable” banks. Many partners spread the loss, but if the shock reaches the nodes with a large degree, it gets everywhere from there: this is Haldane's “robust-yet-fragile” system.</p>
<p><b>4. Eisenberg–Noe clearing.</b> In a more precise model the defaulted bank does not pay zero but proportionally. If $\bar p_i$ is the total liabilities of the bank, $\Pi_{ji}$ is the proportion of the liabilities of $j$ due to $i$, and $e_i$ is its external assets, then the payment vector is the solution of the fixed-point equation:</p>
$$p_i = \min\Big(\bar p_i,\ e_i + \sum_j \Pi_{ji}\,p_j\Big)$$
<p>Every bank either pays in full or gives everything it has. The solution can be obtained by iteration, and it is unique if the system has external assets.</p>
</details>

<h3>The assumptions of the models, and why they are needed</h3>
<div class="assume">
<p><b>1. The network of links is known and stable.</b> For the network measures we have to know who owes how much to whom. The supervisor knows the domestic exposures from the banks' reports, but cross-border links and those outside the banking system (shadow banking) only partly. Moreover, the interbank market changes from month to month, even from day to day, so a monthly network is only a snapshot.</p>
<p><b>2. A link counts if it is large enough.</b> Berlinger et al. regarded two banks as linked if the exposure was above 0.25 billion forints. Without the threshold the many tiny deals would hide the structure, while with too high a threshold the network falls apart. The results are sensitive to this choice.</p>
<p><b>3. In the core–periphery model the links between core and periphery are free.</b> The ideal pattern of Borgatti and Everett prescribes only the core–core block (there should be links) and the periphery–periphery block (there should be none). This makes it possible to fit the model to real, sparse networks; the Craig–von Peter model is stricter: every core bank has to be linked to at least one peripheral bank as a lender and to at least one as a borrower, because the role of the core is intermediation.</p>
<p><b>4. The “strength” of a link is the product of the corenesses of the two banks.</b> This is the key assumption of the continuous model; it makes a single series of numbers (or two in the directed case) enough to approximate the whole matrix. If the network has several separate cores (for example regional groups), a single product structure fits badly.</p>
<p><b>5. In the contagion models banks do not react.</b> The Furfine-type simulation works with fixed balance sheets and exposures: banks do not withdraw their loans, do not ask for collateral, and the central bank does not provide liquidity. This approximates the worst case in the direct channel, but it leaves out liquidity hoarding, fire sales and loss of confidence, which were more important in 2008.</p>
<p><b>6. The market-based measures assume a normal, stable distribution.</b> CoVaR, MES and SRISK are calculated from stock prices; the closed formulas use jointly normal returns and constant correlation. In a crisis correlations jump and the tail is fatter, so values estimated in a calm period underestimate systemic risk (see Topics 8 and 9: VaR, fat tails).</p>
</div>
</section>

<section class="sec" id="t14-def">
<h2><span class="num">1</span>What is systemic risk, and how does it spread?</h2>
<p>Systemic risk has two dimensions (in the terminology of the Basel Committee and central banks, following Claudio Borio). The <b>time dimension</b> is the build-up of risks during the cycle: in a boom lending accelerates, collateral values rise, risk premiums narrow, and the system becomes more and more vulnerable (procyclicality). The <b>cross-sectional dimension</b> describes how risk is distributed at a given moment: who is exposed to whom, who hold similar assets, who depend on the same source of funding. The countercyclical capital buffer deals with the time dimension, the buffers of systemically important institutions and the systemic risk buffer with the cross-sectional one.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Direct contagion</span>$$\text{default}_j \Rightarrow \text{loss}_i = \text{LGD}\cdot X_{ij}$$<p>Bank $i$ has lent $X_{ij}$ to the defaulted bank $j$ and loses the part of this that is not recovered. If the loss exceeds its capital, it defaults too: a domino effect.</p></div>
  <div class="fcard"><span class="flabel">Fire sale</span>$$\text{sale} \Rightarrow \Delta P < 0 \Rightarrow \text{everyone loses}$$<p>It spreads through common asset holdings (see the figure): even without a contractual relationship. In 2008 this was the main channel in the market of mortgage-backed securities.</p></div>
  <div class="fcard"><span class="flabel">Liquidity and confidence</span>$$\text{uncertainty} \Rightarrow \text{limits} \downarrow$$<p>If nobody knows who is next, banks cut their counterparty limits and hoard liquidity; the interbank market dries up. Depositors and money market investors run on the institutions.</p></div>
</div>
<div class="deal" data-deal="leh"></div>
<div class="deal" data-deal="fire"></div>
<p>The sources of systemic risk are therefore: <b>size</b> (the default of a large bank is hard to make up for), <b>interconnectedness</b> (exposures, common counterparties), <b>lack of substitutability</b> (payment, custody and settlement services that others cannot take over immediately), <b>complexity</b> (derivatives, assets that are hard to value, a complicated group structure), <b>cross-border activity</b> (hard to resolve in several legal systems) and <b>common behaviour</b> (similar models and strategies, foreign currency lending). The first five are exactly the categories of the Basel G-SIB methodology (section 8). A Hungarian example from Júlia Király's analysis: in the 2000s the banking system granted foreign currency loans from the funds of foreign parent banks, with a loan-to-deposit ratio of around 150%; “risk-based competition” and the appearance of yen loans all moved the system in the same direction, which created a common, system-wide exposure.</p>
</section>

<section class="sec" id="t14-meres">
<h2><span class="num">2</span>Ways of measuring systemic risk</h2>
<p>There is no single “systemic risk number”; supervisors use several approaches side by side.</p>
<table class="t"><tr><th>Approach</th><th>What it measures</th><th>Example</th></tr>
<tr><td>Indicator-based</td><td>systemic importance from balance sheet and activity data</td><td>Basel G-SIB score, EBA O-SII score</td></tr>
<tr><td>Network-based</td><td>the structure of exposures, centrality, contagion paths</td><td>degree, betweenness, core–periphery partition, Furfine and Eisenberg–Noe simulation</td></tr>
<tr><td>Market-based</td><td>the joint tail risk of the bank and the system from stock prices</td><td>CoVaR, ΔCoVaR, MES, SRISK</td></tr>
<tr><td>Stress test</td><td>the loss-bearing capacity of the system in a severe scenario</td><td>EU-wide stress test of EBA/ECB, macro stress test of the MNB (Topic 15)</td></tr>
<tr><td>Early warning</td><td>the build-up of risks during the cycle</td><td>credit/GDP gap, overvaluation of house prices, loan-to-deposit ratio</td></tr></table>
<h3>Concentration: the simplest structural measures</h3>
<p>Before building a network it is worth looking at how concentrated the market is. If a few banks provide (or take) most of the interbank loans, the loss of these alone can paralyse the market. Let $s_i$ be the market share of bank $i$ (for example in the total of interbank loans taken).</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Concentration ratio</span>$$\text{CR}_m = \sum_{i=1}^{m} s_{(i)}$$<p>The joint share of the largest $m$ banks ($\text{CR}_1$, $\text{CR}_3$, $\text{CR}_5$). It is simple, but says nothing about the distribution of the other banks.</p></div>
  <div class="fcard"><span class="flabel">Herfindahl–Hirschman-index</span>$$\text{HHI} = \sum_{i=1}^{n} s_i^2$$<p>The sum of the squares of all the shares (between 0 and 10,000 if calculated in per cent). With $n$ identical banks $\text{HHI} = 1/n$ (or $10{,}000/n$); below 1500 a market is typically not concentrated, above 2500 it is highly concentrated. Squaring overweights the large participants.</p></div>
  <div class="fcard"><span class="flabel">A network from transaction data</span>$$X_{ij}(t) = \sum_{\text{loan}:\ \text{start} \le t \lt \text{end}} \text{amount}$$<p>Banks report interbank loans deal by deal (reporting bank, counterparty, amount, start and end date). The sum of the loans alive on a given day gives the matrix of outstanding exposures; with a threshold this becomes the 0–1 adjacency matrix.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">CoVaR and ΔCoVaR (Adrian–Brunnermeier)</span>$$\Pr\big(X^{\text{sys}} \le -\text{CoVaR}^{\text{sys}|i}_q \mid X^i = -\text{VaR}^i_q\big) = q$$<p>The VaR of the system given that bank $i$ is exactly at its own VaR. $\Delta\text{CoVaR}$ is the difference between this and the CoVaR belonging to the median state: by how much the tail risk of the system rises if the bank gets into trouble. With jointly normal returns $\Delta\text{CoVaR} = \rho\,\sigma_{\text{sys}}\,z_q$.</p></div>
  <div class="fcard"><span class="flabel">MES (Acharya et al.)</span>$$\text{MES}_i = -\mathbb{E}\big[r_i \mid r_m \le -2\%\big]$$<p>Marginal expected shortfall: the average daily loss of the bank on days when the market falls a lot. It asks the question in the opposite direction from CoVaR: how much does the bank suffer if the system is in trouble. In the normal case $\text{MES}_i = \beta_i\cdot\text{ES}_m$.</p></div>
  <div class="fcard"><span class="flabel">SRISK (Brownlees–Engle)</span>$$\text{SRISK}_i = \kappa D_i - (1-\kappa)\,W_i\,(1 - \text{LRMES}_i)$$<p>The expected capital shortfall after a severe market fall (−40% in 6 months): $\kappa$ is the capital requirement (8%), applied with the debt $D$ and the post-crisis market value of equity $W(1-\text{LRMES})$. $\text{LRMES} \approx 1 - e^{-18\,\text{MES}}$. The sum of the positive SRISKs is the capital shortfall of the system.</p></div>
</div>
<div class="viz" id="viz-covar"></div>
</section>

<section class="sec" id="t14-halo">
<h2><span class="num">3</span>Basic concepts of network theory</h2>
<p>A network consists of $n$ nodes and $L$ edges. In a financial network the nodes are institutions, the edges exposures (loan, deposit, derivative position, payment flow). We write the measures below for an undirected network; in the directed case every concept has an incoming and an outgoing version.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Adjacency matrix and degree</span>$$A_{ij} \in \{0, 1\}, \qquad k_i = \sum_{j} A_{ij}, \qquad \bar k = \frac{2L}{n}$$<p>The sum of the $i$-th row of the matrix $A$ is the number of the bank's partners. In the undirected case $A$ is symmetric, and the sum of the degrees is $2L$ (every edge is counted at both ends).</p></div>
  <div class="fcard"><span class="flabel">Density</span>$$\text{density} = \frac{L}{n(n-1)/2} = \frac{2L}{n(n-1)}$$<p>The proportion of existing links among all possible links. In the directed case the denominator is $n(n-1)$. Interbank markets are sparse: the density of the monthly networks in the Hungarian unsecured market was of the order of a few per cent.</p></div>
  <div class="fcard"><span class="flabel">Clustering</span>$$C_i = \frac{2L_i}{k_i(k_i - 1)}$$<p>$L_i$: the number of edges between the neighbours of $i$, $k_i(k_i-1)/2$: the number of possible such edges. The average clustering of the network is the mean of the $C_i$. In a hierarchical network $C(k) \sim k^{-1}$: the neighbours of large banks are rarely linked to each other.</p></div>
  <div class="fcard"><span class="flabel">Path length and diameter</span>$$\ell = \frac{1}{\#\text{pairs}}\sum_{i\lt j} d_{ij}$$<p>$d_{ij}$: the length of the shortest path (through how many edges the shock gets from $i$ to $j$). The average path length shows how fast contagion can spread; the diameter is the longest shortest path.</p></div>
  <div class="fcard"><span class="flabel">Centrality</span>$$\text{degree: } k_i, \quad \text{betweenness: } \sum_{s\lt t}\frac{\sigma_{st}(i)}{\sigma_{st}}, \quad x_i \propto \sum_j A_{ij}x_j$$<p>Degree: how many partners it has. Betweenness: what proportion of the shortest paths passes through it (intermediary role). Eigenvector centrality: a node is important if it has important partners.</p></div>
  <div class="fcard"><span class="flabel">Degree distribution</span>$$\text{random: } P(k) \approx \frac{\bar k^k e^{-\bar k}}{k!}, \qquad \text{scale-free: } P(k) \propto k^{-\gamma}$$<p>In a random network the degree has a Poisson distribution, every node is “average”. In a scale-free one a few hubs have many links (Barabási–Albert: $\gamma = 3$).</p></div>
</div>
<h3>Four types of network</h3>
<div class="tiles">
  <div class="tile t1"><strong>Random network (Erdős–Rényi)</strong><p>Every pair is linked independently, with the same probability $p$. A “democratic”, flat structure: Poisson degree distribution, short paths, but low clustering ($C \approx p$). It is the basis of comparison.</p></div>
  <div class="tile t2"><strong>Small world (Watts–Strogatz)</strong><p>It starts from a regular, highly clustered ring and rewires a few edges at random. Even a little rewiring shortens the paths drastically, while clustering stays high: “six degrees of separation” (Milgram's letter experiment).</p></div>
  <div class="tile t3"><strong>Scale-free (Barabási–Albert)</strong><p>The network grows, and a new node is more likely to link to those that already have many links (preferential attachment: “the rich get richer”). Power law distribution, hubs. It is resistant to random failures and sensitive to the targeted loss of the hubs.</p></div>
  <div class="tile t1"><strong>Hierarchical and core–periphery</strong><p>Besides a power law degree distribution, clustering falls with the degree ($C(k) \sim k^{-1}$): the large nodes connect separate groups. Interbank markets resemble this: according to Berlinger et al. the Hungarian market is hierarchical, and after Lehman the hierarchy became stronger.</p></div>
</div>
<div class="viz" id="viz-net"></div>
</section>

<section class="sec" id="t14-bankkozi">
<h2><span class="num">4</span>The interbank market as a network</h2>
<p>The daily liquidity position of banks changes constantly: at one bank more deposits flow in than its clients spend, at another it is the other way round. To meet the reserve requirement of the central bank and to carry out payments, the bank with a surplus places its money and the one with a deficit takes it, typically for one day. This is how the network of the interbank market arises: the nodes are the banks, and a directed edge means that one lent to the other.</p>
<div class="deal" data-deal="ib"></div>
<h3>How is an unsecured interbank deal concluded?</h3>
<ol class="steps">
  <li><span class="who">Lending bank, risk management</span><b>Counterparty limit.</b> Risk management sets an unsecured limit for every counterparty (based on its rating, capital and market signals). Without a limit the dealer may not trade; the limit is the first line of defence against contagion.</li>
  <li><span class="who">Treasury dealers</span><b>Asking for a quote and trading.</b> The dealers agree through an electronic trading system (for example Refinitiv/Reuters Dealing) or by phone: amount, term (O/N, T/N, 1 week…), interest rate. The conversation is recorded.</li>
  <li><span class="who">Front office system</span><b>Limit check and booking.</b> The deal is booked, and the system reduces the free limit. Exceeding the limit needs approval.</li>
  <li><span class="who">Back office</span><b>Confirmation.</b> The two parties confirm the details of the deal in a standard (SWIFT) message; any difference is clarified immediately.</li>
  <li><span class="who">Payment system of the central bank</span><b>Settlement.</b> The forint amount moves between the central bank accounts of the two banks through the real-time gross settlement system of the central bank (VIBER), and at maturity the principal and the interest move back.</li>
  <li><span class="who">Supervisor, central bank</span><b>Reporting.</b> Banks report their interbank exposures; the network can be put together from these, and the central bank examines it in its financial stability analyses.</li>
</ol>
<h3>What do the empirical studies show?</h3>
<p>Experience shows that the network of interbank markets is <b>sparse</b> (a small part of the possible links exists), has <b>low clustering</b>, its degrees follow a power law (a few banks with very many partners), and it can be described well with a <b>core–periphery structure</b>: Craig and von Peter (2014) found about 45 of the roughly 1800 German banks in the core. Berlinger, Daróczi, Dömötör and Vadász (2017) examined 109 monthly networks (January 2003 – January 2012) in the Hungarian unsecured forint market, with an exposure threshold of 0.25 billion forints. Their main results:</p>
<div class="tiles">
  <div class="tile t1"><strong>Hierarchical structure</strong><p>Clustering falls with the degree. The exponent in $C(k) \sim k^{\alpha}$ was between 0 and −1 in July 2008, and got closer to −1 after Lehman: the hierarchy became stronger, and the market organised itself around the core banks.</p></div>
  <div class="tile t2"><strong>Lending and borrowing coreness</strong><p>The correlation of the two coreness measures was usually 0.6–0.8, and fell to around 0.2 during the crisis: banks could not lend and borrow at the same time, the intermediary role broke down.</p></div>
  <div class="tile t3"><strong>Counterparty limits shape the core</strong><p>The correlation between borrowing coreness and the implicit counterparty limit given to the bank by others is stable at 0.8–0.95. Size, interest rate and term are only weakly related to it: it is the reliable partner that gets into the core, not necessarily the large one.</p></div>
</div>
<p>The conclusion of the authors is interesting: if the core banks are the most important systemically, and it is precisely the most reliable partners that get there (because they receive the largest limits), then the limit setting of the other banks works as a kind of self-regulating mechanism.</p>
</section>

<section class="sec" id="t14-cp">
<h2><span class="num">5</span>Core–periphery models</h2>
<p>The core–periphery model compares an ideal pattern (the “perfect” core–periphery network) with the real network and looks for the partition with the smallest deviation. The models differ in what they prescribe in the ideal pattern, and in whether coreness is yes/no (discrete) or continuous.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Discrete, symmetric (Borgatti–Everett 2000)</span>$$\delta_{ij} = \begin{cases} 1 & i, j \in \text{core} \\ 0 & i, j \in \text{periphery} \\ \text{free} & \text{otherwise} \end{cases}$$<p>The nodes are divided into two disjoint sets. The fit is measured by the number of error points: $\sum |A_{ij} - \delta_{ij}|$ in the prescribed blocks. (The original paper also uses the correlation between $A$ and $\delta$ as a measure.)</p></div>
  <div class="fcard"><span class="flabel">Tiered market (Craig–von Peter 2014)</span>$$\text{core–core: full}, \quad \text{per–per: empty}, \quad \text{core} \leftrightarrow \text{per: two-way}$$<p>A directed, stricter pattern: every core bank lends to at least one peripheral bank and borrows from at least one (it intermediates). The error is measured by the ratio of the error points to the number of all edges; the optimum is found with a sequential search.</p></div>
  <div class="fcard"><span class="flabel">Continuous (Borgatti–Everett; Boyd et al. 2010)</span>$$A_{ij} \approx c_i c_j \quad\text{or}\quad A_{ij} \approx u_i v_j$$<p>There is no sharp boundary: every bank receives a coreness measure. In the directed case there are separate lending ($u$) and borrowing ($v$) corenesses. The paper of Berlinger et al. fitted this to the Hungarian data.</p></div>
</div>
<div class="deal" data-deal="tier"></div>
<h3>The ideal pattern in the adjacency matrix</h3>
<p>If we order the banks so that the core banks come first, the top left block of the matrix (core–core) is all 1s, the bottom right one (periphery–periphery) all 0s, and the two side blocks are arbitrary. In the real network there are two kinds of error points: a <b>missing core–core link</b> (which should exist in the ideal pattern) and a <b>superfluous periphery–periphery link</b> (which should not exist). The calibration in the next section uses this matrix.</p>
<p>Why is this important for systemic risk? A core–periphery network is efficient in normal times: the core banks collect and distribute liquidity, and it is enough for small banks to keep in touch with one or two core banks. But if a core bank drops out or hoards liquidity, many peripheral banks lose their funding at the same time, because they do not deal with each other. The special supervision of core banks (and the O-SII buffer) is therefore a logical consequence of the core–periphery structure.</p>
</section>

<section class="sec" id="t14-kalib">
<h2><span class="num">6</span>Model calibration and the coreness measure</h2>
<p><b>Calibration</b> here means that we choose the free parameters of the model (in the discrete case: who is in the core and how large the core is; in the continuous case: the coreness measures $c_i$) so that the ideal pattern of the model fits the observed network as well as possible. The objective function is the number of error points in the discrete case and the sum of squared deviations in the continuous case.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Discrete calibration (the algorithm of Lip 2011)</span>$$Z_0 = \frac{1}{2}\sum_i k_i, \qquad Z_i = Z_{i-1} + (i - 1) - k_i$$<p>We sort the banks in decreasing order of degree and put them into the core one by one. The size of the core is the $k^*$ at which $Z$ is minimal. The size of the core is thus not an input but a result of the calibration.</p></div>
  <div class="fcard"><span class="flabel">Definition of the coreness measure</span>$$\min_{c}\ \sum_{i \neq j}\big(A_{ij} - c_i c_j\big)^2$$<p>$c_i$ is the coreness of bank $i$: the number with which the network can best be approximated as a product of corenesses. In the directed case $\min_{u, v}\sum_{i\neq j}(A_{ij} - u_i v_j)^2$.</p></div>
  <div class="fcard"><span class="flabel">Ways of calculating it</span>$$c_i \leftarrow \min\Big(1,\ \max\Big(0,\ \frac{\sum_{j\neq i} A_{ij}\,c_j}{\sum_{j\neq i} c_j^2}\Big)\Big)$$<p>Iterative, coordinate-wise optimisation with the bound $[0, 1]$ (the chart below uses this); quasi-Newton (L-BFGS-B, in R, as in the paper); SVD-based approximation (without the diagonal this is close to the eigenvector); for a small network the Excel Solver is enough too (the paper obtained the same with an evolutionary algorithm).</p></div>
</div>
<p><b>Example (our own, 10 banks).</b> The edges of the network: A–B, A–C, A–D, B–C, B–D, A–E, B–E, A–F, B–G, C–G, C–H, D–H, A–I, D–I, B–J and H–I. The degrees in decreasing order: A 6, B 6, C 4, D 4, H 3, I 3, E 2, G 2, F 1, J 1, altogether 32, that is, 16 edges. The recursion: $Z_0 = 16$, $Z_1 = 16 + 0 - 6 = 10$, $Z_2 = 10 + 1 - 6 = 5$, $Z_3 = 5 + 2 - 4 = 3$, $Z_4 = 3 + 3 - 4 = 2$, $Z_5 = 2 + 4 - 3 = 3$. The minimum is $Z_4 = 2$: the core is {A, B, C, D}, and the two errors are the missing C–D link and the superfluous H–I link. In the continuous model (with the measures restricted between 0 and 1) the corenesses are: A 1.00, B 1.00, D 0.84, C 0.77, I 0.58, H 0.53, E 0.48, G 0.42, F 0.23, J 0.23; the sum of squared deviations is 14.03. In the chart you can calibrate this example and also a simulated, noisy interbank market.</p>
<div class="viz" id="viz-cp"></div>
<p><b>What should we watch out for in calibration?</b> (1) The discrete partition is not unique even in simple cases: if degrees are equal, another core giving the same number of errors is also conceivable instead of $\{A, B, C, D\}$ in the example. (2) The choice of the threshold (how large an exposure counts as a link) and of the period (daily or monthly network) influences the result. (3) In a sparse network the core–periphery model always finds “some kind of” core; whether the structure is really core–periphery is shown by a comparison with random networks (of the same density or degree sequence). (4) The continuous measure is more stable than the discrete one: the appearance or disappearance of one link moves it only a little.</p>
</section>

<section class="sec" id="t14-fert">
<h2><span class="num">7</span>Contagion in the network: simulation</h2>
<p>The structure of the network becomes really important when we simulate what happens at the default of a bank. The simplest is the <b>sequential simulation of Furfine (2003)</b>: (1) we assume that one bank defaults; (2) its creditors lose the unrecovered part of their exposure ($\text{LGD}\cdot X_{ij}$); (3) a bank whose loss exceeds its capital also defaults; (4) we repeat this until there is no new default. The result is the size of the wave of defaults and the number of “rounds”. Running the simulation for every bank one by one shows whose default would cause the greatest damage: this is a network measure of the bank's systemic importance.</p>
<div class="viz" id="viz-cont"></div>
<p>The lesson of the simulation is the “robust-yet-fragile” phenomenon: with a high level of capital the network absorbs the shock, but below a threshold it collapses suddenly, not gradually. Scale-free and core–periphery networks tolerate the default of a random small bank well, but the default of a large node much worse than a random network does. In reality the direct channel usually gives a smaller wave than what happened in 2008; the difference is caused by the liquidity and confidence channels (fire sales, cutting limits), which this model does not contain.</p>
</section>

<section class="sec" id="t14-bazel">
<h2><span class="num">8</span>Systemic risk in the newer Basel regulation</h2>
<p>According to the summary of PKK lecture 12, Basel III (2010) responded to the lessons of the crisis: to inadequate loss absorption by strengthening the quality and quantity of capital, to oversized banks by limiting leverage and with buffers for systemically important institutions (SIIs), to excessive short-term funding with liquidity ratios (LCR, NSFR), and to procyclicality with capital buffers and the reduction of systemic risk. In the EU this is the CRR/CRD package; in Hungary Sections 86–96 of the Credit Institutions Act (Hpt.) govern the buffers, and the macroprudential authority is the MNB.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Capital conservation buffer</span>$$2.5\%\ \text{CET1}$$<p>For every bank. If the bank “dips into” the buffer, its dividend payments and bonuses are restricted. From the viewpoint of systemic risk: losses should not hit the minimum immediately.</p></div>
  <div class="fcard"><span class="flabel">Countercyclical capital buffer (CCyB)</span>$$0\text{–}2.5\%,\ \text{based on the credit/GDP gap}$$<p>The tool of the time dimension: it is built up in a credit boom and released in a crisis, so that banks do not cut back lending. Basel guide: 0% if the gap is below 2 percentage points, 2.5% above 10, linear in between.</p></div>
  <div class="fcard"><span class="flabel">G-SIB/G-SII buffer</span>$$1\%,\ 1.5\%,\ 2\%,\ 2.5\%,\ (3.5\%)$$<p>For global systemically important banks, on the basis of the “bucket” that corresponds to their score. The FSB publishes the list every year (29 banks in 2026). With it come an additional leverage ratio requirement (half of the buffer) and TLAC.</p></div>
  <div class="fcard"><span class="flabel">O-SII (D-SIB) buffer</span>$$\text{EU: at most } 3\%$$<p>For domestic systemically important banks; the national authority (in Hungary the MNB) identifies them every year according to the EBA methodology (size, substitutability, complexity, interconnectedness, 25% each; the threshold is usually 350 basis points).</p></div>
  <div class="fcard"><span class="flabel">Systemic risk buffer (SyRB)</span>$$\text{typically } 0\text{–}3\%,\ \text{above this with permission}$$<p>For long-term, non-cyclical structural risks (for example concentration, common exposure to a sector); it can also be prescribed for a part of the exposures. Since CRD V it is added to the G-SII/O-SII buffer.</p></div>
  <div class="fcard"><span class="flabel">Combined buffer requirement</span>$$\text{CCB} + \text{CCyB} + \max(\text{G-SII}, \text{O-SII}) + \text{SyRB}$$<p>On top of the minimum (4.5% CET1, 6% Tier 1, 8% total capital) and the Pillar 2 add-on. The larger of the G-SII and O-SII buffers applies.</p></div>
</div>
<h3>The G-SIB score</h3>
<p>The indicator-based methodology of the Basel Committee (2011, modified in 2013 and 2018) uses five categories, each with a weight of 20%. For every indicator it is calculated how many basis points the bank's value is of the total of the sample (roughly the 75 largest banks of the world); these are weighted within the category and then added up:</p>
$$\text{score} = \sum_{\text{category}} 20\%\cdot \sum_{\text{indicator}} w\cdot\frac{\text{value of the bank}}{\text{total of the sample}}\cdot 10{,}000\ \text{bp}$$
<table class="t"><tr><th>Category (20%)</th><th>Indicators</th></tr>
<tr><td>Size</td><td>total exposure as in the leverage ratio</td></tr>
<tr><td>Interconnectedness</td><td>assets and liabilities within the financial system, securities issued</td></tr>
<tr><td>Substitutability, financial infrastructure</td><td>assets under custody, payment activity, underwritten issues, trading volume (the category can give at most 500 bp)</td></tr>
<tr><td>Complexity</td><td>notional of OTC derivatives, trading and available-for-sale securities, Level 3 assets (valued with a model)</td></tr>
<tr><td>Cross-border activity</td><td>foreign claims and liabilities</td></tr></table>
<p>A bank above 130 basis points is a G-SIB. The buckets: 130–229 bp: 1%, 230–329: 1.5%, 330–429: 2%, 430–529: 2.5%, 530–629: 3.5% (this bucket is deliberately empty, to discourage banks from growing further). In the chart you can put together the score and the total buffer requirement of an imaginary bank.</p>
<div class="viz" id="viz-buf"></div>
<p><b>Further elements.</b> <b>TLAC</b> (total loss-absorbing capacity) requires G-SIBs to have funding of at least 18% of risk-weighted assets that can be written down or converted in resolution, so that the bank can be resolved without taxpayers' money (its equivalent in the EU is MREL). The 3% minimum of the <b>leverage ratio</b> is a limit independent of risk; G-SIBs have an additional requirement of half of the G-SIB buffer. The <b>liquidity ratios</b> (LCR: covering the outflow of a 30-day stress with liquid assets; NSFR: stable funding for long-term assets) are answers to the funding liquidity crisis of 2008. The <b>large exposures</b> rule limits the exposure of G-SIBs to each other to 15% of their capital, directly against network contagion. Making <b>central counterparties</b> (Topic 12) compulsory has turned the network of derivatives into a star, which nets the exposures but makes the CCP a systemic node.</p>
</section>

<section class="sec" id="t14-folyamat">
<h2><span class="num">9</span>How does the authority identify and manage systemic risk?</h2>
<ol class="steps">
  <li><span class="who">MNB, ECB, ESRB</span><b>Data collection and monitoring.</b> Banks report their balance sheets, their large exposures and their interbank exposures; the central bank puts the network together from these and watches the early warning indicators (credit/GDP gap, house prices, loan-to-deposit ratio, foreign currency exposure).</li>
  <li><span class="who">Basel Committee, FSB</span><b>Identifying G-SIBs.</b> The scores are calculated from the year-end data of roughly the 75 largest banks, and after supervisory judgement the FSB publishes the list and the buckets in November; the additional requirement takes effect a little over a year later.</li>
  <li><span class="who">National authority (MNB)</span><b>Identifying O-SIIs.</b> On the basis of the score under the EBA guidelines (size, substitutability, complexity, interconnectedness), supplementary indicators and expert judgement, the domestic systemically important banks are designated every year and their buffers are set.</li>
  <li><span class="who">Macroprudential authority</span><b>Analysis and stress test.</b> Network contagion simulation, macro stress test, market-based measures (CoVaR, SRISK); they are also presented publicly in the financial stability report.</li>
  <li><span class="who">Macroprudential authority, ESRB</span><b>Setting the tools.</b> Quarterly review of the countercyclical buffer, systemic risk buffer, lending limits (LTV, PTI: in Hungary in 2011 with limits depending on the currency), liquidity and foreign currency funding requirements. The ESRB is notified and can issue a recommendation.</li>
  <li><span class="who">Banks</span><b>Compliance.</b> The combined buffer requirement appears in the capital planning of banks; if they do not meet it, their distributions are restricted and they prepare a capital conservation plan. The resolution authority prescribes a resolution plan and an MREL requirement.</li>
</ol>
</section>

<section class="sec" id="t14-hibak">
<h2><span class="num">10</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ Systemic risk is the risk of the largest banks.</b><p class="ok">✓ It is a disruption of the system as a whole; besides size, interconnectedness, lack of substitutability, complexity and common behaviour are also its sources (too interconnected, too many to fail).</p></div>
  <div class="bad"><b>✗ If every bank is safe, so is the system.</b><p class="ok">✓ Individually reasonable steps (selling, cutting limits, hoarding liquidity) together amplify the crisis: this is why a macroprudential viewpoint is needed.</p></div>
  <div class="bad"><b>✗ In the core–periphery model there can be no links between the core and the periphery.</b><p class="ok">✓ Quite the opposite: this block is free in the Borgatti–Everett pattern, and links are compulsory in the Craig–von Peter model (the core banks intermediate). It is among the banks of the periphery that there can be no links.</p></div>
  <div class="bad"><b>✗ The size of the core is an input of the model.</b><p class="ok">✓ It is a result of the calibration: in the discrete model the $k^*$ that minimises the error points, while in the continuous model there is not even a sharp boundary.</p></div>
  <div class="bad"><b>✗ The coreness measure is the same as the degree.</b><p class="ok">✓ It is related to it, but it also takes the coreness of the partners into account: the coreness of a bank with few but core partners can be larger than that of one with many peripheral partners.</p></div>
  <div class="bad"><b>✗ A scale-free network is always more fragile than a random one.</b><p class="ok">✓ It is more resistant to random failures (most nodes are small) and more sensitive to a targeted attack (the loss of a hub).</p></div>
  <div class="bad"><b>✗ CoVaR and MES measure the same thing.</b><p class="ok">✓ CoVaR is the risk of the system given that the bank is in trouble (the contribution of the bank); MES is the loss of the bank given that the system is in trouble (the sensitivity of the bank).</p></div>
  <div class="bad"><b>✗ The G-SII and O-SII buffers are added up.</b><p class="ok">✓ The larger of the two applies; the systemic risk buffer is added (since CRD V).</p></div>
</div>
</section>

<section class="sec" id="t14-quiz">
<h2><span class="num">11</span>Practice questions</h2>
<div class="quiz">
<details><summary>There are 16 links in a network of 10 banks. What are the density and the average degree?</summary>
<div class="ans">Density: $2\cdot 16/(10\cdot 9) = 32/90 = 0.356$; average degree: $2\cdot 16/10 = 3.2$.</div></details>
<details><summary>A bank has 4 partners, and 2 links exist among these. What is the clustering coefficient of the bank?</summary>
<div class="ans">$C = 2\cdot 2/(4\cdot 3) = 1/3 \approx 0.33$: of the 6 possible neighbour–neighbour links 2 exist.</div></details>
<details><summary>The degrees in decreasing order: 5, 4, 3, 2, 2, 1, 1 (9 edges). What are the size of the core and the number of error points in the discrete model?</summary>
<div class="ans">$Z_0 = 9$, $Z_1 = 9 + 0 - 5 = 4$, $Z_2 = 4 + 1 - 4 = 1$, $Z_3 = 1 + 2 - 3 = 0$, $Z_4 = 0 + 3 - 2 = 1$. The core is the first three banks, with 0 error points (a perfect core–periphery structure).</div></details>
<details><summary>How do we define the coreness measure, and how can it be calculated?</summary>
<div class="ans">In the continuous core–periphery model $A_{ij} \approx c_i c_j$; the vector $c$ is the minimiser of $\sum_{i\neq j}(A_{ij} - c_ic_j)^2$ (in the directed case $u_iv_j$, lending and borrowing coreness). Calculation: the iterative update $c_i = \sum_j A_{ij}c_j/\sum_{j\neq i}c_j^2$, quasi-Newton (L-BFGS-B), SVD-based approximation or Solver. The measure is restricted between 0 and 1 (the bound is binding for the banks with the highest coreness: c = 1).</div></details>
<details><summary>What is the difference between random, small-world, scale-free and hierarchical networks?</summary>
<div class="ans">Random: independent edges, Poisson degree, short paths, low clustering. Small world: high clustering and short paths (Watts–Strogatz rewiring). Scale-free: preferential attachment, power law degree distribution, hubs. Hierarchical: besides the power law, clustering falls with the degree, $C(k)\sim k^{-1}$.</div></details>
<details><summary>The correlation of the daily returns of a bank and the banking system is 0.6, the standard deviation of the system is 1.5%. What is ΔCoVaR at 95% (normal distribution)?</summary>
<div class="ans">$\Delta\text{CoVaR} = \rho\,\sigma_{\text{sys}}\,z_{0.95} = 0.6\cdot 1.5\%\cdot 1.645 = 1.48\%$.</div></details>
<details><summary>The debt of a bank is 900, its market value of equity 60 billion euros, LRMES = 40%, κ = 8%. What is SRISK?</summary>
<div class="ans">$0.08\cdot 900 - 0.92\cdot 60\cdot 0.6 = 72 - 33.12 = 38.88$ billion euros of expected capital shortfall.</div></details>
<details><summary>The credit/GDP gap is 6 percentage points. How large is the countercyclical buffer under the Basel guide?</summary>
<div class="ans">$(6 - 2)/(10 - 2)\cdot 2.5\% = 1.25\%$.</div></details>
<details><summary>The G-SIB score of a bank is 280 basis points, its O-SII buffer 2%, the countercyclical buffer 1%, and there is no systemic risk buffer. What is the combined buffer requirement?</summary>
<div class="ans">280 bp is bucket 2: 1.5%. $\max(1.5\%; 2\%) = 2\%$. Combined: $2.5\% + 1\% + 2\% = 5.5\%$ CET1, above the 4.5% minimum and the Pillar 2 add-on.</div></details>
<details><summary>What does it mean that the financial network is “robust yet fragile”?</summary>
<div class="ans">Dense connections spread small shocks in normal times (diversification), but above a threshold it is exactly these that carry a large shock through the whole system (Haldane 2009; Gai–Kapadia 2010). The size of the wave of defaults grows not gradually but in a jump.</div></details>
</div>
</section>
`;

  // ---------- 2. CoVaR, MES, SRISK ----------
  function vizCoVaR(root) {
    const f = frame(root, 'Market-based systemic risk measures: CoVaR, MES and SRISK', 'Simulated daily returns (1500 days) for a bank and the banking system, with a joint normal distribution. In CoVaR mode we highlight the bad days of the bank, in MES mode the bad days of the market. On the right is SRISK: the expected capital shortfall after a severe market fall (billion euros).');
    let mode = 0; modeButtons(f, ['CoVaR: if the bank is in trouble', 'MES: if the market crashes'], i => { mode = i; upd(); });
    const sR = slider(f.ctr, { label: 'Correlation ρ', min: 0, max: 0.95, step: 0.05, value: 0.6, format: n2 }, upd);
    const sI = slider(f.ctr, { label: 'Daily standard deviation of the bank σ_i', min: 0.01, max: 0.05, step: 0.001, value: 0.025, format: p1 }, upd);
    const sM = slider(f.ctr, { label: 'Daily standard deviation of the system σ_sys', min: 0.008, max: 0.03, step: 0.001, value: 0.015, format: p1 }, upd);
    const sD = slider(f.ctr, { label: 'Debt D (billion euros)', min: 100, max: 2000, step: 10, value: 900, format: n0 }, upd);
    const sW = slider(f.ctr, { label: 'Market value of equity W (billion euros)', min: 10, max: 300, step: 5, value: 60, format: n0 }, upd);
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
      draw(L, { width: 400, height: 320, autoFit: false, x: { domain: [-xm, xm], label: 'Daily return of the bank', format: p0 }, y: { domain: [-ym, ym], label: 'Daily return of the system', format: p1 },
        legend: mode === 0 ? [{ label: 'Bank ≤ VaR', color: C2, point: true }, { label: 'System VaR', color: MUTED }, { label: 'CoVaR', color: C4 }] : [{ label: 'Market ≤ −2%', color: C2, point: true }, { label: '−MES', color: C4 }],
        series: [{ type: 'points', data: lo, color: MUTED, r: 1.8, ring: false, opacity: 0.35, hover: false }, { type: 'points', data: hi, color: C2, r: 2.6, ring: false, opacity: 0.85, hover: false }].concat(lines) });
      const mx = Math.max(kap * D, (1 - kap) * W * (1 - lrmes), Math.abs(srisk), 1);
      R.innerHTML = `<div class="dbars pos" style="width:100%">${pbar('Required capital: κ·D', kap * D, mx, n1(kap * D))}${pbar('Capital after the crisis: (1−κ)·W·(1−LRMES)', (1 - kap) * W * (1 - lrmes), mx, n1((1 - kap) * W * (1 - lrmes)), false, 'mut')}${pbar(srisk > 0 ? 'SRISK: capital shortfall' : 'SRISK ≤ 0: no shortfall', Math.abs(srisk), mx, n1(srisk), true, srisk > 0 ? 'neg' : '')}</div>
        <p class="scap">LRMES (expected fall of the share price in a −40% market fall over 6 months): <b>${p1(lrmes)}</b>. Leverage (D + W)/W: <b>${n1((D + W) / W)}</b>.</p>`;
      f.out.innerHTML = `<span>Bank VaR (95%): <b>${p2(-varI)}</b></span><span>CoVaR: <b>${p2(covar)}</b> (median: ${p2(covarMed)})</span><span>ΔCoVaR: <b>${p2(dCo)}</b></span><span>MES: <b>${p2(mes)}</b></span><span>SRISK: <b>${n1(srisk)}</b></span>`;
      explain(f.calc, null, [
        ['<b>The return of the system as a function of the bank\'s return</b>: with a joint normal distribution the conditional distribution is normal too.', String.raw`X^{\text{sys}} \mid X^i = x \ \sim\ \mathcal{N}\Big(\rho\frac{\sigma_{\text{sys}}}{\sigma_i}x,\ \sigma_{\text{sys}}^2(1-\rho^2)\Big)`],
        ['<b>CoVaR</b>: put the bank at its own 95% VaR (\\(x = -1.645\\,\\sigma_i\\)) and take the 5% quantile of the conditional distribution of the system.', String.raw`\text{CoVaR} = \sigma_{\text{sys}}\,z\,\big(\rho + \sqrt{1-\rho^2}\big) = ${F(sm * 100, 2)}\%\cdot 1.645\cdot(${F(rho, 2)} + ${F(Math.sqrt(1 - rho * rho), 3)}) = ${F(covar * 100, 2)}\%`],
        ['<b>ΔCoVaR</b>: the difference from the median state (\\(x = 0\\)). This is the contribution of the bank to the tail risk of the system; it does not depend on the bank\'s own standard deviation.', String.raw`\Delta\text{CoVaR} = \rho\,\sigma_{\text{sys}}\,z = ${F(rho, 2)}\cdot ${F(sm * 100, 2)}\%\cdot 1.645 = ${F(dCo * 100, 2)}\%`],
        ['<b>MES</b>: the average loss of the bank on days when the market falls by more than 2%. In the normal case it is \\(\\beta_i\\) multiplied by the conditional average fall of the market.', String.raw`\beta_i = \rho\frac{\sigma_i}{\sigma_{\text{sys}}} = ${F(beta, 3)}, \quad \mathbb{E}[-r_m \mid r_m \le -2\%] = \sigma_{\text{sys}}\frac{\varphi(a)}{\Phi(a)} = ${F(tail * 100, 2)}\%, \quad \text{MES} = ${F(mes * 100, 2)}\%`],
        ['<b>SRISK</b>: the long-run MES (LRMES), then the difference between the 8% capital requirement and the post-crisis value of equity.', String.raw`\text{LRMES} = 1 - e^{-18\cdot ${F(mes, 4)}} = ${F(lrmes, 3)}, \qquad \text{SRISK} = 0.08\cdot ${F(D, 0)} - 0.92\cdot ${F(W, 0)}\cdot ${F(1 - lrmes, 3)} = ${F(srisk, 1)}`],
        [`Try it: with ρ = 0, ΔCoVaR is zero, however risky the bank is by itself. Increase the debt or reduce the market value of equity: SRISK grows fast with leverage, so large, highly leveraged banks that move together with the market get to the top of the list.`, null],
      ]);
    }
    upd();
  }

  // ---------- 3. Hálózattípusok és alapfogalmak ----------
  function vizNet(root) {
    const f = frame(root, 'Types of network and their measures (30 banks)', 'On the left the network (the size of the node is the chosen centrality), on the right the degree distribution. Point at a node to see its degree, clustering and centrality. For the random network the points show the expected number according to the Poisson distribution.');
    let type = 0, cen = 0, seed = 7;
    modeButtons(f, ['Random (Erdős–Rényi)', 'Small world (Watts–Strogatz)', 'Scale-free (Barabási–Albert)', 'Core–periphery'], i => { type = i; upd(); });
    modeButtons(f, ['Size: degree', 'Size: betweenness', 'Size: eigenvector'], i => { cen = i; upd(); });
    const sK = slider(f.ctr, { label: 'Average degree (random network)', min: 1, max: 8, step: 0.5, value: 4, format: n1 }, upd);
    const sB = slider(f.ctr, { label: 'Rewiring probability β (ring, k = 4)', min: 0, max: 1, step: 0.01, value: 0.1, format: n2 }, upd);
    const sM = slider(f.ctr, { label: 'Number of links of a new node m', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const sC = slider(f.ctr, { label: 'Number of core banks', min: 2, max: 10, step: 1, value: 6, format: n0 }, upd);
    const nb = document.createElement('div'); nb.className = 'controls'; nb.innerHTML = '<button class="btn">New random sample</button>'; f.ctr.after(nb);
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
      netSvg(f.plot.children[0], a, P, { aria: 'Network',
        r: i => 4 + 9 * Math.sqrt(cm[i] / cmx), fill: i => (i === top ? C4 : type === 3 && i < sC.value ? C3 : C1),
        title: i => `Bank ${i + 1}: degree ${k[i]}, clustering ${cl[i] ? n2(cl[i].c) : '–'}, betweenness ${n1(bt[i])}, eigenvector ${n2(ev[i])}`, label: () => '' });
      const kmax = Math.max(...k), cnt = new Array(kmax + 1).fill(0); k.forEach(v => cnt[v]++);
      const ser = cnt.map((c, d) => ({ type: 'segment', from: [d, 0], to: [d, c], color: C1, width: Math.max(4, Math.min(16, 220 / (kmax + 1))) }));
      let ymax = Math.max(...cnt);
      if (type === 0) { const pois = []; let pk = Math.exp(-kbar); for (let d = 0; d <= kmax + 2; d++) { pois.push([d, n * pk]); pk *= kbar / (d + 1); } ymax = Math.max(ymax, ...pois.map(p => p[1])); ser.push({ type: 'points', data: pois, color: C4, r: 3.5, name: 'Poisson' }); }
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-0.6, kmax + (type === 0 ? 2.6 : 0.6)], label: 'Degree k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, Math.ceil(ymax * 1.15) + 0.5], label: 'Number of banks', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') },
        series: ser.concat(cnt.map((c, d) => ({ type: 'points', data: [[d, c]], color: C1, r: 0.1, ring: false }))), tooltip: p => `k = ${n0(p[0])}: ${n1(p[1])} bank` });
      const cr = type === 0 ? sK.value / (n - 1) : dens, lr = kbar > 1 ? Math.log(n) / Math.log(kbar) : NaN;
      f.out.innerHTML = `<span>Edges: <b>${L}</b></span><span>Density: <b>${n3(dens)}</b></span><span>Average degree: <b>${n2(kbar)}</b></span><span>Clustering: <b>${n3(Cavg)}</b></span><span>Average path length: <b>${n2(ps.avg)}</b> (diameter ${ps.diam})</span><span>Largest degree: <b>${kmax}</b></span>`;
      const ct = cl[top], names = ['degree', 'betweenness', 'eigenvector centrality'];
      explain(f.calc, null, [
        ['<b>Density and average degree</b>: the number of edges relative to all possible pairs, and counted twice per node.', String.raw`\text{density} = \frac{2\cdot ${L}}{30\cdot 29} = ${F(dens, 3)}, \qquad \bar k = \frac{2\cdot ${L}}{30} = ${F(kbar, 2)}`],
        [`<b>The clustering of the bank with the largest ${names[cen]}</b> (yellow, bank ${top + 1}): there are ${ct ? ct.e : 0} edges among its ${ct ? ct.k : k[top]} neighbours.`, ct ? String.raw`C = \frac{2\cdot ${ct.e}}{${ct.k}\cdot ${ct.k - 1}} = ${F(ct.c, 3)}` : null],
        ['<b>Average clustering</b> (nodes with degree 0 or 1 count as 0) and the reference value of the random network, \\(C_{\\text{rand}} \\approx p\\).', String.raw`\bar C = ${F(Cavg, 3)} \quad\text{vs.}\quad C_{\text{rand}} \approx ${F(cr, 3)}`],
        [`<b>Average path length</b> for the ${ps.pairs} connected pairs (of all ${ps.all} pairs), and the approximation of the random network, \\(\\ell \\approx \\ln n/\\ln \\bar k\\).`, String.raw`\ell = ${F(ps.avg, 2)} \quad\text{vs.}\quad \frac{\ln 30}{\ln ${F(kbar, 2)}} = ${isFinite(lr) ? F(lr, 2) : '\\infty'}`],
        [type === 1 ? `Try it: with β = 0 it is a regular ring (clustering 0.5, long paths). Even β ≈ 0.05–0.1 gives short paths, while clustering hardly falls: this is the small world.`
          : type === 2 ? `Try it: the degree distribution has a long right tail, with a few hubs having many links. When the size shows betweenness, you can see that most of the shortest paths pass through a few hubs: losing these breaks the network into pieces.`
          : type === 3 ? `Try it: the core banks (green) are almost completely connected to each other, and the periphery links only to them. Clustering is low for the banks with a large degree, because their peripheral neighbours do not deal with each other: this is the hallmark of the hierarchical structure.`
          : `Try it: with a small average degree (1–1.5) the network falls apart; above about 1 a large connected component appears (the Erdős–Rényi phase transition). The degree distribution is close to Poisson.`, null],
      ]);
    }
    upd();
  }

  // ---------- 6. Mag–periféria kalibráció ----------
  function vizCP(root) {
    const f = frame(root, 'Core–periphery calibration: error points and coreness', 'On the left the adjacency matrix ordered by degree (the purple frame is the core). Blue: existing link; red: superfluous periphery–periphery link; yellow frame: missing core–core link. On the right the number of error points as a function of the size of the core. Below, the coreness measures of the continuous model.');
    let mode = 0, seed = 3;
    const sk = slider(f.ctr, { label: 'Core size k (the first k banks by degree)', min: 0, max: 10, step: 1, value: 4, format: n0 }, () => upd(false));
    const sN = slider(f.ctr, { label: 'Noise: deviation from the ideal pattern', min: 0, max: 0.4, step: 0.01, value: 0.1, format: n2 }, () => upd(true));
    const sT = slider(f.ctr, { label: 'Size of the true core (simulation)', min: 3, max: 10, step: 1, value: 6, format: n0 }, () => upd(true));
    modeButtons(f, ['Example: 10 banks', 'Simulated interbank market: 24 banks'], i => { mode = i; upd(true); });
    const nb = document.createElement('div'); nb.className = 'controls'; nb.innerHTML = '<button class="btn">Optimal core size</button><button class="btn">New simulated sample</button>'; f.ctr.after(nb);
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
      const cs = 300 / n, off = 22, ord = d.ord; let s = `<svg viewBox="0 0 ${off + 300 + 4} ${off + 300 + 4}" role="img" aria-label="Adjacency matrix">`;
      ord.forEach((v, r) => { s += `<text class="ml" x="${off - 4}" y="${off + r * cs + cs / 2 + 3.5}" text-anchor="end">${names[v]}</text><text class="ml" x="${off + r * cs + cs / 2}" y="${off - 6}" text-anchor="middle">${names[v]}</text>`; });
      let miss = [], extra = [];
      ord.forEach((u, r) => ord.forEach((v, q) => {
        const x = off + q * cs, y = off + r * cs, has = a[u].has(v);
        if (u === v) { s += `<rect class="dg" x="${x + 0.5}" y="${y + 0.5}" width="${cs - 1}" height="${cs - 1}"/>`; return; }
        const cc = r < kk && q < kk, pp = r >= kk && q >= kk;
        if (has) s += `<rect class="${pp ? 'er' : 'on'}" x="${x + 0.5}" y="${y + 0.5}" width="${cs - 1}" height="${cs - 1}"><title>${names[u]}–${names[v]}${pp ? ': superfluous periphery–periphery link' : ''}</title></rect>`;
        else if (cc) s += `<rect class="ms" x="${x + 1.5}" y="${y + 1.5}" width="${cs - 3}" height="${cs - 3}"><title>${names[u]}–${names[v]}: missing core–core link</title></rect>`;
        if (r < q) { if (has && pp) extra.push(names[u] + '–' + names[v]); if (!has && cc) miss.push(names[u] + '–' + names[v]); }
      }));
      if (kk > 0) s += `<rect class="cb" x="${off}" y="${off}" width="${kk * cs}" height="${kk * cs}"/>`;
      f.plot.children[0].innerHTML = s + '</svg>';
      const Zd = d.Z.map((z, i) => [i, z]), zmax = Math.max(...d.Z);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [-0.5, n + 0.5], label: 'Core size k', format: v => (Math.abs(v - Math.round(v)) < 1e-9 ? n0(v) : '') }, y: { domain: [0, zmax * 1.12 + 1], label: 'Number of error points Z', format: n0 },
        legend: [{ label: 'Z(k)', color: C1 }, { label: 'chosen k', color: C4 }, { label: 'optimum k*', color: C3, point: true }],
        series: [{ type: 'line', data: Zd, color: C1, width: 2, hover: false }, { type: 'points', data: Zd, color: C1, r: 3 }, { type: 'vline', value: kk, color: C4, dash: '6 4', width: 1.6 }, { type: 'points', data: [[d.best, d.Z[d.best]]], color: C3, r: 6 }],
        tooltip: p => `k = ${n0(p[0])}: ${n0(p[1])} error points` });
      const ordc = c.cn.map((v, i) => i).sort((x, y) => c.cn[y] - c.cn[x]);
      low.innerHTML = `<div class="dbars pos" style="width:100%">${ordc.map(i => pbar(`${names[i]}${truth && truth.has(i) ? ' ★' : ''} · k = ${k[i]}`, c.cn[i], 1, n2(c.cn[i]), false, core.has(i) ? '' : 'mut')).join('')}</div><p class="scap">The bars show the coreness measure restricted to the interval [0, 1]; coloured bar: in the core of the discrete model with the chosen k, grey: periphery. The letter is the bank, k is its degree${truth ? '; ★: it is in the true core of the simulation' : ''}.</p>`;
      const rc = corr(k, c.c), Zk = d.Z[kk];
      let hit = ''; if (truth) { const fc = new Set(d.ord.slice(0, d.best)); let ok = 0; truth.forEach(v => { if (fc.has(v)) ok++; }); hit = `<span>Found from the true core: <b>${ok}/${truth.size}</b></span>`; }
      f.out.innerHTML = `<span>Error points with k = ${kk}: <b>${Zk}</b></span><span>Optimum: <b>k* = ${d.best}</b>, Z = ${d.Z[d.best]}</span><span>Core: <b>${d.ord.slice(0, kk).map(i => names[i]).join(', ') || '–'}</b></span>${hit}<span>Degree–coreness correlation: <b>${n2(rc)}</b></span>`;
      const show8 = Math.min(n, Math.max(4, Math.min(6, d.best + 2))), kseq = d.ord.slice(0, show8).map(i => k[i]);
      explain(f.calc, null, [
        ['<b>Initial number of errors</b>: if every bank is peripheral, every existing edge is an error point (a periphery–periphery link).', String.raw`Z_0 = \frac{1}{2}\sum_i k_i = \frac{${k.reduce((x, y) => x + y, 0)}}{2} = ${d.Z[0]}`],
        [`<b>Recursion</b> in decreasing order of degree, up to the neighbourhood of the optimum (degrees of the first ${show8} banks: ${kseq.join(', ')}). If the degree of the next bank is larger than the number of those already in the core, the error falls.`, (() => { const it = d.Z.slice(1, show8 + 1).map((z, i) => String.raw`Z_{${i + 1}} = ${d.Z[i]} + ${i} - ${kseq[i]} = ${z}`), rows = []; for (let q = 0; q < it.length; q += 3) rows.push(it.slice(q, q + 3).join(',\\quad ')); return String.raw`\begin{gathered}${rows.join(',\\\\[3pt] ')}${show8 < n ? ',\\ \\dots' : ''}\end{gathered}`; })()],
        [`<b>The error points of the chosen k = ${kk}</b>: ${miss.length} missing core–core links${miss.length ? ' (' + miss.slice(0, 8).join(', ') + (miss.length > 8 ? ', …' : '') + ')' : ''} and ${extra.length} superfluous periphery–periphery links${extra.length ? ' (' + extra.slice(0, 8).join(', ') + (extra.length > 8 ? ', …' : '') + ')' : ''}.`, String.raw`Z_{${kk}} = ${miss.length} + ${extra.length} = ${Zk}`],
        ['<b>Continuous model</b>: we estimate the coreness measure iteratively, for every bank with the others fixed (the derivative of the squared error is zero), clipping the result between 0 and 1.', String.raw`c_i = \frac{\sum_{j\neq i} A_{ij}c_j}{\sum_{j\neq i}c_j^2} \to [0, 1]: \quad ${ordc.slice(0, 3).map(i => String.raw`c_{\text{${names[i]}}} = ${F(c.c[i], 3)}`).join(',\\ ')}, \qquad \sum_{i\neq j}(A_{ij} - c_ic_j)^2 = ${F(c.sse, 2)}`],
        [mode === 0 ? `Try it: with the choice k = 5, H also gets into the core; the H–I edge is then no longer an error, but there will be 3 missing links in the core (H–A and H–B besides C–D), so Z = 3. Notice that the coreness of D is larger than that of C although their degrees are the same, because the peripheral partners of D (H, I) have higher coreness themselves.`
          : `Try it: with little noise the calibration finds the true core exactly. Increase the noise above 0.3: the curve of the error points becomes flatter and the optimum uncertain, but the coreness measure changes gradually and still ranks the banks well.`, null],
      ]);
    }
    upd(true);
  }

  // ---------- 7. Fertőzés-szimuláció ----------
  function vizCont(root) {
    const f = frame(root, 'A wave of defaults in the interbank network (Furfine-type simulation, 25 banks)', 'Every bank has assets of 100, of which the proportion θ is interbank loans, distributed equally among its partners. After the initial default (red) the creditors lose the LGD part of their exposure; a bank that loses more than its capital fails in the next round (the number is that of the round). Right: how large a wave the default of each bank starts, according to its degree.');
    let type = 1;
    modeButtons(f, ['Random network', 'Scale-free network', 'Core–periphery network'], i => { type = i; upd(); }, 1);
    const sS = slider(f.ctr, { label: 'The first bank to default (rank by degree)', min: 1, max: 25, step: 1, value: 1, format: n0 }, upd);
    const sE = slider(f.ctr, { label: 'Capital E (% of assets)', min: 1, max: 12, step: 0.5, value: 4, format: v => n1(v) + '%' }, upd);
    const sT = slider(f.ctr, { label: 'Proportion of interbank assets θ', min: 0.05, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const sL = slider(f.ctr, { label: 'Loss rate LGD', min: 0.1, max: 1, step: 0.05, value: 1, format: p0 }, upd);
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
      netSvg(f.plot.children[0], a, P, { aria: 'Wave of defaults',
        r: i => 6 + 1.1 * Math.sqrt(k[i]) * 2, fill: i => (res.rnd[i] === 0 ? C2 : res.rnd[i] > 0 ? C4 : 'var(--surface-2)'), stroke: i => (res.rnd[i] < 0 ? C1 : null),
        hot: (i, j) => (res.rnd[i] >= 0 && res.rnd[j] >= 0), label: i => (res.rnd[i] >= 0 ? String(res.rnd[i]) : ''),
        title: i => `Bank ${i + 1}: degree ${k[i]}, exposure per partner ${n1(th * 100 / k[i])}, loss ${n1(res.loss[i])}, capital ${n1(E)}${res.rnd[i] >= 0 ? ', default in round ' + res.rnd[i] + '' : ''}` });
      const all = ord.map(i => [k[i], cascade(a, i, E, th, lgd).rnd.filter(r => r >= 0).length / n]);
      const kmax = Math.max(...k);
      draw(f.plot.children[1], { width: 380, height: 300, autoFit: false, x: { domain: [0, kmax + 1], label: 'Degree of the initial bank', format: n0 }, y: { domain: [0, 1.08], label: 'Proportion of defaulted banks', format: p0 },
        legend: [{ label: 'default of individual banks', color: C1, point: true }, { label: 'the chosen bank', color: C2, point: true }],
        series: [{ type: 'points', data: all, color: C1, r: 4, opacity: 0.8 }, { type: 'points', data: [[k[start], failed / n]], color: C2, r: 7 }], tooltip: p => `degree ${n0(p[0])}: ${p0(p[1])}` });
      const avg = all.reduce((s, p) => s + p[1], 0) / n, thr = E / (lgd * th * 100);
      f.out.innerHTML = `<span>Defaulted: <b>${failed} / ${n}</b> banks</span><span>Rounds: <b>${res.rounds}</b></span><span>Average wave (any bank): <b>${p0(avg)}</b></span><span>Failure threshold: default of more than <b>${p0(thr)}</b> of the partners</span>`;
      const vulnK = Math.floor(1 / thr - 1e-9);
      explain(f.calc, null, [
        [`<b>Exposure per partner</b>: every partner of the initial bank (number ${start + 1} in the drawing, degree ${k[start]}) lent it the \\(1/k_i\\) part of its own interbank assets.`, String.raw`X_{i,\text{cpty}} = \frac{\theta\cdot 100}{k_i} = \frac{${F(th * 100, 0)}}{k_i}`],
        ['<b>Condition of failure</b>: bank \\(i\\) defaults if the loss caused by its defaulted partners (\\(f_i\\)) exceeds its capital.', String.raw`f_i\cdot\frac{\text{LGD}\cdot\theta\cdot 100}{k_i} > E \iff \frac{f_i}{k_i} > \frac{${F(E, 1)}}{${F(lgd, 2)}\cdot ${F(th * 100, 0)}} = ${F(thr, 3)}`],
        [vulnK >= 1 ? `<b>Vulnerable banks</b>: for a bank with at most ${vulnK} partners even the default of a single partner is fatal (\\(1/k_i > ${F(thr, 3)}\\)). These pass the wave on.` : `<b>There is no vulnerable bank</b>: even a bank with a single partner survives the default of that partner, because \\(1 \\le ${F(thr, 3)}\\cdot k_i\\).`, null],
        [`<b>Result</b>: in ${res.rounds} rounds ${failed} banks defaulted. By round: ${Array.from({ length: res.rounds + 1 }, (_, r) => `Round ${r}: ${res.rnd.filter(x => x === r).length}`).join('; ')}.`, null],
        ['Try it: in the scale-free network set the first default to the bank with the largest degree (1), then to a small one (20–25). Then raise the capital from 4% to 6%: the wave collapses suddenly at a threshold, not gradually (robust yet fragile). In the core–periphery network the default of a core bank drags almost the whole periphery with it.', null],
      ]);
    }
    upd();
  }

  // ---------- 8. G-SIB-pontszám és pufferek ----------
  function vizBuf(root) {
    const f = frame(root, 'G-SIB score and the combined buffer requirement', 'The share of an imaginary bank in the total of the Basel sample by category (%). The score is in basis points; the bucket determines the G-SIB buffer. Below, the total CET1 requirement as a % of risk-weighted assets.');
    const cats = [['Size', 2.4], ['Interconnectedness', 3.0], ['Substitutability', 2.0], ['Complexity', 3.4], ['Cross-border act.', 3.0]];
    const ss = cats.map(([l, v]) => slider(f.ctr, { label: `${l}: share of the sample`, min: 0, max: 9, step: 0.1, value: v, format: x => n1(x) + '%' }, upd));
    const sO = slider(f.ctr, { label: 'O-SII buffer (national authority)', min: 0, max: 3, step: 0.25, value: 1, format: x => n2(x) + '%' }, upd);
    const sG = slider(f.ctr, { label: 'Credit/GDP gap (percentage points)', min: -10, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    const sY = slider(f.ctr, { label: 'Systemic risk buffer', min: 0, max: 5, step: 0.5, value: 0, format: x => n1(x) + '%' }, upd);
    const low = document.createElement('div'); low.className = 'plot'; f.plot.after(low);
    const B = [[130, 1], [230, 1.5], [330, 2], [430, 2.5], [530, 3.5], [630, 4.5]];
    function upd() {
      const sc = ss.map((s, i) => 100 * (i === 2 ? Math.min(s.value, 5) : s.value)), score = sc.reduce((x, y) => x + 0.2 * y, 0);
      let bk = -1; B.forEach(([t], i) => { if (score >= t) bk = i; }); const gsib = bk >= 0 ? B[Math.min(bk, 4)][1] + (bk > 4 ? 1 : 0) : 0;
      const gap = sG.value, ccyb = gap <= 2 ? 0 : gap >= 10 ? 2.5 : (gap - 2) / 8 * 2.5, osii = sO.value, syrb = sY.value, sys = Math.max(gsib, osii), tot = 4.5 + 2.5 + ccyb + sys + syrb;
      const segs = [['not a G-SIB', 0, 130], ['bucket 1 · 1%', 130, 230], ['2. · 1.5%', 230, 330], ['3. · 2%', 330, 430], ['4. · 2.5%', 430, 530], ['5. · 3.5%', 530, 630]];
      f.plot.innerHTML = `<div class="gscale">${segs.map(([t, a, b], i) => `<span class="${i === bk + 1 ? 'on' : ''}" style="flex:${b - a}">${t}</span>`).join('')}<b style="left:${Math.min(99, score / 630 * 100).toFixed(1)}%">${n0(score)} bp</b></div>
        <p class="scap">Category scores (basis points):</p><div class="dbars pos" style="width:100%">${cats.map(([l], i) => pbar(l + ' (20%)', sc[i], 900, n0(sc[i]) + ' bp' + (i === 2 && ss[2].value > 5 ? ' (cap)' : ''), false, '')).join('')}</div>`;
      const mx = 14;
      low.innerHTML = `<p class="scap">CET1 requirement as a % of risk-weighted assets:</p><div class="dbars pos" style="width:100%">${pbar('CET1 minimum', 4.5, mx, '4.50%', false, 'mut')}${pbar('Capital conservation buffer', 2.5, mx, '2.50%')}${pbar('Countercyclical buffer', ccyb, mx, n2(ccyb) + '%')}${pbar(`max(G-SII ${n1(gsib)}%; O-SII ${n2(osii)}%)`, sys, mx, n2(sys) + '%')}${pbar('Systemic risk buffer', syrb, mx, n2(syrb) + '%')}${pbar('Total CET1 requirement', tot, mx, n2(tot) + '%', true, 'neg')}</div><p class="scap">The Pillar 2 requirement (P2R) and the supervisory guidance (P2G) come on top of this; to the 3% minimum of the leverage ratio G-SIBs add half of the G-SIB buffer (here: ${n2(3 + gsib / 2)}%).</p>`;
      f.out.innerHTML = `<span>Score: <b>${n0(score)} bp</b></span><span>${bk >= 0 ? `G-SIB, <b>bucket ${bk + 1}</b>` : '<b>Not a G-SIB</b> (below 130 bp)'}</span><span>G-SIB buffer: <b>${n1(gsib)}%</b></span><span>Countercyclical: <b>${n2(ccyb)}%</b></span><span>Total CET1: <b>${n2(tot)}%</b></span>`;
      explain(f.calc, null, [
        ['<b>Category score</b>: the share of the bank in the total of the sample, in basis points (1% = 100 bp). Substitutability can give at most 500 bp.', String.raw`${cats.map(([l], i) => String.raw`\text{${l.split(' ')[0]}: } ${F(sc[i], 0)}`).join(',\\quad ')}\ \text{(bp)}`],
        ['<b>Total score</b>: the five categories with an equal weight of 20%.', String.raw`0.2\cdot(${sc.map(v => F(v, 0)).join(' + ')}) = ${F(score, 0)}\ \text{bp}`],
        [`<b>Bucket</b>: ${bk >= 0 ? `${F(score, 0)} bp falls into the band ${B[bk][0]}–${B[bk][0] + 99} bp, this is bucket ${bk + 1}, an additional ${n1(gsib)}% of CET1.` : 'the score is below 130 bp, so the bank is not globally systemically important.'}`, null],
        ['<b>Countercyclical buffer</b> with the Basel guide: it grows linearly from 0 to 2.5% as the credit/GDP gap goes from 2 to 10 percentage points.', String.raw`\text{CCyB} = ${gap <= 2 ? String.raw`0\ (\text{gap} \le 2)` : gap >= 10 ? String.raw`2.5\%\ (\text{gap} \ge 10)` : String.raw`\frac{${F(gap, 1)} - 2}{8}\cdot 2.5\% = ${F(ccyb, 3)}\%`}`],
        ['<b>Combined requirement</b>: the larger of the G-SII and O-SII buffers, with the systemic risk buffer added.', String.raw`4.5\% + 2.5\% + ${F(ccyb, 2)}\% + \max(${F(gsib, 1)}\%;\ ${F(osii, 2)}\%) + ${F(syrb, 1)}\% = ${F(tot, 2)}\%`],
        ['Try it: increase size and complexity until the bank passes 330 bp. Notice that above 5% substitutability no longer increases the score (cap), and that with a high O-SII buffer a rise in the G-SIB bucket matters only if it exceeds that.', null],
      ]);
    }
    upd();
  }

  KT.topicsEn['pkk/t14'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        A: ['Adjacency matrix (A)', 'A_ij = 1 if there is a link (exposure) between banks i and j, otherwise 0.'], k: ['Degree (k_i)', 'The number of links (partners) of bank i.'],
        kbar: ['Average degree', 'k̄ = 2L/n.'], L: ['Number of edges (L)', 'The number of links in the network.'], Li: ['L_i', 'The number of edges between the neighbours of bank i.'], n: ['n', 'The number of nodes (banks).'],
        C: ['Clustering (C_i)', 'The proportion of existing links between neighbours among the possible ones: 2L_i/(k_i(k_i − 1)).'], d: ['d_ij', 'The length of the shortest path between i and j.'], ell: ['ℓ', 'Average shortest path length.'],
        Z: ['Number of error points (Z_i)', 'The number of deviations from the ideal core–periphery pattern if the first i banks by degree are in the core.'],
        c: ['Coreness (c_i)', 'In the continuous core–periphery model: A_ij ≈ c_i·c_j; the larger it is, the more the bank belongs to the core.'], u: ['u_i', 'Lending (outgoing) coreness in a directed network.'], v: ['v_j', 'Borrowing (incoming) coreness in a directed network.'],
        dl: ['δ_ij', 'An element of the ideal core–periphery pattern: core–core 1, periphery–periphery 0, otherwise free.'], sg: ['σ_st', 'The number of shortest paths between s and t; σ_st(i): those of them that pass through i.'], x: ['x_i', 'Eigenvector centrality.'],
        rho: ['ρ', 'The correlation of the returns of the bank and the system.'], sig: ['σ', 'Daily standard deviation of returns (σ_i: bank, σ_sys: system).'], CoVaR: ['CoVaR', 'The VaR of the system given that the bank is at its own VaR.'], dCoVaR: ['ΔCoVaR', 'The increase in CoVaR relative to the median state: the contribution of the bank to systemic risk.'],
        VaR: ['VaR', 'Value at risk: the loss does not exceed it with a given probability.'], MES: ['MES', 'Marginal expected shortfall: the average loss of the bank on the bad days of the market.'], LRMES: ['LRMES', 'Long-run MES: the expected fall of the bank\'s share price in a 40% market fall over 6 months; ≈ 1 − e^(−18·MES).'],
        SRISK: ['SRISK', 'Expected capital shortfall after a severe market fall: κD − (1−κ)W(1−LRMES).'], D: ['D', 'The debt of the bank (book value of its liabilities).'], W: ['W', 'The market value of the bank\'s equity (market capitalisation).'], kap: ['κ', 'The prudential capital requirement in SRISK (8%; k in the literature).'],
        z: ['z_q', 'The quantile of the standard normal distribution (1.645 at 95%).'], beta: ['β_i', 'The beta of the bank to the system: ρσ_i/σ_sys.'], X: ['X', 'Return or exposure; X_ij: the exposure of i to j.'], r: ['r', 'Daily return (r_i: bank, r_m: market).'],
        CR: ['CR_m', 'Concentration ratio: the joint market share of the largest m participants.'], HHI: ['HHI', 'Herfindahl–Hirschman index: the sum of the squares of the market shares.'], s: ['s_i', 'The market share of bank i; s_(i): the shares in decreasing order.'], LGD: ['LGD', 'Loss given default: the unrecovered part of the exposure.'], th: ['θ', 'The proportion of interbank assets in total assets.'], E: ['E_i', 'The capital of the bank (in the same unit as the assets).'], f: ['f_i', 'The number of defaulted partners of bank i.'],
        p: ['p_i', 'Eisenberg–Noe: the actual payment of bank i; p̄_i: its total liabilities.'], Pi: ['Π_ji', 'The proportion of the liabilities of bank j due to bank i.'], e: ['e_i', 'The external (non-interbank) assets of the bank.'], Ex: ['𝔼', 'Expected value.'], Nf: ['φ, Φ', 'The standard normal density and distribution function.'],
      },
      symbols: [
        [String.raw`(?<![A-Za-z\\{_])A_\{ij\}`, 'A'], [String.raw`(?<![A-Za-z\\{_])k_(?:i|1|\{i-1\})(?![A-Za-z_])`, 'k'], [String.raw`\\bar k`, 'kbar'], [String.raw`(?<![A-Za-z\\{_])L_i(?![A-Za-z_])`, 'Li'], [String.raw`(?<![A-Za-z\\{_])L(?![A-Za-z_\\])`, 'L'],
        [String.raw`(?<![A-Za-z\\{_])C(?:_i|_\{\\text\{rand\}\}|\(k\))?(?![A-Za-z_])|\\bar C`, 'C'], [String.raw`d_\{ij\}`, 'd'], [String.raw`\\ell`, 'ell'], [String.raw`(?<![A-Za-z\\{_])Z_(?:\{(?:[^{}]|\{[^{}]*\})*\}|[0-9i])`, 'Z'],
        [String.raw`(?<![A-Za-z\\{_])c_(?:i|j|\{\\text\{[A-Z]\}\})(?![A-Za-z_])`, 'c'], [String.raw`(?<![A-Za-z\\{_])u_i(?![A-Za-z_])`, 'u'], [String.raw`(?<![A-Za-z\\{_])v_j(?![A-Za-z_])`, 'v'], [String.raw`\\delta_\{ij\}`, 'dl'], [String.raw`\\sigma_\{st\}(?:\(i\))?`, 'sg'],
        [String.raw`\\rho`, 'rho'], [String.raw`\\sigma(?:_i|_\{\\text\{rsz\}\})?`, 'sig'], [String.raw`\\Delta\\text\{CoVaR\}`, 'dCoVaR'], [String.raw`\\text\{CoVaR\}(?:\^\{(?:[^{}]|\{[^{}]*\})*\})?(?:_q)?`, 'CoVaR'], [String.raw`\\text\{VaR\}(?:\^i)?(?:_q)?`, 'VaR'],
        [String.raw`\\text\{LRMES\}(?:_i)?`, 'LRMES'], [String.raw`\\text\{MES\}(?:_i)?`, 'MES'], [String.raw`\\text\{SRISK\}(?:_i)?`, 'SRISK'], [String.raw`(?<![A-Za-z\\{_])D_i(?![A-Za-z_])`, 'D'], [String.raw`(?<![A-Za-z\\{_])W(?:_i)?(?![A-Za-z_])`, 'W'], [String.raw`\\kappa`, 'cap'],
        [String.raw`z_(?:q|\{0\{,\}95\})`, 'z'], [String.raw`\\beta_i`, 'beta'], [String.raw`X\^\{\\text\{rsz\}\}|X\^i|X_\{ij\}`, 'X'], [String.raw`(?<![A-Za-z\\{_])r_(?:i|m)(?![A-Za-z_])`, 'r'],
        [String.raw`\\text\{LGD\}`, 'LGD'], [String.raw`\\text\{CR\}_m`, 'CR'], [String.raw`\\text\{HHI\}`, 'HHI'], [String.raw`s_\{\(i\)\}|(?<![A-Za-z\\{_])s_i(?![A-Za-z_])`, 's'], [String.raw`\\theta`, 'th'], [String.raw`(?<![A-Za-z\\{_])E_i(?![A-Za-z_])`, 'E'], [String.raw`(?<![A-Za-z\\{_])f_i(?![A-Za-z_])`, 'f'],
        [String.raw`\\bar p_i|(?<![A-Za-z\\{_])p_(?:i|j)(?![A-Za-z_])`, 'p'], [String.raw`\\Pi_\{ji\}`, 'Pi'], [String.raw`(?<![A-Za-z\\{_])e_i(?![A-Za-z_])`, 'e'], [String.raw`\\mathbb\{E\}`, 'Ex'], [String.raw`\\varphi|\\Phi`, 'Nf'],
      ],
      terms: [
        ['systemic risk', 'Systemic risk', 'A disruption of all or part of the financial system that has serious effects on the real economy.'], ['contagion', 'Contagion', 'The spread of the trouble of one institution to others, directly or indirectly.'],
        ['core–periphery', 'Core–periphery structure', 'A densely connected core and a periphery that is linked to the core but hardly within itself.'], ['coreness', 'Coreness measure', 'The estimated parameter of the continuous core–periphery model: A_ij ≈ c_i·c_j.'],
        ['clustering', 'Clustering', 'The proportion of links among the neighbours.'], ['density', 'Density', 'The proportion of existing links among all possible ones.'], ['degree', 'Degree', 'The number of links of a node.'],
        ['betweenness', 'Betweenness', 'The proportion of the shortest paths that pass through the node.'], ['eigenvector centrality', 'Eigenvector centrality', 'A node is important if it has important neighbours: x = λ⁻¹Ax.'],
        ['scale-free', 'Scale-free network', 'Power law degree distribution, preferential attachment, hubs (Barabási–Albert).'], ['small world', 'Small-world network', 'Short paths and high clustering (Watts–Strogatz).'],
        ['random network', 'Random network', 'Independent edges with equal probability; Poisson degree (Erdős–Rényi).'], ['hierarchical', 'Hierarchical network', 'Clustering falls with the degree: C(k) ~ 1/k.'],
        ['G-SIB', 'G-SIB', 'Global systemically important bank; the list is published by the FSB every year.'], ['O-SII', 'O-SII', 'Other (domestic) systemically important institution; designated by the national authority.'], ['SIFI', 'SIFI', 'Systemically important financial institution.'],
        ['countercyclical', 'Countercyclical capital buffer', 'A capital buffer built up in a credit boom and released in a crisis (0–2.5%).'], ['systemic risk buffer', 'Systemic risk buffer', 'A capital buffer prescribed for structural, non-cyclical systemic risks.'],
        ['macroprudential', 'Macroprudential regulation', 'Regulation aimed at the stability of the financial system as a whole.'], ['fire sale', 'Fire sale', 'The sale of assets because of a lack of capital or liquidity, which pushes prices down.'],
        ['counterparty limit', 'Counterparty limit', 'The largest (unsecured) exposure that can be taken towards one counterparty.'], ['TLAC', 'TLAC', 'Total loss-absorbing capacity: funding that can be written down in resolution (18% of RWA for G-SIBs).'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizCoVaR(c.querySelector('#viz-covar')); vizNet(c.querySelector('#viz-net')); vizCP(c.querySelector('#viz-cp')); vizCont(c.querySelector('#viz-cont')); vizBuf(c.querySelector('#viz-buf'));
      wireJumps(c);
    },
  };
})();
