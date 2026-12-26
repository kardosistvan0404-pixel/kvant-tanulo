/* Részletes elmélet: a „Theory in detail” szakasz moduljai.
   Egy modul egyszer van megírva, és minden fejezet ugyanazt mutatja, amelyikhez a js/theory-map.js hozzárendeli.
   Családonként egy fájl: js/theory/<család>.js, benne KT.theory('család', { sym, mods }):
     sym   [[TeX, név, magyarázat]]: a képletekben rámutatásra megjelenő jelölések
     mods  { kulcs: { t: cím, d: egysoros leírás, sym (külön jelölések), x: szöveg } }
     viz   { név: fn(elem, eszközök) }: a szövegben <viz név> jelöli a helyét
   Lecke (lesson: true a modulban): egyetlen, elejétől végéig olvasható magyarázat. További mezői:
     parts { kulcs: [név, magyarázat] }: a képletekben @{kulcs|tex} alakban jelölt tagok, a példa számai is
     terms [[szó, magyarázat] vagy [szó, cím, magyarázat]]: a szövegben rámutatásra megjelenő fogalmak
   Vezetett lecke: js/lessons/<család>.js, KT.lessons('család', { kulcs: { … } }) egy modul köré írja a tanulási ívet.
   Mezői szövegként: before (előismeretek), ask (a kérdés), idea (hétköznapi kép; ha nincs, a modul „From the ground up” része),
   like (hasonlat: a képlet hétköznapi képe, a lépések előtt), map (a kép és a képlet jelei egymás mellett, a lépések után; hol nem igaz a kép),
   steps (végigvitt számpélda), check (?? kérdések), traps („tévhit :: helyesen”), try (feladat, ++ Solution), sum (öt mondat),
   sym és terms soronként „jel | név | magyarázat”, illetve „szó | magyarázat”; viz { név: fn(elem, eszközök) }.
   A modul többi szakasza a lépések után, „The full picture” címmel következik. Kész családok: GUIDED.
   A szöveg egyszerű jelölőnyelv: ## alcím, - felsorolás, 1. számozott lépések, | táblázat |, > kiemelés,
   „Fogalom :: meghatározás” fogalomlista, !! Cím ... !! példa, ++ Cím ... ++ lenyitható levezetés, $$...$$ képlet,
   %% Cím ... %% levezetés soronként „tex || indoklás”, ?? kérdés ... ?? megálló kérdés: „+ jó”, „- rossz” válaszok és „= magyarázat”. */
