/* „Picture it”: hétköznapi hasonlat minden képlethez.
   Az adat a js/pictures-data.js (készíti: node tools/pictures/build.js): KT.pictures = { e: { id: [cím, html] }, m: { kulcs: id } }.
   A kulcs a képlet TeX-forrásának lenyomata (picKey), ezért ugyanaz a képlet minden fejezetben ugyanazt a hasonlatot kapja.
   Az oldalon az első előfordulás nyitva jelenik meg, a többi egy gombbal nyitható. Számolásnál, amelynek nincs saját
   hasonlata, a bal oldalán álló jel képletének hasonlata érhető el. */
(function () {
  const G = typeof window === 'undefined' ? global : window, KT = G.KT = G.KT || {};
  // \htmlData{..}{TÖRZS} -> TÖRZS, majd a térközök, méretek és zárójelek elhagyása
  function bare(t) {
    const end = i => { let d = 0; for (; i < t.length; i++) { if (t[i] === '\\') { i++; continue; } if (t[i] === '{') d++; else if (t[i] === '}' && !--d) return i; } return t.length; };
    for (let m; (m = /\\html(?:Data|Class|Id|Style)\s*\{/.exec(t));) { const a = end(m.index + m[0].length - 1) + 1, b = end(a); t = t.slice(0, m.index) + t.slice(a + 1, b) + t.slice(b + 1); }
    return t.replace(/\\(?:footnotesize|small|scriptsize|normalsize|displaystyle|textstyle|limits|nolimits|mathop|operatorname\*?|left|right|[bB]igg?[lrm]?)(?![A-Za-z])/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/\\lt(?![A-Za-z])/g, '<').replace(/\\gt(?![A-Za-z])/g, '>').replace(/\\(?:qquad|quad)(?![A-Za-z])|\\[,;:! ]|~/g, ' ');
  }
  const picKey = t => { const s = bare(t).replace(/[\s{}]/g, '').replace(/[.,;]+$/, ''); let a = 2166136261, b = 5381; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = (Math.imul(b, 33) + c) >>> 0; } return a.toString(36) + (b % 1296).toString(36); };
  KT.picKey = picKey; KT.picBare = bare;
  if (typeof document === 'undefined') return;

  let state = 0, wait = []; const seen = new WeakMap(), OFF = 'kt-pictures-off';
  const load = fn => { if (state === 2) return fn(); wait.push(fn); if (state) return; state = 1; const s = document.createElement('script'); s.src = 'js/pictures-data.js'; s.onload = () => { state = 2; wait.splice(0).forEach(f => f()); }; document.head.appendChild(s); };
  const src = k => { const a = k.querySelector('annotation'); return a ? a.textContent : ''; };
  const lhs = t => { const m = /^(.*?)(?:=|\\approx|\\le(?![a-z])|\\ge(?![a-z]))/.exec(bare(t)); return m && /[A-Za-z]/.test(m[1]) ? m[1].replace(/[\s{}]/g, '') : ''; };
  const body = id => { const d = document.createElement('div'); d.className = 'pic-b'; const [t, h] = KT.pictures.e[id]; d.innerHTML = `<b>Picture it: ${t}</b>${h}`; return d; };
  const fill = d => { KT.renderMath(d, true); if (KT.glossary) KT.glossary.decorateTerms(d); };
  const chip = (id, small) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'pic-c' + (small ? ' s' : ''); b.dataset.pic = id; b.setAttribute('aria-expanded', 'false'); b.title = 'Picture it: ' + KT.pictures.e[id][0].replace(/<[^>]+>/g, ''); b.innerHTML = small ? '💡' : `💡 ${KT.pictures.e[id][0]}`; return b; };

  function wire(root) {
    const all = [...root.querySelectorAll('.katex')].filter(k => !k.closest('.pic-b, .deftip, nav, .viz, svg, .hero-legend') && !k.dataset.pic); if (!all.length) return;
    load(() => {
      const P = KT.pictures, page = root.closest('#content') || root, st = seen.get(page) && page.contains(seen.get(page).mark) ? seen.get(page) : { ids: new Set(), by: {}, mark: root }; seen.set(page, st);
      const F = all.map(k => { const t = src(k), id = P.m[picKey(t)], l = lhs(t); if (id && l && !st.by[l]) st.by[l] = id; return [k, id, l]; });
      F.forEach(([k, own, l]) => {
        const disp = k.closest('.katex-display'), id = own || (disp && l && st.by[l]); if (!id || !P.e[id] || !k.isConnected || k.dataset.pic) return; k.dataset.pic = id;
        if (!disp) { if (k.closest('a, button, .ls-cap')) return; k.after(chip(id, true)); return; }
        const cell = disp.closest('td, .ls-m, .th-f, .calc-f, .case-w'), first = own && !st.ids.has(id) && !disp.closest('.qa, .ls-m, td, .ls-cap, .mcq');
        const at = disp.closest('.hero-formula') || cell || disp, box = document.createElement('div'); box.className = 'pic';
        const c = chip(id); box.appendChild(c); if (first) { st.ids.add(id); const b = body(id); box.appendChild(b); box.classList.add('on'); c.setAttribute('aria-expanded', 'true'); fill(b); }
        if (cell && cell.matches('td, .ls-m, .calc-f')) cell.appendChild(box); else at.after(box);
      });
    });
  }
  KT.wirePictures = wire;

  document.addEventListener('click', e => {
    const c = e.target.closest && e.target.closest('.pic-c'); if (!c) return; e.preventDefault();
    let box = c.closest('.pic');
    if (!box) { // sorközi képlet: a doboz a bekezdés, listaelem vagy cella végére kerül
      const old = c.picBox; if (old && old.isConnected) { old.remove(); c.setAttribute('aria-expanded', 'false'); return; }
      const host = c.closest('td, li, p, dd, div'), b = document.createElement('div'); b.className = 'pic on'; const d = body(c.dataset.pic); b.appendChild(d); c.picBox = b; if (host.matches('p')) host.after(b); else host.appendChild(b); c.setAttribute('aria-expanded', 'true'); fill(d); return;
    }
    let b = box.querySelector('.pic-b'); if (!b) { b = body(c.dataset.pic); box.appendChild(b); fill(b); }
    const on = box.classList.toggle('on'); c.setAttribute('aria-expanded', String(on));
  });
})();
