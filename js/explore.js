/* Második navigáció: a tananyag témák, eszközök és fogalmak szerinti fája (#/topics).
   js/explore/tree.js     a fa: világ → halmaz → téma, a témák ágaival
   js/explore/map.js      melyik fejezetszakasz és elméleti rész melyik téma melyik ágába tartozik
   js/explore/titles.js   szakaszcímek és a kérdések szakaszai (előállított: tools/explore-index.js)
   js/explore/text-*.js   témánként összefoglaló, áganként egy bekezdés
   A témaoldal az eredeti fejezetek szakaszait mutatja (ábrával, képletmagyarázattal), nem másolatot. */
(function () {
  const LABELS = ['Basics', 'Kinds and structure', 'Pricing', 'Value and return', 'Risk', 'Risk management', 'In the portfolio', 'Practice and rules'];
  const DEPTH = ['', 'Foundation', 'Core', 'Advanced', 'Expert'];
  const COLORS = ['cyan', 'pink', 'lime', 'amber', 'violet', 'orange'];
  const worlds = [], topics = {}, lines = [], text = {}; let titles = {};
  const X = KT.explore = { worlds, topics, lines, text };

  // ---- a fa, a besorolás és az összefoglalók értelmezése
  KT.exploreTree = src => {
    let w, s;
    src.split('\n').forEach(l => {
      const p = l.replace(/^[@#] /, '').split('|').map(x => x.trim());
      if (l.startsWith('@ ')) { const own = (p[3] || '').split(';'); worlds.push(w = { id: p[0], t: p[1], d: p[2], n: worlds.length, labels: LABELS.map((x, i) => own[i] && own[i] !== '-' ? own[i] : x), sets: [] }); }
      else if (l.startsWith('# ')) w.sets.push(s = { t: p[0], d: p[1] || '', topics: [] });
      else if (p.length > 3) s.topics.push(topics[p[0]] = { id: p[0], t: p[1], depth: +p[2], need: p[3].split(/\s+/).filter(Boolean), d: p[4] || '', w, s, f: {}, next: [] });
    });
    Object.values(topics).forEach(t => t.need.forEach(n => topics[n] && topics[n].next.push(t.id)));
  };
  KT.exploreMap = src => src.split('\n').forEach(l => {
    if (!l.trim()) return;
    const [id, base, digits, ...own] = l.trim().split(/\s+/), over = {}, refs = [];
    own.forEach(o => { const [i, r] = o.split('='); over[i] = r.split('+'); });
    [...digits].forEach((c, i) => (over[i] || [base + c]).forEach(r => {
      const t = r.slice(0, -1), f = +r.slice(-1), ref = { id, i, t, f, main: t === base }; refs.push(ref);
      if (topics[t]) (topics[t].f[f] = topics[t].f[f] || []).push(ref);
    }));
    lines.push({ id, base, d: digits.length, refs });
  });
  // more: ágak, amelyekhez csak összefoglaló van (a fa így a szövegek betöltése előtt is teljes)
  let more = {};
  KT.exploreTitles = (o, m) => { titles = X.titles = o; more = m || {}; };
  // „@@ téma” után a bevezető, majd „1 :: szöveg” soronként az ágak
  KT.exploreText = src => src.split(/^@@ /m).slice(1).forEach(b => {
    const [k, ...L] = b.split('\n'), o = text[k.trim()] = {}; let c = 0;
    L.forEach(l => { const m = /^([1-8]) :: (.*)/.exec(l); if (m) { c = +m[1]; o[c] = m[2]; } else o[c] = ((o[c] || '') + '\n' + l); });
    Object.keys(o).forEach(i => { o[i] = o[i].trim(); });
  });
  // elméleti modul szétbontása: ground = „From the ground up”, intro = „In detail” eleje, parts = a többi alcím
  X.split = x => {
    const o = { ground: '', intro: '', parts: [] };
    ('\n' + x).split(/\n(?=## )/).forEach(p => {
      if (/^\s*## From the ground up/.test(p)) o.ground += p.replace(/^\s*## .*\n?/, '');
      else if (/^\s*## In detail/.test(p)) o.intro += p.replace(/^\s*## .*\n?/, '');
      else if (/^\s*## /.test(p)) o.parts.push(p.trim()); else o.intro += p;
    });
    return o;
  };

  // ---- források jelölése és sorrendje
  const prog = id => /^cfa/.test(id) ? ['CFA', +id[3]] : /^caia/.test(id) ? ['CAIA', +id[4]] : /^frm[12]/.test(id) ? ['FRM', +id[3]] : ['Course', 2];
  const badge = id => { const [p, n] = prog(id); return `<span class="xs xs-${p.toLowerCase()}">${p === 'Course' ? 'University' : p + ' ' + 'I'.repeat(n)}</span>`; };
  const hung = id => prog(id)[0] === 'Course';
  const order = r => prog(r.id)[1] * 100 + (r.main ? 0 : 50) + (/27\//.test(r.id) ? 20 : 0) + (hung(r.id) ? 40 : 0) + r.i;
  const url = (t, f) => `#/topics/${t.w.id}/${t.id}${f ? '/' + f : ''}`;
  const chUrl = (id, sec) => `#/${id}${sec ? '/' + sec : ''}`;
  const facets = t => [1, 2, 3, 4, 5, 6, 7, 8].filter(f => t.f[f] || (text[t.id] || {})[f] || (more[t.id] || '').includes(f));
  const chapters = t => [...new Set(Object.values(t.f).flat().filter(r => !r.id.includes(':')).map(r => r.id))];
  const link = (t, cls = '') => `<a class="${cls}" href="${url(t)}">${t.t}</a>`;
  const md = s => KT.theoryMd(s.replace(/\[\[(\w+)(?:\|([^\]]+))?\]\]/g, (_, k, n) => topics[k] ? `[${n || topics[k].t}](${url(topics[k])})` : n || k));
  const dots = n => `<span class="xd" title="${DEPTH[n]}">${[1, 2, 3, 4].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const color = w => `--accent: var(--neon-${COLORS[w.n % 6]}); --accent-2: var(--neon-${COLORS[(w.n + 1) % 6]})`;

  // ---- betöltés
  const got = {};
  const script = src => got[src] || (got[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete got[src]; no(new Error(src)); }; document.body.appendChild(s); }));
  X.load = () => script('js/explore/tree.js').then(() => script('js/explore/map.js')).then(() => script('js/explore/titles.js'));
  const loadText = w => script(`js/explore/text-${w.id}.js`).catch(() => {});

  // ---- oldalsáv
  X.sidebar = (nav, r) => {
    const [, wid, tid, fid] = r;
    nav.insertAdjacentHTML('beforeend', `<div class="x-side"><a class="x-all${wid ? '' : ' active'}" href="#/topics">The whole tree</a>${worlds.map(w => `<details ${w.id === wid ? 'open' : ''} style="${color(w)}"><summary>${w.t}</summary>
      ${w.sets.map(s => `<p class="x-set">${s.t}</p><ul>${s.topics.map(t => `<li><a href="${url(t)}" class="${t.id === tid ? 'active' : ''}"><span>${t.t}</span></a>${t.id === tid ? `<ul class="x-sub">${facets(t).map(f => `<li><a href="${url(t, f)}" class="${+fid === f ? 'active' : ''}"><span>${w.labels[f - 1]}</span></a></li>`).join('')}</ul>` : ''}</li>`).join('')}</ul>`).join('')}</details>`).join('')}</div>`);
    const a = nav.querySelector('.x-side li a.active'); if (a) requestAnimationFrame(() => { const y = a.getBoundingClientRect().top - nav.getBoundingClientRect().top; if (y < 60 || y > nav.clientHeight - 60) nav.scrollTop += y - nav.clientHeight / 3; });
  };

  // ---- a fa rajza: világ → halmaz → téma → ágak
  const branchList = t => `<ul class="xt-f">${facets(t).map(f => `<li><a href="${url(t, f)}">${t.w.labels[f - 1]}</a></li>`).join('')}</ul>`;
  const topicNode = (t, open) => `<li><details class="xt-t"${open ? ' open' : ''}><summary><a href="${url(t)}">${t.t}</a>${dots(t.depth)}<span class="xt-d">${t.d}</span></summary>${branchList(t)}</details></li>`;
  const setNode = s => `<li class="xt-s"><b>${s.t}</b><span class="xt-d">${s.d}</span><ul>${s.topics.map(t => topicNode(t)).join('')}</ul></li>`;

  function home(c) {
    const nT = Object.keys(topics).length, nC = lines.filter(l => !l.id.includes(':')).length;
    c.innerHTML = `<section class="hero x-hero"><p class="hero-kicker">The second way through the material</p><h1>Explore by topic</h1>
      <p class="hero-lead">One tree of financial instruments and ideas, from the simplest to the deepest. Every topic opens into the same branches, such as pricing, value, risk and risk management, and each branch brings together what CFA, FRM, CAIA and the university courses say about it.</p>
      <p class="x-count"><b>${worlds.length}</b> areas <b>${nT}</b> topics <b>${Object.values(topics).reduce((s, t) => s + facets(t).length, 0).toLocaleString('en')}</b> branches <b>${nC}</b> chapters combined</p>
      <label class="x-find"><span>Find a topic</span><input id="x-q" type="search" placeholder="callable bond, duration, VaR, hedge fund" autocomplete="off"></label><div id="x-hits" class="x-hits" aria-live="polite"></div></section>
      <p class="hint x-hint">Areas are in learning order: later ones use earlier ones. The dots show the depth of a topic: ${[1, 2, 3, 4].map(i => dots(i) + ' ' + DEPTH[i].toLowerCase()).join(', ')}. Click an area, then a topic, to unfold its branches.</p>
      <ul class="xt">${worlds.map(w => `<li class="xt-w" style="${color(w)}"><details data-w="${w.id}"><summary><span class="num">${w.n + 1}</span><span><b>${w.t}</b><small>${w.d}</small></span><em>${w.sets.reduce((s, x) => s + x.topics.length, 0)} topics</em></summary><div class="xt-b"><a class="x-open" href="#/topics/${w.id}">Open this area as a page</a><ul>${w.sets.map(setNode).join('')}</ul></div></details></li>`).join('')}</ul>`;
    const q = c.querySelector('#x-q'), hits = c.querySelector('#x-hits');
    q.addEventListener('input', () => {
      const W = q.value.toLowerCase().split(/\s+/).filter(x => x.length > 1); if (!W.length) { hits.innerHTML = ''; return; }
      const word = (s, x) => new RegExp('(^|[^\\p{L}])' + x.replace(/[^\p{L}\d]/gu, '.') + 's?($|[^\\p{L}])', 'u').test(s);
      const score = t => W.reduce((s, x) => { const a = t.t.toLowerCase(), b = (t.d + ' ' + t.s.t + ' ' + t.w.t).toLowerCase(), h = Object.values(t.f).flat().some(r => !r.id.includes(':') && titles[r.id] && titles[r.id].s[r.i].toLowerCase().includes(x)); const v = a.includes(x) ? (word(a, x) ? 14 : 8) - a.indexOf(x) / 20 : b.includes(x) ? (word(b, x) ? 6 : 3) : h ? 1 : -99; return s + v; }, 0);
      const L = Object.values(topics).map(t => [score(t), t]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0] || a[1].depth - b[1].depth).slice(0, 12);
      hits.innerHTML = L.length ? L.map(([, t]) => `<a href="${url(t)}" style="${color(t.w)}"><b>${t.t}</b><span>${t.w.t}</span></a>`).join('') : '<p>No topic found. Try a shorter word.</p>';
    });
  }

  // mely forrásokból áll össze a téma
  const sources = t => { const n = {}; chapters(t).forEach(id => { const p = prog(id)[0]; n[p] = (n[p] || 0) + 1; }); return `<p class="x-src">${['CFA', 'FRM', 'CAIA', 'Course'].filter(p => n[p]).map(p => `<span class="xs xs-${p.toLowerCase()}">${p === 'Course' ? 'University' : p} ${n[p]}</span>`).join('')}</p>`; };
  function world(c, w) {
    c.innerHTML = `<div class="x-world" style="${color(w)}"><section class="hero x-hero"><p class="hero-kicker"><a href="#/topics">Explore by topic</a> · area ${w.n + 1} of ${worlds.length}</p><h1>${w.t}</h1><p class="hero-lead">${w.d}</p></section>
      <p class="hint x-hint">Read the steps from top to bottom. Each card is one topic with its branches; the dots show how deep it goes.</p>
      <ol class="x-steps">${w.sets.map(s => `<li><h2>${s.t}</h2><p class="x-sd">${s.d}</p><div class="x-cards">${s.topics.map(t => `<article class="x-card"><h3><a href="${url(t)}">${t.t}</a>${dots(t.depth)}</h3><p>${t.d}</p>${branchList(t)}${sources(t)}</article>`).join('')}</div></li>`).join('')}</ol>
      <nav class="x-pn">${worlds[w.n - 1] ? `<a href="#/topics/${worlds[w.n - 1].id}"><small>Previous area</small>${worlds[w.n - 1].t}</a>` : '<span></span>'}${worlds[w.n + 1] ? `<a href="#/topics/${worlds[w.n + 1].id}"><small>Next area</small>${worlds[w.n + 1].t}</a>` : ''}</nav></div>`;
  }

  // ---- egy blokk megjelenítése: fejezetszakasz vagy elméleti rész
  // az egyetemi fejezetekből itt mindig az angol változat jelenik meg
  const implOf = id => (hung(id) && KT.topicsEn[id]) || KT.topics[id];
  const chapter = id => { const [s, t] = id.split('/'); return KT.loadTopic(id, s, t); };
  function chapterSection(el, id, i) {
    const impl = implOf(id), o = impl.data; el.dataset.gscope = KT.glossary.scope(id, impl.glossary); KT.glossary.setLocal(impl.glossary);
    if (!o) { // kézzel írt oldal: a teljes oldalból csak a kért szakasz marad látható
      const sec = titles[id].h[i], box = document.createElement('div'); box.lang = 'en'; el.appendChild(box); impl.render(box); KT.renderMath(box); KT.glossary.decorateTerms(box);
      box.querySelectorAll('.sec').forEach(s => { if (s.id !== sec) s.remove(); }); [...box.children].forEach(x => { if (!x.matches('.sec') && !x.querySelector('.sec')) x.remove(); });
      const h = box.querySelector('h2'); if (h) h.remove();
    } else {
      const P = KT.chapterParts, div = document.createElement('div'); div.innerHTML = P.fill(o.secs[i][3]); el.appendChild(div);
      KTPlot.deals(div, o.deals || {}); Object.keys(o.viz || {}).forEach(k => { const v = div.querySelector('#viz-' + k); if (v) o.viz[k](v, KT.tools); });
      KT.renderMath(div); KT.glossary.decorateTerms(div);
    }
    localLinks(el, id);
  }
  // az oldalon belüli (#szakasz) hivatkozások az eredeti fejezet megfelelő szakaszára visznek
  const localLinks = (el, id) => el.querySelectorAll('a[href^="#"]').forEach(a => { const h = a.getAttribute('href'); if (!h.startsWith('#/') && h.length > 1) a.setAttribute('href', chUrl(id, h.slice(1))); });
  function theoryPart(el, ref, idx) {
    const [f, k] = ref.split(':'), F = KT.theoryFams[f], m = F.mods[k], S = X.split(m.x), own = (m.sym || []).concat(F.sym || []), defs = {}, rules = [], seen = new Set();
    own.forEach(([t, n, d], i) => { if (seen.has(t)) return; seen.add(t); defs['s' + i] = [n, d]; rules.push(KT.symRule([t, 's' + i])); });
    const g = { lang: 'en', defs, symbols: rules }; el.dataset.gscope = KT.glossary.scope(ref, g); KT.glossary.setLocal(g);
    el.innerHTML = md(idx.map(i => i < 0 ? [S.ground, S.intro].filter(Boolean).join('\n\n') : S.parts[i]).join('\n\n')); KT.renderMath(el);
    Object.keys(F.viz || {}).forEach(v => { const b = el.querySelector('#viz-' + v); if (b) F.viz[v](b, KT.tools); });
  }

  // ---- témaoldal
  function groups(t, f) { // elméleti részek modulonként összevonva, utánuk a fejezetszakaszok
    const R = t.f[f] || [], th = {}, ch = R.filter(r => !r.id.includes(':')).sort((a, b) => order(a) - order(b));
    R.filter(r => r.id.includes(':')).forEach(r => (th[r.id] = th[r.id] || []).push(r.i));
    if (f === 1 || !t.f[1]) lines.filter(l => l.id.includes(':') && l.base === t.id).forEach(l => { if (f === facets(t)[0]) (th[l.id] = th[l.id] || []).unshift(-1); });
    return { th: Object.entries(th).sort(([a], [b]) => (lines.find(l => l.id === b).base === t.id) - (lines.find(l => l.id === a).base === t.id)), ch };
  }
  function topicPage(c, t, fid) {
    const w = t.w, S = text[t.id] || {}, F = facets(t), all = w.sets.flatMap(s => s.topics), k = all.indexOf(t), ch = chapters(t), by = p => ch.filter(id => prog(id)[0] === p).length;
    const src = [['CFA', by('CFA')], ['FRM', by('FRM')], ['CAIA', by('CAIA')], ['Course', by('Course')]].filter(x => x[1]);
    c.innerHTML = `<div class="x-topic" style="${color(w)}"><section class="hero x-hero"><p class="hero-kicker"><a href="#/topics">Explore by topic</a> › <a href="#/topics/${w.id}">${w.t}</a> › ${t.s.t}</p><h1>${t.t}</h1><p class="hero-lead">${t.d[0].toUpperCase() + t.d.slice(1)}.</p>
      <p class="x-src">${dots(t.depth)} ${DEPTH[t.depth]}${src.length ? ` · combined from ${src.map(([p, n]) => `<span class="xs xs-${p.toLowerCase()}">${p === 'Course' ? 'University' : p} ${n}</span>`).join(' ')} chapters` : ''}</p></section>
      ${t.need.length || t.next.length ? `<div class="x-path">${t.need.length ? `<div><small>Read first</small>${t.need.map(n => link(topics[n], 'x-p')).join('')}</div>` : ''}<div class="here"><small>You are here</small><span class="x-p">${t.t}</span></div>${t.next.length ? `<div><small>Then deeper</small>${t.next.slice(0, 6).map(n => link(topics[n], 'x-p')).join('')}</div>` : ''}</div>` : ''}
      ${S[0] ? `<div class="x-lead">${md(S[0])}</div>` : ''}
      <nav class="x-map" aria-label="Branches"><span class="x-root">${t.t}</span><ul>${F.map(f => `<li class="xc${f}"><a href="${url(t, f)}"><b>${w.labels[f - 1]}</b></a></li>`).join('')}<li class="xc0"><a href="#practice" data-go="practice"><b>Practice</b></a></li></ul></nav>
      ${F.map(f => { const g = groups(t, f); return `<section class="x-sec xc${f}" id="b${f}"><h2><span class="num">${F.indexOf(f) + 1}</span>${w.labels[f - 1]}</h2>${S[f] ? `<div class="x-sum">${md(S[f])}</div>` : ''}
        ${g.th.map(([ref, idx]) => `<div class="x-th" data-ref="${ref}" data-i="${idx.join(' ')}"></div>`).join('')}
        ${g.ch.length ? `<div class="x-more"><p><b>${g.ch.length === 1 ? 'One section' : g.ch.length + ' sections'}</b> from the chapters, with charts and calculations, from basic to advanced</p>${g.ch.length > 1 ? `<button type="button" class="btn" data-open="b${f}">Open all</button>` : ''}</div>
        ${g.ch.map(r => `<details class="xb" data-id="${r.id}" data-i="${r.i}"><summary>${badge(r.id)}<span><b>${titles[r.id].s[r.i]}</b><small>${titles[r.id].t}${hung(r.id) ? ' (university course)' : ''}</small></span></summary><div class="xb-b"></div></details>`).join('')}` : ''}</section>`; }).join('')}
      <section class="x-sec xc0" id="practice"><h2><span class="num">✓</span>Practice</h2><div id="x-prac"></div></section>
      <nav class="x-pn">${all[k - 1] ? `<a href="${url(all[k - 1])}"><small>Previous</small>${all[k - 1].t}</a>` : `<a href="#/topics/${w.id}"><small>Back to</small>${w.t}</a>`}${all[k + 1] ? `<a href="${url(all[k + 1])}"><small>Next</small>${all[k + 1].t}</a>` : worlds[w.n + 1] ? `<a href="#/topics/${worlds[w.n + 1].id}"><small>Next area</small>${worlds[w.n + 1].t}</a>` : ''}</nav></div>`;
    KT.glossary.setLocal({ lang: 'en' });
    KT.renderMath(c);
    c.querySelectorAll('.xb').forEach(d => d.addEventListener('toggle', () => { if (d.open) openBlock(d); }));
    c.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => { const L = [...c.querySelectorAll(`#${b.dataset.open} .xb`)], on = L.some(d => !d.open); L.forEach(d => { d.open = on; }); b.textContent = on ? 'Close all' : 'Open all'; }));
    c.querySelector('[data-go]').addEventListener('click', e => { e.preventDefault(); c.querySelector('#practice').scrollIntoView({ behavior: 'smooth' }); });
    const th = [...c.querySelectorAll('.x-th')], fams = [...new Set(th.map(e => e.dataset.ref.split(':')[0]))];
    practice(c.querySelector('#x-prac'), t);
    return Promise.all(fams.map(KT.loadFamily)).then(() => {
      if (!th.length || !th[0].isConnected) return;
      th.forEach(e => { const [f, k2] = e.dataset.ref.split(':'), m = (KT.theoryFams[f] || { mods: {} }).mods[k2]; if (m) theoryPart(e, e.dataset.ref, e.dataset.i.split(' ').map(Number)); });
      X.ready = t.id;
    }).then(() => { if (fid) X.jump(c, fid); });
  }
  X.jump = (c, fid) => { const s = c.querySelector('#b' + fid); if (s) s.scrollIntoView(); };
  function openBlock(d) {
    const b = d.querySelector('.xb-b'), id = d.dataset.id; if (b.dataset.on) return; b.dataset.on = 1; b.innerHTML = '<p class="meta">Loading…</p>';
    chapter(id).then(() => { b.innerHTML = ''; chapterSection(b, id, +d.dataset.i); const o = implOf(id).data, sec = o ? o.secs[+d.dataset.i][0] : titles[id].h[+d.dataset.i]; b.insertAdjacentHTML('beforeend', `<p class="x-full"><a href="${chUrl(id, sec)}">Open the full chapter: ${titles[id].t}</a></p>`); d.dataset.ready = 1; })
      .catch(() => { delete b.dataset.on; b.innerHTML = '<p>This section could not be loaded. Close and open it again.</p>'; });
  }

  // ---- gyakorlás: a téma szakaszaihoz tartozó kérdések
  const KINDS = { m: 'Test questions', p: 'Worked problems', q: 'Theory questions' };
  function practice(el, t) {
    const pool = { m: [], p: [], q: [] }, seen = new Set();
    Object.entries(t.f).forEach(([f, R]) => R.filter(r => !r.id.includes(':')).sort((a, b) => order(a) - order(b)).forEach(r => { const x = titles[r.id]; Object.keys(pool).forEach(k => [...(x[k] || '')].forEach((c, j) => { const key = `${r.id}|${k}|${j}`; if (parseInt(c, 36) === r.i && !seen.has(key)) { seen.add(key); pool[k].push({ id: r.id, j, f: +f, o: order(r) }); } })); }));
    if (!pool.m.length && !pool.p.length && !pool.q.length) { el.innerHTML = '<p>The questions for this topic are in the branches above.</p>'; return; }
    Object.values(pool).forEach(L => L.sort((a, b) => Math.floor(a.o / 100) - Math.floor(b.o / 100) || a.j - b.j));
    let kind = Object.keys(pool).find(k => pool[k].length), branch = 0, page = 0, turn = 0;
    const F = [...new Set(Object.values(pool).flat().map(x => x.f))].sort(), list = () => pool[kind].filter(x => !branch || x.f === branch);
    el.innerHTML = `<p>Questions from all sources that belong to this topic, from basic to advanced.</p><div class="x-tabs" role="group" aria-label="Kind">${Object.keys(KINDS).filter(k => pool[k].length).map(k => `<button type="button" data-k="${k}">${KINDS[k]} <span>${pool[k].length}</span></button>`).join('')}</div>
      <div class="x-tabs x-small" role="group" aria-label="Branch"><button type="button" data-f="0">All branches</button>${F.map(f => `<button type="button" data-f="${f}">${t.w.labels[f - 1]}</button>`).join('')}</div><div class="x-list"></div>`;
    const box = el.querySelector('.x-list');
    const mark = () => { el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === kind)); el.querySelectorAll('[data-f]').forEach(b => { b.setAttribute('aria-pressed', +b.dataset.f === branch); b.hidden = +b.dataset.f > 0 && !pool[kind].some(x => x.f === +b.dataset.f); }); };
    const start = () => { mark(); const n = list().length; box.innerHTML = `<button type="button" class="btn x-go">Show ${n > 5 ? 'the first 5 of ' + n : n === 1 ? 'the question' : 'all ' + n}</button>`; box.firstChild.addEventListener('click', show); };
    function show() {
      const L = list(), P = L.slice(page * 5, page * 5 + 5), my = ++turn; box.innerHTML = '<p class="meta">Loading…</p>';
      Promise.all([...new Set(P.map(x => x.id))].map(chapter)).then(() => {
        if (my !== turn) return;
        box.innerHTML = P.map((x, n) => `<div class="x-q" data-n="${n}"></div>`).join('') + `<div class="x-nav"><button type="button" class="btn" data-d="-1"${page ? '' : ' disabled'}>Previous</button><span>${page * 5 + 1} to ${Math.min(L.length, page * 5 + 5)} of ${L.length}</span><button type="button" class="btn" data-d="1"${(page + 1) * 5 < L.length ? '' : ' disabled'}>Next</button></div>`;
        P.forEach((x, n) => {
          const q = box.children[n], impl = implOf(x.id), o = impl.data, C = KT.chapterParts; if (!o) return; q.dataset.gscope = KT.glossary.scope(x.id, impl.glossary);
          const from = `<p class="x-from">${badge(x.id)} <a href="${chUrl(x.id)}">${titles[x.id].t}</a></p>`;
          q.innerHTML = from + (kind === 'm' ? (o.vignette ? `<details class="derive"><summary>The case this question belongs to</summary>${o.vignette}</details>` : '') + `<div class="mcq-list">${C.mcq(o, x.j)}</div>` : kind === 'p' ? C.problem(o, x.j) : C.question(o, x.j));
          KT.glossary.setLocal(impl.glossary); KT.renderMath(q); KT.glossary.decorateTerms(q); KTPlot.wireMcq(q); localLinks(q, x.id);
        });
        box.querySelectorAll('[data-d]').forEach(b => b.addEventListener('click', () => { page += +b.dataset.d; show(); el.scrollIntoView(); }));
        box.dataset.ready = kind + page;
      }).catch(() => { box.innerHTML = '<p>The questions could not be loaded. Please try again.</p>'; });
    }
    el.addEventListener('click', e => { const b = e.target.closest('.x-tabs button'); if (!b) return; if (b.dataset.k) { kind = b.dataset.k; branch = 0; } else branch = +b.dataset.f; page = 0; mark(); show(); });
    start();
  }

  // ---- útvonal: #/topics[/világ[/téma[/ág]]]
  let now = '';
  X.route = (c, r, side) => {
    const w = worlds.find(x => x.id === r[1]), t = topics[r[2]], key = r.slice(0, 3).join('/');
    side();
    if (t && now === key && c.querySelector('.x-topic')) { X.jump(c, r[3] || 0); if (!r[3]) window.scrollTo(0, 0); return Promise.resolve([w.t, t.t]); }
    now = key; X.ready = ''; window.scrollTo(0, 0);
    if (t) return loadText(t.w).then(() => now === key && topicPage(c, t, +r[3])).then(() => [t.w.t, t.t]);
    if (w) { world(c, w); return Promise.resolve([w.t]); }
    home(c); return Promise.resolve([]);
  };
  X.leave = () => { now = ''; };
  // a hagyományos fejezetoldalról a fába vezető hivatkozások
  // vizsgafejezethez a legközelebbi egyetemi fejezetek (és fordítva): közös témák, kisebb súllyal a téma halmaza és
  // előzményei; a ritka téma többet számít. Minden egyetemi fejezet megkapja a hozzá legközelebbi négy vizsgafejezetet is.
  let pairs = null; X.isCourse = hung; X.badge = badge;
  X.related = id => {
    if (!pairs) {
      const vec = {}, df = {}, L = lines.filter(l => !l.id.includes(':'));
      L.forEach(l => {
        const v = vec[l.id] = {}, add = (k, w) => { v[k] = (v[k] || 0) + w; };
        l.refs.forEach(r => { const t = topics[r.t]; add(r.t, 1); add(t.w.id + '|' + t.s.t, .35); t.need.forEach(n => add(n, .2)); });
        Object.keys(v).forEach(t => { df[t] = (df[t] || 0) + 1; });
      });
      Object.values(vec).forEach(v => { let n = 0; Object.keys(v).forEach(t => { v[t] *= Math.log(1 + L.length / df[t]); n += v[t] ** 2; }); Object.keys(v).forEach(t => { v[t] /= Math.sqrt(n); }); });
      pairs = {}; const ids = Object.keys(vec), put = (a, b, s) => { (pairs[a] = pairs[a] || []).push([b, s]); };
      ids.filter(hung).forEach(u => ids.filter(k => !hung(k)).map(k => [k, Object.keys(vec[u]).reduce((s, t) => s + vec[u][t] * (vec[k][t] || 0), 0)]).sort((a, b) => b[1] - a[1])
        .forEach(([k, s], i) => { if (s > .3 || (i < 4 && s > .05)) { put(u, k, s); put(k, u, s); } }));
      Object.values(pairs).forEach(P => P.sort((a, b) => b[1] - a[1]));
    }
    return pairs[id] || [];
  };
  X.backlinks = id => {
    const l = lines.find(x => x.id === id); if (!l) return ''; const n = {};
    l.refs.forEach(r => { n[r.t] = (n[r.t] || 0) + (r.main ? 1.1 : 1); });
    return Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => link(topics[k])).join('');
  };
})();
