/* A témák szerinti fa ellenőrzése és a js/explore/titles.js előállítása.
   Futtatás a repo gyökeréből: node tools/explore-index.js
   Hibát jelez, ha egy fejezet, szakasz vagy elméleti modul nincs besorolva, vagy a hossz nem egyezik.
   A titles.js a fejezetek szakaszcímeit tartalmazza, és azt, hogy egy kérdés melyik szakaszhoz tartozik (szóegyezés alapján). */
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..', 'js') + '/';
const stub = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : stub(), apply: () => stub() });
const run = f => vm.runInThisContext(fs.readFileSync(f, 'utf8'), f);
global.window = global; global.KTPlot = stub(); global.document = {}; global.KT = { topics: {} };
run(R + 'data.js');
const O = {}, T = {}, errors = [];
KT.tools = stub(); KT.chapter = o => { O[o.id] = o; }; KT.theory = (f, o) => { T[f] = o; };
fs.readdirSync(R + 'theory').forEach(f => run(R + 'theory/' + f));
const done = KT.subjects.flatMap(s => s.topics.filter(t => t.file).map(t => s.id + '/' + t.id));
done.forEach(id => run(R + `topics/${id.replace('/', '-')}.js`));

// kézzel írt oldalak: a szakaszok DOM-azonosítói a forrásból, a címek a course-titles.txt-ből (cfa1/rates angol, a forrásból)
const strip = h => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const course = {};
fs.readFileSync(path.join(__dirname, 'course-titles.txt'), 'utf8').split('\n').filter(Boolean).forEach(l => { const [id, t, s] = l.split(' :: '); course[id] = { t, s: s.split(' | ') }; });
const secIds = id => [...fs.readFileSync(R + `topics/${id.replace('/', '-')}.js`, 'utf8').matchAll(/class="sec"[^>]*? id="([\w-]+)"/g)].map(m => m[1]).filter(x => x !== 'theory-detail');

const index = {}, stem = w => w.replace(/(ings?|ed|es|s|ly)$/, '');
const words = h => (strip(h.replace(/\$[^$]*\$/g, ' ')).toLowerCase().match(/[a-z]{4,}/g) || []).map(stem);
const code = i => i.toString(36);
for (const id of done) {
  const o = O[id];
  if (!o) {
    const ids = secIds(id), c = course[id] || { t: 'Rates and Returns', s: ['Theory: what does a return measure?', 'Three readings and five parts of an interest rate', 'Holding period return', 'Three averages, three questions', 'Money-weighted and time-weighted return', 'IRR traps', 'Annualising and continuous compounding', 'Gross, net, after-tax, real and leveraged return', 'Theory questions with sample answers', 'Worked problems', 'Test', 'Summary before the exam'] };
    if (ids.length !== c.s.length) errors.push(`${id}: ${ids.length} szakasz a fájlban, ${c.s.length} cím`);
    index[id] = { t: c.t, s: c.s, h: ids };
    continue;
  }
  const docs = o.secs.map(s => words(s[1] + ' ' + s[2] + ' ' + s[2] + ' ' + s[3])), df = {};
  docs.forEach(d => new Set(d).forEach(w => { df[w] = (df[w] || 0) + 1; }));
  const tf = docs.map(d => { const m = {}; d.forEach(w => { m[w] = (m[w] || 0) + 1; }); return m; });
  const norm = tf.map(m => Math.sqrt(Object.entries(m).reduce((s, [w, n]) => s + ((1 + Math.log(n)) * Math.log(1 + docs.length / df[w])) ** 2, 0)) || 1);
  const best = h => { const ws = new Set(words(h)); let b = 0, v = 0; tf.forEach((m, i) => { let s = 0; ws.forEach(w => { if (m[w]) s += (1 + Math.log(m[w])) * Math.log(1 + docs.length / df[w]) ** 2; }); s /= norm[i]; if (i === docs.length - 1) s *= 0.8; if (s > v) { v = s; b = i; } }); return code(b); };
  index[id] = { t: strip(o.title), s: o.secs.map(s => s[2].replace(/<(?!\/?(i|em|sub|sup)\b)[^>]+>/g, '').trim()),
    q: o.qa.map(([q, a]) => best(q + ' ' + a)).join(''), p: (o.probs || []).map(([t, q, st]) => best(t + ' ' + q + ' ' + st.map(x => x.join(' ')).join(' '))).join(''), m: o.mcq.map(([q, a, , e]) => best(q + ' ' + a.join(' ') + ' ' + e)).join('') };
}

