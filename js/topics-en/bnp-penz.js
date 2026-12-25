/* English version of js/topics/bnp-penz.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, pct, num, wireJumps, frame, explain, fmtTex, pTex } = KTPlot.enc;
  const F = (v, d = 2) => fmtTex(v, d), Pc = (v, d = 2) => pTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', MUTED = 'var(--text-secondary)';
  const p1 = pct(1), p2 = pct(2), p0 = pct(0), n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3);

  const party = (x, y, label, sub, kind, w) => ({ x, y, label, sub, kind, w });
  const DEALS = {
    pay: { w: 820, h: 350, aria: 'Transfer between the customers of two banks',
      nodes: { P: party(110, 275, 'Company P', 'account at bank X', 'me', 150), X: party(250, 160, 'X bank', '', 'bank', 120), J: party(410, 45, 'Central bank', 'the bank of banks', 'ccp', 170),
        Y: party(570, 160, 'Y bank', '', 'bank', 120), Q: party(710, 275, 'Company Q', 'account at bank Y', '', 150) },
      edges: [{ from: 'P', to: 'X', label: '1. order: 100', color: 'muted', side: -1 }, { from: 'X', to: 'J', label: '2. account of X −100', color: 'c2', side: -1, at: 0.4 },
        { from: 'J', to: 'Y', label: '3. account of Y +100', color: 'c3', side: -1, at: 0.6 }, { from: 'Y', to: 'Q', label: '4. credit: +100', color: 'c3', side: -1 }],
      notes: [{ x: 410, y: 337, text: 'the deposit (bank money) disappears at X and appears at Y; meanwhile central bank money moves' }] },
    chf: { w: 900, h: 190, aria: 'The route of a Swiss franc loan',
      nodes: { H: party(85, 80, 'Hungarian household', 'CHF-based loan', 'me', 150), B: party(270, 80, 'Domestic bank', '', 'bank', 120), N: party(450, 80, 'International bank', 'parent bank', 'bank', 150),
        S: party(635, 80, 'Swiss bank', '', 'bank', 120), M: party(815, 80, 'Swiss saver', 'CHF deposit', '', 150) },
      edges: [{ from: 'M', to: 'S', label: 'deposit', color: 'c1' }, { from: 'S', to: 'N', label: 'loan', color: 'c1' }, { from: 'N', to: 'B', label: 'loan', color: 'c1' }, { from: 'B', to: 'H', label: 'loan', color: 'c1' }],
      notes: [{ x: 450, y: 170, text: 'direction of financing: from right to left; the repayments go back in francs' }] },
  };

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Introduction to Numerical Finance · Money and the banking system</p>
  <h1>Money, banks, money creation</h1>
  <p class="hero-lead">A bank does not lend out the money of its depositors. When it grants a loan, it creates a new deposit, that is, new money, with an accounting entry, and when the loan is repaid, this money disappears. The chapter presents this mechanism, the risks of banks, and the money flows between the sectors of the economy.</p>
  <div class="hero-formula">$$\Delta\,\htmlClass{c-beta}{\text{Money}} = \Delta\,\htmlClass{c-prem}{\text{Bank loans}} + \Delta\,\htmlClass{c-prem}{\text{Government securities}_{\text{bank}}} + \Delta\,\htmlClass{c-prem}{\text{Net foreign assets}}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>the money of economic agents (deposits + cash)</span><span><i class="c-prem-bg"></i>the assets of the banking system</span></div>
  </div>
  <ol class="story">
    <li><a href="#pz-teremtes"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="10" y="14" width="44" height="40" rx="4" fill="none" stroke="currentColor" stroke-width="2.5"/><rect x="66" y="14" width="44" height="40" rx="4" fill="none" stroke="var(--hero-accent)" stroke-width="2.5"/><path d="M32 22 V46 M88 22 V46" stroke="currentColor" stroke-width="2"/></svg><b>1. Money creation</b><span>Loan = deposit</span></a></li>
    <li><a href="#pz-fizetes"><svg viewBox="0 0 120 64" aria-hidden="true"><circle cx="60" cy="14" r="8" fill="var(--hero-accent)"/><circle cx="24" cy="50" r="8" fill="currentColor"/><circle cx="96" cy="50" r="8" fill="currentColor"/><path d="M30 44 L54 20 M66 20 L90 44" stroke="currentColor" stroke-width="2.5"/></svg><b>2. Payment</b><span>Central bank money moves</span></a></li>
    <li><a href="#pz-kockazat"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="24" width="24" height="32" rx="3" fill="currentColor"/><rect x="48" y="12" width="24" height="44" rx="3" fill="var(--hero-accent)"/><rect x="82" y="34" width="24" height="22" rx="3" fill="currentColor" opacity=".6"/></svg><b>3. The risks of a bank</b><span>Liquidity and capital</span></a></li>
    <li><a href="#pz-fof"><svg viewBox="0 0 120 64" aria-hidden="true"><g stroke="currentColor" stroke-width="1.5" fill="none"><rect x="8" y="8" width="104" height="48"/><path d="M8 20 H112 M8 32 H112 M8 44 H112 M34 8 V56 M60 8 V56 M86 8 V56"/></g><rect x="60" y="20" width="26" height="12" fill="var(--hero-accent)"/></svg><b>4. Money flows</b><span>Flow of funds matrix</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#pz-hatter">Theory</a><a href="#pz-teremtes">Money creation</a><a href="#pz-fizetes">Payments</a><a href="#pz-konyveles">Bookkeeping step by step</a> <a href="#pz-mennyiseg">Money supply</a><a href="#pz-kockazat">The risks of a bank</a><a href="#pz-fof">Flow of funds</a><a href="#pz-hibak">Mistakes</a><a href="#pz-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline, and its definition appears.</p>

<section class="sec" id="pz-hatter">
<h2><span class="num">0</span>Theoretical background: what is money, and who creates it?</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Balance sheet (assets and liabilities)</b><i>two sides, one total</i><p>We record the wealth of every participant on two sides: on the left the <em>assets</em> (what it owns, including its claims), on the right the <em>liabilities and equity</em> (how it was financed: debts and own capital). The totals of the two sides are always equal. Every transaction moves at least two items, so the balance sheet always stays in balance.</p></div>
  <div><b>Claim and liability</b><i>two sides of the same instrument</i><p>A financial asset is always someone's claim and someone else's debt. A deposit is an asset of the depositor and a liability of the bank; a loan is an asset of the bank and a liability of the borrower. This is why financial assets net to zero in the economy as a whole.</p></div>
  <div><b>The functions of money</b><i>what makes something money</i><p>Medium of exchange (means of payment), unit of account (we calculate everything in forints) and store of value (we can hold wealth in it). Whatever economic agents use for these purposes is money: today this is cash and bank deposits.</p></div>
  <div><b>Central bank money (M0)</b><i>monetary base</i><p>The liabilities of the central bank: the <em>cash</em> in circulation and the <em>balances</em> (reserves) of banks on their accounts at the central bank. Only the central bank can create it, and it cannot be converted into anything else: this is the “ultimate” money.</p></div>
  <div><b>Bank money (deposits)</b><i>commercial bank money</i><p>A liability of the commercial bank towards its customer. The customer can ask for it in cash (directly) or transfer it to another bank, in which case the bank pays in central bank money (indirectly). Most of the money of households and companies is of this kind.</p></div>
  <div><b>Money creation and destruction</b><i>how money appears and disappears</i><p>If the bank grants a loan, or buys securities or foreign currency from a customer, and pays by crediting an account, a new deposit and so new money is created. If the customer repays the loan (or buys something from the bank), the deposit, and with it the money, disappears.</p></div>
  <div><b>Liquidity</b><i>ability to pay on time</i><p>Whether the bank has enough central bank money to meet the cash withdrawals and transfers of its customers. A lack of liquidity can lead to failure even if the bank is otherwise profitable.</p></div>
  <div><b>Equity</b><i>own capital</i><p>The owners' part of the liabilities side: the difference between assets and debts. It absorbs losses (for example loans that are not repaid). If it runs out, the bank is insolvent.</p></div>
  <div><b>Szektorok</b><i>sectors</i><p>The groups of participants in the national economy: the private sector (households and companies), the government, the banking sector (including the central bank) and the rest of the world. Flow of funds analysis examines the changes in their balance sheets.</p></div>
  <div><b>Financial balance</b><i>deficit or surplus</i><p>The difference between the expenditure and the income of a sector in a period. If it spends more than its income (deficit), someone has to finance it; if less (surplus), it finances others.</p></div>
</div>

<h3>A little history</h3>
<p>The earliest forms of money were goods (grain, salt, precious metals). The ancestors of modern bank money are the deposit receipts of the London goldsmiths of the 17th century: the goldsmiths realised that only a small part of the gold deposited is taken away at any one time, so they can issue more receipts than there is gold in the safe. This is the core of the <b>fractional reserve</b> banking system. The Bank of England was founded in 1694 and became the model for central banks in today's sense. The Hungarian National Bank (Magyar Nemzeti Bank, MNB) was established in 1924, and today's <b>two-tier banking system</b> (the separation of the central bank and commercial banks) in 1987.</p>
<p>For a long time textbooks described money creation with the <b>money multiplier</b> model: the central bank supplies reserves, and banks lend out a multiple of them. The Bank of England's paper of 2014 (<i>Money creation in the modern economy</i>, McLeay, Radia and Thomas) stated openly that the order is the reverse: banks lend on the basis of loan demand and profitability, create deposits by doing so, and obtain the necessary central bank money afterwards. The course follows this view too. The regular measurement of money flows between sectors, <b>flow of funds</b> analysis, was developed by Morris Copeland in 1952; the US Federal Reserve has published such tables regularly ever since, today every quarter.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>The bank does not “redistribute” money</strong><p>The naive picture: the bank collects deposits and lends them out. If this were so, someone would have to give up their money before a loan is granted. In reality the loan and the deposit arise at the same time, with the same accounting entry.</p></div>
  <div class="tile t2"><strong>The limits are liquidity and capital</strong><p>A bank cannot create money without limit: it has to hold central bank money (a liquidity reserve) for its deposits and equity (a capital reserve) for its loans, and it also needs creditworthy customers.</p></div>
  <div class="tile t3"><strong>All balance sheets are connected</strong><p>If one sector has a deficit, another has a surplus, and the financing flows through some financial asset (money, loans, government securities, foreign capital). This is what the flow of funds matrix shows.</p></div>
</div>

<details class="derive"><summary>Derivation: the basic equation of money creation from the balance sheet of the banking sector</summary>
<p>Combine the balance sheets of the central bank and the commercial banks (consolidation): the claims and debts of banks towards each other (the accounts of banks at the central bank, interbank loans) drop out. What remains is the <b>monetary balance sheet</b> of the banking system:</p>
$$\underbrace{\text{Loans} + \text{Government securities} + \text{Net foreign assets}}_{\text{assets}} = \underbrace{\text{Cash} + \text{Deposits}}_{\text{the agents' money}} + \text{equity}$$
<p>Written for the changes, if the equity of the banking system does not change:</p>
$$\Delta\text{Money} = \Delta\text{Loans} + \Delta\text{Government securities} + \Delta\text{Net foreign assets}$$
<p>This is the basic equation of money creation: the money in the economy grows exactly when the banking system buys some asset from the non-bank participants (grants them a loan, or buys government securities or foreign currency from them), and falls when these assets flow back.</p>
</details>

<h3>The assumptions of the chapter, and why they are needed</h3>
<div class="assume">
<p><b>1. We record every transaction with double-entry bookkeeping.</b> Every financial asset is someone's claim and someone else's debt, so a transaction affects at least two balance sheets, and two items in each of them. This makes it possible to add up and check the balance sheets.</p>
<p><b>2. Banks settle with each other in central bank money.</b> When a customer pays a customer of another bank, the two banks move money between their accounts at the central bank. Bank money therefore carries liquidity risk: the bank must have central bank money.</p>
<p><b>3. In the examples prices and interest rates are fixed, and we calculate at book value.</b> We want to see the mechanics of the transactions, so, for example, buying goods causes no profit, and interest payments are treated separately. In reality these also move equity.</p>
<p><b>4. The sign of the financial balance: expenditure minus income.</b> A positive value means a deficit (the sector receives financing), a negative value a surplus (it provides financing). In the rows of financial assets a positive number means that the sector provides financing (its assets increase or its liabilities decrease). In this way the sum of every row and every column is zero.</p>
<p><b>5. The central bank is the bank of banks and the bank of the government.</b> Only the central bank can create central bank money, and it lends to banks if necessary. The government cannot create money: it finances its expenditure from taxes, loans or the issue of government securities.</p>
</div>
</section>

<section class="sec" id="pz-teremtes">
<h2><span class="num">1</span>Money creation: the loan and the deposit are born together</h2>
<p>When a bank grants a loan of 10 million forints to a company, it does not take money from anyone. It writes two lines into its own balance sheet and two into the customer's:</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Bank</span>$$\underbrace{\text{Loans}\ +10}_{\text{asset}} \quad\big|\quad \underbrace{\text{Deposit}\ +10}_{\text{liability}}$$</div>
  <div class="fcard"><span class="flabel">Borrower</span>$$\underbrace{\text{Deposit}\ +10}_{\text{asset}} \quad\big|\quad \underbrace{\text{Loans}\ +10}_{\text{liability}}$$</div>
</div>
<p>Where was the deposit of 10 million until now? <b>Nowhere</b>: it has just come into being. This is money creation. When the company repays the loan, the same thing happens in reverse: the deposit and the loan decrease at the same time, and the money is destroyed. So the quantity of money depends on how many loans are granted and repaid in the economy.</p>
<div class="tiles">
  <div class="tile t1"><strong>The naive picture (redistribution of money)</strong><p>An intermediary collects 100 million from savers for 1 month and lends out 90 for 1 year. If the savers ask for 70 million back a month later, it has to be collected again: <b>liquidity risk</b>. If the loans are not repaid a year later: <b>credit risk</b>. This maturity transformation is real, but it does not describe how money comes into being.</p></div>
  <div class="tile t2"><strong>Reality (money creation)</strong><p>The bank pays out the loan with its own deposit. Its risks are the same: the customer can spend the deposit at any time (liquidity risk), and the loan may not be repaid (credit risk). The difference is that no prior saving is needed to grant a loan.</p></div>
</div>
</section>

<section class="sec" id="pz-fizetes">
<h2><span class="num">2</span>Payments: how does money get from one bank to another?</h2>
<p>If company P (with an account at bank X) pays company Q (at bank Y), the deposit does not “travel”: P's deposit at bank X disappears, and Q's deposit at bank Y comes into being. The two banks settle the difference in central bank money, between their accounts at the central bank. In Hungary large, immediate interbank payments go through VIBER, the central bank's system, and the transfers of households and companies through the Interbank Clearing System (BKR), since 2020 also as instant payments.</p>
<div class="deal" data-deal="pay"></div>
<p>The same with cash: P withdraws cash from X (X asks the central bank for cash, so its account at the central bank falls) and gives it to Q, who pays it in at Y (Y takes the cash to the central bank, and its account grows). The result is the same: the central bank money of X fell and that of Y grew. <b>This is why banks have to hold a liquidity reserve, that is, central bank money.</b> If there is not enough, they take out an interbank or a central bank loan.</p>
</section>

<section class="sec" id="pz-konyveles">
<h2><span class="num">3</span>Bookkeeping step by step: the balance sheets of a small economy</h2>
<p>The small economy below has two companies, two banks and a central bank. Step through the transactions! In each step we highlight the items that changed, and below you can see how much money there is in the economy (the deposits and cash of companies) and how much central bank money. Notice that every balance sheet balances after every step.</p>
<div class="viz" id="viz-tx"></div>
</section>

<section class="sec" id="pz-mennyiseg">
<h2><span class="num">4</span>Money supply measures and the money multiplier</h2>
<p>The boundary of “money” is not sharp: a time deposit cannot be used for payment immediately, but it can be broken at a small cost (losing the interest), so it is <b>quasi-money</b>. Central banks therefore measure several quantities of money (monetary aggregates):</p>
<table class="t"><tr><th>Symbol</th><th>Mit tartalmaz</th><th>Note</th></tr>
<tr><td><b>M0</b></td><td>cash + banks' balances at the central bank</td><td>central bank money, created only by the central bank</td></tr>
<tr><td><b>M1</b></td><td>cash outside the banking system (C) + sight deposits (SD)</td><td>narrow money: can be used for payment immediately</td></tr>
<tr><td><b>M2</b></td><td>M1 + time deposits (TD)</td><td>broad money: more stable, less sensitive to portfolio shifts</td></tr>
<tr><td><b>M3</b></td><td>M2 + other very liquid financial assets (e.g. money market funds, short-term debt securities)</td><td>the broadest measure, published by the ECB and the MNB among others</td></tr>
</table>
<p>If a customer pays cash into their current account, M1 does not change (cash falls, sight deposits rise by the same amount). If they put it into a time deposit, M1 falls but M2 does not. The ratio of the money supply to M0 is the <b>money multiplier</b>. It can always be calculated, but it is not a causal relationship: it is not the quantity of central bank money that is “multiplied up”; the ratio is shaped by lending and the habits of the participants.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Narrow multiplier</span>$$m_1 = \frac{M1}{M0} = \frac{C + SD}{C + R} = \frac{c + sd}{c + r}$$</div>
  <div class="fcard"><span class="flabel">Broad multiplier</span>$$m_2 = \frac{M2}{M0} = \frac{C + D}{C + R} = \frac{c + 1}{c + r}$$</div>
</div>
<p class="small">Here $c$ is the cash/deposit ratio, $sd$ the ratio of sight deposits to total deposits, $r$ the reserve/deposit ratio, $R$ the reserves of banks and $D$ total deposits.</p>
<div class="viz" id="viz-mult"></div>
</section>

<section class="sec" id="pz-kockazat">
<h2><span class="num">5</span>The risks of a bank and the pricing of loans</h2>
<div class="split">
<div>
<p>There is business on both sides of a bank's balance sheet, and both sides are risky:</p>
<ul>
  <li><b>Lending on the asset side</b>: if a loan is not repaid, the value of the asset falls. The balance sheet stays in balance only if something falls on the liability side too, and this cannot be the deposits (they have to be paid back). This is why <b>equity</b> is needed: it absorbs the loss.</li>
  <li><b>Deposit-taking on the liability side</b>: deposits can be withdrawn or transferred at any time. This is why <b>liquidity</b> is needed on the asset side (cash, central bank balances, easily sold government securities).</li>
</ul>
<p>In a real bank balance sheet (in the example of the course lecture) liquid assets made up 7.79% of deposits, and equity 16.62% of loans. The bank always has to comply with the stricter of its own internal standard (L = g(B), T = f(H)) and the regulator's rule (Basel, liquidity and capital requirements).</p>
</div>
<div class="viz" id="viz-price"></div>
</div>
<h3>Managing the risks</h3>
<div class="tiles">
  <div class="tile t1"><strong>Credit risk</strong><p>Credit assessment (is the customer able to pay), collateral, continuous monitoring, risk-based pricing, and building up enough capital for unexpected losses.</p></div>
  <div class="tile t2"><strong>Liquidity risk</strong><p>Holding a liquidity reserve and continuously watching inflows and outflows. With a lasting surplus the bank grants interbank loans, buys government securities or places the money in a central bank deposit; with a lasting shortage, the reverse.</p></div>
  <div class="tile t3"><strong>Double constraint</strong><p>The actual reserve is the maximum of the internal (business) and the external (regulatory) requirement: $L = \max[\gamma(B); g(B)]$, $T = \max[\varphi(H); f(H)]$.</p></div>
</div>
</section>

<section class="sec" id="pz-fof">
<h2><span class="num">6</span>Money flows between sectors: the flow of funds matrix</h2>
<p>The columns of the flow of funds matrix are the sectors, its rows the financial balance and the financial assets. The sum of every column is zero (the deficit of a sector is financed through some asset), and the sum of every row is also zero (what one gives as financing, someone else receives). First a simple example, the route of the Swiss franc loans of the 2000s:</p>
<div class="deal" data-deal="chf"></div>
<div class="fofwrap"><table class="fof">
<tr><th></th><th>Hungarian household</th><th>Domestic bank</th><th>International bank</th><th>Swiss bank</th><th>Swiss saver</th></tr>
<tr class="fb"><td>Financial balance</td><td>+1</td><td>0</td><td>0</td><td>0</td><td>−1</td></tr>
<tr><td>Bank loan (domestic)</td><td>−1</td><td>+1</td><td></td><td></td><td></td></tr>
<tr><td>Bank loan (international)</td><td></td><td>−1</td><td>+1</td><td></td><td></td></tr>
<tr><td>Bank loan (Swiss)</td><td></td><td></td><td>−1</td><td>+1</td><td></td></tr>
<tr><td>Bank deposit (Swiss)</td><td></td><td></td><td></td><td>−1</td><td>+1</td></tr>
</table></div>
<p>The household spends one unit more than its income (+1, deficit) and covers this with a bank loan (−1: it receives financing). The Swiss saver spends one unit less (−1, surplus) and puts it into a deposit (+1: provides financing). Between the two a chain of banks intermediates. The household's debt is in <b>francs</b> but its income in <b>forints</b>: the exchange rate risk stayed with the household, and this led to the foreign-currency loan crisis after 2008. There was also credit risk (the household cannot pay) and liquidity risk (the banks used short-term franc funding for long-term loans) in the chain.</p>
<h3>Practice problem step by step</h3>
<p>The problem: the government took out a bank loan of 20 units and an international loan of 100 units; the banking sector repaid 20 units of international loans, and its international reserves grew by 20 units. The financial balance of the private sector is −50 (surplus), that of the rest of the world −70, and the money of the private sector grew by 140 units. Let us fill in the matrix!</p>
<div class="viz" id="viz-fof"></div>
<div class="callout"><b>Important:</b> the government cannot create money (“the government has no money”). It covers its deficit from taxes, government securities, bank loans or foreign loans. Money is created by the banking system when it grants loans (also to the government) or buys government securities or foreign currency.</div>
</section>

<section class="sec" id="pz-hibak">
<h2><span class="num">7</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ “The bank lends out the money of its depositors.”</b><p class="ok">✓ Granting a loan creates a new deposit. Collecting deposits matters because of liquidity, not as the “source” of the loan.</p></div>
  <div class="bad"><b>✗ “In a transfer the deposit moves to the other bank.”</b><p class="ok">✓ It disappears at one bank and comes into being at the other; the two banks settle in central bank money.</p></div>
  <div class="bad"><b>✗ “When a loan is repaid, the money goes back to the bank.”</b><p class="ok">✓ It is destroyed: the deposit and the loan decrease at the same time.</p></div>
  <div class="bad"><b>✗ “The government prints money for its deficit.”</b><p class="ok">✓ The government receives financing (taxes, government securities, loans); money is created by the central bank and the commercial banks.</p></div>
  <div class="bad"><b>✗ Swapping the sign of the financial balance.</b><p class="ok">✓ Here it is expenditure − income: positive = deficit, negative = surplus. The sum of every row and column is zero; use this as a check.</p></div>
  <div class="bad"><b>✗ “The money multiplier tells us how much money the reserves of the central bank create.”</b><p class="ok">✓ It is only a ratio calculated afterwards. The quantity of money is determined by loan demand and the decisions of banks.</p></div>
</div>
</section>

<section class="sec" id="pz-quiz">
<h2><span class="num">8</span>Practice questions (based on the BNP problem set)</h2>
<div class="quiz">
<details><summary>Bank 1 grants a loan to Company 1, then Company 1 buys goods from Company 2 (which has an account at Bank 2). How do the balance sheets change?</summary>
<div class="ans">1. Bank 1: Loan + / Deposit (C1) +; C1: Deposit + / Bank loan +. 2. C1: Deposit − / Goods +; C2: Goods − / Deposit (Bank 2) +; Bank 1: Central bank account − / Deposit (C1) −; Bank 2: Central bank account + / Deposit (C2) +; Central bank: account of Bank 1 − / account of Bank 2 + (both are liabilities). If Bank 1 does not have enough central bank money, it first takes out a central bank or interbank loan.</div></details>
<details><summary>In the flow of funds problem above, what is the financial balance of the rest of the world, and how much international loan did the private sector take out or repay?</summary>
<div class="ans">The balance of the rest of the world is −70: it has a <b>surplus</b> of 70 units (the domestic economy spent this much more than its income, a current account deficit). The private sector <b>took out</b> 10 units of international loans.</div></details>
<details><summary>Write the basic equation of money creation with the numbers of the problem above!</summary>
<div class="ans">From the column of the banking sector: $\Delta\text{Money} = \Delta\text{Bank loans} + \Delta\text{International reserves} + \Delta\text{Net international position}$, that is, $140 = 100 + 20 + 20$. Of the bank loans, 80 went to the private sector and 20 to the government.</div></details>
<details><summary>A bank pays 1% interest on deposits, its loans and deposits are both 100, 3% of the loans are expected not to be repaid, and its fixed costs are 2. What is the minimum loan rate needed?</summary>
<div class="ans">Revenue: $R\cdot 0.97\cdot 100$. Expenditure: $1\%\cdot 100 + 2 + 3\%\cdot 100 = 6$. To break even, $R \ge 6/97 = 6.19\%$.</div></details>
<details><summary>A customer puts HUF 100 thousand in cash into a time deposit. How do M0, M1 and M2 change?</summary>
<div class="ans">M1 falls by 100 thousand (there is less cash outside the banking system), M2 does not change (time deposits grow). M0 does not change: the cash goes to the bank, which either keeps it in its vault or pays it into its account at the central bank; both are central bank money.</div></details>
<details><summary>Why does a bank need equity if the deposits cover the loans?</summary>
<div class="ans">Because if a loan is not repaid, the asset side falls, and for the balance sheet to balance the liability side has to fall too. The deposits have to be paid back, so only equity can absorb the loss.</div></details>
</div>
</section>
`;

  // ---------- 3. T-számlák lépésenként ----------
  const ENT = [
    { id: 'V1', name: 'Company 1', cls: '', A: { 'Deposit (Bank1)': 5, 'Goods': 0 }, L: { 'Bank loans': 0, 'equity': 5 } },
    { id: 'B1', name: 'Bank 1', cls: 'bank', A: { 'CB account': 8, 'Loan to C1': 0, 'Other loans': 2 }, L: { 'Deposit (C1)': 5, 'Central bank loan': 0, 'Interbank debt': 0, 'equity': 5 } },
    { id: 'JB', name: 'Central bank', cls: 'cb', A: { 'FX reserves': 18, 'Loans to banks': 0 }, L: { 'Account of Bank1': 8, 'Account of Bank2': 10, 'Cash': 0 } },
    { id: 'B2', name: 'Bank 2', cls: 'bank', A: { 'CB account': 10, 'Interbank claim': 0 }, L: { 'Deposit (C2)': 0, 'equity': 10 } },
    { id: 'V2', name: 'Company 2', cls: '', A: { 'Goods': 30, 'Deposit (Bank2)': 0, 'Cash': 0 }, L: { 'equity': 30 } },
  ];
  const STEPS = [
    { t: 'Initial position', d: 'Company 1 has a deposit of 5 units at Bank 1, and Company 2 has a stock of goods of 30 units. The two banks have 8 and 10 units of central bank money in their accounts at the central bank.', m: [] },
    { t: '1. Bank 1 grants a loan to Company 1 (10)', d: 'The bank credits the loan to the account of Company 1. Both sides of both balance sheets grow by 10. The deposit has just come into being: the money in the economy grew from 5 to 15. This is money creation.',
      m: [['V1', 'A', 'Deposit (Bank1)', 10], ['V1', 'L', 'Bank loans', 10], ['B1', 'A', 'Loan to C1', 10], ['B1', 'L', 'Deposit (C1)', 10]] },
    { t: '2. Liquidity shortage: Bank 1 takes out a central bank loan (7)', d: 'Company 1 wants to transfer 15 units to Company 2, which has an account at Bank 2. Bank 1 would need 15 units of central bank money for this, but has only 8. It borrows the missing 7 from the central bank, which creates new central bank money in this way.',
      m: [['B1', 'A', 'CB account', 7], ['B1', 'L', 'Central bank loan', 7], ['JB', 'A', 'Loans to banks', 7], ['JB', 'L', 'Account of Bank1', 7]] },
    { t: '3. Company 1 buys goods from Company 2 (15), by transfer', d: 'The deposit of Company 1 at Bank 1 disappears, and the deposit of Company 2 at Bank 2 comes into being. The two banks settle between their accounts at the central bank: the account of Bank 1 falls by 15, that of Bank 2 grows by 15. The quantity of money has not changed, only its owner.',
      m: [['V1', 'A', 'Deposit (Bank1)', -15], ['V1', 'A', 'Goods', 15], ['B1', 'A', 'CB account', -15], ['B1', 'L', 'Deposit (C1)', -15], ['JB', 'L', 'Account of Bank1', -15], ['JB', 'L', 'Account of Bank2', 15],
        ['B2', 'A', 'CB account', 15], ['B2', 'L', 'Deposit (C2)', 15], ['V2', 'A', 'Goods', -15], ['V2', 'A', 'Deposit (Bank2)', 15]] },
    { t: '4. Company 2 withdraws cash (5)', d: 'Bank 2 obtains the cash from the central bank, so its account at the central bank falls; at the central bank account money turns into cash. The deposit of Company 2 is exchanged for cash: the quantity of money (deposits + cash) does not change.',
      m: [['V2', 'A', 'Deposit (Bank2)', -5], ['V2', 'A', 'Cash', 5], ['B2', 'A', 'CB account', -5], ['B2', 'L', 'Deposit (C2)', -5], ['JB', 'L', 'Account of Bank2', -5], ['JB', 'L', 'Cash', 5]] },
    { t: '5. Bank 2 grants an interbank loan to Bank 1 (7), and Bank 1 repays the central bank loan', d: 'Bank 2 has surplus central bank money, and the central bank loan is expensive for Bank 1. In the interbank market Bank 2 lends 7, and Bank 1 uses it to repay the central bank loan. The quantity of central bank money falls by 7.',
      m: [['B2', 'A', 'CB account', -7], ['B2', 'A', 'Interbank claim', 7], ['B1', 'L', 'Interbank debt', 7], ['B1', 'L', 'Central bank loan', -7], ['JB', 'A', 'Loans to banks', -7], ['JB', 'L', 'Account of Bank2', -7]] },
    { t: '6. Company 2 buys goods from Company 1 (8)', d: 'Now the money flows back: the deposit of Company 2 falls, that of Company 1 grows, and central bank money moves from Bank 2 to Bank 1.',
      m: [['V2', 'A', 'Deposit (Bank2)', -8], ['V2', 'A', 'Goods', 8], ['B2', 'A', 'CB account', -8], ['B2', 'L', 'Deposit (C2)', -8], ['JB', 'L', 'Account of Bank2', -8], ['JB', 'L', 'Account of Bank1', 8],
        ['B1', 'A', 'CB account', 8], ['B1', 'L', 'Deposit (C1)', 8], ['V1', 'A', 'Goods', -8], ['V1', 'A', 'Deposit (Bank1)', 8]] },
    { t: '7. Company 1 repays 8 of its loan', d: 'The deposit and the loan decrease at the same time in both balance sheets. The deposit does not “go back” anywhere: it is destroyed. The money in the economy falls from 15 to 7.',
      m: [['V1', 'A', 'Deposit (Bank1)', -8], ['V1', 'L', 'Bank loans', -8], ['B1', 'A', 'Loan to C1', -8], ['B1', 'L', 'Deposit (C1)', -8]] },
  ];
  function vizTx(root) {
    const f = frame(root, 'Recording transactions in five balance sheets', 'The highlighted items changed in the given step. Money = the deposits + cash of the companies; central bank money = the liabilities of the central bank.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Previous';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Next ▶';
    const reset = document.createElement('button'); reset.className = 'btn'; reset.textContent = 'Restart';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, reset, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < STEPS.length - 1) { k++; upd(); } }); reset.addEventListener('click', () => { k = 0; upd(); });
    const fmt = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
    function state(upto) {
      const st = ENT.map(e => ({ ...e, A: { ...e.A }, L: { ...e.L } }));
      for (let i = 1; i <= upto; i++) STEPS[i].m.forEach(([id, side, item, v]) => { st.find(e => e.id === id)[side][item] += v; });
      return st;
    }
    function upd() {
      const st = state(k), chg = new Set(STEPS[k].m.map(([id, side, item]) => id + side + item));
      const col = (e, side) => Object.entries(e[side]).map(([it, v]) => `<div class="it${chg.has(e.id + side + it) ? ' chg' : ''}${v === 0 && !chg.has(e.id + side + it) ? ' zero' : ''}"><span>${it}</span><b>${v}</b></div>`).join('');
      const sum = o => Object.values(o).reduce((a, v) => a + v, 0);
      f.plot.innerHTML = `<div class="steptext"><b>${STEPS[k].t}.</b> ${STEPS[k].d}</div><div class="tacc-grid">${st.map(e => `<div class="tacc ${e.cls}"><h5>${e.name}</h5><div class="hd"><span>Assets</span><span>Liabilities</span></div><div class="cols"><div>${col(e, 'A')}</div><div>${col(e, 'L')}</div></div><div class="sum"><span>${sum(e.A)}</span><span>${sum(e.L)}</span></div></div>`).join('')}</div>`;
      const V1 = st[0], V2 = st[4], JB = st[2];
      const M = V1.A['Deposit (Bank1)'] + V2.A['Deposit (Bank2)'] + V2.A['Cash'], M0 = JB.L['Account of Bank1'] + JB.L['Account of Bank2'] + JB.L['Cash'];
      const M_prev = (() => { if (k === 0) return M; const p = state(k - 1); return p[0].A['Deposit (Bank1)'] + p[4].A['Deposit (Bank2)'] + p[4].A['Cash']; })();
      lab.textContent = `Step ${k}. / ${STEPS.length - 1}`;
      f.out.innerHTML = `<span>Money in the economy: <b>${M}</b>${M !== M_prev ? ` (${fmt(M - M_prev)})` : ''}</span><span>Central bank money: <b>${M0}</b></span><span>${st.every(e => sum(e.A) === sum(e.L)) ? 'Every balance sheet balances ✓' : 'One of the balance sheets does not balance!'}</span>`;
      const byEnt = {}; STEPS[k].m.forEach(([id, side, item, v]) => { (byEnt[id] = byEnt[id] || []).push(`${item} ${fmt(v)} (${side === 'A' ? 'asset' : 'liability'})`); });
      explain(f.calc, 'The accounting entries of the step', k === 0 ? [['Choose the “Next” button for the first transaction.', null]] :
        Object.entries(byEnt).map(([id, items]) => [`<b>${ENT.find(e => e.id === id).name}:</b> ${items.join('; ')}`, null]).concat([[`Check: in every balance sheet affected, the sum of the changes in assets equals the sum of the changes in liabilities. The quantity of money ${M === M_prev ? 'did not change' : (M > M_prev ? `increased by ${M - M_prev} (money creation)` : `decreased by ${M_prev - M} (money destruction)`)}.`, null]]));
      prev.disabled = k === 0; next.disabled = k === STEPS.length - 1;
    }
    upd();
  }

  // ---------- 4. Pénzmultiplikátor ----------
  function vizMult(root) {
    const f = frame(root, 'Money multiplier: a ratio that can be calculated', 'The broad multiplier as a function of the reserve ratio, at the cash/deposit ratio set above.');
    const c = slider(f.ctr, { label: 'Cash/deposits c', min: 0, max: 0.5, step: 0.01, value: 0.15, format: p0 }, upd);
    const sd = slider(f.ctr, { label: 'Sight/total deposits sd', min: 0.1, max: 1, step: 0.01, value: 0.6, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Reserve ratio r', min: 0.01, max: 0.3, step: 0.005, value: 0.05, format: p1 }, upd);
    function upd() {
      const m1 = (c.value + sd.value) / (c.value + r.value), m2 = (c.value + 1) / (c.value + r.value);
      const xs = Array.from({ length: 60 }, (_, i) => 0.01 + i * 0.29 / 59);
      draw(f.plot, {
        width: 760, height: 300,
        x: { domain: [0, 0.3], label: 'Reserve ratio r', format: p0 },
        y: { domain: [0, Math.max(10, m2 * 1.1)], label: 'Multiplier', format: n1 },
        legend: [{ label: 'm₂ (broad)', color: C1 }, { label: 'm₁ (narrow)', color: C2 }],
        series: [{ type: 'line', data: xs.map(x => [x, (c.value + 1) / (c.value + x)]), color: C1, width: 2.5, name: 'm₂' }, { type: 'line', data: xs.map(x => [x, (c.value + sd.value) / (c.value + x)]), color: C2, width: 2.5, name: 'm₁' },
          { type: 'points', data: [[r.value, m2]], color: C1, r: 6, name: 'm₂ now' }, { type: 'points', data: [[r.value, m1]], color: C2, r: 6, name: 'm₁ now' }],
        tooltip: (p, s2) => `<b>${s2.name}</b><br>r = ${p1(p[0])}<br>${n2(p[1])}`,
      });
      f.out.innerHTML = `<span>m₁ = <b>${n2(m1)}</b></span><span>m₂ = <b>${n2(m2)}</b></span><span>For every 100 of central bank money there is ${n0(100 * m2)} of broad money</span>`;
      explain(f.calc, null, [
        ['The narrow multiplier: the sum of cash and sight deposits relative to central bank money, with everything measured relative to deposits:', String.raw`m_1 = \frac{c + sd}{c + r} = \frac{${F(c.value)} + ${F(sd.value)}}{${F(c.value)} + ${F(r.value, 3)}} = ${F(m1)}`],
        ['The broad multiplier: here all deposits count, so there is a 1 in the numerator:', String.raw`m_2 = \frac{c + 1}{c + r} = \frac{${F(c.value)} + 1}{${F(c.value)} + ${F(r.value, 3)}} = ${F(m2)}`],
        ['Why is it not causal? The reserve ratio r = required + excess reserves. If the central bank raises the requirement, the bank can reduce its excess reserves, and r does not change. And the bank lends more only if there is creditworthy demand. The ratio can always be calculated afterwards, but it is not a “machine”.', null],
        ['If people hold more cash (in a crisis, before holidays), c rises and both multipliers fall: there are fewer deposits for the same central bank money.', null],
      ]);
    }
    upd();
  }

  // ---------- 5. Hitelárazás ----------
  function vizPrice(root) {
    const f = frame(root, 'The break-even loan rate', 'Default setting: the example from the lecture (deposits 100, 1% interest, loans 100, 3% expected loss, fixed cost 2).');
    const rb = slider(f.ctr, { label: 'Deposit rate', min: 0, max: 0.08, step: 0.0025, value: 0.01, format: p2 }, upd);
    const loss = slider(f.ctr, { label: 'Expected loan loss', min: 0, max: 0.15, step: 0.0025, value: 0.03, format: p1 }, upd);
    const fix = slider(f.ctr, { label: 'Fixed cost', min: 0, max: 6, step: 0.1, value: 2, format: n1 }, upd);
    const eq = slider(f.ctr, { label: 'Equity (out of the 100 of loans)', min: 0, max: 30, step: 1, value: 0, format: n0 }, upd);
    const roe = slider(f.ctr, { label: 'Required return on equity', min: 0, max: 0.25, step: 0.01, value: 0.1, format: p0 }, upd);
    const H = 100;
    const req = (l) => (rb.value * (H - eq.value) + fix.value + l * H + roe.value * eq.value) / ((1 - l) * H);
    function upd() {
      const R = req(loss.value), xs = Array.from({ length: 61 }, (_, i) => i * 0.15 / 60);
      draw(f.plot, {
        width: 520, height: 300,
        x: { domain: [0, 0.15], label: 'Expected loan loss', format: p0 },
        y: { domain: [0, Math.max(0.12, req(0.15) * 1.05)], label: 'Required loan rate', format: p0 },
        series: [{ type: 'line', data: xs.map(x => [x, req(x)]), color: C1, width: 2.5, name: 'Required rate' }, { type: 'points', data: [[loss.value, R]], color: C2, r: 6, name: 'Now' }],
        tooltip: (p) => `loss ${p1(p[0])}<br>rate ${p2(p[1])}`,
      });
      f.out.innerHTML = `<span>Required loan rate: <b>${p2(R)}</b></span><span>Interest margin: ${p2(R - rb.value)}</span>`;
      const B = H - eq.value;
      explain(f.calc, null, [
        ['Revenue: interest comes only on the loans that are actually repaid.', String.raw`\text{Income} = R\cdot(1 - ${F(loss.value, 3)})\cdot ${H} = R\cdot ${F((1 - loss.value) * H, 1)}`],
        [`Expenditure: deposit interest on the ${B} of deposits, fixed cost, the expected loan loss${eq.value > 0 ? ', and the owners\' required return on equity' : ''}.`, String.raw`\text{Expenditure} = ${F(rb.value, 4)}\cdot ${B} + ${F(fix.value, 1)} + ${F(loss.value, 3)}\cdot ${H}${eq.value > 0 ? ` + ${F(roe.value)}\\cdot ${eq.value}` : ''} = ${F(R * (1 - loss.value) * H, 3)}`],
        ['The break-even rate: revenue should cover expenditure.', String.raw`R \ge \frac{${F(R * (1 - loss.value) * H, 3)}}{${F((1 - loss.value) * H, 1)}} = ${Pc(R)}`],
        ['Notice: the expected loss acts twice (it is an expenditure, and interest comes on fewer loans), so the required rate rises faster than the loss rate. Equity is a more expensive source than deposits, so the capital requirement also increases the loan rate.', null],
      ]);
    }
    upd();
  }

  // ---------- 6. Flow of funds lépésenként ----------
  const COLS = ['Private sector', 'Government', 'Rest of the world', 'Banking sector'];
  const ROWS = ['Financial balance', 'Money', 'Bank loans', 'Government securities', 'International capital', 'International reserves'];
  const FOF = [ // cells: [sor, oszlop, a cella értéke ettől a lépéstől]
    { t: 'Given data', d: 'The balance of the private sector is −50 (surplus), that of the rest of the world −70 (surplus). The money of the private sector grew by 140: this is a liability of the banking sector (−140).', cells: [[0, 0, -50], [0, 2, -70], [1, 0, 140], [1, 3, -140]] },
    { t: 'The government took out a bank loan of 20 units', d: 'The government receives financing (−20), the banking sector provides it (+20).', cells: [[2, 1, -20], [2, 3, 20]] },
    { t: 'The government took out an international loan of 100 units', d: 'The government −100, the rest of the world +100 in the row of international capital.', cells: [[4, 1, -100], [4, 2, 100]] },
    { t: 'The banking sector repaid 20 of international loans, and its reserves grew by 20', d: 'Repayment is “providing financing” for the banking sector (+20, its debt falls) and −20 for the rest of the world, so the international capital cell of the rest of the world is 100 − 20 = 80. The increase in reserves is an asset of the banking sector (+20), and −20 for the rest of the world.', cells: [[4, 3, 20], [4, 2, 80], [5, 3, 20], [5, 2, -20]] },
    { t: 'Government securities: the column of the government', d: 'There is no information about any issue of government securities, so every cell of the row is 0. In the column of the government: balance + 0 (money) − 20 (bank loan) + 0 − 100 (international capital) = 0, so the balance of the government is +120: a deficit of 120 units.', cells: [[3, 0, 0], [3, 1, 0], [3, 2, 0], [3, 3, 0], [0, 1, 120]] },
    { t: 'The balances of the banking sector and the rest of the world', d: 'The row of balances sums to zero: −50 + 120 − 70 + x = 0, so the balance of the banking sector is 0. The column of the rest of the world: −70 + international capital − 20 = 0, so the rest of the world has +90 in total in the row of international capital. Of this, 100 is the government\'s loan, −20 the bank\'s repayment, and the remaining +10 can only be a loan to the private sector.', cells: [[0, 3, 0], [4, 2, 90]] },
    { t: 'International capital and bank loans of the private sector', d: 'The row of international capital: private − 100 + 90 + 20 = 0, so the private sector has −10: it took out 10 units of international loans. The column of the private sector: −50 + 140 + bank loan + 0 − 10 = 0, so bank loan = −80. The bank loans of the banking sector are therefore 20 + 80 = 100.', cells: [[4, 0, -10], [2, 0, -80], [2, 3, 100]] },
  ];
  function vizFoF(root) {
    const f = frame(root, 'Filling in the flow of funds matrix', 'Sign: balance = expenditure − income (+ deficit); asset rows: + = provides financing, − = receives financing.');
    let k = 0;
    const nav = document.createElement('div'); nav.className = 'stepnav';
    const prev = document.createElement('button'); prev.className = 'btn'; prev.textContent = '◀ Previous';
    const next = document.createElement('button'); next.className = 'btn on'; next.textContent = 'Next ▶';
    const lab = document.createElement('span'); lab.className = 'st-t';
    nav.append(prev, next, lab); f.ctr.appendChild(nav);
    prev.addEventListener('click', () => { if (k > 0) { k--; upd(); } }); next.addEventListener('click', () => { if (k < FOF.length - 1) { k++; upd(); } });
    function upd() {
      // Szerkezetileg üres cellák (állam és külföld nem tart hazai pénzt, a külföld nem vesz fel hazai bankhitelt; tartalékot csak a bankszektor és a külföld mozgat): „—”, értékük 0.
      const NA = new Set(['1-1', '1-2', '2-2', '5-0', '5-1']);
      const M = ROWS.map((_, r) => COLS.map((_, c) => NA.has(r + '-' + c) ? 0 : null)), fresh = new Set();
      for (let i = 0; i <= k; i++) FOF[i].cells.forEach(([r, c, v]) => {
        M[r][c] = v; // minden lépés a cella aktuális értékét adja meg
        if (i === k) fresh.add(r + '-' + c);
      });
      const fmt = v => v === null ? '·' : (v > 0 ? '+' + v : v === 0 ? '0' : '−' + Math.abs(v));
      const colSum = COLS.map((_, c) => M.every(row => row[c] !== null) ? M.reduce((a, row) => a + row[c], 0) : null);
      f.plot.innerHTML = `<div class="steptext"><b>${k}. ${FOF[k].t}.</b> ${FOF[k].d}</div><div class="fofwrap"><table class="fof"><tr><th></th>${COLS.map(c => `<th>${c}</th>`).join('')}<th>Row total</th></tr>
        ${ROWS.map((rn, r) => `<tr class="${r === 0 ? 'fb' : ''}"><td>${rn}</td>${COLS.map((_, c) => `<td class="${fresh.has(r + '-' + c) ? 'new' : (M[r][c] === null || NA.has(r + '-' + c) ? 'emp' : '')}">${NA.has(r + '-' + c) ? '—' : fmt(M[r][c])}</td>`).join('')}<td>${M[r].every(v => v !== null) ? fmt(M[r].reduce((a, v) => a + v, 0)) : '·'}</td></tr>`).join('')}
        <tr class="tot"><td>Column total</td>${colSum.map(v => `<td>${v === null ? '·' : fmt(v)}</td>`).join('')}<td></td></tr></table></div>`;
      lab.textContent = `Step ${k}. / ${FOF.length - 1}`;
      f.out.innerHTML = k === FOF.length - 1 ? '<span>The sum of every row and column is 0 ✓</span><span>Money creation: 140 = 100 (bank loans) + 20 (reserves) + 20 (international capital)</span>' : '<span>Step on to fill in the matrix.</span>';
      explain(f.calc, null, k < FOF.length - 1 ? [['Two rules lead us through: the sum of every column is zero (the balance of a sector is financed by some asset), and the sum of every row is zero (what one provides, another receives).', null]] : [
        ['The column of the banking sector is the basic equation of money creation: money (a liability of the bank) grew by as much as the net assets of the bank:', String.raw`\underbrace{140}_{\Delta\text{Money}} = \underbrace{100}_{\Delta\text{Bank loans}} + \underbrace{20}_{\Delta\text{Reserves}} + \underbrace{20}_{\text{decrease in foreign debt}}`],
        ['Statements about the matrix: the government has a deficit of 120 units; the domestic economy (private + government + bank) together has a deficit of 70 units, financed by the rest of the world (the 70-unit surplus of the rest of the world is the current account deficit). The private sector took out 10 units of international loans and 80 units of bank loans.', null],
      ]);
      prev.disabled = k === 0; next.disabled = k === FOF.length - 1;
    }
    upd();
  }

  KT.topicsEn['bnp/penz'] = {
    glossary: { lang: 'en', common: true,
      defs: { m1: ['m₁', 'Narrow money multiplier: M1/M0.'], m2: ['m₂', 'Broad money multiplier: M2/M0.'], c: ['c', 'Cash/deposit ratio.'], sd: ['sd', 'Sight deposits / total deposits.'], r: ['r', 'Reserve/deposit ratio (required + excess).'],
        R: ['R', 'The reserves of banks (central bank balances and vault cash), and, in loan pricing, the loan rate.'], C: ['C', 'Cash outside the banking system.'], SD: ['SD', 'Sight deposits.'], D: ['D', 'Total deposits.'] },
      symbols: [[String.raw`m_1`, 'm1'], [String.raw`m_2`, 'm2'], [String.raw`(?<![A-Za-z\\{])sd(?![A-Za-z_])`, 'sd'], [String.raw`(?<![A-Za-z\\{])SD(?![A-Za-z_])`, 'SD']],
      terms: [
        ['central bank money', 'Central bank money (M0)', 'Cash and the balances of banks at the central bank; a liability of the central bank.'],
        ['bank money', 'Bank money', 'A deposit at a commercial bank; a debt of the bank to the customer.'],
        ['money creation', 'Money creation', 'The birth of a new deposit when a bank grants a loan or buys an asset by crediting an account.'],
        ['quasi-money', 'Quasi-money', 'Time deposits: not a means of payment, but can be made into one at a small cost.'],
        ['financial balance', 'Financial balance', 'Expenditure − income; positive = deficit, negative = surplus.'],
        ['liquidity reserve', 'Liquidity reserve', 'Central bank money (and easily sold assets) with which the bank meets outgoing payments.'],
        ['two-tier banking system', 'Two-tier banking system', 'A system in which the central bank and commercial banks are separate (in Hungary since 1987).'],
        ['monetary balance sheet', 'Monetary balance sheet', 'The consolidated balance sheet of the central bank and the commercial banks; its liability side is the quantity of money in the economy.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      KTPlot.enc.deals(c, DEALS);
      vizTx(c.querySelector('#viz-tx')); vizMult(c.querySelector('#viz-mult')); vizPrice(c.querySelector('#viz-price')); vizFoF(c.querySelector('#viz-fof'));
      wireJumps(c);
    },
  };
})();
