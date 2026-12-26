// node tools/pictures/lhs.js <képletlista.json>: az egyenlőségek oldalaihoz a leggyakoribb hasonlat (tárgyanként, majd összesen) -> lhs.txt
// A lista fejezetenként a képletek TeX-forrása: { 'tárgy/fejezet': [[tex, …], …] }. Csak akkor kerül be, ha egyértelmű (legalább 60%).
const fs = require('fs'), path = require('path'); require('../../js/pictures.js'); const K = global.KT, D = JSON.parse(fs.readFileSync(process.argv[2]));
const map = {}; fs.readFileSync(path.join(__dirname, 'map.txt'), 'utf8').split('\n').forEach(l => { const [a, b] = l.split(' '); if (b) map[a] = b; });
const S = {}, A = {}; const add = (M, k, id) => { (M[k] = M[k] || {})[id] = (M[k][id] || 0) + 1; };
for (const c in D) for (const [t] of D[c]) { const id = map[K.picKey(t)]; if (id) for (const l of new Set(K.picSides(t))) { add(S, c.split('/')[0] + '|' + l, id); add(A, '|' + l, id); } }
// tárgyon belül legalább három, tárgyakon át legalább négy betű kell, hogy egy rövid jel (pl. x, V) ne vigyen félre
const best = o => { const e = Object.entries(o).sort((a, b) => b[1] - a[1]), n = e.reduce((s, x) => s + x[1], 0); return e[0][1] / n >= 0.75 ? [e[0][0], n] : [null]; };
const len = k => k.slice(k.indexOf('|')).replace(/\\(?:text|mathrm|frac|bar|hat|sum|sqrt|cdot|max|min|ln|Phi|varphi|partial|Delta|sigma|alpha|beta|gamma|lambda|theta|rho|mu|tau|pi|epsilon|varepsilon|left|right)/g, '#').replace(/[^A-Za-z#]/g, '').length;
const key = k => K.picKey(k.slice(k.indexOf('|') + 1));
const out = [], top = {}; for (const k in A) { const [id, n] = best(A[k]); if (id && n > 1 && len(k) > 3) { top[k] = id; out.push('|' + key(k) + ' ' + id); } }
for (const k in S) { const [id] = best(S[k]); if (id && len(k) > 2 && top[k.slice(k.indexOf('|'))] !== id) out.push(k.split('|')[0] + '|' + key(k) + ' ' + id); }
fs.writeFileSync(path.join(__dirname, 'lhs.txt'), out.sort().join('\n') + '\n'); console.log(out.length, 'bal oldal');
