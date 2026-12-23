/* CFA Level I · Alternative Investments · Reading 82: Introduction to Digital Assets
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, bars, linspace, sdev } = KT.tools;

  function vizChain(root) {
    const f = frame(root, 'Why can a block not be rewritten?', 'Four blocks. Each contains the fingerprint (hash) of the previous one. Try to change an old transaction.');
    const a = slider(f.ctr, { label: 'Amount in block 2 (originally 50)', min: 40, max: 60, step: 1, value: 50, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Has the cheater recalculated the following blocks?', min: 0, max: 1, step: 1, value: 0, format: x => ['no', 'yes'][x] }, upd);
    const h = s => { let x = 2166136261; for (const c of s) { x ^= c.charCodeAt(0); x = Math.imul(x, 16777619); } return (x >>> 0).toString(16).padStart(8, '0').slice(0, 6); };
    function upd() {
      const tx = v => ['Anna to Ben: 20', `Ben to Cleo: ${v}`, 'Cleo to Dan: 15', 'Dan to Eva: 30'], chain = v => { let p = '000000'; return tx(v).map(t => { const o = { t, p, h: h(p + t) }; p = o.h; return o; }); }, O = chain(50), N = chain(a.value), changed = a.value !== 50, S = O.map((o, i) => i < 1 ? o : i === 1 ? { ...N[1] } : m.value ? N[i] : o), bad = i => i > 0 && S[i].p !== S[i - 1].h;
      f.plot.innerHTML = `<div class="concepts">${S.map((b, i) => `<div style="border-color:${bad(i) ? C2 : changed && i >= 1 && (i === 1 || m.value) ? C4 : C3}"><b>Block ${i + 1}</b><p>Previous hash: <code>${b.p}</code><br>${b.t}<br>Own hash: <code>${b.h}</code>${bad(i) ? '<br><b>Does not match!</b>' : ''}</p></div>`).join('')}</div>`;
      f.out.innerHTML = changed ? m.value ? '<span>The chain is consistent again, <b>but it differs from that of all the others</b></span>' : '<span>The chain has <b>broken</b> at block 3</span>' : '<span>The chain is <b>intact</b></span>';
      explain(f.calc, [
        ['The hash is a fingerprint of the content. Even a small change gives a completely different one.', null],
        [changed ? `If 50 is replaced by ${a.value}, the hash of block 2 changes. But block 3 still contains the old one.` : 'Now each block contains exactly the hash of the previous one.', null],
        [changed ? 'The cheater would have to recalculate every following block, and moreover do it faster than all the honest participants together. For this they would need more than half of the network.' : 'Move the first slider, and see what happens to the rest of the chain.', null],
      ]);
    }
    upd();
  }

  function vizAttack(root) {
    const f = frame(root, 'The 51% attack', 'A cheater is some blocks behind, and tries to catch up with the honest chain. What is the chance of ever succeeding?');
    const q = slider(f.ctr, { label: 'Share of the cheater in computing power', min: 0.05, max: 0.6, step: 0.01, value: 0.3, format: p0 }, upd);
    const z = slider(f.ctr, { label: 'Number of confirmations (blocks)', min: 1, max: 20, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const g = (s, k) => s >= 0.5 ? 1 : (s / (1 - s)) ** k, v = g(q.value, z.value), X = linspace(0.02, 0.6, 291);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.6], label: 'Share of the cheater', format: p0 }, y: { domain: [0, 1.08], label: 'Probability of catching up', format: p0 }, legend: [{ label: `${z.value} blocks behind`, color: C2 }, { label: '1 block behind', color: MUTED }], series: [{ type: 'vline', value: 0.5, color: C4 }, { type: 'line', data: X.map(x => [x, g(x, 1)]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, g(x, z.value)]), color: C2, width: 3 }, { type: 'points', data: [[q.value, v]], color: C1, r: 7 }], labels: [{ x: 0.5, y: 1.03, text: '50%', dx: 6 }] });
      f.out.innerHTML = `<span>Probability of success: <b>${v < 1e-4 ? '< 0.01%' : v >= 0.1 ? p0(v) : KT.tools.p2(v)}</b></span>`;
      explain(f.calc, [
        ['Each new block is found by the cheater with probability q, by the honest ones with 1 − q.', T`q = ${P(q.value, 0)},\qquad 1 - q = ${P(1 - q.value, 0)}`],
        [q.value >= 0.5 ? 'With at least half of the power the cheater sooner or later certainly catches up.' : 'Probability of making up a lag of this many blocks (extra background, not needed for the exam):', q.value >= 0.5 ? null : T`\left(\frac{q}{1 - q}\right)^{${z.value}} = \left(\frac{${F(q.value)}}{${F(1 - q.value)}}\right)^{${z.value}} = ${F(v, 4)}`],
        ['The more participants a network has, the more expensive it is to obtain half of it. This is why small chains are vulnerable.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'A pinch of crypto in the portfolio', 'The rest is a mixed portfolio of shares and bonds: 6% expected return, 10% volatility.');
    const w = slider(f.ctr, { label: 'Share of crypto', min: 0, max: 0.3, step: 0.01, value: 0.03, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of crypto', min: 0.3, max: 1.2, step: 0.05, value: 0.75, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Correlation', min: -0.2, max: 0.9, step: 0.05, value: 0.2, format: n2 }, upd);
    function upd() {
      const V = (x, r) => Math.sqrt(((1 - x) * 0.1) ** 2 + (x * s.value) ** 2 + 2 * x * (1 - x) * r * 0.1 * s.value), rc = x => { const v = V(x, c.value); return x * (x * s.value ** 2 + (1 - x) * c.value * 0.1 * s.value) / (v * v); }, X = linspace(0, 0.3, 121), v = V(w.value, c.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, 0.3], label: 'Share of crypto in the money', format: p0 }, y: { domain: [0, 1.05], label: 'Share', format: p0 }, legend: [{ label: 'share in the risk', color: C2 }, { label: 'share in the money', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, x]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: X.map(x => [x, Math.max(0, rc(x))]), color: C2, width: 3 }, { type: 'points', data: [[w.value, Math.max(0, rc(w.value))]], color: C1, r: 7 }] });
      f.out.innerHTML = `<span>Volatility of the portfolio: <b>${p1(v)}</b> (without crypto 10%)</span><span>Crypto gives <b>${p0(rc(w.value))}</b> of the risk</span>`;
      explain(f.calc, [
        ['Volatility of the portfolio:', T`\sqrt{(${F(1 - w.value)}\cdot 10\%)^2 + (${F(w.value)}\cdot ${P(s.value, 0)})^2 + 2\cdot ${F(1 - w.value)}\cdot ${F(w.value)}\cdot ${KT.tools.FP(c.value)}\cdot 10\%\cdot ${P(s.value, 0)}} = ${P(v, 1)}`],
        ['The low correlation helps, but the very high volatility soon outweighs it.', null],
        [`With ${p0(w.value)} of the money, crypto brings ${p0(rc(w.value))} of the risk.`, null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1alt/digital',
    kicker: 'CFA Level I · Alternative Investments · Reading 82',
    title: 'Introduction to Digital Assets',
    lead: 'How can two strangers send money to each other without a bank, so that neither of them can cheat? The answer is a ledger, of which everybody has a copy, and which nobody can rewrite afterwards. From this idea came Bitcoin, then thousands of other coins and tokens, fortunes and bankruptcies. This chapter explains the technology in plain language, and then asks the investor’s question: what is it worth, and what can go wrong?',
    story: [
      ['ad-dlt', '<rect x="8" y="22" width="26" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="47" y="22" width="26" height="20" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><rect x="86" y="22" width="26" height="20" rx="4" fill="var(--hero-accent)"/><path d="M34 32 H47 M73 32 H86" stroke="var(--hero-accent)" stroke-width="4"/>', 'Ledger', 'Blocks, hashes, consensus'],
      ['ad-type', '<circle cx="28" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="60" cy="32" r="14" fill="var(--hero-accent)"/><path d="M80 18 H106 V46 H80 Z" fill="none" stroke="currentColor" stroke-width="3"/>', 'Coins and tokens', 'Bitcoin, stablecoin, NFT'],
      ['ad-how', '<path d="M18 18 H70 V48 H18 Z M70 28 H86 V40 H70" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="78" cy="34" r="3" fill="var(--hero-accent)"/><path d="M96 14 V50" stroke="var(--hero-accent)" stroke-width="5"/>', 'How to invest?', 'Wallet, exchange, fund'],
      ['ad-risk', '<path d="M12 50 L32 44 L48 48 L66 10 L80 44 L94 26 L108 40" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M12 48 L108 40" stroke="currentColor" stroke-width="2.5"/>', 'Risk', 'Huge swings, low correlation'],
    ],
    secs: [
      ['ad-theory', 'Theory', 'Theory: trust without a middleman', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Distributed ledger (DLT)</b><p>A shared database: every participant has an identical copy.</p></div>
<div><b>Blockchain</b><p>A ledger in which transactions are in blocks chained to each other.</p></div>
<div><b>Hash</b><p>Digital fingerprint of a block.</p></div>
<div><b>Consensus mechanism</b><p>The rule by which participants agree what is true.</p></div>
<div><b>Smart contract</b><p>Program that executes itself when the condition is met.</p></div>
<div><b>Coin</b><p>Has its own blockchain.</p></div>
<div><b>Token</b><p>Built on an already existing blockchain.</p></div>
<div><b>Wallet</b><p>Stores the keys, not the coins themselves.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>On 22 May 2010 a programmer in Florida, <b>Laszlo Hanyecz</b>, offered 10,000 bitcoins on a forum for two pizzas. Someone ordered them for him, and this was the first known purchase with bitcoin. The coins were worth about 40 dollars at the time. By 2021 the same amount would have been worth hundreds of millions. The day has been called Bitcoin Pizza Day ever since. The story shows well the dual nature of this asset: is it money if everyone regrets having spent it? <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: the copy is the guarantee</h3>
<p>In a bank there is one ledger, and we trust its keeper. Here there are thousands of copies, and nobody needs to be trusted: whoever would like to cheat would have to change most copies at the same time. The cost of this protects the system.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The majority is honest.</b> Whoever controls more than half of the network can rewrite the past.</p>
<p><b>2. The code is flawless.</b> A smart contract does exactly what is written in it, even if it is a mistake.</p>
<p><b>3. Someone will pay more later.</b> There is no cash flow, so the value depends entirely on future demand.</p>
<p><b>4. The law tolerates it.</b> Regulation is still being formed, and differs from country to country. It may be changed overnight.</p>
</div>`],
      ['ad-dlt', 'Ledger', 'Distributed ledger and consensus', T`
<viz chain>
<table class="t"><tr><th>Advantages of DLT</th><th>Disadvantages</th></tr>
<tr><td>accurate, transparent, secure</td><td>data protection, privacy</td></tr>
<tr><td>fast transfer of ownership</td><td>large computing capacity</td></tr>
<tr><td>directly between participants (P2P)</td><td></td></tr></table>
<h3>Proof of work or proof of stake?</h3>
<div class="compare">
<div><b>Proof of work (PoW)</b><p><b>Miners</b> compete in solving a mathematical puzzle. The winner adds the block, and gets coins. Security comes from the cost of energy. Used by Bitcoin.</p></div>
<div><b>Proof of stake (PoS)</b><p><b>Validators</b> lock up their own coins as collateral. Whoever is honest gets a return on it, whoever cheats loses it. It needs far less energy.</p></div>
</div>
<viz attack>
<h3>Permissionless or permissioned?</h3>
<table class="t"><tr><th></th><th>Permissionless</th><th>Permissioned</th></tr>
<tr><td>Who may join?</td><td>anyone</td><td>those with a right</td></tr>
<tr><td>Who sees it?</td><td>everyone</td><td>depends on the role: some may write, a supervisor may only read</td></tr>
<tr><td>Decision</td><td>consensus, no centre</td><td>within a closed circle</td></tr>
<tr><td>Cost</td><td>higher</td><td>lower</td></tr>
<tr><td>Example</td><td>Bitcoin</td><td>shared system of banks</td></tr></table>`],
      ['ad-type', 'Coins and tokens', 'Types of digital assets', T`
<h3>Cryptocurrencies</h3>
<table class="t"><tr><th>Type</th><th>What is it?</th></tr>
<tr><td><b>Bitcoin</b></td><td>the first and largest; at most 21 million units</td></tr>
<tr><td><b>Altcoins</b></td><td>all the others; best known is Ether on the Ethereum network, which also runs smart contracts</td></tr>
<tr><td><b>Stablecoin</b></td><td>linked to something else, usually the dollar, and backed by a reserve; the algorithmic type only regulates supply by a program</td></tr>
<tr><td><b>Meme coin</b></td><td>started as a joke, driven by social media</td></tr>
<tr><td><b>Central bank digital currency (CBDC)</b></td><td>digital banknote: issued by the central bank, not private</td></tr></table>
<div class="box warn"><p><b>Stable, until it is not.</b> The value of the algorithmic TerraUSD was not backed by dollars, only by a program and by trust. In May 2022 this trust disappeared, and the coin became worthless within some days.</p></div>
<h3>Tokens</h3>
<table class="t"><tr><th>Type</th><th>What does it give?</th></tr>
<tr><td><b>NFT</b> (nonfungible)</td><td>certificate of a unique object, for example a digital picture; not interchangeable</td></tr>
<tr><td><b>Security token</b></td><td>ownership right in a security, with cheaper settlement and record keeping</td></tr>
<tr><td><b>Utility token</b></td><td>service within the network, paying fees; no dividend</td></tr>
<tr><td><b>Governance token</b></td><td>vote on the operation of the network</td></tr>
<tr><td><b>Asset-backed token</b></td><td>share of gold, property, share; allows <b>fractional ownership</b></td></tr></table>
<p><b>ICO</b> (initial coin offering): a company sells tokens to raise money. Cheaper and faster than an IPO, but usually without voting rights, hardly regulated, and there has been a lot of fraud.</p>`],
      ['ad-diff', 'Differences', 'How do they differ from traditional assets?', T`
<table class="t"><tr><th></th><th>Traditional</th><th>Digital</th></tr>
<tr><td><b>Value</b></td><td>from expected cash flows</td><td>mostly no cash flow; scarcity and expected demand</td></tr>
<tr><td><b>Records</b></td><td>private ledgers of central institutions</td><td>decentralized ledger</td></tr>
<tr><td><b>Medium of exchange</b></td><td>priced in legal tender</td><td>alternative to it, but costly, volatile, rarely accepted</td></tr>
<tr><td><b>Regulation</b></td><td>developed, clear</td><td>being formed; sometimes a commodity, sometimes a security, in places banned</td></tr></table>`],
      ['ad-how', 'How to invest?', 'Forms of investment', T`
<deal routes>
<h3>Direct</h3>
<table class="t"><tr><th></th><th>Centralized exchange</th><th>Decentralized exchange</th></tr>
<tr><td>Who operates it?</td><td>a private company</td><td>many computers, nobody in particular</td></tr>
<tr><td>Advantage</td><td>easy, transparent prices and volumes, the most popular</td><td>no single point of attack</td></tr>
<tr><td>Danger</td><td>hacking, bankruptcy, abuse (FTX, 2022)</td><td>supervision almost impossible</td></tr></table>
<p><b>Risks of direct ownership:</b> fake ICOs, pump-and-dump, theft, lost key (about a fifth of all bitcoins may be lost forever), and <b>whales</b>, large holders who can move the price alone.</p>
<h3>Indirect</h3>
<table class="t"><tr><th>Vehicle</th><th>Feature</th></tr>
<tr><td>Coin trust</td><td>holds coins, its shares trade over the counter, like a closed-end fund; no wallet needed, but the fee may be high</td></tr>
<tr><td>Futures</td><td>cash settled, leveraged; more volatile and less liquid than other futures</td></tr>
<tr><td>Exchange-traded product</td><td>follows the price with coins or derivatives</td></tr>
<tr><td>Crypto shares</td><td>miners, exchanges, payment firms, companies holding coins</td></tr>
<tr><td>Crypto hedge fund</td><td>long, long/short, quantitative, sometimes mining</td></tr></table>
<h3>DeFi</h3>
<p>Decentralized finance: lending, exchange, saving through open programs (<b>dApps</b>), without a bank. For the time being mostly serves speculation with digital assets.</p>`],
      ['ad-risk', 'Risk', 'Risk, return and diversification', T`
<p>The price is moved by limited supply, acceptance, new technology, risk appetite, regulation and speculation. Bitcoin went from a few cents (2010) to over 60 thousand dollars (November 2021), then in seven months fell below 20 thousand. Its volatility is several times that of shares.</p>
<viz port>
<p>Its correlation with other assets has been low, so a small quantity may diversify. But <b>in a crisis correlations rise</b>, and as shown by the chart, even a few percent may bring a large part of the total risk.</p>`],
      ['ad-prac', 'In practice', 'How is it done in practice? A family office tries it', T`
<p>A family office managing 80 million would like to put 1% into bitcoin.</p>
<ol class="steps">
<li><b>The question to be answered first</b><span class="who">adviser</span><p>“What if it falls to zero?” The loss is 0.8 million. Bearable. If this were not true, the discussion would be over.</p></li>
<li><b>Route</b><p>Own wallet: who keeps the key, and what if they die? Exchange: what if it goes bankrupt? Listed product: fee, but known supervision. They choose the last.</p></li>
<li><b>Checking the product</b><p>Holds physical coins, at an independent custodian, fee 0.4% a year.</p></li>
<li><b>Purchase in parts</b><p>Four times 200 thousand, every three months.</p></li>
<li><b>Rule</b><p>If its share exceeds 2%, it is cut back to 1%. If it falls, no additional purchase.</p></li>
<li><b>A year later</b><p>The price has doubled, the share is 2.1%. They sell half of it. The rule forced them to do what nobody would have wanted to do otherwise.</p></li>
<li><b>Tax and records</b><span class="who">accountant</span><p>Each sale is a taxable event, so everything has to be documented.</p></li>
</ol>`],
    ],
    deals: {
      routes: { w: 720, h: 270, aria: 'Direct and indirect investment', nodes: { I: { x: 95, y: 125, label: 'Investor', sub: '', kind: 'me', w: 120 }, X: { x: 360, y: 45, label: 'Exchange + wallet', sub: 'own key', kind: 'bank', w: 160 }, T: { x: 360, y: 125, label: 'Trust, ETP, fund', sub: 'manager keeps it', kind: 'bank', w: 160 }, S: { x: 360, y: 205, label: 'Crypto company', sub: 'share', kind: 'bank', w: 160 }, C: { x: 625, y: 125, label: 'Coins', sub: 'blockchain', kind: 'mkt', w: 120 } }, edges: [{ from: 'I', to: 'X', label: 'direct', color: 'c3' }, { from: 'I', to: 'T', color: 'c1' }, { from: 'I', to: 'S', label: 'indirect', color: 'c4' }, { from: 'X', to: 'C', color: 'c3' }, { from: 'T', to: 'C', color: 'c1' }, { from: 'S', to: 'C', color: 'c4', dash: true }], caption: 'The further we are from the coin, the fewer technical risks we have, but the less exactly we follow its price, and the more fees we pay.' },
    },
    viz: { chain: vizChain, attack: vizAttack, port: vizPort },
    qa: [
      ['What is a distributed ledger, and what are its elements?', 'A database shared by the participants of a network, of which each has an identical copy. Its elements are the digital ledger, a consensus mechanism that validates transactions and updates the ledger, and the network of participants. Data are protected by cryptography, records cannot be changed. Its advantages are accuracy, transparency, and rapid direct transfer, its disadvantages are privacy concerns and the large computing capacity needed.', ['shared database', 'consensus', 'immutable', 'pros and cons']],
      ['Compare proof of work and proof of stake.', 'In proof of work miners solve a cryptographic puzzle with computers using much energy, and the winner adds the block and is rewarded with coins. Cheating would require the majority of computing power. In proof of stake validators pledge their own coins as collateral, and attest to the validity of blocks; they get a return on their stake. It needs much less energy, and the risk of losing the stake deters fraud.', ['miners, puzzle', 'energy', 'validators, collateral', 'reward']],
      ['How do digital assets differ from traditional financial assets?', 'Most have no underlying cash flows, so they have no fundamental value; their price is based on scarcity and expected demand. They are recorded in decentralized ledgers instead of those of central institutions. They serve as an alternative to legal tender, but their acceptance as a medium of exchange is limited. Their regulation is uncertain and varies by country, so manipulation and fraud are more likely.', ['no cash flows', 'decentralized ledger', 'medium of exchange', 'regulation']],
      ['Name the main types of tokens, and explain what they are good for.', 'A nonfungible token certifies the ownership of a unique object. A security token represents an ownership right in a security, and simplifies custody and settlement. A utility token pays for services within the network. A governance token gives voting rights on the operation of the network. An asset-backed token represents a share of a physical or financial asset, and allows fractional ownership.', ['NFT', 'security', 'utility', 'governance, asset-backed']],
      ['What are the risks of investing directly in cryptocurrencies, and how do indirect forms help?', 'With direct ownership the key may be lost or stolen, the exchange may be hacked or go bankrupt, and fraud, fake offerings and price manipulation by large holders are common. Coin trusts, exchange-traded products, futures, crypto shares and hedge funds remove the need for a wallet and are partly regulated. But they cost fees, may differ from the price of the coin, and the volatility of the asset remains.', ['lost keys, theft', 'fraud, whales', 'indirect vehicles', 'fees, volatility remains']],
    ],
    probs: [
      ['Share of risk', 'A portfolio of 95% shares and bonds (volatility 9%) and 5% crypto (volatility 80%). Correlation 0.2. How much is the volatility of the portfolio?', [
        ['Terms', T`$$(0.95\cdot 9\%)^2 = 0.00731,\qquad (0.05\cdot 80\%)^2 = 0.00160$$`],
        ['Covariance term', T`$$2\cdot 0.95\cdot 0.05\cdot 0.2\cdot 0.09\cdot 0.8 = 0.00137$$`],
        ['Volatility', T`$$\sqrt{0.01028} = 10.1\%$$`],
        ['Conclusion', T`Volatility rose from 9% to 10.1%. The part due to crypto: $(0.00160 + 0.00137/2)/0.01028 = 22\%$ of the variance.`]]],
      ['Loss and recovery', 'A coin falls from 65,000 to 19,000. How much is the loss, and by how much does it have to rise to get back?', [
        ['Loss', T`$$\frac{19{,}000}{65{,}000} - 1 = -70.8\%$$`],
        ['Rise needed', T`$$\frac{65{,}000}{19{,}000} - 1 = +242\%$$`]]],
      ['Premium of a coin trust', 'A trust holds 0.0009 coins per share. The coin costs 40,000, the share of the trust 41.4. How much is the premium?', [
        ['Net asset value', T`$$0.0009\cdot 40{,}000 = 36$$`],
        ['Premium', T`$$\frac{41.4}{36} - 1 = 15\%$$`],
        ['Danger', 'If the premium disappears, the investor loses 13% even if the coin does not move.']]],
    ],
    mcq: [
      ['What links the blocks of a blockchain?', ['The hash of the previous block', 'The name of the owner', 'A central server'], 0, 'If a block changes, so does its hash.'],
      ['In proof of stake transactions are validated by:', ['miners solving puzzles', 'participants pledging their coins', 'the central bank'], 1, 'They are called validators.'],
      ['Permissioned networks compared with permissionless ones are:', ['open to everyone', 'more cost effective', 'always anonymous'], 1, 'Access is restricted.'],
      ['A program that executes itself if a condition is met:', ['smart contract', 'hash', 'whale'], 0, 'For example the automatic transfer of collateral.'],
      ['The purpose of a stablecoin is to:', ['yield a dividend', 'keep a value linked to another asset', 'give voting rights'], 1, 'Mostly to the dollar.'],
      ['Which one is unique and not interchangeable?', ['Utility token', 'NFT', 'Bitcoin'], 1, 'Nonfungible.'],
      ['Voting on the operation of a network is allowed by:', ['governance tokens', 'utility tokens', 'meme coins'], 0, 'On permissionless networks.'],
      ['Most digital assets have no fundamental value because:', ['they are electronic', 'they generate no cash flows', 'they are regulated'], 1, 'There is nothing to discount.'],
      ['An advantage of a decentralized exchange:', ['there is no single point of attack', 'strict supervision', 'guaranteed deposits'], 0, 'If one computer fails, the others keep working.'],
      ['Which one is an indirect investment?', ['Buying tokens on an exchange', 'Taking part in an ICO', 'Shares of a crypto mining company'], 2, 'Exposure through a business.'],
      ['Asset-backed tokens can increase the liquidity of expensive assets by:', ['leverage', 'fractional ownership', 'banning sales'], 1, 'Even a small slice of a building can be bought.'],
      ['The correlation of cryptocurrencies with traditional assets has been:', ['low, but it may rise in a crisis', 'close to 1', 'exactly zero'], 0, 'Like that of many alternative assets.'],
    ],
    sum: {
      formulas: [
        ['volatility of the portfolio', T`$\sqrt{w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\sigma_1\sigma_2}$`, 'see portfolio management'],
        ['rise needed after a loss', T`$\dfrac{1}{1 - \text{loss}} - 1$`, ''],
        ['premium of a coin trust', T`$\dfrac{\text{price}}{\text{net asset value}} - 1$`, ''],
      ],
      mistakes: [['Mixing up coins and tokens.', 'A coin has its own chain, a token is built on another.'], ['Thinking the wallet contains the coins.', 'It contains the keys. The coins are on the chain.'], ['Thinking a stablecoin is riskless.', 'It is only as good as its reserve.'], ['Mixing up PoW and PoS.', 'Work: energy. Stake: collateral.']],
      terms: [['DLT', 'distributed ledger technology'], ['hash', 'digital fingerprint'], ['PoW / PoS', 'proof of work / of stake'], ['altcoin', 'any coin other than Bitcoin'], ['NFT', 'nonfungible token'], ['ICO', 'initial coin offering'], ['CBDC', 'central bank digital currency'], ['DeFi, dApp', 'decentralized finance, application']],
      goals: [['Applications of distributed ledger technology', '<a href="#ad-dlt">Part 1</a>, <a href="#ad-type">Part 2</a>, T1, T2, T4'], ['Features, contrast with other assets', '<a href="#ad-diff">Part 3</a>, T3'], ['Forms and vehicles', '<a href="#ad-how">Part 4</a>, T5, P3'], ['Risk, return, diversification', '<a href="#ad-risk">Part 5</a>, P1, P2']],
      note: '<b>Which year is your exam?</b> The Alternative Investments readings are the same in 2026 and 2027. Prices and regulation change quickly in this area: the exam asks for the concepts.',
    },
    defs: { q: ['Share of the cheater', 'In the computing power of the network.'], w1: ['Weight of the first asset', ''], w2: ['Weight of the second asset', ''], s1: ['Volatility of the first asset', ''], s2: ['Volatility of the second asset', ''], rho: ['Correlation', 'How closely two assets move together, between −1 and 1.'] },
    symbols: [[/(?<![A-Za-z\\])w_1/, 'w1'], [/(?<![A-Za-z\\])w_2/, 'w2'], [/\\sigma_1/, 's1'], [/\\sigma_2/, 's2'], [/\\rho/, 'rho'], [/(?<![A-Za-z\\])q(?![A-Za-z])/, 'q']],
    terms: [['cryptography', 'Science of encrypting data.'], ['pump-and-dump', 'Raising a price by false promotion, then selling.'], ['over the counter', 'Directly between two parties, not on an exchange.'], ['legal tender', 'Money that must be accepted by law.'], ['settlement', 'Exchange of the security and the money.'], ['P2P', 'Peer-to-peer: directly between participants.'], ['fractional ownership', 'Ownership of a small slice of an asset.']],
  });
})();
