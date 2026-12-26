/* Egyoldalas navigáció: #/ főoldal, #/tárgy, #/tárgy/téma[/szakasz], és #/topics... a témák szerinti fa (js/explore.js) */
(function () {
  const $ = id => document.getElementById(id);
  // Egy téma kész, ha a data.js-ben "file: true" jelölést kapott; a fájlja (js/topics/<tárgy>-<téma>.js)
  // csak megnyitáskor töltődik be, így az index.html-t nem kell témánként módosítani.
  const isDone = (s, t) => !!(t.file || KT.topics[s.id + '/' + t.id]);
  const loading = {};
  // en: az egyetemi fejezet angol változata (js/topics-en/)
  function loadTopic(s, t, en) {
    const key = s.id + '/' + t.id;
    if ((en ? KT.topicsEn : KT.topics)[key] || !t.file) return Promise.resolve();
    // több fejezet közös fájlban is lehet (KT.topicPacks), ezért a fájl neve a kulcs
    const file = (en ? 'topics-en/' : 'topics/') + (((en ? KT.topicPacksEn : KT.topicPacks) || {})[key] || s.id + '-' + t.id);
    return loading[file] || (loading[file] = new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = `js/${file}.js`;
      sc.onload = res; sc.onerror = e => { delete loading[file]; rej(e); }; document.body.appendChild(sc);
    }));
  }
  // egy fejezet adatainak betöltése a témák szerinti fához
  KT.loadTopic = (key, sid, tid) => { const s = KT.subjects.find(x => x.id === sid); return loadTopic(s, s.topics.find(x => x.id === tid), isCourse(s)); };
  // az egyetemi tárgyak két nyelven olvashatók; a választást megjegyezzük, alapból a felület nyelve számít
  const isCourse = s => s.lang !== 'en';
  let courseLang = null; try { courseLang = localStorage.getItem('kt-course-lang'); } catch (e) { /* tiltott tároló */ }
  const langOf = s => !isCourse(s) ? 'en' : courseLang || (isEn() || viaTree ? 'en' : 'hu');
  let viaTree = false;
  // témaoldalak közös kiegészítő stílusai
  if (!document.querySelector('link[href="css/topics.css"]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/topics.css'; document.head.appendChild(l);
  }

  // plain: hasonlatok (js/pictures.js) nélkül
  function renderMath(root, plain) {
    if (window.renderMathInElement) renderMathInElement(root, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false,
      strict: false,
      trust: ctx => ctx.command === '\\htmlData' || ctx.command === '\\htmlClass',
      preProcess: KT.glossary ? KT.glossary.preprocess : undefined,
    });
    if (!plain && KT.wirePictures) KT.wirePictures(root);
  }
  KT.renderMath = renderMath;

  // a tárgyak csoportjai: a vizsgák szintjei és az egyetemi tárgyak
  const GROUPS = [['CFA Level I', /^cfa1/], ['CFA Level II', /^cfa2/], ['CFA Level III', /^cfa3/], ['CAIA Level I', /^caia1/], ['CAIA Level II', /^caia2/], ['FRM Part I', /^frm(1|$)/], ['FRM Part II', /^frm2/]];
  const isEn = () => document.documentElement.lang === 'en';
  const groups = () => {
    const G = GROUPS.map(([t, re]) => ({ t, L: KT.subjects.filter(s => re.test(s.id)) }));
    const uni = { t: isEn() ? 'University courses' : 'Egyetemi tárgyak', uni: true, L: KT.subjects.filter(s => !GROUPS.some(g => g[1].test(s.id))) };
    return (isEn() ? [...G, uni] : [uni, ...G]).filter(g => g.L.length);
  };
  // a csoporton belül elég a tárgy neve; az egyetemi tárgyak és fejezetek címe angol felületen angolul áll (js/courses.js)
  const short = s => sName(s).replace(/^(CFA|CAIA|FRM) ?(Level|Part)? ?(I{1,3}|1)?(?= 2027|:| Pathway)( |: )/, '');
  const sName = s => (isEn() && KT.courses && KT.courses[s.id]) || s.title;
  const tName = (s, t) => (isEn() && KT.courses && KT.courses[s.id + '/' + t.id]) || t.title;
  KT.chapterName = id => { const [a, b] = id.split('/'), s = KT.subjects.find(x => x.id === a), t = s && s.topics.find(x => x.id === b); return t ? tName(s, t) : ''; };

  // a két navigáció közti váltás oda visz vissza, ahol a felhasználó a másikban utoljára járt
  const back = { cert: '', topic: 'topics' };
  function sidebar(route) {
    const nav = $('sidebar');
    const byTopic = route[0] === 'topics', en = isEn();
    nav.innerHTML = `<div class="side-mode" role="group"><a href="#/${byTopic ? back.cert : ''}" ${byTopic ? '' : 'aria-current="true"'}>${en ? 'By certificate' : 'Tárgyak szerint'}</a><a href="#/${byTopic ? 'topics' : back.topic}" ${byTopic ? 'aria-current="true"' : ''}>${en ? 'By topic' : 'Témák szerint'}</a></div>`;
    if (byTopic) { KT.explore.sidebar(nav, route); return; }
    nav.innerHTML += groups().map(g => `<details class="side-g${g.uni ? ' uni' : ''}" ${g.L.some(s => s.id === route[0]) ? 'open' : ''}><summary>${g.t} <small>${g.L.reduce((n, s) => n + s.topics.filter(t => isDone(s, t)).length, 0)}</small></summary>${g.L.map(s => `
      <details ${route[0] === s.id ? 'open' : ''}>
        <summary>${short(s)}</summary>
        <ul>${s.topics.map(t => `<li><a href="#/${s.id}/${t.id}" class="${isDone(s, t) ? '' : 'todo'} ${route[0] === s.id && route[1] === t.id ? 'active' : ''}">
          <span>${tName(s, t)}</span>${isDone(s, t) ? '<span class="dot" title="Kidolgozva"></span>' : ''}</a></li>`).join('')}</ul>
      </details>`).join('')}</details>`).join('');
    const act = nav.querySelector('li a.active'); if (act) requestAnimationFrame(() => { const y = act.getBoundingClientRect().top - nav.getBoundingClientRect().top; if (y < 60 || y > nav.clientHeight - 60) nav.scrollTop += y - nav.clientHeight / 3; });
    renderMath(nav);
  }

  function home(c) {
    const en = document.documentElement.lang === 'en';
    const total = KT.subjects.reduce((a, s) => a + s.topics.length, 0);
    const done = KT.subjects.reduce((a, s) => a + s.topics.filter(t => isDone(s, t)).length, 0);
    c.innerHTML = `<h1>Kvant tanuló</h1>
      <p class="lead">${en ? 'Study notes with concepts, formulas and interactive charts. Two ways lead through the same material.' : 'Saját vizsgafelkészítő jegyzet: fogalmak, képletek és interaktív ábrák. Ugyanaz a tananyag kétféle úton járható be.'}</p>
      <a class="card way" href="#/topics"><h3>${en ? 'By topic' : 'Témák szerint'}</h3><p>${en ? 'One tree of instruments and ideas: every kind of bond, option, fund or risk with its pricing, value, risk and risk management, combined from CFA, FRM, CAIA and the university courses.' : 'Egyetlen fa eszközök és fogalmak szerint: minden kötvényfajta, opció, alap és kockázat a maga árazásával, értékével, kockázatával és kockázatkezelésével, a CFA, FRM, CAIA és az egyetemi anyag összevonásával (angolul).'}</p></a>
      <h2>${en ? 'By certificate' : 'Tárgyak szerint'}</h2>
      <p class="meta">${en ? `${done} of ${total} chapters are ready.` : `${done} / ${total} téma kidolgozva. A zöld pöttyös témák készek, a többinél egyelőre a kulcsfogalmak listája látszik.`}</p>
      <p class="home-jump">${groups().map((g, i) => `<button type="button" class="btn${g.uni ? ' uni' : ''}" data-g="${i}">${g.t}</button>`).join('')}</p>
      ${groups().map(g => `<h3 class="home-g${g.uni ? ' uni' : ''}">${g.t}</h3><div class="cards">${g.L.map(s => {
        const d = s.topics.filter(t => isDone(s, t)).length;
        return `<a class="card" href="#/${s.id}"><h3>${short(s)}</h3>${en && g.uni ? '' : `<p>${s.desc}</p>`}<div class="meta">${en ? `${s.topics.length} chapters` : `${s.topics.length} téma · ${d} kész`}</div></a>`;
      }).join('')}</div>`).join('')}`;
    c.querySelectorAll('.home-jump button').forEach(b => b.addEventListener('click', () => c.querySelectorAll('.home-g')[+b.dataset.g].scrollIntoView({ behavior: 'smooth' })));
  }

  // Feliratok a tárgy nyelvén (alapból magyar; a tárgy lang: 'en' mezője angolra vált)
  const STR = {
    hu: { done: '✓ Kidolgozva', soon: 'Hamarosan', plan: 'Ez a téma még nincs kidolgozva. A tananyag alapján ezek lesznek benne:', none: 'A kulcsfogalmak listája a kidolgozáskor kerül ide.' },
    en: { done: '✓ Ready', soon: 'Coming soon', plan: 'This topic is not written yet. It will cover:', none: 'The list of key concepts will be added when the chapter is written.' },
  };
  const str = s => STR[isEn() ? 'en' : s.lang] || STR.hu;

  function subject(c, s) {
    c.innerHTML = `<h1>${sName(s)}</h1><p class="lead">${isEn() && isCourse(s) ? 'University course material, in English and in the Hungarian original.' : s.desc}</p>
      <div class="cards">${s.topics.map(t => `<a class="card" href="#/${s.id}/${t.id}"><h3>${tName(s, t)}</h3>
        <div class="meta">${isDone(s, t) ? str(s).done : str(s).soon}</div></a>`).join('')}</div>`;
    related(c, s);
  }

  function topic(c, s, t) {
    const key = s.id + '/' + t.id, impl = (c.lang === 'en' && KT.topicsEn[key]) || KT.topics[key];
    if (KT.glossary && c.lang === 'en') KT.glossary.extend(key, impl);
    if (KT.glossary) KT.glossary.setLocal(impl ? impl.glossary : { lang: s.lang });
    if (impl) { impl.render(c); if (isCourse(s)) langSwitch(c); return; }
    c.innerHTML = `<p class="meta">${s.title}</p><h1>${t.title}</h1>
      <p><span class="badge">${str(s).soon}</span></p>
      <div class="box"><p>${str(s).plan}</p>
      <ul>${(t.keys.length ? t.keys : [str(s).none]).map(k => `<li>${k}</li>`).join('')}</ul></div>`;
  }

  function langSwitch(c) {
    c.insertAdjacentHTML('afterbegin', `<div class="ch-lang" role="group" aria-label="${c.lang === 'en' ? 'Language of the chapter' : 'A fejezet nyelve'}">${[['en', 'English'], ['hu', 'Magyar']].map(([l, n]) => `<button type="button" lang="${l}" aria-pressed="${c.lang === l}">${n}</button>`).join('')}</div>`);
    c.querySelectorAll('.ch-lang button').forEach(b => b.addEventListener('click', () => {
      if (b.lang === c.lang) return;
      courseLang = b.lang; try { localStorage.setItem('kt-course-lang', b.lang); } catch (e) { /* tiltott tároló */ }
      route();
    }));
  }

  function route() {
    const r = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const c = $('content');
    const s = KT.subjects.find(x => x.id === r[0]);
    const t = s && s.topics.find(x => x.id === r[1]);
    if (r[0] === 'topics') { topicTree(c, r); return; }
    if (KT.explore.leave) KT.explore.leave();
    back.cert = r.join('/'); shown = '';
    sidebar(r);
    const lang = s ? (t && t.file ? langOf(s) : isEn() ? 'en' : s.lang || 'hu') : isEn() ? 'en' : 'hu', lk = s && t && s.id + '/' + t.id + ':' + lang;
    c.lang = lang;
    if (t && t.file && !loaded[lk]) {
      c.innerHTML = `<p class="meta">${lang === 'en' ? 'Loading…' : 'Betöltés…'}</p>`;
      loadTopic(s, t, isCourse(s) && lang === 'en').then(() => Promise.all([KT.loadTheory && KT.loadTheory(s.id + '/' + t.id), KT.loadSyms && lang === 'en' && KT.loadSyms(s.id)])).then(() => { loaded[lk] = 1; route(); }, () => { c.innerHTML = `<p>${lang === 'en' ? 'The chapter could not be loaded. Please reload the page.' : 'A téma betöltése nem sikerült. Frissítsd az oldalt.'}</p>`; });
      return;
    }
    if (t) topic(c, s, t); else if (s) subject(c, s); else home(c);
    $('crumbs').textContent = [s && (/^(cfa|caia|frm)/.test(s.id) ? s.short : sName(s)), t && tName(s, t)].filter(Boolean).join(' › ');
    document.title = (t ? tName(s, t) + ' · ' : s ? sName(s) + ' · ' : '') + 'Kvant tanuló';
    renderMath(c);
    if (t && KT.glossary) KT.glossary.decorateTerms(c);
    $('sidebar').classList.remove('open');
    window.scrollTo(0, 0);
    const sec = t && r[2] && document.getElementById(r[2]); if (sec) sec.scrollIntoView();
    if (t && t.file) treeLinks(c, s.id + '/' + t.id);
  }

  // a témák szerinti fa (js/explore.js) első megnyitáskor töltődik be
  const loaded = {}; let shown = '';
  function topicTree(c, r) {
    viaTree = true;
    back.topic = r.join('/'); c.lang = 'en'; $('sidebar').classList.remove('open');
    const key = location.hash; shown = key;
    if (!KT.explore.worlds.length) c.innerHTML = '<p class="meta">Loading…</p>';
    KT.explore.load().then(() => shown === key && KT.explore.route(c, r, () => sidebar(r))).then(p => {
      if (!p || shown !== key) return;
      $('crumbs').textContent = ['By topic', ...p].join(' › '); document.title = [...p].reverse().concat('Kvant tanuló').join(' · ');
    }).catch(() => { c.innerHTML = '<p>The topic tree could not be loaded. Please reload the page.</p>'; });
  }
  const chList = L => L.map(id => `<a href="#/${id}">${KT.explore.isCourse(id) ? '' : KT.explore.badge(id) + ' '}${KT.chapterName(id).replace(/^[\d–.]+\s/, '')}</a>`).join('');
  // tárgyoldalon: az egyetemi fejezetek a vizsgatárgyhoz, illetve fordítva
  function related(c, s) {
    const key = location.hash;
    KT.explore.load().then(() => {
      const n = {}; s.topics.forEach(t => KT.explore.related(s.id + '/' + t.id).forEach(([id, v]) => { n[id] = (n[id] || 0) + v; }));
      const L = Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 12).map(x => x[0]); if (!L.length || location.hash !== key) return;
      const uni = KT.explore.isCourse(L[0]), en = isEn() || s.lang === 'en';
      c.insertAdjacentHTML('beforeend', `<h2>${uni ? (en ? 'University chapters on the same subjects' : 'Egyetemi fejezetek ugyanerről') : en ? 'The same in the certificates' : 'Ugyanez a vizsgaanyagokban'}</h2>${uni && en ? '<p class="meta">From the uploaded course material.</p>' : ''}<div class="cards">${L.map(id => `<a class="card${uni ? ' uni' : ''}" href="#/${id}"><h3>${KT.chapterName(id)}</h3><div class="meta">${sName(KT.subjects.find(x => x.id === id.split('/')[0]))}</div></a>`).join('')}</div>`);
      renderMath(c);
    }).catch(() => {});
  }
  // fejezetoldalon: hol van ugyanez az anyag a témák szerinti fában
  function treeLinks(c, id) {
    const key = location.hash;
    KT.explore.load().then(() => {
      const at = c.querySelector('.hint') || c.querySelector('.chips') || c.querySelector('.hero'), h = KT.explore.backlinks(id), R = KT.explore.related(id).slice(0, 4).map(x => x[0]), hu = c.lang === 'hu';
      if (h && at && location.hash === key && !c.querySelector('.x-back')) at.insertAdjacentHTML('afterend', `<p class="x-back"><span>${hu ? 'Ugyanez témák szerint' : 'The same by topic'}</span>${h}</p>${R.length ? `<p class="x-back uni"><span>${KT.explore.isCourse(R[0]) ? (hu ? 'Egyetemi fejezetek ugyanerről' : 'University chapters on the same subjects') : hu ? 'Ugyanez a vizsgaanyagokban' : 'The same in the certificates'}</span>${chList(R)}</p>` : ''}`);
    }).catch(() => {});
  }

  $('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));
  window.addEventListener('hashchange', route);
  // a KaTeX "defer" betöltése után induljon, hogy a képletek azonnal megjelenjenek
  if (document.readyState === 'complete') route(); else window.addEventListener('load', route);
})();
