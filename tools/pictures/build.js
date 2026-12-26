/* A képletek hasonlatai: tools/pictures/*.txt -> js/pictures-data.js. Futtatás: node tools/pictures/build.js
   Szövegforma:  @@ azonosító | Cím   majd a szöveg (bekezdések üres sorral; **félkövér**, *dőlt*, $képlet$, [felirat](https://…)).
   signs.txt: a hasonlat saját jelei; lhs.txt (készíti: lhs.js): az egyenlőség egy oldala -> hasonlat a behelyettesített számolásokhoz.
   map.txt: soronként „kulcs azonosító”; a kulcs a képlet lenyomata (KT.picKey a js/pictures.js-ben). */
const fs = require('fs'), path = require('path'), D = __dirname, R = path.join(D, '../..');
const inline = s => s.split(/(\$[^$]+\$)/).map((x, i) => i % 2 ? x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : x.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>')).join('');
const e = {}, m = {}; let bad = 0; const err = s => { bad++; console.log(s); };
fs.readdirSync(D).filter(f => f.endsWith('.txt') && !['map.txt', 'signs.txt', 'lhs.txt'].includes(f)).sort().forEach(f => fs.readFileSync(path.join(D, f), 'utf8').split(/^@@ /m).slice(1).forEach(b => {
  const n = b.indexOf('\n'), [id, t] = b.slice(0, n).split('|').map(x => x.trim()); if (e[id]) err('kétszer: ' + id); if (!t) err('nincs cím: ' + id);
  e[id] = [inline(t || ''), b.slice(n).trim().split(/\n\s*\n/).map(p => `<p>${inline(p.replace(/\n/g, ' '))}</p>`).join('')];
}));
fs.readFileSync(path.join(D, 'map.txt'), 'utf8').split('\n').filter(Boolean).forEach(l => { const [k, id] = l.split(' '); if (!e[id]) err('ismeretlen azonosító: ' + id); m[k] = id; });
const used = new Set(Object.values(m)); Object.keys(e).filter(i => !used.has(i)).forEach(i => err('nem használt: ' + i));
const d = {}, s = {}, l = {}, need = (k, w) => { if (!e[k]) err(`ismeretlen azonosító (${w}): ` + k); };
fs.readFileSync(path.join(D, 'signs.txt'), 'utf8').split('\n').forEach(x => {
  let a; if ((a = /^@(\S+) = (.*?) \| (.*)$/.exec(x))) d[a[1]] = [a[2], a[3]];
  else if ((a = /^([\w-]+): (.*)$/.exec(x))) { need(a[1], 'signs'); s[a[1]] = Object.fromEntries(a[2].split(' ').map(y => { const [k, v] = y.split('='); if (!d[v]) err('nincs jelmagyarázat: ' + x + ' / ' + y); return [k, v]; })); }
});
if (fs.existsSync(path.join(D, 'lhs.txt'))) fs.readFileSync(path.join(D, 'lhs.txt'), 'utf8').split('\n').filter(Boolean).forEach(x => { const i = x.lastIndexOf(' '); need(x.slice(i + 1), 'lhs'); l[x.slice(0, i)] = x.slice(i + 1); });
const i = Object.keys(e), n = o => Object.fromEntries(Object.entries(o).map(([k, id]) => [k, i.indexOf(id)]));
fs.writeFileSync(path.join(R, 'js/pictures-data.js'), 'KT.pictures = ' + JSON.stringify({ e, i, m: n(m), d, s, l: n(l) }).replace(/,"([\w-]+)":\[/g, ',\n"$1":[') + ';\n');
console.log(`${Object.keys(e).length} hasonlat, ${Object.keys(m).length} képlet, hiba: ${bad}`);
