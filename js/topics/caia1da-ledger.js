/* CAIA Level I · Digital Assets · Distributed Ledger Technology (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  /* SHA-256 for short ASCII texts */
  const primes = []; for (let i = 2; primes.length < 64; i++) if (primes.every(p => i % p)) primes.push(i);
  const fr = x => ((x - Math.floor(x)) * 4294967296) | 0;
  const K = primes.map(p => fr(Math.cbrt(p))), H0 = primes.slice(0, 8).map(p => fr(Math.sqrt(p)));
  const ror = (x, n) => (x >>> n) | (x << (32 - n));
  function sha(msg) {
    const b = Array.from(msg, c => c.charCodeAt(0) & 255), L = b.length * 8; b.push(128); while (b.length % 64 !== 56) b.push(0);
    for (let i = 7; i >= 0; i--) b.push(i > 3 ? 0 : (L >>> (8 * i)) & 255);
    const H = H0.slice();
    for (let o = 0; o < b.length; o += 64) {
      const w = []; for (let i = 0; i < 64; i++) w[i] = i < 16 ? (b[o + 4 * i] << 24) | (b[o + 4 * i + 1] << 16) | (b[o + 4 * i + 2] << 8) | b[o + 4 * i + 3] : (w[i - 16] + (ror(w[i - 15], 7) ^ ror(w[i - 15], 18) ^ (w[i - 15] >>> 3)) + w[i - 7] + (ror(w[i - 2], 17) ^ ror(w[i - 2], 19) ^ (w[i - 2] >>> 10))) | 0;
      let [a, c, d, e, f, g, h, k] = H;
      for (let i = 0; i < 64; i++) { const t1 = (k + (ror(f, 6) ^ ror(f, 11) ^ ror(f, 25)) + ((f & g) ^ (~f & h)) + K[i] + w[i]) | 0, t2 = ((ror(a, 2) ^ ror(a, 13) ^ ror(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0; k = h; h = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0; }
      [a, c, d, e, f, g, h, k].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, '0')).join('');
  }

  function vizHash(root) {
    const f = frame(root, 'The fingerprint of a payment', 'Real SHA-256. Change the amount by one unit and compare the fingerprints.');
    const a = slider(f.ctr, { label: 'Amount', min: 1, max: 500, step: 1, value: 120, format: n0 }, upd);
    function upd() {
      const m = v => `Anna pays Bela ${v}`, A = sha(m(a.value)), B = sha(m(a.value + 1)); let d = 0; for (let i = 0; i < 64; i++) { let x = parseInt(A[i], 16) ^ parseInt(B[i], 16); while (x) { d += x & 1; x >>= 1; } }
      const show = (s, o) => `<code style="word-break:break-all">${Array.from(s, (c, i) => c === o[i] ? c : `<b style="color:${C2}">${c}</b>`).join('')}</code>`;
      f.plot.innerHTML = table(['Text', 'SHA-256'], [[m(a.value), `<code style="word-break:break-all">${A}</code>`], [m(a.value + 1), show(B, A)]], []);
      f.out.innerHTML = `<span>Bits that changed: <b>${d} of 256</b> (${p0(d / 256)})</span>`;
      explain(f.calc, [
        ['Length of the output, whatever the input:', T`64\cdot 4 = 256\ \text{bits}`],
        ['Number of possible values:', T`2^{256}\approx 1.16\cdot 10^{77}`],
        ['A tiny change alters about half of the bits, unpredictably. From the fingerprint the text cannot be calculated back, but anyone can check in an instant that a text belongs to it.', null],
      ]);
    }
    upd();
  }

  function mine(txt, z) { let n = 0, h; const t = '0'.repeat(z); do { h = sha(txt + '|' + n); n++; } while (h.slice(0, z) !== t && n < 60000); return [n - 1, h]; }
  function vizChain(root) {
    const f = frame(root, 'Tamper with the chain', 'Four blocks. Each contains the fingerprint of the previous one. Change the amount in one of them after the event.');
    const k = slider(f.ctr, { label: 'Block tampered with', min: 1, max: 4, step: 1, value: 2, format: n0 }, upd);
    const a = slider(f.ctr, { label: 'Amount written into it', min: 0, max: 100, step: 5, value: 90, format: n0 }, upd);
    const z = slider(f.ctr, { label: 'Zeros required at the start', min: 1, max: 3, step: 1, value: 2, format: n0 }, upd);
    const O = [40, 25, 60, 15]; let key = 0, G = [];
    function upd() {
      if (key !== z.value) { key = z.value; let pr = '0'.repeat(8); G = O.map((v, i) => { const [n, h] = mine(`${i + 1}|${v}|${pr}`, z.value), r = { n, h, pr, v }; pr = h.slice(0, 8); return r; }); }
      let pr = '0'.repeat(8), bad = 0, tries = 0; const t = '0'.repeat(z.value), rows = G.map((g, i) => { const v = i === k.value - 1 ? a.value : g.v, link = i === 0 || g.pr === pr, h = sha(`${i + 1}|${v}|${g.pr}|${g.n}`), ok = h.slice(0, z.value) === t && link; if (!ok) bad++; pr = h.slice(0, 8); return [`Block ${i + 1}`, n0(v), `<code>${g.pr}</code>`, n0(g.n), `<code>${h.slice(0, 8)}</code>`, ok ? 'valid' : link ? 'work not valid' : 'link broken']; });
      tries = (5 - k.value) * 16 ** z.value;
      f.plot.innerHTML = table(['', 'Amount', 'Previous fingerprint', 'Nonce', 'Own fingerprint', 'Check'], rows, [k.value - 1]);
      f.out.innerHTML = `<span>Blocks failing the check: <b>${bad}</b></span><span>Expected number of trials to redo it: <b>${n0(tries)}</b></span>`;
      explain(f.calc, [
        ['Chance that one trial gives the required zeros:', T`\frac{1}{16^{${z.value}}} = \frac{1}{${F(16 ** z.value, 0)}}`],
        ['To hide the forgery, all blocks from the tampered one on must be mined again:', T`(4 - ${k.value} + 1)\cdot ${F(16 ** z.value, 0)} = ${F(tries, 0)}\ \text{trials}`],
        ['Checking takes one calculation per block. The older the record, the more work has been piled on top of it. (With the original amount everything is valid again.)', null],
      ]);
    }
    upd();
  }

  const catchup = (q, z) => { const p = 1 - q; if (q >= 0.5) return 1; const l = z * q / p; let po = Math.exp(-l), s = 1; for (let k = 0; k <= z; k++) { if (k > 0) po *= l / k; s -= po * (1 - (q / p) ** (z - k)); } return Math.max(0, s); };
  function vizConf(root) {
    const f = frame(root, 'How many blocks should we wait for?', 'Probability that an attacker can overwrite the payment (formula of the Bitcoin paper).');
    const q = slider(f.ctr, { label: 'Attacker’s share of computing power', min: 0.05, max: 0.5, step: 0.01, value: 0.25, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'Blocks built on the payment', min: 1, max: 60, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const X = Array.from({ length: 61 }, (_, i) => i), v = catchup(q.value, z.value), need = X.find(i => i > 0 && catchup(q.value, i) < 0.001);
      draw(f.plot, { height: 210, x: { domain: [0, 60], label: 'Blocks built on the payment', format: n0 }, y: { domain: [0, 1.05], label: 'Probability of success', format: p0 }, legend: [{ label: 'chosen attacker', color: C1 }, { label: 'attacker with 10%', color: MUTED }], series: [{ type: 'line', data: X.map(i => [i, catchup(0.1, i)]), color: MUTED, dash: true, width: 2 }, { type: 'line', data: X.map(i => [i, catchup(q.value, i)]), color: C1, width: 3 }, { type: 'points', data: [[z.value, v]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Success of the attack: <b>${v < 0.0001 && v > 0 ? '&lt; 0.01%' : p2(v)}</b></span><span>Blocks needed for a risk below 0.1%: <b>${need || 'more than 60, or never'}</b></span>`;
      explain(f.calc, [
        ['The chance of ever making up a lag of z blocks if the attacker is weaker:', T`\left(\frac{q}{p}\right)^z = \left(\frac{${F(q.value, 2)}}{${F(1 - q.value, 2)}}\right)^{${z.value}} = ${F((q.value / (1 - q.value)) ** z.value, 5)}`],
        ['Meanwhile the attacker has been working in secret, on average:', T`\lambda = ${z.value}\cdot\frac{${F(q.value, 2)}}{${F(1 - q.value, 2)}} = ${F(z.value * q.value / (1 - q.value), 2)}\ \text{blocks}`],
        ['Averaging over the Poisson-distributed progress:', T`${P(v, 2)}`],
        ['At 50% there is no protection: whoever has the majority always catches up in the end. This is the “51% attack”.', null],
      ]);
    }
    upd();
  }

  function vizStake(root) {
    const f = frame(root, 'What does an attack cost?', 'Proof of work: machines and energy. Proof of stake: coins that can be destroyed as a penalty.');
    const v = slider(f.ctr, { label: 'Value of the network (billion)', min: 1, max: 500, step: 1, value: 100, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Share of coins staked', min: 0.05, max: 0.8, step: 0.05, value: 0.3, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Cost of mining (per year, share of value)', min: 0.002, max: 0.04, step: 0.002, value: 0.012, format: p1 }, upd);
    const h = slider(f.ctr, { label: 'Length of the attack (hours)', min: 1, max: 72, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const y = v.value * e.value, rent = 1000 * y / 8760 * h.value * 1.05, buy = 1000 * y * 1.5 * 1.05, st = 1000 * v.value * s.value;
      const L = [['Work: capacity rented', rent, C2], ['Work: machines bought', buy, C4], ['Stake: as much as all others', st, C1]], M = Math.max(...L.map(q => q[1]));
      f.plot.innerHTML = bars(L.map(([x, w, c]) => ({ label: x, off: 0, w: Math.max(0.5, 100 * w / M), color: c, text: w >= 1000 ? n1(w / 1000) + ' bn' : n1(w) + ' m' })));
      f.out.innerHTML = `<span>Cost of renting for ${n0(h.value)} hours: <b>${n1(rent)} million</b></span><span>Stake at risk of being destroyed: <b>${n1(st / 1000)} billion</b></span>`;
      explain(f.calc, [
        ['Yearly cost of honest mining:', T`${v.value}\cdot ${P(e.value, 1)} = ${F(y, 2)}\ \text{billion}`],
        ['Renting slightly more (105%) for a few hours:', T`\frac{${F(1000 * y, 0)}}{8760}\cdot ${h.value}\cdot 1.05 = ${F(rent, 1)}\ \text{million}`],
        ['Buying the machines (assumed price: 1.5 times the yearly cost):', T`${F(1000 * y, 0)}\cdot 1.5\cdot 1.05 = ${F(buy, 0)}\ \text{million}`],
        ['Half of the votes with proof of stake:', T`${v.value}\cdot ${P(s.value, 0)} = ${F(st / 1000, 1)}\ \text{billion}`],
        ['Renting is usually possible only for small networks: the machines for a large one are not for rent. This is why small coins are attacked.', null],
      ]);
    }
    upd();
  }

  function vizMerkle(root) {
    const f = frame(root, 'Merkle tree: proof with a few fingerprints', 'Is my payment in the block? Only the sibling fingerprints on the way to the root are needed.');
    const n = slider(f.ctr, { label: 'Payments in the block (power of 2)', min: 1, max: 14, step: 1, value: 3, format: x => n0(2 ** x) }, upd);
    const m = slider(f.ctr, { label: 'Which one is mine? (in the picture)', min: 1, max: 8, step: 1, value: 3, format: n0 }, upd);
    function upd() {
      const L = Math.min(3, n.value), N = 2 ** L, me = Math.min(m.value, N) - 1, W = 720; let s = '';
      const X = (l, i) => W * (i + 0.5) / 2 ** l, Y = l => 26 + l * 56;
      for (let l = 1; l <= L; l++) for (let i = 0; i < 2 ** l; i++) s += `<line x1="${X(l, i)}" y1="${Y(l) - 14}" x2="${X(l - 1, i >> 1)}" y2="${Y(l - 1) + 14}" stroke="${MUTED}" stroke-width="1.5"/>`;
      for (let l = 0; l <= L; l++) for (let i = 0; i < 2 ** l; i++) { const on = (me >> (L - l)) === i, sib = l > 0 && ((me >> (L - l)) ^ 1) === i; s += `<rect x="${X(l, i) - 38}" y="${Y(l) - 14}" width="76" height="28" rx="6" fill="${on ? C1 : sib ? C4 : 'transparent'}" fill-opacity="${on || sib ? 0.28 : 0}" stroke="${on ? C1 : sib ? C4 : MUTED}" stroke-width="2"/><text x="${X(l, i)}" y="${Y(l) + 5}" text-anchor="middle" font-size="14" fill="currentColor">${l === 0 ? 'root' : l === L ? 'T' + (i + 1) : 'H'}</text>`; }
      f.plot.innerHTML = `<svg viewBox="0 0 ${W} ${Y(L) + 26}" style="width:100%;height:auto" role="img" aria-label="Merkle tree">${s}</svg>`;
      f.out.innerHTML = `<span>Proof: <b>${n0(n.value)} fingerprints</b> = ${n0(32 * n.value)} bytes</span><span>Whole block at 250 bytes per payment: <b>${n0(250 * 2 ** n.value / 1000)} kB</b></span>`;
      explain(f.calc, [
        ['Number of levels:', T`\log_2 ${F(2 ** n.value, 0)} = ${n.value}`],
        ['Size of the proof:', T`${n.value}\cdot 32 = ${32 * n.value}\ \text{bytes}`],
        ['Yellow: the fingerprints received as proof. Blue: what we calculate ourselves. If the root matches the one in the block header, the payment is included. (At most eight payments are drawn.)', null],
      ]);
    }
    upd();
  }

  function vizFit(root) {
    const f = frame(root, 'Settlement: what does speed save?', 'Trades are settled after n days; until then collateral is tied up and the partner may fail.');
    const v = slider(f.ctr, { label: 'Daily turnover (billion)', min: 1, max: 100, step: 1, value: 20, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Days to settlement', min: 0, max: 5, step: 1, value: 2, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Collateral on open trades', min: 0.01, max: 0.15, step: 0.01, value: 0.05, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Netting: share of trades cancelling out', min: 0, max: 0.98, step: 0.02, value: 0.9, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Cost of money', min: 0.01, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const col = v.value * d.value * m.value, c1 = 1000 * col * r.value, liq = v.value * (1 - e.value), c2 = 1000 * liq * r.value, full = 1000 * v.value * 0.25 * r.value;
      f.plot.innerHTML = bars([['Later: collateral', c1, C2], ['Later: money for net settlement', d.value === 0 ? 0 : c2, C4], ['Atomic: money for gross settlement', full, C1]].map(([x, w, c]) => ({ label: x, off: 0, w: Math.min(100, w / Math.max(c1 + c2, full, 1) * 90), color: c, text: n1(w) })));
      f.out.innerHTML = `<span>Conventional: <b>${n1(d.value === 0 ? 0 : c1 + c2)} million</b> a year</span><span>Atomic: <b>${n1(full)} million</b> a year</span>`;
      explain(f.calc, [
        ['Collateral tied up:', T`${v.value}\cdot ${d.value}\cdot ${P(m.value, 0)} = ${F(col, 2)}\ \text{billion},\quad \cdot\,${P(r.value, 1)} = ${F(c1, 1)}\ \text{million}`],
        ['Money needed after netting:', T`${v.value}\cdot(1 - ${P(e.value, 0)}) = ${F(liq, 2)}\ \text{billion},\quad ${F(c2, 1)}\ \text{million}`],
        ['Atomic (immediate, gross) settlement; assumed that money turns over four times a day:', T`\frac{${v.value}}{4}\cdot ${P(r.value, 1)} = ${F(full, 1)}\ \text{million}`],
        ['Immediate settlement removes counterparty risk but loses netting: money must be there for every trade. Faster is not automatically cheaper.', null],
      ]);
    }
    upd();
  }

  const vizNeed = root => caseLab(root, 'Blockchain or database?', '', [
    ['Eight banks that compete keep a common register of trade finance documents; none of them would let another manage it.', 1, '', 'Known participants, no common trusted party: permissioned.'],
    ['A fund manager wants to store its own holdings.', 0, '', 'One writer: a database is faster, cheaper and can be corrected.'],
    ['Payment between strangers in countries without a reliable bank, no one may exclude anyone.', 2, '', 'Open entry, resistance to censorship: permissionless.'],
    ['Patients’ health records, which must be erased on request.', 0, '', 'Immutable storage conflicts with the right to erasure.'],
    ['Central securities depository, custodians and brokers reconcile the same trades three times a day.', 1, '', 'Several writers, reconciliation: a shared permissioned ledger can help.'],
    ['An online shop’s product list, updated by the shop alone.', 0, '', 'No distrust among writers, no need.'],
  ], ['Database', 'Permissioned ledger', 'Permissionless ledger']);

  KT.chapter({
    id: 'caia1da/ledger', level: 'C1',
    kicker: 'CAIA Level I · Digital Assets · New chapter',
    title: 'Distributed Ledger Technology',
    lead: 'How can strangers keep common books without a bank in the middle? We forge a payment in a real chain of fingerprints, calculate how many blocks to wait for, compare work with stake, and ask the least popular question: would a simple database not be better?',
    tex: T`\htmlClass{c-beta}{H_t} = \text{hash}\big(\htmlClass{c-prem}{H_{t-1}},\ \text{data}_t,\ \text{nonce}\big)`,
    legend: [['c-beta', 'fingerprint of this block'], ['c-prem', 'fingerprint of the previous one']],
    story: [
      ['dl-hash', '<rect x="6" y="20" width="28" height="24" rx="4" fill="currentColor"/><rect x="46" y="20" width="28" height="24" rx="4" fill="var(--hero-accent)"/><rect x="86" y="20" width="28" height="24" rx="4" fill="currentColor"/><path d="M34 32 H46 M74 32 H86" stroke="currentColor" stroke-width="4"/>', 'Blocks and hashes', 'Why forgery shows'],
      ['dl-cons', '<circle cx="30" cy="18" r="9" fill="currentColor"/><circle cx="90" cy="18" r="9" fill="currentColor"/><circle cx="30" cy="48" r="9" fill="currentColor"/><circle cx="90" cy="48" r="9" fill="var(--hero-accent)"/><path d="M39 18 H81 M39 48 H81 M30 27 V39 M90 27 V39 M37 24 L83 42 M83 24 L37 42" stroke="currentColor" stroke-width="2"/>', 'Consensus', 'Who writes the next page?'],
      ['dl-smart', '<rect x="30" y="6" width="60" height="52" rx="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M42 22 L52 32 L42 42 M58 42 H78" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Smart contracts, tokens', 'Programs that hold money'],
      ['dl-use', '<path d="M14 54 V20 L60 6 L106 20 V54" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 40 L52 54 L88 24" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Use and limits', 'Is it needed at all?'],
    ],
    secs: [
      ['dl-theory', 'Theory', 'Theory: common books without a common master', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Ledger</b><p>Record of who owns what.</p></div>
<div><b>Node</b><p>Computer that keeps a copy of the ledger.</p></div>
<div><b>Distributed ledger (DLT)</b><p>Books kept and synchronised by several participants.</p></div>
<div><b>Blockchain</b><p>A DLT in which entries are arranged in blocks linked by hashes.</p></div>
<div><b>Double spending</b><p>Spending the same digital money twice.</p></div>
<div><b>Consensus</b><p>Rule on whose version is accepted.</p></div>
<div><b>Finality</b><p>From then on the entry practically cannot be reversed.</p></div>
<div><b>Public and private key</b><p>The private key signs, the public one verifies.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The elements were ready long ago: Haber and Stornetta linked time stamps by fingerprints in 1991, and published them weekly in a small advertisement of the New York Times; Adam Back used computing work against spam in 1997. In October 2008, six weeks after the failure of Lehman, someone signing as Satoshi Nakamoto put them together in nine pages. The first block, in January 2009, contains a newspaper headline about the second bailout of banks. Who the author is remains unknown to this day. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a line of thought in five steps</h3>
<ol>
<li>Cash cannot be spent twice; a digital file can be copied. Traditionally a bank prevents this by keeping the accounts.</li>
<li>If everyone sees every payment, double spending is noticed. But <b>which came first?</b> A common order is needed.</li>
<li>The order could be voted on, but on the internet anyone can create a thousand identities (<b>Sybil attack</b>).</li>
<li>So votes are tied not to persons but to an <b>expensive resource</b>: computing work or deposited coins.</li>
<li>Honesty is rewarded, and cheating puts the resource at risk. Trust is replaced by <b>incentives</b>.</li>
</ol>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The majority of the resource is in honest hands.</b> Above 50% an attacker can always rewrite recent entries. For a small network capacity can be rented cheaply.</p>
<p><b>2. The hash function can neither be inverted nor made to collide.</b> The chain rests on this.</p>
<p><b>3. Users guard their private keys.</b> There is no customer service: lost key, lost asset.</p>
<p><b>4. Data from outside are true.</b> The technology cannot guarantee that; “immutable” does not mean “true”.</p>
</div>`],
      ['dl-hash', 'Hashes', 'Blocks and hashes', T`
<viz hash>
<viz chain>
<div class="fgrid"><div class="fcard"><span class="flabel">Linking</span>$$H_t = \text{hash}(H_{t-1}, \text{data}_t, \text{time}, \text{nonce})$$</div><div class="fcard"><span class="flabel">Expected number of trials</span>$$16^{\,k}\ \text{for } k \text{ leading zeros}$$</div></div>
<viz merkle>
<table class="t"><tr><th>Part of a block</th><th>Role</th></tr>
<tr><td>Fingerprint of the previous block</td><td>links the chain</td></tr>
<tr><td>Merkle root</td><td>summary of all payments</td></tr>
<tr><td>Time stamp</td><td>order</td></tr>
<tr><td>Nonce</td><td>number varied during mining</td></tr>
<tr><td>Transactions</td><td>signed with private keys</td></tr></table>`],
      ['dl-cons', 'Consensus', 'Consensus: who writes the next page?', T`
<table class="t"><tr><th>Model</th><th>Who decides?</th><th>Advantage</th><th>Disadvantage</th></tr>
<tr><td><b>Proof of work</b></td><td>first to solve the puzzle</td><td>expensive to attack, long history</td><td>energy, slow</td></tr>
<tr><td><b>Proof of stake</b></td><td>in proportion to deposited coins</td><td>saves energy, cheating can be punished directly</td><td>wealth concentrates influence</td></tr>
<tr><td><b>Proof of authority</b></td><td>known, approved participants</td><td>fast</td><td>trust needed</td></tr>
<tr><td><b>Round robin</b></td><td>each in turn</td><td>simple</td><td>only among reliable parties</td></tr></table>
<viz conf>
<div class="fgrid"><div class="fcard"><span class="flabel">Catching up a lag of z blocks</span>$$\left(\frac{q}{p}\right)^z,\quad p = 1 - q \gt q$$</div><div class="fcard"><span class="flabel">With the attacker’s head start</span>$$\footnotesize 1 - \sum_{k=0}^{z}\frac{\lambda^k e^{-\lambda}}{k!}\left[1 - \left(\tfrac{q}{p}\right)^{z-k}\right]$$</div></div>
<viz stake>
<table class="t"><tr><th></th><th>Permissionless</th><th>Permissioned</th></tr>
<tr><td>Entry</td><td>anyone</td><td>by permission</td></tr>
<tr><td>Source of trust</td><td>incentives, cryptography</td><td>contract, known parties</td></tr>
<tr><td>Speed</td><td>lower</td><td>higher</td></tr>
<tr><td>Example</td><td>Bitcoin, Ethereum</td><td>interbank settlement network</td></tr></table>
<p><b>Fork:</b> a <b>soft fork</b> tightens the rules and is backward compatible; after a <b>hard fork</b> old and new software do not accept each other’s blocks, and the network can split in two (Bitcoin and Bitcoin Cash, 2017).</p>
<p><b>Trilemma:</b> of decentralisation, security and speed, usually two can be improved at the expense of the third. This is why <b>second layers</b> exist: most transactions take place off the chain, only a summary is written on it.</p>`],
      ['dl-smart', 'Contracts, tokens', 'Smart contracts and types of tokens', T`
<deal smart>
<p>A <b>smart contract</b> is a program on the chain that executes automatically when a condition is met. Neither smart nor necessarily a contract in the legal sense. Its weak points: a <b>bug</b> (the code is public and holds money), and the <b>oracle</b>, which brings in external data: from a wrong price it executes the wrong result flawlessly.</p>
<table class="t"><tr><th>Token</th><th>What does it give?</th></tr>
<tr><td>Payment token (coin)</td><td>means of payment</td></tr>
<tr><td>Utility token</td><td>access to a service</td></tr>
<tr><td>Security token</td><td>ownership or claim; securities law applies</td></tr>
<tr><td>Governance token</td><td>vote on the rules of a protocol</td></tr>
<tr><td>Asset-backed token</td><td>claim on gold, property, a fund unit</td></tr>
<tr><td>Non-fungible token (NFT)</td><td>unique identifier</td></tr>
<tr><td>Stablecoin</td><td>aims at a fixed value, with reserves or an algorithm</td></tr></table>
<p><b>Stablecoins:</b> those with reserves are like money market funds: as good as their reserves and the right to redeem. Algorithmic ones rest on trust: TerraUSD fell from 1 to a few cents within days in May 2022.</p>`],
      ['dl-use', 'Use, limits', 'Use in finance, and its limits', T`
<viz need>
<viz fit>
<table class="t"><tr><th>Benefit</th><th>Limit</th></tr>
<tr><td>less reconciliation: one common version</td><td>throughput, cost</td></tr>
<tr><td>delivery and payment in one step (atomic)</td><td>loss of netting, money needed in advance</td></tr>
<tr><td>programmable payments (coupon, waterfall)</td><td>software bugs, difficult correction</td></tr>
<tr><td>small denominations, round-the-clock</td><td>a token does not create buyers</td></tr>
<tr><td>traceability</td><td>data protection, legal finality, interoperability</td></tr></table>
<p>Basics from the CFA material: <a href="#/cfa1alt/digital">Digital Assets</a>. Tokenised funds and property return at Level II: <a href="#/caia2ac/token">Tokenisation</a>.</p>`],
      ['dl-prac', 'In practice', 'How is it done in practice? A fund on a common ledger', T`
<ol class="steps">
<li><b>The problem</b><span class="who">operations head</span><p>Transfer agent, custodian and distributors keep four registers of the same fund units; 3% of orders need manual correction.</p></li>
<li><b>Is a chain needed?</b><p>Several writers, no common master, need for audit: yes. Open access: no. So: permissioned.</p></li>
<li><b>Participants</b><p>Seven nodes; entry by contract, majority of five to accept a block.</p></li>
<li><b>Legal question</b><span class="who">counsel</span><p>Which register is authoritative? Rules of the fund say: the ledger; local law must allow it.</p></li>
<li><b>Smart contract</b><p>Checks the eligibility of the buyer, exchanges unit for money in one step; reviewed by two independent firms.</p></li>
<li><b>Oracle</b><p>Net asset value signed by the administrator; a deviation above 5% halts trading.</p></li>
<li><b>Keys</b><p>Held in hardware modules, three of five signatures; written procedure for loss.</p></li>
<li><b>Result after a year</b><p>Errors 0.4% instead of 3%, settlement the same day; saving 1.1 million, cost 0.9 million. Worth it, but no revolution.</p></li>
</ol>`],
    ],
    deals: { smart: { w: 740, h: 270, aria: 'Smart contract exchanging a token for money', nodes: { S: { x: 100, y: 65, label: 'Seller', sub: 'has the token', kind: 'me', w: 130 }, C: { x: 370, y: 65, label: 'Smart contract', sub: 'holds both', kind: 'bank', w: 150 }, B: { x: 640, y: 65, label: 'Buyer', sub: 'has the money', kind: 'mkt', w: 130 }, O: { x: 370, y: 200, label: 'Oracle', sub: 'external data', kind: 'mkt', w: 130 } }, edges: [{ from: 'S', to: 'C', label: 'token', color: 'c1', lane: 1 }, { from: 'C', to: 'S', label: 'money', color: 'c3', lane: 1 }, { from: 'B', to: 'C', label: 'money', color: 'c3', lane: 1 }, { from: 'C', to: 'B', label: 'token', color: 'c1', lane: 1 }, { from: 'O', to: 'C', label: 'price', color: 'c4', dash: true }], caption: 'Either both transfers take place or neither: delivery versus payment without an intermediary.' } },
    viz: { hash: vizHash, chain: vizChain, merkle: vizMerkle, conf: vizConf, stake: vizStake, need: vizNeed, fit: vizFit },
    qa: [
      ['When is a blockchain preferable to a conventional database?', 'When several parties that do not trust each other write into the same register, there is no accepted central party, and later verifiability is important. If a trusted centre exists, a database is faster, cheaper and errors can be corrected.', ['several distrustful writers', 'no central party', 'otherwise database']],
      ['Compare proof of work and proof of stake.', 'In proof of work the vote is computing capacity: an attacker spends on energy and machines, which keep their value elsewhere. In proof of stake the vote is a deposit that can be taken away in case of cheating, so the punishment is direct. The former is energy-intensive but has a long record; the latter is economical, but wealth may concentrate influence.', ['resource', 'punishment', 'energy vs concentration']],
      ['What is double spending, and how does consensus prevent it?', 'Spending the same digital unit twice. All nodes see all payments, and consensus creates a single common order; the payment that comes first is valid, the second is rejected. Reversing the order would require redoing the work (or controlling the stake) for all later blocks.', ['same unit twice', 'common order', 'cost of rewriting']],
      ['Why is the oracle a weak point of smart contracts?', 'The contract cannot check the outside world; it relies on data delivered to it. If the oracle is wrong or manipulated, the contract carries out the wrong result automatically and irreversibly. Several independent sources, medians, limits and halts reduce the risk.', ['external data', 'automatic execution', 'several sources']],
      ['Explain why “immutable” is not the same as “true”.', 'The chain guarantees that an entry has not been altered since it was recorded and that it was signed by the holder of a key. It does not verify whether the content was right: a false deed to a property remains false, only permanently. The link to the real world needs law and trusted parties.', ['unaltered since recording', 'no check of content', 'law, trusted parties']],
    ],
    probs: [
      ['Amount of work', 'A valid fingerprint must begin with five hexadecimal zeros. Expected number of trials? What if six are required?', [
        ['Five', T`$$16^5 = 1{,}048{,}576$$`],
        ['Six', T`$$16^6 = 16{,}777{,}216\ (16\text{ times as many})$$`],
        ['Checking', 'one calculation in both cases']]],
      ['Merkle proof', 'A block contains 4,096 payments. How many fingerprints prove that one is included, and how many bytes (32 each)?', [
        ['Levels', T`$$\log_2 4096 = 12$$`],
        ['Bytes', T`$$12\cdot 32 = 384$$`]]],
      ['Attacker’s chance', 'An attacker has 20% of the capacity. Probability of ever making up a lag of 4 blocks (without a head start)?', [
        ['Ratio', T`$$0.2/0.8 = 0.25$$`],
        ['Probability', T`$$0.25^4 = 0.39\%$$`],
        ['With 40%', T`$$(0.4/0.6)^4 = 19.8\%$$`]]],
      ['Throughput', 'A block of 1.5 million bytes every 10 minutes, 300 bytes per payment. Payments per second?', [
        ['Per block', T`$$1{,}500{,}000/300 = 5{,}000$$`],
        ['Per second', T`$$5{,}000/600 = 8.3$$`],
        ['Compared with card networks', 'they handle thousands: this is why second layers are needed']]],
      ['Collateral saved', 'Daily turnover 30 billion, collateral 4% of open trades, cost of money 5%. Yearly saving if settlement is shortened from two days to one?', [
        ['Now', T`$$30\cdot 2\cdot 4\% = 2.4\ \text{billion}$$`],
        ['Then', T`$$1.2\ \text{billion}$$`],
        ['Saving', T`$$1.2\ \text{billion}\cdot 5\% = 60\ \text{million}$$`]]],
    ],
    mcq: [
      ['What links the blocks of a blockchain?', ['Each contains the hash of the previous one', 'A central database', 'The names of the users', 'The price of the coin'], 0, 'Any change to an old block alters its hash and so breaks all later links. This makes manipulation visible.'],
      ['The purpose of consensus is to:', ['agree on a common order of transactions', 'set the price', 'encrypt all data', 'identify users'], 0, 'Without a central body everyone must accept the same history, otherwise the same coin could be spent twice.'],
      ['Which model uses the most energy?', ['proof of work', 'proof of stake', 'proof of authority', 'round robin'], 0, 'Computers compete in guessing hashes, and only one wins. The other methods select the next validator without wasted computation.'],
      ['A 51% attack enables the attacker to:', ['rewrite recent transactions', 'read private keys', 'create unlimited coins against the rules', 'change others’ signatures'], 0, 'Keys and signatures remain safe; rules are checked by the nodes.'],
      ['A Sybil attack means:', ['creating many false identities', 'guessing a hash', 'stealing a private key', 'sending a wrong price'], 0, 'One participant pretends to be many in order to gain a majority. Proof of work and stake make each vote expensive.'],
      ['After a hard fork:', ['the network may split into two', 'old software accepts all new blocks', 'all coins are lost', 'mining ends'], 0, 'New rules are not compatible with the old ones. If part of the participants does not switch, two chains continue.'],
      ['A network of known banks with a contract is:', ['permissioned', 'permissionless', 'an NFT', 'an oracle'], 0, 'Access is restricted to participants who know each other. In a permissionless network anybody may join.'],
      ['A token that represents a share in a company is a:', ['security token', 'utility token', 'payment token', 'governance token of a protocol'], 0, 'It carries the rights of a security and therefore falls under securities law. A utility token gives access to a service.'],
      ['An oracle:', ['brings external data to the chain', 'mines blocks', 'keeps private keys', 'predicts prices'], 0, 'A chain cannot look at the outside world itself. For example, a contract on the weather needs a reliable supplier of data.'],
      ['A hash function is characterised by:', ['easy to calculate, practically impossible to invert', 'easy to invert', 'output of varying length', 'similar inputs giving similar outputs'], 0, 'Checking is easy, but finding a matching input is only possible by trial. Similar inputs give completely different hashes.'],
      ['The blockchain trilemma concerns:', ['decentralisation, security, speed', 'price, volume, volatility', 'return, risk, liquidity', 'work, stake, authority'], 0, 'An improvement in one of the three usually costs one of the others. Bitcoin, for instance, is secure and decentralised but slow.'],
      ['A disadvantage of immediate gross settlement:', ['netting is lost', 'counterparty risk increases', 'more reconciliation', 'longer settlement'], 0, 'Every trade must be paid in full instead of only the balance at the end of the day, so more liquidity is needed. Counterparty risk falls.'],
    ],
    sum: {
      formulas: [['link', T`$H_t = \text{hash}(H_{t-1}, \text{data}_t, \text{nonce})$`, ''], ['trials', T`$16^k$`, 'k: zeros required'], ['catching up', T`$(q/p)^z$`, 'q smaller than p'], ['Merkle proof', T`$\log_2 n$`, 'fingerprints']],
      mistakes: [['What is on the chain is true.', 'It is only unaltered.'], ['Bitcoin is anonymous.', 'Pseudonymous: every payment is public.'], ['51% attack = theft of any coin.', 'Only recent own payments can be reversed.'], ['Blockchain is always more modern than a database.', 'With a trusted centre it is slower and more expensive.']],
      terms: [['mining', 'searching for a valid nonce for a reward'], ['staking', 'depositing coins to validate'], ['slashing', 'loss of the deposit as punishment'], ['layer 2', 'network above the base chain'], ['delivery versus payment', 'both or neither'], ['interoperability', 'cooperation of different chains']],
      goals: [['Blocks and hashes', '<a href="#dl-hash">Part 1</a>, P1–P2'], ['Consensus', '<a href="#dl-cons">Part 2</a>, T2–T3, P3'], ['Smart contracts, tokens', '<a href="#dl-smart">Part 3</a>, T4'], ['Use and limits', '<a href="#dl-use">Part 4</a>, T1, T5, P4–P5']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources (mainly NIST IR 8202 and the Bitcoin paper) and general literature; the official text may differ in emphasis. Previous: <a href="#/caia1sp/equitylinked">Equity-Linked Structured Products</a>. Next: <a href="#/caia1da/crypto">Allocating to Crypto Assets</a>.',
    },
    defs: { Ht: ['Hash of this block', ''], Hp: ['Hash of the previous block', ''], q: ['Attacker’s share', 'Of computing power.'], p: ['Share of honest participants', '1 − q.'], z: ['Blocks built on the payment', ''], l: ['Expected progress of the attacker', T`$\lambda = z\,q/p$`], k: ['Number', 'Zeros required, or blocks found by the attacker.'] },
    symbols: [['H_t', 'Ht'], ['H_{t-1}', 'Hp'], ['q', 'q'], ['p', 'p'], ['z', 'z'], [T`\lambda`, 'l'], ['k', 'k']],
    terms: [['nonce', 'Number used once, varied until the fingerprint meets the condition.'], ['fingerprint', 'Hash: fixed-length summary of data.'], ['atomic', 'Everything happens in one indivisible step or not at all.'], ['netting', 'Offsetting opposite claims.'], ['throughput', 'Number of transactions per second.'], ['Merkle root', 'One hash summarising all payments of a block.']],
  });
})();