(function () {
  const FAM = {}, loading = {};
  KT.theory = (fam, o) => { FAM[fam] = o; };
  KT.theoryMap = {};
  const list = id => (KT.theoryMap[id] || '').split(/\s+/).filter(Boolean);
  const LES = {}, GUIDED = new Set('options derivs tsm ts ml credit secur mr bonds quant port equity fsa corp econ alts hf real pe wealth reg op orisk liq lq dd ethics'.split(' ')), rows = (t, n) => (t || '').split('\n').filter(l => l.trim()).map(l => { const p = l.split(' | '); return [...p.slice(0, n - 1), p.slice(n - 1).join(' | ')].map(x => x.trim()); });
  KT.lessons = (fam, o) => { LES[fam] = Object.assign(LES[fam] || {}, o); };
  // a modul a köré írt leckével együtt: front (a lépésekig), body (részletek), tail (ellenőrzéstől)
  const get = ref => {
    const [f, k] = ref.split(':'), F = FAM[f], m = F && F.mods[k]; if (!m) return null;
    const g = (LES[f] || {})[k], o = { ref, f, k, F, ...m }; if (!g || m.lesson) return o;
    const S = KT.explore.split(m.x), part = (h, t) => t ? `## ${h}\n${t.trim()}\n` : '';
    o.front = part('Before you start', g.before) + '\n' + part('The question', g.ask) + '\n' + part('The idea in everyday words', g.idea || S.ground) + '\n' + part('Picture it', g.like) + '\n' + part('Step by step', g.steps) + '\n' + part('The picture and the formula', g.map);
    o.tail = part('Stop and check', g.check) + '\n' + part('Where people get stuck', g.traps) + '\n' + part('Now do it yourself', g.try) + '\n' + part('The lesson in five sentences', g.sum);
    o.body = t => t ? `<full>\n${t}\n</full>` : ''; o.x = [o.front, '## The full picture', 'You now have the core of the subject. This part collects everything around it: exact definitions, further kinds, rules and special cases. On a first reading you may jump to **Stop and check** and come back here afterwards.', o.body([S.intro, ...S.parts.map(p => p.replace(/^## /, '### '))].join('\n\n')), o.tail].join('\n\n');
    o.lsym = rows(g.sym, 3); o.terms = rows(g.terms, 2).concat(m.terms || []); o.viz = { ...F.viz, ...g.viz }; o.parts = { ...m.parts, ...g.parts }; o.guided = true;
    return o;
  };
  KT.theoryGet = get;
  KT.theoryRefs = list;
  KT.theoryFams = FAM;

  // a fejezethez tartozó családfájlok betöltése
  const loadFile = f => loading[f] || (loading[f] = new Promise(res => {
    const s = document.createElement('script'); s.src = `js/theory/${f}.js`; s.onload = () => GUIDED.has(f) ? loadLessons(f).then(res) : res();
    s.onerror = () => { delete loading[f]; res(); }; document.body.appendChild(s);
  }));
  const loadLessons = f => new Promise(res => { const s = document.createElement('script'); s.src = `js/lessons/${f}.js`; s.onload = s.onerror = res; document.body.appendChild(s); });
  KT.loadFamily = f => FAM[f] ? Promise.resolve() : loadFile((KT.theoryPacks || {})[f] || f);
  KT.loadTheory = id => Promise.all([...new Set(list(id).map(r => r.split(':')[0]))].map(KT.loadFamily));

  // hivatkozás másik leckére: [szöveg](@család:kulcs); ahhoz a fejezethez visz, amelyikben a legelöl áll
  const where = ref => {
    let best = null; Object.keys(KT.theoryMap).forEach(id => { const L = list(id), i = L.indexOf(ref); if (i >= 0 && (!best || i * 10 + L.length < best[1])) best = [id, i * 10 + L.length]; });
    return best ? '#/' + best[0] : '#/topics';
  };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a.th-link'); if (!a) return;
    const here = document.querySelector(`.th[data-th="${a.dataset.to}"]`); if (!here) { KT.theoryGoal = a.dataset.to; return; }
    e.preventDefault(); here.open = true; here.scrollIntoView({ behavior: 'smooth' });
  });

  // szövegközi jelölések; a képleteket előbb kivesszük, hogy a csillag és a kisebb-jel ne zavarja a HTML-t
  function inline(s) {
    const math = [];
    s = s.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, m => { math.push(m.replace(/&(?!lt;|gt;|amp;)/g, '&amp;').replace(/</g, '&lt;')); return `\u0001${math.length - 1}\u0001`; });
    s = s.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
    s = s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/<(?=[\s\d=])/g, '&lt;')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(“])\*([^\s*][^*]*?)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>').replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\[([^\]]+)\]\(@(\w+:\w+)\)/g, (_, t, r) => `<a class="th-link" data-to="${r}" href="${where(r)}">${t}</a>`);
    return s.replace(/\u0001(\d+)\u0001/g, (_, i) => math[i]);
  }
  function md(src) {
    const L = src.replace(/\r/g, '').split('\n'), out = [];
    let i = 0;
    const take = test => { const a = []; while (i < L.length && test(L[i])) a.push(L[i++]); return a; };
    const until = mark => { const a = []; i++; while (i < L.length && L[i].trim() !== mark) a.push(L[i++]); i++; return a.join('\n'); };
    const special = l => /^(#{2,3} |- |\d+\. |\||> |!! |\+\+ |%% |\?\? |<viz |<\/?full>|\$\$)/.test(l) || / :: /.test(l);
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (/^#{2,3} /.test(l)) { const h = l[2] === '#' ? 'h5' : 'h4'; out.push(`<${h}>${inline(l.replace(/^#+ /, ''))}</${h}>`); i++; }
      else if (l.startsWith('!! ')) out.push(`<div class="th-ex"><b class="th-ext">${inline(l.slice(3))}</b>${md(until('!!'))}</div>`);
      else if (l.startsWith('++ ')) out.push(`<details class="derive"><summary>${inline(l.slice(3))}</summary>${md(until('++'))}</details>`);
      else if (l.startsWith('%% ')) { const t = inline(l.slice(3)), r = until('%%').split('\n').filter(x => x.trim()).map(x => { const k = x.indexOf(' || '); return `<li><div class="ls-m">$$${x.slice(0, k).replace(/&/g, '&amp;').replace(/</g, '&lt;')}$$</div><div class="ls-what">${inline(x.slice(k + 4))}</div></li>`; }); out.push(`<div class="ls-der"><b>${t}</b><ol>${r.join('')}</ol></div>`); }
      else if (l.startsWith('?? ')) { const a = until('??').split('\n').filter(x => x.trim()), o = a.filter(x => /^[+-] /.test(x)); out.push(`<div class="ls-chk" data-ok="${o.findIndex(x => x[0] === '+')}"><p><b>Stop and check.</b> ${inline(l.slice(3))}</p><div class="case-o">${o.map(x => `<button type="button">${inline(x.slice(2))}</button>`).join('')}</div><div class="case-w" hidden><p>${inline(a.filter(x => x.startsWith('= ')).map(x => x.slice(2)).join(' '))}</p></div></div>`); }
      else if (/^<\/?full>$/.test(l)) { out.push(l[1] === '/' ? '</div>' : '<div class="ls-full">'); i++; }
      else if (/^<viz /.test(l)) { out.push(l.replace(/<viz ([\w-]+)>/, '<div class="viz" id="viz-$1"></div>')); i++; }
      else if (l.startsWith('$$')) { const a = [l]; i++; if (!/\$\$\s*$/.test(l.slice(2))) while (i < L.length) { a.push(L[i]); if (/\$\$\s*$/.test(L[i++])) break; } out.push(`<div class="th-f">${a.join('\n').trim().slice(2, -2).split(/,?\s*\\qquad/).map(x => inline(`$$${x}$$`)).join('')}</div>`); }
      else if (l.startsWith('|')) {
        const r = take(x => x.startsWith('|')).filter(x => !/^\|[\s:|-]+\|$/.test(x)).map(x => { const m = []; return x.trim().slice(1, -1).replace(/\$[^$]+\$/g, q => { m.push(q); return `\u0002${m.length - 1}\u0002`; }).split('|').map(c => inline(c.trim().replace(/\u0002(\d+)\u0002/g, (_, k) => m[k]))); });
        out.push(`<table class="t"><tr>${r[0].map(h => `<th>${h}</th>`).join('')}</tr>${r.slice(1).map(x => `<tr>${x.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`);
      }
      else if (l.startsWith('> ')) out.push(`<div class="box key"><p>${inline(take(x => x.startsWith('> ')).map(x => x.slice(2)).join(' '))}</p></div>`);
      else if (l.startsWith('- ')) out.push(`<ul>${take(x => x.startsWith('- ')).map(x => `<li>${inline(x.slice(2))}</li>`).join('')}</ul>`);
      else if (/^\d+\. /.test(l)) out.push(`<ol>${take(x => /^\d+\. /.test(x)).map(x => `<li>${inline(x.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`);
      else if (/ :: /.test(l)) out.push(`<dl class="th-dl">${take(x => / :: /.test(x)).map(x => { const k = x.indexOf(' :: '); return `<div><dt>${inline(x.slice(0, k))}</dt><dd>${inline(x.slice(k + 4))}</dd></div>`; }).join('')}</dl>`);
      else { const a = [L[i++]]; while (i < L.length && L[i].trim() && !special(L[i])) a.push(L[i++]); out.push(`<p>${inline(a.join(' '))}</p>`); }
    }
    return out.join('\n');
  }
  KT.theoryMd = md;

  KT.theoryHtml = id => {
    const M = list(id).map(get).filter(Boolean); if (!M.length) return '';
    if (M.length === 1 && (M[0].lesson || M[0].guided)) return `<div class="th ls" id="th-1" data-th="${M[0].ref}"><div class="th-b">${md(M[0].x)}</div></div>`;
    return `<p>${M.every(m => m.lesson || m.guided) ? 'These are guided lessons. Each one starts with a question, carries one example with numbers through every step, and ends with a check of what you have understood. Read them in this order.' : 'This section teaches the subject from the ground up: what each thing is, which kinds exist, how it is priced or calculated, and why. You can read it without the exam in mind.'} ${M.length > 1 ? 'Click a heading to fold a part away.' : ''}</p>
      ${M.length > 1 ? `<ol class="th-toc">${M.map((m, i) => `<li><a href="#th-${i + 1}">${m.t}</a><span>${m.d}</span></li>`).join('')}</ol>` : ''}
      ${M.map((m, i) => `<details class="th" id="th-${i + 1}" data-th="${m.ref}" open><summary><span class="th-n">${i + 1}</span><span><b>${m.t}</b><small>${m.d}</small></span></summary><div class="th-b">${md(m.x)}</div></details>`).join('')}`;
  };

  // kézzel írt fejezetoldalhoz: a szakaszt az első után illeszti be (a KT.chapter oldalai maguk teszik be)
  KT.theoryInsert = (id, c, glossary) => {
    const h = KT.theoryHtml(id), first = c.querySelector('.sec'), chip = c.querySelector('.chips a'); if (!h || !first) return;
    first.insertAdjacentHTML('afterend', `<section class="sec" id="theory-detail"><h2><span class="num">+</span>Theory in detail</h2>${h}</section>`);
    if (chip) chip.insertAdjacentHTML('afterend', '<a href="#theory-detail">Theory in detail</a>');
    KT.theoryWire(id, c, glossary, KT.symRule);
  };

  // egy modul saját jelölései, képlettagjai és fogalmai
  KT.theoryGloss = (ref, sym) => {
    const m = get(ref), pre = `th${m.f}${m.k}`.replace(/\W/g, ''), defs = {}, symbols = [], seen = new Set();
    // a modul és a család saját jelei után a js/syms/th.js közös táblái, a szűkebb azonosító előbb
    const T = KT.symTable || {}, id = `th:${m.f}:${m.k}`, common = Object.keys(T).filter(k => k === id || (k.endsWith('*') && k.startsWith('th:') && id.startsWith(k.slice(0, -1)))).sort((a, b) => b.length - a.length).flatMap(k => T[k]);
    (m.sym || []).concat(m.F.sym || [], common).forEach(([t, name, text], i) => { if (seen.has(String(t))) return; seen.add(String(t)); defs[pre + i] = [name, text]; const y = (m.lesson ? KT.symLoose : sym)([t, pre + i]); y[2] = String(t); symbols.push(y); });
    Object.entries(m.parts || {}).forEach(([k, d]) => { defs[pre + k] = d; });
    const terms = (m.terms || []).map(t => t.length === 2 ? [t[0], t[0][0].toUpperCase() + t[0].slice(1), t[1]] : t).sort((a, b) => b[0].length - a[0].length);
    const g = { lang: 'en', defs, symbols, terms, pre, strict: true };
    // a lecke saját jelei csak a lecke írt részeiben érvényesek, a modul régebbi szövegében (.ls-full) nem
    if (m.lsym && m.lsym.length) {
      const own = new Set(m.lsym.map(x => x[0])), base = symbols.filter(x => !own.has(x[2]));
      m.lsym.forEach(([, name, text], i) => { defs[`${pre}L${i}`] = [name, text]; });
      g.lesson = { ...g, symbols: m.lsym.map(([t], i) => sym([t, `${pre}L${i}`])).concat(base) };
    }
    return g;
  };
  // képletek, fogalmak, ábrák és megálló kérdések életre keltése a már beállított készlettel
  KT.theoryDress = (el, m, g) => {
    const V = m.viz || m.F.viz || {}; if (g && g.lesson) { el.querySelectorAll('.ls-full').forEach(b => KT.renderMath(b)); KT.glossary.setLocal(g.lesson); }
    KT.renderMath(el); if (m.terms) KT.glossary.decorateTerms(el);
    Object.keys(V).forEach(k => { const v = el.querySelector('#viz-' + k); if (v) V[k](v, KT.tools); });
    el.querySelectorAll('.ls-chk').forEach(q => { const B = [...q.querySelectorAll('button')], ok = +q.dataset.ok, w = q.querySelector('.case-w');
      B.forEach((b, i) => b.addEventListener('click', () => {
        B.forEach((x, j) => { x.disabled = true; if (j === ok) x.classList.add('right'); }); if (i !== ok) b.classList.add('wrong');
        w.querySelector('p').insertAdjacentHTML('afterbegin', `<b>${i === ok ? 'Correct.' : 'Not quite.'}</b> `); w.hidden = false;
      })); });
  };

  // A modul képletei a saját jelöléseikkel kapnak magyarázatot, nem a fejezetével (ott ugyanaz a betű mást jelenthet).
  KT.theoryWire = (id, c, glossary, sym) => {
    c.querySelectorAll('.th').forEach(el => {
      const m = get(el.dataset.th), g = KT.theoryGloss(el.dataset.th, sym);
      Object.assign(glossary.defs, g.defs);
      KT.glossary.setLocal(g); KT.theoryDress(el, m, g);
    });
    KT.glossary.setLocal(glossary);
    const go = KT.theoryGoal && c.querySelector(`.th[data-th="${KT.theoryGoal}"]`); KT.theoryGoal = null;
    if (go) setTimeout(() => go.scrollIntoView(), 120);
  };
})();
