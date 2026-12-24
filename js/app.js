/* Egyoldalas navigáció: #/ főoldal, #/tárgy, #/tárgy/téma */
(function () {
  const $ = id => document.getElementById(id);
  // Egy téma kész, ha a data.js-ben "file: true" jelölést kapott; a fájlja (js/topics/<tárgy>-<téma>.js)
  // csak megnyitáskor töltődik be, így az index.html-t nem kell témánként módosítani.
  const isDone = (s, t) => !!(t.file || KT.topics[s.id + '/' + t.id]);
  const loading = {};
  function loadTopic(s, t) {
    const key = s.id + '/' + t.id;
    if (KT.topics[key] || !t.file) return Promise.resolve();
    return loading[key] || (loading[key] = new Promise((res, rej) => {
      const sc = document.createElement('script'); sc.src = `js/topics/${s.id}-${t.id}.js`;
      sc.onload = res; sc.onerror = rej; document.body.appendChild(sc);
    }).then(() => KT.loadTheory && KT.loadTheory(key)));
  }
  // témaoldalak közös kiegészítő stílusai
  if (!document.querySelector('link[href="css/topics.css"]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'css/topics.css'; document.head.appendChild(l);
  }

  function renderMath(root) {
    if (window.renderMathInElement) renderMathInElement(root, {
      delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
      throwOnError: false,
      strict: false,
      trust: ctx => ctx.command === '\\htmlData' || ctx.command === '\\htmlClass',
      preProcess: KT.glossary ? KT.glossary.preprocess : undefined,
    });
  }
  KT.renderMath = renderMath;

  function sidebar(route) {
    const nav = $('sidebar');
    nav.innerHTML = KT.subjects.map(s => `
      <details ${route[0] === s.id ? 'open' : ''}>
        <summary>${s.title}</summary>
        <ul>${s.topics.map(t => `<li><a href="#/${s.id}/${t.id}" class="${isDone(s, t) ? '' : 'todo'} ${route[0] === s.id && route[1] === t.id ? 'active' : ''}">
          <span>${t.title}</span>${isDone(s, t) ? '<span class="dot" title="Kidolgozva"></span>' : ''}</a></li>`).join('')}</ul>
      </details>`).join('');
    renderMath(nav);
  }

  function home(c) {
    const total = KT.subjects.reduce((a, s) => a + s.topics.length, 0);
    const done = KT.subjects.reduce((a, s) => a + s.topics.filter(t => isDone(s, t)).length, 0);
    c.innerHTML = `<h1>Kvant tanuló</h1>
      <p class="lead">Saját vizsgafelkészítő jegyzet: fogalmak, képletek és interaktív ábrák tárgyanként.</p>
      <p class="meta">${done} / ${total} téma kidolgozva. A zöld pöttyös témák készek, a többinél egyelőre a kulcsfogalmak listája látszik.</p>
      <div class="cards">${KT.subjects.map(s => {
        const d = s.topics.filter(t => isDone(s, t)).length;
        return `<a class="card" href="#/${s.id}"><h3>${s.title}</h3><p>${s.desc}</p><div class="meta">${s.topics.length} téma · ${d} kész</div></a>`;
      }).join('')}</div>`;
  }

  // Feliratok a tárgy nyelvén (alapból magyar; a tárgy lang: 'en' mezője angolra vált)
  const STR = {
    hu: { done: '✓ Kidolgozva', soon: 'Hamarosan', plan: 'Ez a téma még nincs kidolgozva. A tananyag alapján ezek lesznek benne:', none: 'A kulcsfogalmak listája a kidolgozáskor kerül ide.' },
    en: { done: '✓ Ready', soon: 'Coming soon', plan: 'This topic is not written yet. It will cover:', none: 'The list of key concepts will be added when the chapter is written.' },
  };
  const str = s => STR[s.lang] || STR.hu;

  function subject(c, s) {
    c.innerHTML = `<h1>${s.title}</h1><p class="lead">${s.desc}</p>
      <div class="cards">${s.topics.map(t => `<a class="card" href="#/${s.id}/${t.id}"><h3>${t.title}</h3>
        <div class="meta">${isDone(s, t) ? str(s).done : str(s).soon}</div></a>`).join('')}</div>`;
  }

  function topic(c, s, t) {
    const impl = KT.topics[s.id + '/' + t.id];
    if (KT.glossary) KT.glossary.setLocal(impl ? impl.glossary : { lang: s.lang });
    if (impl) { impl.render(c); return; }
    c.innerHTML = `<p class="meta">${s.title}</p><h1>${t.title}</h1>
      <p><span class="badge">${str(s).soon}</span></p>
      <div class="box"><p>${str(s).plan}</p>
      <ul>${(t.keys.length ? t.keys : [str(s).none]).map(k => `<li>${k}</li>`).join('')}</ul></div>`;
  }

  function route() {
    const r = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    const c = $('content');
    const s = KT.subjects.find(x => x.id === r[0]);
    const t = s && s.topics.find(x => x.id === r[1]);
    sidebar(r);
    c.lang = (s && s.lang) || 'hu';
    if (t && t.file && !KT.topics[s.id + '/' + t.id]) {
      c.innerHTML = '<p class="meta">Betöltés…</p>';
      loadTopic(s, t).then(route, () => { c.innerHTML = '<p>A téma betöltése nem sikerült. Frissítsd az oldalt.</p>'; });
      return;
    }
    if (t) topic(c, s, t); else if (s) subject(c, s); else home(c);
    $('crumbs').textContent = [s && s.short, t && t.title].filter(Boolean).join(' › ');
    document.title = (t ? t.title + ' · ' : s ? s.title + ' · ' : '') + 'Kvant tanuló';
    renderMath(c);
    if (t && KT.glossary) KT.glossary.decorateTerms(c);
    $('sidebar').classList.remove('open');
    window.scrollTo(0, 0);
  }

  $('menuBtn').addEventListener('click', () => $('sidebar').classList.toggle('open'));
  window.addEventListener('hashchange', route);
  // a KaTeX "defer" betöltése után induljon, hogy a képletek azonnal megjelenjenek
  if (document.readyState === 'complete') route(); else window.addEventListener('load', route);
})();
