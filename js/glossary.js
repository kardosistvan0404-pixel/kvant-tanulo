/* Definíciók, amelyek egérrel rámutatva (mobilon koppintva) megjelennek.
   1) Képletváltozók: a KaTeX renderelés előtt a preprocess() a felismert szimbólumokat
      \htmlData{g=kulcs}{...} csomagolásba teszi, a kulcsból a define() állítja elő a magyarázatot.
   2) Fogalmak a szövegben: a TERMS lista szavait a decorateTerms() jelöli meg. */
(function () {
  const SUB = {
    M: 'a piaci portfólióé', i: 'az i. értékpapíré', j: 'a j. értékpapíré', P: 'a portfólióé',
    D: 'a kötvényalapé (D)', E: 'a részvényalapé (E)', C: 'a teljes portfólióé (kockázatos rész + kockázatmentes)',
    L: 'tőkeáttétellel (adóssággal) együtt', U: 'tőkeáttétel nélkül (adósságmentes cégé)',
    iM: 'az i. értékpapír és a piac között', DE: 'a kötvény- és a részvényalap között', T: 'T időtávra',
  };
  const BASE = {
    beta: ['Béta (β)', 'A piaci kockázatra való érzékenység: Cov(rᵢ, r_M) / σ_M². Ha a piac 1%-kal nő, az eszköz várhatóan β%-kal.'],
    betahat: ['Becsült béta (β̂)', 'A regresszióból, múltbeli adatokból kapott béta. Mintavételi hibája van.'],
    sigma: ['Szórás (σ)', 'A hozam ingadozásának mértéke, a variancia gyöke. A teljes kockázatot méri.'],
    sigmae: ['Egyedi kockázat σ(e)', 'A regresszió reziduumának szórása: a vállalatspecifikus, diverzifikálható kockázat.'],
    rho: ['Korreláció (ρ)', 'Két hozam együttmozgásának erőssége −1 és +1 között. Cov / (σ₁σ₂).'],
    alpha: ['Alfa (α)', 'A CAPM által indokolt hozam feletti többlethozam. α > 0: alulárazott, α < 0: túlárazott.'],
    alphahat: ['Becsült alfa (α̂)', 'A regressziós egyenes tengelymetszete: a többlethozam, ha a piaci többlethozam nulla.'],
    Er: ['Várható hozam E(r)', 'A hozam várható értéke: amit átlagosan elvárunk egy periódus alatt.'],
    r: ['Hozam (r)', 'Egy periódus alatti százalékos értékváltozás, osztalékkal együtt.'],
    R: ['Többlethozam (R)', 'A kockázatmentes hozam feletti hozam: R = r − r_f.'],
    Rbar: ['Átlagos többlethozam', 'A mintabeli többlethozamok számtani átlaga.'],
    w: ['Súly (w)', 'A vagyon mekkora hányada van az adott eszközben. A súlyok összege 1; negatív súly = short pozíció.'],
    cov: ['Kovariancia', 'Két hozam együttmozgása: E[(r₁ − E r₁)(r₂ − E r₂)]. Pozitív, ha jellemzően együtt nőnek.'],
    corr: ['Korreláció', 'A standardizált kovariancia, −1 és +1 között.'],
    r2: ['R² (determinációs együttható)', 'A részvény varianciájának az a hányada, amit a piac mozgása magyaráz: β²σ_M² / σᵢ².'],
    S: ['Sharpe-mutató', 'Egységnyi teljes kockázatra jutó kockázati prémium: (E(r) − r_f) / σ.'],
    N: ['N', 'A portfólióban lévő részvények száma.'],
    A: ['Kockázatkerülési együttható (A)', 'Mennyire nem szereti a befektető a kockázatot. Nagyobb A = kevesebb kockázatos eszköz.'],
    y: ['Kockázatos arány (y)', 'A vagyon kockázatos portfólióba fektetett hányada, a többi kockázatmentes.'],
    T: ['Társasági adókulcs (T)', 'A nyereséget terhelő adó aránya; az adósság kamata adópajzsot ad.'],
    DE: ['D/E (tőkeáttétel)', 'Az adósság és a saját tőke piaci értékének aránya.'],
  };
  const SPECIAL = {
    'r-f': ['Kockázatmentes hozam (r_f)', 'A biztos befektetés hozama, pl. rövid lejáratú állampapír. Béta = 0.'],
    'Er-M': ['Piaci várható hozam E(r_M)', 'A piaci portfólió várható hozama. E(r_M) − r_f a piaci kockázati prémium.'],
    'beta-M': ['Piaci béta', 'A piaci portfólió bétája definíció szerint 1.'],
  };
  // Témánkénti kiegészítés: egy téma saját jelöléseit (pl. G, P, y) és fogalmait itt adja meg.
  // KT.glossary.setLocal({ defs: { kulcs: [cím, magyarázat] }, symbols: [[regex-szöveg, kulcs]], terms: [[szótő, cím, magyarázat]] })
  // lang: 'en' esetén csak a téma saját (angol) meghatározásai élnek, a közös magyar lista nem.
  let LOCAL = { defs: {}, rules: [], terms: [] };
  function setLocal(o) {
    o = o || {};
    LOCAL = { own: !!o.lang && o.lang !== 'hu', defs: o.defs || {}, terms: o.terms || [],
      rules: (o.symbols || []).map(([re, key]) => [new RegExp(re, 'g'), () => key]) };
  }
  // Hatókörök: ha egy oldalon több fejezet szakaszai állnak (js/explore.js), minden blokk a saját magyarázatait mutatja.
  // scope(név, készlet) eltárolja a készletet; a [data-gscope=név] elemben az érvényes, a vezérlők mozgatásakor is.
  const SCOPES = {};
  const scope = (name, o) => { if (!SCOPES[name]) { const prev = LOCAL; setLocal(o); SCOPES[name] = LOCAL; LOCAL = prev; } return name; };
  function useScope(el) { const s = el && el.closest && el.closest('[data-gscope]'); if (s && SCOPES[s.dataset.gscope]) LOCAL = SCOPES[s.dataset.gscope]; }
  ['pointerdown', 'mouseover', 'focusin', 'input', 'click', 'keydown'].forEach(e => document.addEventListener(e, ev => useScope(ev.target), true));
  function define(key) {
    if (LOCAL.defs[key]) return LOCAL.defs[key];
    if (LOCAL.own) return null;
    if (SPECIAL[key]) return SPECIAL[key];
    const [base, sub] = key.split('-');
    const b = BASE[base]; if (!b) return null;
    const s = sub && SUB[sub];
    return [b[0] + (s ? ' · ' + s : ''), b[1]];
  }

  // A felismert szimbólumok mintái (a sorrend számít: a hosszabbak előbb).
  const SUBRE = String.raw`(?:_\{([A-Za-z]{1,2})\}|_([A-Za-z]))?`;
  const RULES = [
    [new RegExp(String.raw`\\sigma(?:\^2)?\(e(?:_i)?\)`, 'g'), () => 'sigmae'],
    [new RegExp(String.raw`\\hat\\beta`, 'g'), () => 'betahat'],
    [new RegExp(String.raw`\\hat\\alpha`, 'g'), () => 'alphahat'],
    [new RegExp(String.raw`\\(beta|sigma|rho|alpha)(?![A-Za-z])` + SUBRE, 'g'), (m, b, s1, s2) => b + ((s1 || s2) ? '-' + (s1 || s2) : '')],
    [new RegExp(String.raw`E\(r_(?:\{([A-Za-z])\}|([A-Za-z]))\)`, 'g'), (m, s1, s2) => 'Er-' + (s1 || s2)],
    [new RegExp(String.raw`\\bar R_([A-Za-z])`, 'g'), (m, s) => 'Rbar-' + s],
    [new RegExp(String.raw`(?<![A-Za-z\\{])([rRw])_(?:\{([A-Za-z])\}|([A-Za-z]))`, 'g'), (m, b, s1, s2) => b + '-' + (s1 || s2)],
    [new RegExp(String.raw`\\operatorname\{(Cov|Corr)\}`, 'g'), (m, n) => n.toLowerCase()],
    [new RegExp(String.raw`(?<![A-Za-z\\])R\^2`, 'g'), () => 'r2'],
    [new RegExp(String.raw`(?<![A-Za-z\\])S_P`, 'g'), () => 'S-P'],
  ];
  function preprocess(tex) {
    // egyetlen menetben: minden pozíción a legkorábbi találatot csomagoljuk
    let out = '', i = 0;
    while (i < tex.length) {
      let best = null;
      for (const [re, key] of (LOCAL.own ? LOCAL.rules : LOCAL.rules.concat(RULES))) {
        re.lastIndex = i; const m = re.exec(tex);
        if (m && (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length))) best = { m, key };
      }
      if (!best) { out += tex.slice(i); break; }
      const k = best.key(...best.m);
      let tok = best.m[0];
      const pw = tex.slice(best.m.index + tok.length).match(/^\^(?:\{[^{}]*\}|[0-9*])/);  // a négyzetet is a szimbólumhoz vesszük
      if (pw) tok += pw[0];
      out += tex.slice(i, best.m.index) + (define(k) ? `{\\htmlData{g=${k}}{${tok}}}` : tok);
      i = best.m.index + tok.length;
    }
    return out;
  }

  // Fogalmak a szövegben. A minta a szótőre illeszkedik, a toldalékot is a jelölésbe vesszük.
  const TERMS = [
    ['szisztematikus kockázat', 'Szisztematikus (piaci) kockázat', 'Az egész gazdaságot érintő kockázat (kamat, infláció, konjunktúra). Diverzifikációval nem tüntethető el, ezért jár kockázati prémium.'],
    ['egyedi kockázat', 'Egyedi (vállalatspecifikus) kockázat', 'Egy cég saját ügyeiből eredő kockázat. Sok részvény esetén kiátlagolódik, ezért nem jár érte prémium.'],
    ['diverzifikáció', 'Diverzifikáció', 'A vagyon sok, nem tökéletesen együtt mozgó eszközre osztása, ami csökkenti a portfólió kockázatát.'],
    ['kockázati prémium', 'Kockázati prémium', 'A kockázatmentes hozam feletti várható többlethozam, amit a befektető a kockázat vállalásáért vár.'],
    ['többlethozam', 'Többlethozam', 'A kockázatmentes hozam feletti hozam: r − r_f.'],
    ['piaci portfólió', 'Piaci portfólió (M)', 'Minden kockázatos eszközt piaci értéke arányában tartalmazó portfólió. A gyakorlatban egy széles index közelíti.'],
    ['hatékony front', 'Hatékony front', 'Azok a portfóliók, amelyeknél adott kockázat mellett nem érhető el nagyobb várható hozam.'],
    ['Sharpe-mutató', 'Sharpe-mutató', 'Egységnyi teljes kockázatra jutó kockázati prémium: (E(r) − r_f) / σ. A tőkeallokációs egyenes meredeksége.'],
    ['SML', 'SML (Security Market Line)', 'Értékpapír-piaci egyenes: a várható hozam a béta függvényében. Minden eszközre érvényes.'],
    ['CML', 'CML (Capital Market Line)', 'Tőkepiaci egyenes: a várható hozam a szórás függvényében, csak hatékony portfóliókra.'],
    ['SCL', 'SCL (Security Characteristic Line)', 'A részvény többlethozamának regressziós egyenese a piaci többlethozamra; meredeksége a béta, tengelymetszete az alfa.'],
    ['tőkeallokációs egyenes', 'Tőkeallokációs egyenes (CAL)', 'A kockázatmentes eszköz és egy kockázatos portfólió keverékei a szórás–hozam síkon.'],
    ['kovariancia', 'Kovariancia', 'Két hozam együttmozgásának mértéke. A béta számlálója.'],
    ['korreláció', 'Korreláció', 'A kovariancia a két szórás szorzatával osztva; −1 és +1 közötti szám.'],
    ['alulárazott', 'Alulárazott', 'Az ára a kockázatához képest túl alacsony, ezért a várható hozama az SML felett van (α > 0).'],
    ['túlárazott', 'Túlárazott', 'Az ára a kockázatához képest túl magas, a várható hozama az SML alatt van (α < 0).'],
    ['indexmodell', 'Indexmodell', 'Sharpe egyfaktoros modellje: Rᵢ = αᵢ + βᵢR_M + eᵢ. A részvények csak a piacon keresztül korrelálnak.'],
    ['korrigált béta', 'Korrigált béta', 'A becsült béta 1 felé húzott változata: ⅔β̂ + ⅓. A béták idővel 1 felé tartanak.'],
    ['tőkeáttétel', 'Tőkeáttétel', 'Adósság használata a finanszírozásban. Növeli a részvény kockázatát és bétáját.'],
    ['szeparációs tétel', 'Szeparációs tétel', 'Az optimális kockázatos portfólió kiválasztása független a befektető kockázattűrésétől; az csak a keverési arányt dönti el.'],
    ['standard hiba', 'Standard hiba', 'A becslés mintavételi szórása: mennyire ingadozna a becslés más minta esetén.'],
  ];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function decorateTerms(root) {
    const ALL = LOCAL.own ? LOCAL.terms : LOCAL.terms.concat(TERMS);
    if (!ALL.length) return;
    const termRe = new RegExp('(' + ALL.map(t => esc(t[0])).join('|') + ')[a-záéíóöőúüű]*', 'gi');
    root.querySelectorAll('p, li, td, .tile, .fcard p').forEach(el => {
      if (el.closest('.viz, .quiz summary, h1, h2, h3, .chips, .glossary')) return;
      const seen = new Set();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.parentElement.closest('.katex, .term, a') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(n => {
        if (n.parentElement.closest('.katex, .term, a')) return;
        const txt = n.nodeValue; termRe.lastIndex = 0;
        if (!termRe.test(txt)) return;
        const frag = document.createDocumentFragment(); let last = 0; termRe.lastIndex = 0; let m;
        while ((m = termRe.exec(txt))) {
          const t = ALL.find(t => t[0].toLowerCase() === m[1].toLowerCase());
          if (!t || seen.has(t[0])) continue;
          seen.add(t[0]);
          frag.append(txt.slice(last, m.index));
          const s = document.createElement('span'); s.className = 'term'; s.tabIndex = 0;
          s.dataset.title = t[1]; s.dataset.def = t[2]; s.textContent = m[0]; frag.append(s);
          last = m.index + m[0].length;
        }
        if (!last) return;
        frag.append(txt.slice(last)); n.replaceWith(frag);
      });
    });
  }

  // Közös tooltip a változókhoz és a fogalmakhoz
  let tip;
  function show(target, x, y) {
    let title, def;
    if (target.dataset.g) { const d = define(target.dataset.g); if (!d) return; [title, def] = d; }
    else { title = target.dataset.title; def = target.dataset.def; }
    if (!tip) { tip = document.createElement('div'); tip.className = 'deftip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.innerHTML = ''; const h = document.createElement('b'); h.textContent = title; const p = document.createElement('div'); p.textContent = def;
    tip.append(h, p); tip.style.display = 'block';
    const r = target.getBoundingClientRect(), w = tip.offsetWidth, hgt = tip.offsetHeight;
    let left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    let top = r.top - hgt - 8; if (top < 60) top = r.bottom + 8;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    document.querySelectorAll('.def-on').forEach(e => e.classList.remove('def-on')); target.classList.add('def-on');
  }
  function hide() { if (tip) tip.style.display = 'none'; document.querySelectorAll('.def-on').forEach(e => e.classList.remove('def-on')); }
  const findT = e => e.target.closest && e.target.closest('[data-g], .term');
  document.addEventListener('mouseover', e => { const t = findT(e); if (t) show(t); });
  document.addEventListener('mouseout', e => { const t = findT(e); if (t && !t.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', e => { const t = findT(e); if (t) show(t); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', e => { const t = findT(e); if (t) show(t); else hide(); });
  window.addEventListener('scroll', hide, { passive: true });

  KT.glossary = { preprocess, decorateTerms, define, setLocal, scope };
})();
