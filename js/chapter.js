/* Közös fejezetépítő az angol nyelvű vizsgafejezetekhez.
   KT.chapter({...}) egy adatobjektumból állítja elő a teljes oldalt: hero, menü, elmélet, ábrák, mintaválaszok,
   feladatok, teszt, összefoglaló. A témafájl csak a tartalmat írja le, a szerkezet minden fejezetben azonos.

   Mezők: id, kicker, title, lead, tex (hero képlet), legend [[osztály, felirat]], story [[szakasz, svg, cím, alcím]] (4 db),
   secs [[id, menüfelirat, cím, html]] (az első a 0. szakasz), qa [[kérdés, válasz, [kulcselemek]]],
   probs [[cím, szöveg, [[lépés, html]]]], mcq [[kérdés, [a, b, c], jó, magyarázat]],
   sum { formulas [[kérdés, képlet, figyelmeztetés]], mistakes [[hibás, helyes]], terms [[fogalom, mondat]], goals [[cél, hol]], note },
   deals, viz { név: fn(elem, eszközök) }, defs, symbols [[TeX, kulcs]], terms [[minta, cím, magyarázat]].
   A szövegben <viz name> ábrát, <deal name> ügyletábrát jelöl. */
(function () {
  const K = KTPlot, { num, pct, fmtTex, pTex } = K.en;
  const p0 = pct(0), p1 = pct(1), p2 = pct(2), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const whole = v => Math.abs(v - Math.round(v)) < 1e-6;
  const thousands = (s, sep) => { const [a, b] = s.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, sep) + (b ? '.' + b : ''); };
  // Eloszlások a próbákhoz: t, khi-négyzet, F (nem teljes béta- és gammafüggvényből)
  const lg = x => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = x, t = x + 5.5, s = 1.000000000190015; t -= (x + 0.5) * Math.log(t); for (const k of c) s += k / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
  const betaI = (x, a, b) => {
    if (x <= 0) return 0; if (x >= 1) return 1;
    if (x > (a + 1) / (a + b + 2)) return 1 - betaI(1 - x, b, a);
    const S = 1e-300, fix = v => Math.abs(v) < S ? S : v; let c = 1, d = 1 / fix(1 - (a + b) * x / (a + 1)), h = d;
    for (let m = 1; m < 400; m++) {
      let e = m * (b - m) * x / ((a + 2 * m - 1) * (a + 2 * m)); d = 1 / fix(1 + e * d); c = fix(1 + e / c); h *= d * c;
      e = -(a + m) * (a + b + m) * x / ((a + 2 * m) * (a + 2 * m + 1)); d = 1 / fix(1 + e * d); c = fix(1 + e / c); h *= d * c;
      if (Math.abs(d * c - 1) < 1e-13) break;
    }
    return Math.exp(lg(a + b) - lg(a) - lg(b) + a * Math.log(x) + b * Math.log(1 - x)) * h / a;
  };
  const gammaP = (a, x) => {
    if (x <= 0) return 0; const k = Math.exp(-x + a * Math.log(x) - lg(a));
    if (x < a + 1) { let s = 1 / a, t = s; for (let n = 1; n < 2000; n++) { t *= x / (a + n); s += t; if (t < s * 1e-14) break; } return s * k; }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 2000; i++) { const e = -i * (i - a); b += 2; d = 1 / (e * d + b || 1e-300); c = b + e / c || 1e-300; h *= d * c; if (Math.abs(d * c - 1) < 1e-14) break; }
    return 1 - k * h;
  };
  const inv = (F, p, a, b) => { while (F(b) < p) b *= 2; while (F(a) > p) a *= 2; for (let i = 0; i < 90; i++) { const m = (a + b) / 2; if (F(m) < p) a = m; else b = m; } return (a + b) / 2; };
  const tCdf = (t, v) => { const q = betaI(v / (v + t * t), v / 2, 0.5) / 2; return t > 0 ? 1 - q : q; }, chiCdf = (x, v) => gammaP(v / 2, x / 2), fCdf = (x, a, b) => x <= 0 ? 0 : betaI(a * x / (a * x + b), a / 2, b / 2);
  const DIST = {
    tCdf, chiCdf, fCdf,
    tInv: (p, v) => inv(x => tCdf(x, v), p, -10, 10), chiInv: (p, v) => inv(x => chiCdf(x, v), p, 0, 10), fInv: (p, a, b) => inv(x => fCdf(x, a, b), p, 0, 10),
    tPdf: (t, v) => Math.exp(lg((v + 1) / 2) - lg(v / 2) - 0.5 * Math.log(v * Math.PI) - (v + 1) / 2 * Math.log(1 + t * t / v)),
    chiPdf: (x, v) => x <= 0 ? 0 : Math.exp((v / 2 - 1) * Math.log(x) - x / 2 - v / 2 * Math.LN2 - lg(v / 2)),
    fPdf: (x, a, b) => x <= 0 ? 0 : Math.exp(lg((a + b) / 2) - lg(a / 2) - lg(b / 2) + a / 2 * Math.log(a / b) + (a / 2 - 1) * Math.log(x) - (a + b) / 2 * Math.log(1 + a * x / b)),
  };
  // tízezertől ezres tagolás
  const grp = d => v => Math.abs(v) >= 9999.5 ? thousands(num(d)(v), ',') : num(d)(v), grpTex = (v, d = 2) => Math.abs(v) >= 9999.5 ? thousands(fmtTex(v, d), '{,}') : fmtTex(v, d);
  // Segédek a fejezetek ábráihoz
  KT.tools = {
    ...K, num, pct, p0, p1, p2, n0: grp(0), n1: grp(1), n2: grp(2), n3: grp(3), n4: grp(4), F: grpTex, P: pTex, explain: K.en.explain,
    FP: (v, d = 2) => v < 0 ? `(${grpTex(v, d)})` : grpTex(v, d), PP: (v, d = 2) => v < 0 ? `(${pTex(v, d)})` : pTex(v, d),
    C1: 'var(--series-1)', C2: 'var(--series-2)', C3: 'var(--series-3)', C4: 'var(--neon-amber)', C5: 'var(--neon-violet)', MUTED: 'var(--text-secondary)',
    // tengelyfeliratok: tizedes csak ott, ahol a beosztás igényli
    an: v => (whole(v) ? n0 : whole(v * 10) ? n1 : n2)(v), ap: v => (whole(v * 100) ? p0 : whole(v * 1000) ? p1 : p2)(v),
    // ezres tagolás kiíráshoz és képlethez
    big: (v, d = 0) => thousands(num(d)(v), ','), bigTex: (v, d = 0) => thousands(fmtTex(v, d), '{,}'),
    sp: f => v => (v > 0 ? '+' : '') + f(v),
    ...DIST,
    mean: a => a.reduce((s, v) => s + v, 0) / a.length,
    sdev(a) { const m = a.reduce((s, v) => s + v, 0) / a.length; return Math.sqrt(a.reduce((s, v) => s + (v - m) ** 2, 0) / (a.length - 1)); },
    // gomb a csúszkák mellé (pl. új véletlen futás)
    button(f, text, fn) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = text; b.style.cssText = 'font:inherit;font-size:14px;padding:6px 14px;border-radius:8px;border:1px solid var(--accent);background:var(--surface-2);color:var(--text-primary);cursor:pointer'; b.addEventListener('click', fn); f.ctr.appendChild(b); return b; },
    // hisztogram lépcsős vonala: { pts, max, w }
    hist(vals, lo, hi, k) { const w = (hi - lo) / k, c = Array(k).fill(0); vals.forEach(v => { const i = Math.floor((v - lo) / w); if (i >= 0 && i < k) c[i]++; }); const pts = [[lo, 0]]; c.forEach((x, i) => pts.push([lo + i * w, x / vals.length], [lo + (i + 1) * w, x / vals.length])); pts.push([hi, 0]); return { pts, max: Math.max(...c) / vals.length, w }; },
    // kitöltött sáv két görbe között: band(xs, alsó, felső, szín, átlátszóság)
    band: (xs, lo, hi, color, opacity = 0.2) => ({ type: 'area', data: [...xs.map(x => [x, hi(x)]), ...[...xs].reverse().map(x => [x, lo(x)])], base: lo(xs[0]), color, opacity }),
    // többváltozós legkisebb négyzetek; X soronként a magyarázó változók (állandó nélkül)
    mols(X, y) {
      const n = y.length, Z = X.map(r => [1, ...r]), m = Z[0].length, A = Array.from({ length: m }, (_, i) => Array.from({ length: 2 * m }, (_, j) => j < m ? Z.reduce((s, r) => s + r[i] * r[j], 0) : +(j - m === i)));
      for (let i = 0; i < m; i++) { let q = i; for (let r = i + 1; r < m; r++) if (Math.abs(A[r][i]) > Math.abs(A[q][i])) q = r; [A[i], A[q]] = [A[q], A[i]]; const d = A[i][i] || 1e-12; for (let j = 0; j < 2 * m; j++) A[i][j] /= d; for (let r = 0; r < m; r++) if (r !== i) { const c = A[r][i]; for (let j = 0; j < 2 * m; j++) A[r][j] -= c * A[i][j]; } }
      const V = A.map(r => r.slice(m)), xy = Z[0].map((_, i) => Z.reduce((s, r, t) => s + r[i] * y[t], 0)), b = V.map(r => r.reduce((s, v, j) => s + v * xy[j], 0)), e = y.map((v, t) => v - Z[t].reduce((s, z, j) => s + z * b[j], 0));
      const my = y.reduce((s, v) => s + v, 0) / n, sst = y.reduce((s, v) => s + (v - my) ** 2, 0), sse = e.reduce((s, v) => s + v * v, 0), k = m - 1, mse = sse / (n - k - 1), se = V.map((r, i) => Math.sqrt(mse * r[i])), r2 = 1 - sse / sst;
      return { n, k, b, V, e, sst, sse, ssr: sst - sse, mse, se, t: b.map((v, i) => v / se[i]), r2, adj: 1 - (n - 1) / (n - k - 1) * (1 - r2), F: (sst - sse) / k / mse, lev: Z.map(r => r.reduce((s, z, i) => s + z * V[i].reduce((u, v, j) => u + v * r[j], 0), 0)) };
    },
    // binomiális fa rajza; cols[t][j] = { a: felső sor, b: kiemelt sor, ex: sárga csomópont }, j = 0 a legfelső
    tree(cols, heads = []) {
      const n = cols.length, X = 140, Y = 62, top = heads.length ? 24 : 4, H = top + n * Y, x = t => 58 + t * X, y = (t, j) => top + H / 2 - top / 2 + (j - t / 2) * Y;
      let e = '', b = '';
      cols.forEach((c, t) => c.forEach((v, j) => {
        if (t < n - 1) [0, 1].forEach(d => { e += `<line class="tr-e" x1="${x(t) + 52}" y1="${y(t, j)}" x2="${x(t + 1) - 52}" y2="${y(t + 1, j + d)}"/>`; });
        b += `<g class="tr-n${v.ex ? ' ex' : ''}"><rect x="${x(t) - 52}" y="${y(t, j) - 23}" width="104" height="46" rx="9"/><text class="tr-s" x="${x(t)}" y="${y(t, j) - 4}">${v.a}</text><text class="tr-v" x="${x(t)}" y="${y(t, j) + 14}">${v.b}</text></g>`;
      }));
      const W = 116 + (n - 1) * X;
      return `<div class="treebox"><svg class="tree" viewBox="0 0 ${W} ${H + 4}" style="max-width:${W * 1.15}px">${heads.slice(0, n).map((h, t) => `<text class="tr-g" x="${x(t)}" y="14">${h}</text>`).join('')}${e}${b}</svg></div>`;
    },
    // lognormális kamatfa a diszkontfaktorokhoz (P[0] = 1 éves) kalibrálva; r[t][j], j = 0 a legmagasabb kamat
    rateTree(P, vol) {
      const r = [], find = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }; let q = [1];
      P.forEach((p, t) => {
        const row = x => q.map((_, j) => x * Math.exp(2 * vol * (t - j))), x = find(z => row(z).reduce((s, v, j) => s + q[j] / (1 + v), 0) - p, 1e-7, 1), R = row(x); r.push(R);
        const nx = Array(t + 2).fill(0); R.forEach((v, j) => { nx[j] += 0.5 * q[j] / (1 + v); nx[j + 1] += 0.5 * q[j] / (1 + v); }); q = nx;
      });
      return r;
    },
    // kötvény értéke a kamatfán (szelvény nélkül, csomópontonként); o = { s: felár, call: [ár, ettől az évtől], put: [ár, ettől], cpn: (t, j) => szelvény }
    bondTree(r, c, o = {}) {
      const n = r.length, V = [Array(n + 1).fill(o.face ?? 100)];
      for (let t = n - 1; t >= 0; t--) V.unshift(r[t].map((x, j) => {
        let v = (0.5 * (V[0][j] + V[0][j + 1]) + (o.cpn ? o.cpn(t, j) : c)) / (1 + x + (o.s || 0));
        if (t > 0 && o.call && t >= o.call[1]) v = Math.min(v, o.call[0]); if (t > 0 && o.put && t >= o.put[1]) v = Math.max(v, o.put[0]); return v;
      }));
      return V;
    },
    linspace: (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n),
    // egy előjelváltást feltételező gyökkeresés felezéssel
    root(f, a, b) { const s = f(a) > 0; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if ((f(m) > 0) === s) a = m; else b = m; } return (a + b) / 2; },
    // esetgyakorló: lapozható rövid esetek, minden kattintás után magyarázattal; cases: [[szöveg, jó válasz sorszáma, 'norma', magyarázat, saját válaszok?]]
    caseLab(root, title, note, cases, options = ['Violation', 'No violation']) {
      const f = K.frame(root, title, note), got = Array(cases.length).fill(null);
      const s = K.slider(f.ctr, { label: 'Case', min: 1, max: cases.length, step: 1, value: 1, format: v => `${v} / ${cases.length}` }, show);
      const go = d => { s.value = Math.min(cases.length, Math.max(1, s.value + d)); show(); };
      function show() {
        const i = Math.round(s.value) - 1, [t, ok, std, why, own] = cases[i], g = got[i];
        f.plot.innerHTML = `<div class="case"><p>${t}</p><div class="case-o">${(own || options).map((x, k) => `<button type="button" data-k="${k}"${g !== null ? ' disabled' : ''} class="${g === null ? '' : k === ok ? 'right' : k === g ? 'wrong' : ''}">${x}</button>`).join('')}</div>${g === null ? '' : `<div class="case-w"><b>${g === ok ? 'Correct.' : 'Not quite.'}${std ? ` ${std}` : ''}</b> ${why}</div>`}<div class="case-n"><button type="button" data-d="-1"${i ? '' : ' disabled'}>← Previous</button><button type="button" data-d="1"${i < cases.length - 1 ? '' : ' disabled'}>Next →</button></div></div>`;
        const n = got.filter(x => x !== null).length, r = got.filter((x, k) => x === cases[k][1]).length;
        f.out.innerHTML = `<span>Answered: <b>${n} of ${cases.length}</b></span><span>Correct: <b>${r}</b></span>`;
      }
      f.plot.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; if (b.dataset.d) go(+b.dataset.d); else { got[Math.round(s.value) - 1] = +b.dataset.k; show(); } });
      show();
    },
    // lépésenként épülő ábra: frames [[cím, magyarázat (HTML, $ képlettel)]], show(i, rajzterület) rajzolja az i. lépést
    stepper(root, title, note, frames, show) {
      root.innerHTML = `<div class="viz-title">${title}</div><div class="viz-note">${note}</div><div class="plot"></div><div class="ls-cap" aria-live="polite"></div><div class="case-n ls-nav"><button type="button" class="btn">← Back</button><span class="ls-dots">${frames.map((_, i) => `<button type="button" aria-label="Step ${i + 1}">${i + 1}</button>`).join('')}</span><button type="button" class="btn">Next step →</button></div>`;
      const cap = root.querySelector('.ls-cap'), plot = root.querySelector('.plot'), D = [...root.querySelectorAll('.ls-dots button')], [back, next] = root.querySelectorAll('.ls-nav > .btn'); let at = 0;
      const go = i => { at = i; show(i, plot); cap.innerHTML = `<b>${i + 1}. ${frames[i][0]}</b><p>${frames[i][1]}</p>`; KT.renderMath(cap); KT.glossary.decorateTerms(cap); D.forEach((d, k) => { d.className = k === i ? 'on' : k < i ? 'was' : ''; }); back.disabled = !i; next.disabled = i === frames.length - 1; };
      D.forEach((d, i) => d.addEventListener('click', () => go(i))); back.addEventListener('click', () => go(at - 1)); next.addEventListener('click', () => go(at + 1)); go(0);
    },
    // lépésenként egymásra épülő görbék: ax = { x: [tól, ig, felirat], y: [...], vline }, C = [[név, f(x), cím, magyarázat]]
    curves(root, title, note, ax, C) {
      const { draw, linspace, stepper, C1, C2, C3, C4, MUTED, n0 } = KT.tools, col = [C1, C2, C4, C3 || MUTED, MUTED], X = linspace(ax.x[0], ax.x[1], 160);
      // egész osztásnál egész szám, köztes osztásnál egy-két tizedes (különben a rövid tengelyen ismétlődne a felirat)
      const nt = v => Math.abs(v - Math.round(v)) < 1e-6 ? n0(v) : v.toFixed(Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 ? 1 : 2);
      stepper(root, title, note, C.map(c => [c[2], c[3]]), (i, box) => {
        const S = C.slice(0, i + 1).map((c, k) => ({ c, k })).filter(({ c, k }) => c[1] && (!c[4] || k === i || c[4] !== 'only'));
        draw(box, { height: 250, x: { domain: [ax.x[0], ax.x[1]], label: ax.x[2], format: ax.fx || nt }, y: { domain: [ax.y[0], ax.y[1]], label: ax.y[2], format: ax.fy || nt },
          legend: S.map(({ c, k }) => ({ label: c[0], color: col[k % 5] })), series: [...(ax.zero === false ? [] : [{ type: 'line', data: [[ax.x[0], 0], [ax.x[1], 0]], color: MUTED, width: 1 }]), ...S.map(({ c, k }) => ({ type: 'line', data: X.map(x => [x, c[1](x)]).filter(p => isFinite(p[1]) && p[1] >= ax.y[0] && p[1] <= ax.y[1]), color: col[k % 5], width: k === i ? 3 : 2 })), ...(ax.vline ? [{ type: 'vline', value: ax.vline, color: MUTED }] : [])] });
      });
    },
    // lépésenként épülő számolás vagy folyamat: R = [[cím, magyarázat, felirat, érték, sáv (0–100, elhagyható)]]
    walk(root, title, note, R) {
      KT.tools.stepper(root, title, note, R.map(r => [r[0], r[1]]), (i, box) => { box.innerHTML = `<div class="ls-walk">${R.slice(0, i + 1).map((r, k) => `<div class="${k === i ? 'on' : ''}"><span>${r[2]}</span>${r[4] === undefined ? '' : `<i style="width:${r[4]}%"></i>`}<b>${r[3]}</b></div>`).join('')}</div>`; });
    },
    // vízszintes sávok; off = a sáv kezdete, w = szélessége a teljes szélesség százalékában
    bars: rows => `<div class="hbars">${rows.map(r => `<div class="hbar"><span>${r.label}</span><div class="hb-t"><i style="margin-left:${r.off || 0}%;width:${Math.max(0, r.w)}%;background:${r.color}"></i></div><span class="hb-v">${r.text}</span></div>`).join('')}</div>`,
    // számtáblázat az ábra helyére; hot = a kiemelt sorok sorszáma
    table: (head, rows, hot = []) => `<div style="overflow-x:auto"><table class="t"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr${hot.includes(i) ? ' style="background:var(--surface-2);font-weight:600"' : ''}>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table></div>`,
  };

  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  // TeX-darab -> szabályos kifejezés, hogy a szimbólum más név részeként ne illeszkedjen
  const sym = ([t, k]) => t instanceof RegExp ? [t.source, k]
    : [(/^[A-Za-z]/.test(t) ? '(?<![A-Za-z\\\\])' : '') + esc(t) + (/[A-Za-z]$/.test(t) ? '(?![A-Za-z])' : ''), k];
  // képletben az egymás mellé írt betűk (rT, KN) külön jelek; a parancsnevek betűi nem számítanak
  const symLoose = ([t, k]) => t instanceof RegExp || !/^[A-Za-z]/.test(t) ? sym([t, k]) : ['(?<!\\\\[A-Za-z]*)' + esc(t), k];
  KT.symRule = sym; KT.symLoose = symLoose;
  const table = (head, rows) => `<table class="t"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;
  const TEST = {
    I: 'CFA Level I questions have <b>three</b> options, and you have about a minute and a half for each.',
    II: 'CFA Level II questions come in sets built around a short case (vignette), each with <b>three</b> options.',
    III: 'CFA Level III combines case-based questions with <b>three</b> options and written answers.',
    C1: 'CAIA Level I consists of multiple-choice questions, each with <b>four</b> options, and you have a little more than a minute for each.',
    C2: 'CAIA Level II combines multiple-choice questions with <b>four</b> options and written answers.',
    F1: 'FRM Part I consists of 100 multiple-choice questions in four hours, each with <b>four</b> options, so you have a little more than two minutes for each.',
    F2: 'FRM Part II consists of 80 multiple-choice questions in four hours, each with <b>four</b> options, often built around a short case, so you have three minutes for each.',
  };

  // A jó válasz helye egyenletesen oszlik el a teszten belül (a fejezet azonosítójából számolva, tehát mindig ugyanúgy).
  // Az „ezek egyike sem” jellegű utolsó válasz a helyén marad.
  const LAST = /^(both|neither|none|all of|either|nothing|the same|equally|it does not matter)\b/i;
  function mixOptions(id, mcq) {
    let h = 7; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const rnd = () => (h = (h * 1664525 + 1013904223) >>> 0) / 4294967296, spots = mcq.map(([, a], i) => i % a.length);
    for (let i = spots.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [spots[i], spots[j]] = [spots[j], spots[i]]; }
    return mcq.map(([q, a, ok, e], i) => {
      const fixed = LAST.test(a[a.length - 1]);
      if (fixed && ok === a.length - 1) return [q, a, ok, e];
      const to = fixed ? spots[i] % (a.length - 1) : spots[i], b = a.filter((_, k) => k !== ok);
      b.splice(to, 0, a[ok]);
      return [q, b, to, e];
    });
  }

  const fill = h => h.replace(/<viz ([\w-]+)>/g, '<div class="viz" id="viz-$1"></div>').replace(/<deal ([\w-]+)>/g, '<div class="deal" data-deal="$1"></div>');
  const para = h => /^\s*(<(p|ul|ol|table|div)|\$\$)/.test(h) ? h : `<p>${h}</p>`;
  const steps = st => `<ol class="steps">${st.map(([t, h]) => `<li><b>${t}</b>${para(h)}</li>`).join('')}</ol>`;
  const card = (tag, q, sum, body) => `<div class="qa"><div class="qa-q"><span class="qa-n">${tag}</span><div>${q}</div></div><details><summary>${sum}</summary>${body}</details></div>`;
  const qaCard = ([q, a, k], j) => card('T' + (j + 1), q, 'Sample answer', para(a) + `<ul class="qa-k">${k.map(x => `<li>${x}</li>`).join('')}</ul>`);
  const probCard = ([t, q, st], j) => card('P' + (j + 1), `<b>${t}.</b> ${q}`, 'Step-by-step solution', steps(st));
  const mcqCard = ([q, a, ok, e]) => `<div class="mcq" data-ok="${ok}"><p>${q}</p>${a.map(x => `<button>${x}</button>`).join('')}<div class="ans">${e}</div></div>`;
  // egy szakasz vagy kérdés önállóan is megjeleníthető (js/explore.js)
  KT.chapterParts = { fill, question: (o, j) => qaCard(o.qa[j], j), problem: (o, j) => probCard(o.probs[j], j), mcq: (o, j) => mcqCard(mixOptions(o.id, o.mcq)[j]) };

  function build(o) {
    const S = o.sum;
    const sec = (id, i, h, body) => `<section class="sec" id="${id}"><h2><span class="num">${i}</span>${h}</h2>${body}</section>`;
    const tail = [['qa', 'Sample answers'], ['calc', 'Worked problems'], ['test', 'Test'], ['sum', 'Summary']].filter(([k]) => k !== 'calc' || o.probs);
    const lesson = o.lesson && KT.theoryHtml && KT.theoryHtml(o.id);  // a lecke maga a 0. szakasz
    const deep = !lesson && KT.theoryHtml ? KT.theoryHtml(o.id) : '';  // részletes elmélet a 0. szakasz után (js/theory.js)
    const deepT = KT.theoryRefs && KT.theoryRefs(o.id).every(r => { const m = KT.theoryGet(r); return !m || m.guided || m.lesson; }) ? 'The lesson step by step' : 'Theory in detail';
    let i = o.secs.length;
    return `<section class="hero"><p class="hero-kicker">${o.kicker}</p><h1>${o.title}</h1><p class="hero-lead">${o.lead}</p>
      ${o.tex ? `<div class="hero-formula">$$${o.tex}$$${o.legend ? `<div class="hero-legend">${o.legend.map(([c, t]) => `<span><i class="${c}-bg"></i>${t}</span>`).join('')}</div>` : ''}</div>` : ''}
      <ol class="story">${o.story.map(([id, svg, t, s], k) => `<li><a href="#${id}"><svg viewBox="0 0 120 64" aria-hidden="true">${svg}</svg><b>${k + 1}. ${t}</b><span>${s}</span></a></li>`).join('')}</ol></section>
    <nav class="chips" aria-label="Sections">${o.secs.slice(0, 1).concat(deep ? [['theory-detail', deepT]] : [], o.secs.slice(1), tail).map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</nav>
    <p class="hint">Tip: hover over a symbol in a formula or a term with a dotted underline to see its definition. On a phone, tap it.</p>
    ${o.secs.map(([id, , h, body], k) => sec(id, k, h, k === 0 && lesson ? lesson : fill(body)) + (k === 0 && deep ? sec('theory-detail', '+', deepT, deep) : '')).join('\n')}
    ${sec('qa', i++, 'Theory questions with sample answers', `<p>Answer in your own words first, then open the sample answer. A good answer has four parts: <b>definition, reason, example, limitation.</b></p>
      <div class="qa-list">${o.qa.map(qaCard).join('')}</div>`)}
    ${o.probs ? sec('calc', i++, o.probTitle || (o.level === 'III' ? 'Constructed response problems' : 'Worked problems'), `<p>${o.probIntro || (o.level === 'III' ? 'At Level III about half of the points come from written answers. Write yours first: do exactly what the command word asks (calculate, determine, justify, discuss), show the calculation, and give one clear reason. The solution shows what earns the points.' : 'Solve each problem on paper first. The solution shows every step and ends with an interpretation.')}</p>
      <div class="qa-list">${o.probs.map(probCard).join('')}</div>`) : ''}
    ${sec('test', i++, (/^C/.test(o.level) ? 'CAIA' : /^F/.test(o.level) ? 'FRM' : 'CFA') + '-style test', `<p>${TEST[o.level || 'I']} Click the option you think is right, and the explanation appears at once. <span class="small">(These are original questions, not official exam questions.)</span></p>
      <p class="mcq-score" aria-live="polite"></p>${o.vignette ? `<div class="box">${o.vignette}</div>` : ''}
      <div class="mcq-list">${mixOptions(o.id, o.mcq).map(mcqCard).join('')}</div>`)}
    ${sec('sum', i++, 'Summary before the exam', `${S.formulas ? `<h3>${S.formTitle || 'Which formula, and when?'}</h3>${table(S.formHead || ['The question mentions', 'Formula', 'Watch out for'], S.formulas)}` : ''}
      <h3>Common mistakes</h3><div class="compare">${S.mistakes.map(([a, b]) => `<div><b>✗ ${a}</b><p class="ok">✓ ${b}</p></div>`).join('')}</div>
      <h3>Key terms</h3>${table(['Term', 'In one sentence'], S.terms)}
      <h3>What should you be able to do? <span class="small">(learning objectives covered)</span></h3>${table(['Objective', 'Where to find it'], S.goals)}
      ${S.note ? `<div class="box"><p>${S.note}</p></div>` : ''}`)}`;
  }

  KT.chapter = o => {
    // hover-magyarázatok: a hosszabb kifejezés elsőbbséget kap a benne lévő rövidebbel szemben
    const terms = (o.terms || []).map(t => t.length === 2 ? [t[0], t[0][0].toUpperCase() + t[0].slice(1), t[1]] : t).sort((a, b) => b[0].length - a[0].length);
    KT.topics[o.id] = {
      lang: 'en', data: o,
      glossary: { lang: 'en', defs: o.defs || {}, symbols: (o.symbols || []).map(o.lesson ? symLoose : sym), terms },
      render(c) {
        c.innerHTML = build(o);
        if (KT.theoryWire) KT.theoryWire(o.id, c, this.glossary, sym);
        K.deals(c, o.deals || {});
        Object.keys(o.viz || {}).forEach(k => o.viz[k](c.querySelector('#viz-' + k), KT.tools));
        K.wireMcq(c); K.wireJumps(c);
      },
    };
  };
})();
