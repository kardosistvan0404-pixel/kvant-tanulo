/* FRM Part II · Liquidity and Treasury Risk · The Failure Mechanics of Dealer Banks
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  function vizBus(root) {
    caseLab(root, 'Which business line of the dealer bank?', 'And where is the danger?', [
      ['Buys bonds of an issuer and sells them to investors', 0, 'Securities dealing and underwriting', 'Risk: inventory that nobody wants; financed by overnight repo.'],
      ['Is the counterparty of thousands of interest rate and credit swaps', 1, 'OTC derivatives', 'Risk: counterparties demand collateral or move away (novation).'],
      ['Holds hedge funds’ securities and lends them money', 2, 'Prime brokerage', 'Risk: clients leave and take cash and collateral along.'],
      ['Supports a failing internal hedge fund with 3 billion', 3, 'Asset management and off-balance-sheet vehicles', 'Reputation turns foreign losses into own ones.'],
      ['Settles repo transactions and grants intraday credit to dealers', 4, 'Clearing bank', 'Not the dealer itself, but its last lifeline.'],
    ], ['Securities', 'Derivatives', 'Prime brokerage', 'Vehicles', 'Clearing bank']);
  }

  function vizRun(root) {
    const f = frame(root, 'A week in the life of Alpha Bank', 'Own example. Cash and free securities: 60 billion at the start. Daily withdrawals by group.');
    const a = slider(f.ctr, { label: 'Overnight repo not renewed per day (of 150)', min: 0, max: 0.5, step: 0.01, value: 0.08, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Hedge funds leaving per day (of 80 cash and collateral)', min: 0, max: 0.5, step: 0.01, value: 0.1, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Derivatives: collateral outflow per day', min: 0, max: 10, step: 0.5, value: 2, format: n1 }, upd);
    const z = slider(f.ctr, { label: 'Clearing bank blocks from liquidity below', min: 0, max: 40, step: 1, value: 15, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Bonds sold per day (cash gained)', min: 0, max: 20, step: 0.5, value: 4, format: n1 }, upd);
    function upd() {
      let L = 60, r = 150, h = 80; const X = [[0, 60]], T0 = [0, 0, 0]; let end = null; for (let d = 1; d <= 10; d++) { const x = r * a.value * 0.5, y = h * b.value; r *= 1 - a.value; h *= 1 - b.value; T0[0] += x; T0[1] += y; T0[2] += c.value; L += s.value - x - y - c.value; X.push([d, L]); if (end === null && L < z.value) end = d; if (L < 0) break; }
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Business day', format: n0 }, y: { domain: [Math.min(0, ...X.map(x => x[1])) - 2, Math.max(65, ...X.map(x => x[1]))], label: 'Liquidity (billion)', format: n0 }, series: [{ type: 'line', data: X, color: C1, width: 3 }, { type: 'points', data: X, color: C1, r: 4 }, { type: 'hline', value: z.value, color: C2 }] });
      f.out.innerHTML = `<span>${end ? `<b>On day ${end} the clearing bank stops payments: the end</b>` : 'Alpha survives ten days'}</span><span>Outflow: repo ${n0(T0[0])}, hedge funds ${n0(T0[1])}, derivatives ${n0(T0[2])}</span>`;
      explain(f.calc, [['Assumption: half of the repo not renewed can be replaced by selling its collateral; the other half must be paid from liquidity. First day:', T`60 + ${F(s.value, 1)} - ${F(75 * a.value, 1)} - ${F(80 * b.value, 1)} - ${F(c.value, 1)} = ${F(X[1][1], 1)}`], ['Bear Stearns: from 18.1 billion to 2 billion of liquidity between Monday and Thursday, March 2008.', null]]);
    }
    upd();
  }

  function vizNov(root) {
    const f = frame(root, 'How counterparties reduce their exposure', 'A dealer owes counterparty X 100 million by market value; X has no collateral.');
    let k = 0; const N = ['Wait', 'Novate to another dealer', 'New trade in the opposite direction', 'Option requiring payment', 'Buy protection by CDS']; N.forEach((x, i) => button(f, x, () => { k = i; upd(); }));
    function upd() {
      const D = [[100, 0, 'X hopes.', 'none'], [0, -100, 'The new dealer takes over the claim, X receives it from him.', 'the new dealer demands collateral or refuses: a signal to all'], [10, -90, 'A trade under which the dealer has to pay cash now, at market-off terms.', 'cash leaves'], [20, -80, 'X borrows from the dealer or buys an in-the-money position for little.', 'cash leaves'], [100, 0, 'Exposure remains but is insured.', 'the CDS spread rises, which frightens others']];
      f.plot.innerHTML = table(['Action by X', 'Remaining exposure', 'Dealer’s cash', 'Side effect'], N.map((x, i) => [x, n0(D[i][0]), s0(D[i][1]), D[i][3]]), [k]);
      f.out.innerHTML = `<span><b>${N[k]}</b>: ${D[k][2]}</span>`;
      explain(f.calc, [['Every step is sensible for X and harmful for the dealer. In addition derivatives contracts allow early termination on default and are exempt from the stay in bankruptcy: whoever is quick gets collateral before all others. Amounts are examples.', null]]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Why nobody recapitalises: debt overhang', 'Bank with debt of 100 (face value). New shareholders invest money.');
    const v = slider(f.ctr, { label: 'Value of assets', min: 70, max: 130, step: 1, value: 96, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Volatility of assets (one year)', min: 0.02, max: 0.4, step: 0.01, value: 0.1, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'New capital', min: 1, max: 30, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const call = V => { const d = (Math.log(V / 100) + 0.5 * s.value ** 2) / s.value; return V * normCdf(d) - 100 * normCdf(d - s.value); }, a = call(v.value), b = call(v.value + n.value), g = b - a, w = n.value - g;
      f.plot.innerHTML = bars([{ label: 'Gain of shareholders', off: 0, w: 100 * g / n.value, color: C1, text: n1(g) }, { label: 'Gain of creditors', off: 100 * g / n.value, w: 100 * w / n.value, color: C2, text: n1(w) }]);
      f.out.innerHTML = `<span>Of ${n0(n.value)} new capital, <b>${p0(w / n.value)}</b> goes to creditors</span>`;
      explain(f.calc, [['Equity as a call option on the assets (rate 0):', T`E(${n0(v.value + n.value)}) - E(${v.value}) = ${F(b, 2)} - ${F(a, 2)} = ${F(g, 2)}`], ['Healthy banks: nearly everything goes to shareholders. Weak ones: a gift to creditors. In addition a share issue signals weakness. Hence conversion of debt, agreed beforehand, instead of voluntary issue.', null]]);
    }
    upd();
  }

  function vizPol(root) {
    caseLab(root, 'Which channel does the measure close?', 'Policy after 2008.', [
      ['Standard derivatives must be cleared centrally.', 0, 'Flight of derivatives counterparties', 'With a central counterparty nobody has to leave the weak dealer.'],
      ['Reform of tri-party repo: no more intraday unwinding of all trades', 1, 'Clearing bank', 'The clearing bank no longer finances the entire inventory during the day.'],
      ['Contingent convertible bonds', 2, 'Lack of capital', 'Automatic recapitalisation instead of debt overhang.'],
      ['Emergency lending by the central bank to dealers against collateral', 3, 'Run on repo', 'Primary Dealer Credit Facility of March 2008.'],
      ['Limits on the use of clients’ securities, separate accounts', 4, 'Flight of prime brokerage clients', 'Those whose assets are safe do not need to run.'],
    ], ['Derivatives', 'Clearing bank', 'Capital', 'Repo', 'Prime brokerage']);
  }

  KT.chapter({
    id: 'frm2lq/dealer', level: 'F2',
    kicker: 'FRM Part II · Liquidity and Treasury Risk · Chapter 8',
    title: 'The Failure Mechanics of Dealer Banks',
    lead: 'On Monday, 10 March 2008, Bear Stearns had 18 billion dollars of liquidity. On Thursday evening it had two. Hardly anything had happened to its assets in these four days, but everything to the opinion others held of it. Dealer banks do not die of losses but of the moment in which it is reasonable for everybody else to leave first.',
    tex: T`L_{d} = L_{d-1} - \htmlClass{c-prem}{\text{repo}_d} - \htmlClass{c-prem}{\text{clients}_d} - \htmlClass{c-prem}{\text{collateral}_d} + \htmlClass{c-beta}{\text{sales}_d}`,
    legend: [['c-prem', 'three ways out'], ['c-beta', 'the only way in']],
    story: [
      ['db-bus', '<circle cx="60" cy="32" r="11" fill="var(--hero-accent)"/><path d="M60 20 V8 M60 44 V56 M48 32 H22 M72 32 H98" stroke="currentColor" stroke-width="5"/><circle cx="16" cy="32" r="7" fill="currentColor"/><circle cx="104" cy="32" r="7" fill="currentColor"/>', 'Business lines', 'In the middle of everything'],
      ['db-run', '<path d="M20 18 H70 M58 8 L72 18 L58 28 M36 32 H90 M78 22 L92 32 L78 42 M52 46 H106 M94 36 L108 46 L94 56" fill="none" stroke="currentColor" stroke-width="5"/>', 'Run', 'Four groups leave'],
      ['db-clr', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="6"/><path d="M44 16 L76 48" stroke="var(--hero-accent)" stroke-width="8"/>', 'Clearing bank', 'Who turns off the tap'],
      ['db-pol', '<path d="M60 8 L98 20 V36 C98 50 78 58 60 62 C42 58 22 50 22 36 V20 Z" fill="none" stroke="currentColor" stroke-width="6"/><circle cx="60" cy="34" r="9" fill="var(--hero-accent)"/>', 'Policy', 'What was changed'],
    ],
    secs: [
      ['db-theory', '0. Theory', 'No queue in front of the branch', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Dealer bank</b><p>Large bank acting as an intermediary in securities, repos and derivatives.</p></div>
<div><b>Prime brokerage</b><p>Custody, financing and settlement for hedge funds.</p></div>
<div><b>Tri-party repo</b><p>Repo in which a clearing bank holds the collateral and settles.</p></div>
<div><b>Novation</b><p>A contract is transferred to another counterparty.</p></div>
<div><b>Independent amount</b><p>Collateral a client deposits in addition to market value.</p></div>
<div><b>Right of offset</b><p>Clearing bank may set off balances against claims.</p></div>
<div><b>Debt overhang</b><p>New capital mainly benefits old creditors.</p></div>
<div><b>Stay</b><p>In bankruptcy creditors must wait; derivatives and repo are largely exempt.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Darrell Duffie wrote the essay after the crisis with a fictitious “Alpha Bank”. Every step had really occurred at Bear Stearns, Lehman, Merrill Lynch or Morgan Stanley; only the name is invented. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: loyalty as a trap</h3>
<p>The bank must show strength in order not to lose trust: it compensates clients’ losses, continues to pay everybody, buys back its own bonds. Every one of these gestures costs cash that it will lack a week later.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Creditors can leave at once.</b> Overnight repo does not even have to be terminated: it is simply not renewed.</p>
<p><b>2. Others watch.</b> A refused novation spreads among traders within minutes.</p>
<p><b>3. The bank is too large for a quiet sale.</b> Selling its positions depresses prices and proves its need.</p>
</div>`],
      ['db-bus', '1. Business lines', 'In the middle of everything', T`
<viz vizBus>
<table class="t"><thead><tr><th>Line</th><th>Function</th><th>Main risks</th></tr></thead><tbody>
<tr><td>Securities dealing, underwriting, trading, repo</td><td>primary and secondary market; own trading</td><td>market risk of inventory, unsold issues, haircuts, renewal</td></tr>
<tr><td>OTC derivatives</td><td>counterparty for clients; matched book</td><td>counterparty risk, collateral calls after a downgrade</td></tr>
<tr><td>Prime brokerage and asset management</td><td>services and loans to hedge funds, own funds</td><td>withdrawal of clients, reputation, support for own funds</td></tr>
<tr><td>Off-balance-sheet financing</td><td>conduits, SIVs</td><td>liquidity guarantees, taking assets back</td></tr>
</tbody></table>
<p>Before their failure Bear Stearns and Lehman had leverage above 30, much of it financed overnight.</p>
<p>Diseconomies: large, complex, diverse banks are difficult to oversee and to wind up; and the state’s implicit guarantee encourages risk.</p>`],
      ['db-run', '2. Run', 'Four groups leave', T`
<viz vizRun>
<ol><li><b>Short-term creditors:</b> money market funds do not renew repos, demand higher haircuts or better collateral.</li><li><b>Derivatives counterparties:</b> reduce exposure, ask for novations.</li><li><b>Prime brokerage clients:</b> transfer cash and securities. Bitter irony: the dealer has financed one client’s loans with other clients’ balances and collateral; if they leave, he must replace it from his own funds.</li><li><b>Investors:</b> no new equity.</li></ol>
<viz vizNov>
<viz vizCap>`],
      ['db-clr', '3. Clearing bank', 'Who turns off the tap', T`
<deal dealClr>
<p>In normal times the clearing bank permits large overdrafts during the day, secured by the securities in its custody. If in doubt it stops making payments that exceed the balance, relying on its right of offset. A dealer who cannot make a single payment is finished within hours. In September 2008 Lehman’s clearing bank demanded several billion of additional collateral in the last week.</p>
<p>Why then does it not wait? It knows most about the dealer’s cash and has nothing to gain from waiting. More: <a href="#/frm2lq/intraday">Intraday liquidity</a>.</p>`],
      ['db-pol', '4. Policy', 'What was changed', T`
<viz vizPol>
<table class="t"><thead><tr><th>Problem</th><th>Answer</th><th>State</th></tr></thead><tbody>
<tr><td>too little capital</td><td>higher capital, leverage ratio, contingent capital, stress tests</td><td>in force</td></tr>
<tr><td>too little liquidity</td><td>LCR, NSFR</td><td>in force</td></tr>
<tr><td>tri-party repo</td><td>less intraday credit, independent settlement</td><td>US since 2011 to 2015; central clearing of Treasury repo being introduced (mid-2027 according to the present schedule)</td></tr>
<tr><td>derivatives</td><td>central clearing, margin for the rest, stay of termination rights</td><td>in force</td></tr>
<tr><td>resolution</td><td>living wills, single point of entry, bail-in</td><td>in force, tested only partially</td></tr>
<tr><td>no lender of last resort for dealers</td><td>became bank holding companies in 2008; facilities</td><td>only in emergencies</td></tr>
</tbody></table>
<p>Dilemma: central bank help for dealers removes runs but encourages risk; hence supervision and capital in exchange.</p>
<p>Related: <a href="#/frm2lq/repo">Repo</a>, <a href="#/frm2cr/ccp">Central clearing</a>, <a href="#/frm2lq/leverage">Leverage</a>.</p>`],
      ['db-prac', 'In practice', 'Alpha Bank’s last eight days', T`
<ol class="steps">
<li><b>Thursday</b><span class="who">press</span><p>Rumour of large losses. Alpha denies it.</p></li>
<li><b>Friday</b><span class="who">clients</span><p>Two hedge funds transfer 6 billion; Alpha pays immediately so as to appear strong.</p></li>
<li><b>Monday</b><span class="who">counterparties</span><p>Novation requests triple; three dealers refuse to take over.</p></li>
<li><b>Tuesday</b><span class="who">money market funds</span><p>Haircuts from 5 to 12%; mortgage bonds no longer accepted.</p></li>
<li><b>Wednesday</b><span class="who">treasury</span><p>Sale of 9 billion bonds, 3% below the price of yesterday. Everybody knows who is selling.</p></li>
<li><b>Thursday</b><span class="who">rating agency</span><p>Downgrade: collateral calls of 4 billion.</p></li>
<li><b>Friday</b><span class="who">clearing bank</span><p>No more overdraft.</p></li>
<li><b>Weekend</b><span class="who">supervisors</span><p>Sale, rescue or insolvency by Sunday evening.</p></li>
</ol>`],
    ],
    deals: { dealClr: { w: 740, h: 270, aria: 'The dealer bank and its creditors', nodes: { M: { x: 105, y: 60, label: 'Money funds', sub: 'overnight repo', kind: 'mkt', w: 150 }, H: { x: 105, y: 210, label: 'Hedge funds', sub: 'cash, collateral', kind: 'mkt', w: 150 }, A: { x: 375, y: 135, label: 'Alpha Bank', sub: 'dealer', kind: 'me', w: 140 }, D: { x: 640, y: 60, label: 'Other dealers', sub: 'derivatives', kind: 'mkt', w: 150 }, C: { x: 640, y: 210, label: 'Clearing bank', sub: 'all payments', kind: 'bank', w: 150 } }, edges: [{ from: 'A', to: 'M', label: '', color: 'c2' }, { from: 'A', to: 'H', label: '', color: 'c2' }, { from: 'A', to: 'D', label: '', color: 'c2' }, { from: 'A', to: 'C', label: '', color: 'muted', both: true }], caption: 'Red: cash flowing out in a crisis. All these payments pass through the clearing bank, which therefore sees the run first.' } },
    viz: { vizBus, vizRun, vizNov, vizCap, vizPol },
    qa: [
      ['Compare the main business lines of dealer banks and their risks.', 'Securities dealing, underwriting and repo bear inventory and renewal risk; proprietary trading market risk. OTC derivatives bring counterparty and collateral risk. Prime brokerage provides fees and funding but exposes the bank to withdrawals; asset management may lead to voluntary support for funds. Off-balance-sheet vehicles contain liquidity commitments. All depend on reputation and short-term funding.', ['four lines', 'risk each', 'common: confidence']],
      ['Which events can lead to a liquidity crisis at a dealer bank?', 'After doubts about solvency, short-term creditors do not renew repo or raise haircuts, derivatives counterparties novate or demand cash, prime brokerage clients move accounts, and the clearing bank withdraws intraday credit. The bank’s own attempts to signal strength, such as paying clients and supporting funds, accelerate the loss of cash.', ['repo', 'derivatives', 'prime brokerage', 'clearing bank']],
      ['Why can a weak dealer bank hardly raise capital?', 'New equity increases mainly the value of existing debt (debt overhang), so shareholders do not want to invest. Potential investors suspect hidden losses (adverse selection), time is short, and the attempt itself is a bad signal. Contingent capital or prearranged bail-in solves the problem by automatic conversion.', ['debt overhang', 'adverse selection', 'contingent capital']],
      ['What role does the clearing bank play?', 'It settles securities and cash, finances the dealer during the day and has the best insight into its liquidity. In case of doubt it exercises its right of offset and refuses payments exceeding the balance. As a result, the dealer cannot fulfil its obligations and must file for insolvency.', ['intraday credit', 'right of offset', 'final step']],
      ['Which policy measures reduce the risks?', 'Higher capital and liquidity requirements, contingent capital, central clearing and margin rules for derivatives, reform of tri-party repo with less intraday credit, segregation of clients’ assets, resolution regimes with living wills and temporary stays, and access to central bank liquidity in emergencies combined with supervision.', ['capital, liquidity', 'market infrastructure', 'resolution']],
    ],
    probs: [
      ['Liquidity outflow (3 points)', 'Liquidity 60. Repo 150: 8% a day is not renewed; half must be paid from liquidity. Clients 80: 10% a day leave. Derivatives 2 a day. Sales +4. After two days?', [
        ['Day 1', T`$$60 - 6 - 8 - 2 + 4 = 48$$`],
        ['Day 2', T`$$48 - 5.52 - 7.2 - 2 + 4 = 37.3$$`]]],
      ['Haircut (2 points)', 'Securities of 200 billion financed by repo; haircut rises from 3 to 10%. Additional cash?', [
        ['Result', T`$$200\cdot 7\% = 14\ \text{billion}$$`]]],
      ['Prime brokerage irony (3 points)', 'Client A has lent 150 of cash to the dealer; the dealer has lent 100 to client B against securities of 140. A leaves. Cash needed if B’s securities can be pledged on for 140 at a haircut of 20%?', [
        ['To A', T`$$150$$`],
        ['Cash available from A', T`$$50$$`],
        ['Repo', T`$$140\cdot 0.8 = 112:\ \text{enough, if pledging is allowed and possible}$$`]]],
      ['Debt overhang (3 points)', 'Assets are worth 80 or 110 with equal probability, debt 100. New capital of 15 is held in cash. Gain for shareholders and creditors?', [
        ['Equity before, after', T`$$5;\quad 0.5\cdot 0 + 0.5\cdot 25 = 12.5$$`],
        ['Shareholders', T`$$+7.5\ \text{for}\ 15$$`],
        ['Creditors', T`$$90 \to 97.5:\ +7.5$$`]]],
      ['Leverage (2 points)', 'Assets 690, equity 22 (billion). Leverage? Fall in assets that uses up equity?', [
        ['Leverage', T`$$31.4$$`],
        ['Fall', T`$$3.2\%$$`]]],
    ],
    vignette: '<p><b>Case.</b> Dealer bank Orkan: assets 600 billion, equity 20. Repo 180, 70% of it overnight, collateral partly mortgage securities. An internal fund for wealthy clients loses 40%; Orkan offers to refund 1.5 billion. Then counterparties ask for novations of swaps, hedge funds withdraw 12 billion in two days, and the clearing bank asks for 5 billion of additional collateral.</p>',
    mcq: [
      ['Case: leverage is:', ['30', '9', '3.3', '20'], 0, 'Assets / equity.'],
      ['Case: the refund to clients of the fund is best explained as:', ['protection of reputation that weakens liquidity', 'a legal duty', 'a tax measure', 'raising capital'], 0, 'As Bear Stearns did with its High-Grade fund in 2007.'],
      ['Case: amount of repo to be renewed every day:', ['126 billion', '180 billion', '54 billion', '12 billion'], 0, '70% of 180.'],
      ['Case: the demand of the clearing bank is dangerous because:', ['without it no payment can be made any more', 'it raises leverage', 'it is publicly announced', 'it concerns capital requirements'], 0, 'Refusal of settlement is typically the last stage.'],
      ['Novation of a derivative means:', ['another dealer steps into the contract', 'the contract is extended', 'collateral is released', 'the contract is cancelled without payment'], 0, 'If many request this, it signals mistrust.'],
      ['Why does the departure of prime brokerage clients cost liquidity?', ['The dealer has used their cash and securities as funding', 'Fees must be refunded', 'Clients are insured', 'It raises capital requirements'], 0, 'He must replace it with new sources.'],
      ['Debt overhang means that new equity:', ['benefits mainly existing creditors', 'is prohibited', 'lowers taxes', 'dilutes bondholders'], 0, 'So shareholders are not willing to provide it.'],
      ['Which creditor in general need not wait in bankruptcy?', ['Repo lender', 'Holder of a senior bond', 'Supplier', 'Holder of subordinated debt'], 0, 'Exemption from the stay enables immediate sale of collateral.'],
      ['Central clearing reduces the danger of a run by derivatives counterparties because:', ['the central counterparty stands between them, independent of the dealer', 'it abolishes collateral', 'derivatives become free', 'prices become constant'], 0, 'But risk is concentrated in the central counterparty.'],
      ['In a tri-party repo the clearing bank:', ['holds the collateral and settles between dealer and investor', 'is the borrower', 'insures against default', 'sets interest rates'], 0, 'Until the reform it also financed the dealer during the day.'],
      ['Which statement describes traditional bank runs in comparison?', ['Depositors are insured today and run less than wholesale creditors', 'They are the same as with dealers', 'Dealers have more insured deposits', 'Dealers cannot suffer runs'], 0, 'Dealers’ creditors are professionals with large, uninsured sums.'],
      ['A disadvantage of central bank lending to dealers is:', ['moral hazard', 'lower liquidity', 'higher haircuts', 'more novations'], 0, 'Therefore it is linked to supervision and good collateral.'],
    ],
    sum: {
      formulas: [['liquidity', T`$L_d=L_{d-1}-\text{outflows}+\text{sales}$`, ''], ['haircut effect', T`$\Delta h\cdot \text{collateral}$`, 'extra cash'], ['fall to insolvency', T`$1/\text{leverage}$`, '']],
      mistakes: [['Died of losses.', 'Of outflows.'], ['Clients’ money is separate.', 'It was funding.'], ['New capital helps shareholders.', 'Creditors.'], ['Lehman was a deposit bank.', 'Dealer.']],
      terms: [['matched book', 'repo borrowed and lent with equal terms'], ['commingled', 'clients’ assets mixed with own'], ['PDCF', 'Fed facility for dealers, 2008'], ['living will', 'plan for winding up'], ['single point of entry', 'resolution only of the parent']],
      goals: [['Business lines', '<a href="#db-bus">Part 1</a>, T1, P5'], ['Liquidity crisis', '<a href="#db-run">Parts 2</a> and <a href="#db-clr">3</a>, T2–T4, P1–P4'], ['Policy', '<a href="#db-pol">Part 4</a>, T5']],
      note: 'Covers the learning objectives of the reading in our own words; all examples and numbers are original. Previous: <a href="#/frm2lq/monitoring">Monitoring Liquidity</a>. Next: <a href="#/frm2lq/stresstest">Liquidity Stress Testing</a>.',
    },
    defs: { L: ['Liquidity at the end of day d', ''], h: ['Haircut', ''], E: ['Value of equity', ''] },
    symbols: [['L_{d}', 'L'], ['L_{d-1}', 'L'], ['L_d', 'L'], ['h', 'h'], ['E', 'E']],
    terms: [['underwriting', 'Guaranteeing the sale of a new issue.'], ['money market funds', 'Funds investing cash for a short time.'], ['downgrade', 'Lowering of a rating.']],
  });
})();
