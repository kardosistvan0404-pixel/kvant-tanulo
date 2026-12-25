/* Részletes elmélet: a „Theory in detail” szakasz moduljai.
   Egy modul egyszer van megírva, és minden fejezet ugyanazt mutatja, amelyikhez a js/theory-map.js hozzárendeli.
   Családonként egy fájl: js/theory/<család>.js, benne KT.theory('család', { sym, mods }):
     sym   [[TeX, név, magyarázat]]: a képletekben rámutatásra megjelenő jelölések
     mods  { kulcs: { t: cím, d: egysoros leírás, sym (külön jelölések), x: szöveg } }
     viz   { név: fn(elem, eszközök) }: a szövegben <viz név> jelöli a helyét
   A szöveg egyszerű jelölőnyelv: ## alcím, - felsorolás, 1. számozott lépések, | táblázat |, > kiemelés,
   „Fogalom :: meghatározás” fogalomlista, !! Cím ... !! példa, ++ Cím ... ++ lenyitható levezetés, $$...$$ képlet. */
(function () {
  const FAM = {}, loading = {};
  KT.theory = (fam, o) => { FAM[fam] = o; };
  KT.theoryMap = {};
  const list = id => (KT.theoryMap[id] || '').split(/\s+/).filter(Boolean);
  const get = ref => { const [f, k] = ref.split(':'), F = FAM[f], m = F && F.mods[k]; return m ? { ref, f, k, F, ...m } : null; };
  KT.theoryRefs = list;
  KT.theoryFams = FAM;

  // a fejezethez tartozó családfájlok betöltése
  const loadFile = f => loading[f] || (loading[f] = new Promise(res => {
    const s = document.createElement('script'); s.src = `js/theory/${f}.js`; s.onload = res;
    s.onerror = () => { delete loading[f]; res(); }; document.body.appendChild(s);
  }));
  KT.loadFamily = f => FAM[f] ? Promise.resolve() : loadFile((KT.theoryPacks || {})[f] || f);
  KT.loadTheory = id => Promise.all([...new Set(list(id).map(r => r.split(':')[0]))].map(KT.loadFamily));

  // szövegközi jelölések; a képleteket előbb kivesszük, hogy a csillag és a kisebb-jel ne zavarja a HTML-t
  function inline(s) {
    const math = [];
    s = s.replace(/\$\$[\s\S]+?\$\$|\$[^$]+?\$/g, m => { math.push(m.replace(/&(?!lt;|gt;|amp;)/g, '&amp;').replace(/</g, '&lt;')); return `\u0001${math.length - 1}\u0001`; });
    s = s.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’');
    s = s.replace(/&(?!\w+;|#)/g, '&amp;').replace(/<(?=[\s\d=])/g, '&lt;')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(“])\*([^\s*][^*]*?)\*/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\((#[^)]+)\)/g, '<a href="$2">$1</a>');
    return s.replace(/\u0001(\d+)\u0001/g, (_, i) => math[i]);
  }
  function md(src) {
    const L = src.replace(/\r/g, '').split('\n'), out = [];
    let i = 0;
    const take = test => { const a = []; while (i < L.length && test(L[i])) a.push(L[i++]); return a; };
    const until = mark => { const a = []; i++; while (i < L.length && L[i].trim() !== mark) a.push(L[i++]); i++; return a.join('\n'); };
    const special = l => /^(#{2,3} |- |\d+\. |\||> |!! |\+\+ |<viz |\$\$)/.test(l) || / :: /.test(l);
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }
      if (/^#{2,3} /.test(l)) { out.push(`<h4>${inline(l.replace(/^#+ /, ''))}</h4>`); i++; }
      else if (l.startsWith('!! ')) out.push(`<div class="th-ex"><b class="th-ext">${inline(l.slice(3))}</b>${md(until('!!'))}</div>`);
      else if (l.startsWith('++ ')) out.push(`<details class="derive"><summary>${inline(l.slice(3))}</summary>${md(until('++'))}</details>`);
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
    return `<p>This section teaches the subject from the ground up: what each thing is, which kinds exist, how it is priced or calculated, and why. You can read it without the exam in mind. ${M.length > 1 ? 'Click a heading to fold a part away.' : ''}</p>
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

  // A modul képletei a saját jelöléseikkel kapnak magyarázatot, nem a fejezetével (ott ugyanaz a betű mást jelenthet).
  KT.theoryWire = (id, c, glossary, sym) => {
    c.querySelectorAll('.th').forEach(el => {
      const m = get(el.dataset.th), own = (m.sym || []).concat(m.F.sym || []), seen = new Set(), defs = {}, rules = [];
      own.forEach(([t, name, text], i) => { if (seen.has(t)) return; seen.add(t); const k = `th${m.f}${m.k}${i}`.replace(/\W/g, ''); defs[k] = [name, text]; rules.push(sym([t, k])); });
      Object.assign(glossary.defs, defs);
      KT.glossary.setLocal({ lang: 'en', defs, symbols: rules }); KT.renderMath(el);
      Object.keys(m.F.viz || {}).forEach(k => { const v = el.querySelector('#viz-' + k); if (v) m.F.viz[k](v, KT.tools); });
    });
    KT.glossary.setLocal(glossary);
  };
})();
