/* A képletek hasonlatai: tools/pictures/*.txt -> js/pictures-data.js. Futtatás: node tools/pictures/build.js
   Szövegforma:  @@ azonosító | Cím   majd a szöveg (bekezdések üres sorral; **félkövér**, *dőlt*, $képlet$, [felirat](https://…)).
   map.txt: soronként „kulcs azonosító”; a kulcs a képlet lenyomata (KT.picKey a js/pictures.js-ben). */
const fs = require('fs'), path = require('path'), D = __dirname, R = path.join(D, '../..');
const inline = s => s.split(/(\$[^$]+\$)/).map((x, i) => i % 2 ? x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') : x.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>')).join('');
const e = {}, m = {}; let bad = 0; const err = s => { bad++; console.log(s); };
fs.readdirSync(D).filter(f => f.endsWith('.txt') && f !== 'map.txt').sort().forEach(f => fs.readFileSync(path.join(D, f), 'utf8').split(/^@@ /m).slice(1).forEach(b => {
  const n = b.indexOf('\n'), [id, t] = b.slice(0, n).split('|').map(x => x.trim()); if (e[id]) err('kétszer: ' + id); if (!t) err('nincs cím: ' + id);
  e[id] = [inline(t || ''), b.slice(n).trim().split(/\n\s*\n/).map(p => `<p>${inline(p.replace(/\n/g, ' '))}</p>`).join('')];
}));
fs.readFileSync(path.join(D, 'map.txt'), 'utf8').split('\n').filter(Boolean).forEach(l => { const [k, id] = l.split(' '); if (!e[id]) err('ismeretlen azonosító: ' + id); m[k] = id; });
const used = new Set(Object.values(m)); Object.keys(e).filter(i => !used.has(i)).forEach(i => err('nem használt: ' + i));
fs.writeFileSync(path.join(R, 'js/pictures-data.js'), 'KT.pictures = ' + JSON.stringify({ e, m }).replace(/,"([\w-]+)":\[/g, ',\n"$1":[') + ';\n');
console.log(`${Object.keys(e).length} hasonlat, ${Object.keys(m).length} képlet, hiba: ${bad}`);