// a fa és a besorolás ellenőrzése a böngészővel közös értelmezővel
global.location = { hash: '' }; run(R + 'explore.js'); run(R + 'explore/tree.js'); run(R + 'explore/map.js');
const X = KT.explore, heads = ref => { const [f, k] = ref.split(':'), m = T[f] && T[f].mods[k]; return m && X.split(m.x).parts.length; };
X.lines.forEach(({ id, d, refs }) => {
  const n = id.includes(':') ? heads(id) : index[id] && index[id].s.length;
  if (!n) errors.push('Ismeretlen: ' + id); else if (n !== d) errors.push(`${id}: ${n} szakasz, ${d} besorolás`);
  refs.forEach(r => { if (!X.topics[r.t]) errors.push(`${id}: nincs ilyen téma: ${r.t}`); });
});
const have = new Set(X.lines.map(l => l.id));
done.forEach(id => { if (!have.has(id)) errors.push('Nincs besorolva: ' + id); });
Object.keys(T).forEach(f => Object.keys(T[f].mods).forEach(k => { if (!have.has(f + ':' + k)) errors.push('Nincs besorolva: ' + f + ':' + k); }));
Object.values(X.topics).forEach(t => t.need.forEach(n => { if (!X.topics[n]) errors.push(`${t.id}: ismeretlen előzmény ${n}`); }));
fs.readdirSync(R + 'explore').filter(f => /^text-/.test(f)).forEach(f => run(R + 'explore/' + f));
const known = k => X.topics[k];
Object.values(X.topics).forEach(t => {
  const s = X.text[t.id]; if (!s) { errors.push('Nincs összefoglaló: ' + t.id); return; }
  Object.keys(t.f).forEach(f => { if (!s[f]) errors.push(`${t.id}: nincs összefoglaló a(z) ${f}. ághoz`); });
  Object.values(s).forEach(x => (x.match(/\[\[(\w+)/g) || []).forEach(m => { if (!known(m.slice(2))) errors.push(`${t.id}: rossz hivatkozás ${m}`); }));
});
Object.keys(X.text).forEach(k => { if (!known(k)) errors.push('Összefoglaló ismeretlen témához: ' + k); });
const more = {};
Object.values(X.topics).forEach(t => { const m = Object.keys(X.text[t.id] || {}).filter(f => +f && !t.f[f]).join(''); if (m) more[t.id] = m; });
const js = '/* Előállított fájl: node tools/explore-index.js. Szakaszcímek (s), kézzel írt oldalnál a DOM-azonosítók (h),\n   és kérdésenként a hozzá tartozó szakasz sorszáma: q elméleti kérdés, p feladat, m teszt. */\nKT.exploreTitles({\n' + Object.entries(index).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n') + '\n}, ' + JSON.stringify(more) + ');\n';
fs.writeFileSync(R + 'explore/titles.js', js);
console.log(`${Object.keys(X.topics).length} téma, ${X.lines.length} forrás, ${X.lines.reduce((s, l) => s + l.refs.length, 0)} besorolás, titles.js ${Math.round(js.length / 1024)} kB, összefoglaló: ${Object.keys(X.text).length}`);
console.log(errors.length ? errors.length + ' hiba\n' + errors.slice(0, +process.argv[2] || 40).join('\n') : 'Nincs hiba');
