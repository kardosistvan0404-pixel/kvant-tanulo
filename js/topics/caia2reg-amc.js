/* CAIA Level II · Ethics, Regulation, ESG · 1–2. Asset Manager Code and Guidance
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const s1 = sp(n1), s2 = sp(n2);

  function vizMark(root) {
    const f = frame(root, 'Who values the loans, and who earns by it?', 'Private credit fund of 800 million. The manager values the part that has no market price.');
    const w = slider(f.ctr, { label: 'Share of assets without a market price', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Overvaluation of this part', min: 0, max: 0.15, step: 0.005, value: 0.03, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.025, step: 0.0025, value: 0.015, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Performance fee', min: 0, max: 0.25, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const N = 800, x = N * w.value * e.value, a = x * m.value, b = x * g.value, tot = a + b;
      f.plot.innerHTML = bars([['Overvaluation', x, MUTED], ['Extra performance fee', b, C2], ['Extra management fee', a, C4]].map(([l, v, c]) => ({ label: l, off: 0, w: Math.min(100, 100 * v / Math.max(x, 1)), color: c, text: n2(v) + ' m' })));
      f.out.innerHTML = `<span>Extra fee in the first year: <b>${n2(tot)} million</b></span><span>Return shown better by: <b>${p1(x / N)}</b></span>`;
      explain(f.calc, [
        ['Overstatement of assets:', T`800\cdot ${P(w.value, 0)}\cdot ${P(e.value, 1)} = ${F(x, 2)}\ \text{million}`],
        ['Performance fee on a profit that does not exist (above the high-water mark, without hurdle):', T`${F(x, 2)}\cdot ${P(g.value, 0)} = ${F(b, 2)}`],
        ['Management fee on it:', T`${F(x, 2)}\cdot ${P(m.value, 2)} = ${F(a, 2)}`],
        ['No bad intention is needed: optimism is enough. That is why component E recommends an independent valuer.', null],
      ]);
    }
    upd();
  }

  function vizCross(root) {
    const f = frame(root, 'Cross trade between two funds of the same manager', 'Closed-end fund A is at the end of its life, and sells a holding to the new fund B. What does the price decide?');
    const v = slider(f.ctr, { label: 'Fair value (million)', min: 20, max: 200, step: 5, value: 100, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Price relative to fair value', min: 0.7, max: 1.3, step: 0.01, value: 1.12, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Cost basis in fund A (million)', min: 10, max: 150, step: 5, value: 50, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Carried interest in fund A', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const pr = v.value * p.value, d = pr - v.value, ca = g.value * Math.max(pr - c.value, 0), cf = g.value * Math.max(v.value - c.value, 0), M = Math.max(5, Math.abs(d)), bar = x => x < 0 ? { off: 50 + 48 * x / M, w: -48 * x / M } : { off: 50, w: 48 * x / M };
      f.plot.innerHTML = bars([['Investors of A', d - (ca - cf), C1], ['Investors of B', -d, C2], ['Manager’s carry in A', ca - cf, C4]].map(([l, x, k]) => ({ label: l, ...bar(x), color: k, text: s1(x) })));
      f.out.innerHTML = `<span>Price: <b>${n1(pr)} million</b></span><span>Shifted between clients: <b>${n1(Math.abs(d))} million</b></span>`;
      explain(f.calc, [
        ['Difference from fair value:', T`${v.value}\cdot(${F(p.value, 2)} - 1) = ${F(d, 1)}`],
        ['Extra carried interest of the manager:', T`${P(g.value, 0)}\cdot\left[\max(${F(pr, 1)} - ${c.value}, 0) - \max(${v.value} - ${c.value}, 0)\right] = ${F(ca - cf, 1)}`],
        ['What one client gains is the other’s loss, and the manager is interested in a high price. Needed: independent valuation, a competing offer, approval by the advisory committees of both funds.', null],
      ]);
    }
    upd();
  }

  function vizSide(root) {
    const f = frame(root, 'Side letter: who gets out first?', 'Hedge fund of 100. One investor may leave with 10 days’ notice, the others only quarterly.');
    const k = slider(f.ctr, { label: 'Share of the privileged investor', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Liquid part of the assets', min: 0.1, max: 1, step: 0.05, value: 0.4, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Loss on forced sale of the illiquid part', min: 0, max: 0.5, step: 0.05, value: 0.25, format: p0 }, upd);
    function upd() {
      const K = 100 * k.value, L = 100 * l.value, fromI = Math.max(0, K - L), sold = Math.min(100 - L, fromI / (1 - d.value)), rest = 100 - K - (sold - fromI), nav = rest / (100 - K) * 100, l2 = Math.max(0, L - K) / Math.max(rest, 1e-9), liqAll = L + (100 - L) * (1 - d.value), stay = Math.max(0, L - K) + (100 - L - sold) * (1 - d.value);
      f.plot.innerHTML = bars([['Liquid share before', l.value, C1], ['Liquid share after for those who stayed', l2, C2], ['Everyone paid out equally', liqAll / 100, MUTED], ['Those who stay, if they also leave', stay / (100 - K), C4]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 100 * v), color: c, text: p0(v) })));
      f.out.innerHTML = `<span>Value received in liquidation: privileged <b>100%</b>, others <b>${p0(stay / (100 - K))}</b></span>`;
      explain(f.calc, [
        ['The privileged investor is paid from liquid assets:', T`${F(L, 0)} - ${F(K, 0)} = ${F(L - K, 0)}\ \text{remain}`],
        ['If everybody had been paid equally:', T`${F(l.value, 2)} + ${F(1 - l.value, 2)}\cdot(1 - ${F(d.value, 2)}) = ${P(liqAll / 100, 0)}`],
        ['The others in reality:', T`\frac{${F(stay, 1)}}{${F(100 - K, 0)}} = ${P(stay / (100 - K), 0)}`],
        ['A side letter is not forbidden, but a preferential right of redemption harms the others, so it must be disclosed to all. A lower fee for a large investor does not take from anybody.', null],
      ]);
    }
    upd();
  }

  function vizPump(root) {
    const f = frame(root, 'Buying at the close on the last day', 'Position in an illiquid share. A small purchase raises the closing price, and with it the value of the whole position.');
    const q = slider(f.ctr, { label: 'Position (million)', min: 5, max: 200, step: 5, value: 80, format: n0 }, upd);
    const b = slider(f.ctr, { label: 'Purchase on the last day (million)', min: 0, max: 10, step: 0.25, value: 1.5, format: n2 }, upd);
    const v = slider(f.ctr, { label: 'Usual daily turnover (million)', min: 1, max: 50, step: 1, value: 4, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Daily volatility', min: 0.01, max: 0.06, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const im = s.value * Math.sqrt(b.value / v.value), gain = q.value * im, fee = 0.2 * gain, X = linspace(0, 10, 50);
      draw(f.plot, { height: 190, x: { domain: [0, 10], label: 'Purchase (million)', format: n0 }, y: { domain: [0, Math.max(1, q.value * s.value * Math.sqrt(10 / v.value)) * 1.05], label: 'Rise in value (million)', format: n1 }, series: [{ type: 'line', data: X.map(x => [x, q.value * s.value * Math.sqrt(x / v.value)]), color: C2, width: 3 }, { type: 'points', data: [[b.value, gain]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Closing price up by <b>${p1(im)}</b></span><span>Value up by <b>${n2(gain)} million</b>, performance fee (20%): <b>${n2(fee)}</b></span>`;
      explain(f.calc, [
        ['Price impact (square-root rule):', T`${P(s.value, 1)}\cdot\sqrt{\frac{${F(b.value, 2)}}{${v.value}}} = ${P(im, 2)}`],
        ['On the whole position:', T`${q.value}\cdot ${P(im, 2)} = ${F(gain, 2)}\ \text{million}`],
        ['Next day the price falls back, but the fee has been paid. Component B: distorting prices is prohibited, whatever the amount.', null],
      ]);
    }
    upd();
  }

  function vizSoft(root) {
    const f = frame(root, 'Soft dollars: who pays for the research?', 'Commission above the pure cost of execution buys services for the manager.');
    const v = slider(f.ctr, { label: 'Client trades a year (million)', min: 100, max: 5000, step: 100, value: 1500, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Commission paid (basis points)', min: 1, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    const e = slider(f.ctr, { label: 'Execution only (basis points)', min: 0.5, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    const u = slider(f.ctr, { label: 'Share of services that help the clients’ investments', min: 0, max: 1, step: 0.05, value: 0.7, format: p0 }, upd);
    function upd() {
      const t = v.value * c.value / 10, ex = v.value * Math.min(e.value, c.value) / 10, so = t - ex, ok = so * u.value, bad = so - ok;
      f.plot.innerHTML = bars([['Execution', ex, C1], ['Research, eligible', ok, C3], ['Office, travel, IT: not eligible', bad, C2]].map(([l, x, k]) => ({ label: l, off: 0, w: 100 * x / Math.max(t, 1), color: k, text: n0(x) + ' th' })));
      f.out.innerHTML = `<span>Total commission: <b>${n0(t)} thousand</b></span><span>The firm must refund: <b>${n0(bad)} thousand</b></span>`;
      explain(f.calc, [
        ['Commission:', T`${v.value}\ \text{million}\cdot ${F(c.value, 1)}\ \text{bp} = ${F(t, 0)}\ \text{thousand}`],
        ['Above execution:', T`${v.value}\cdot(${F(c.value, 1)} - ${F(Math.min(e.value, c.value), 1)})/10 = ${F(so, 0)}`],
        ['Not directly for the investment decisions of clients:', T`${F(so, 0)}\cdot(1 - ${F(u.value, 2)}) = ${F(bad, 0)}`],
        ['The commission is the client’s property. Disclosure is always necessary; the ineligible part is wrong even when disclosed.', null],
      ]);
    }
    upd();
  }

  const vizComp = root => caseLab(root, 'Which component of the Code?', '', [
    ['The fund gives a large investor monthly portfolio data; the others receive a summary three months later.', 1, 'B.3', 'Fair treatment in giving information. (Also belongs to disclosures.)'],
    ['An analyst of the credit team learns from the borrower’s data room about a coming merger; the equity team buys the share.', 2, 'C.1', 'Material non-public information: missing firewall.'],
    ['The chief compliance officer is also the head of trading.', 3, 'D.2', 'Not independent.'],
    ['The advertised track record contains the results of a previous employer’s fund without saying so.', 4, 'E.1', 'Misrepresentation of performance.'],
    ['The manager is under investigation by the authority; investors learn it from the press.', 5, 'F.4', 'Disciplinary matters must be disclosed.'],
    ['The manager passes on the wealth data of a client to a private bank.', 0, 'A.2', 'Confidentiality.'],
    ['The merger arbitrage fund buys a biotechnology start-up in a private round.', 1, 'B.5', 'Not in line with the mandate.'],
    ['Leverage was raised from 3 to 6 without telling investors.', 5, 'F.4', 'Strategy, leverage and risk factors are to be disclosed.'],
  ], ['A Loyalty', 'B Process', 'C Trading', 'D Risk, support', 'E Valuation', 'F Disclosure']);

  const vizAns = root => caseLab(root, 'Consistent with the Code?', 'Typical questions of firms.', [
    ['The parent claims compliance for the whole group, although one subsidiary does not meet the Code.', 1, '', 'If the parent claims it for the group, every member must comply.'],
    ['A division that is not a separate legal entity registers alone.', 1, '', 'Only a legal entity can claim compliance.'],
    ['An institution gives a mandate for a single strategy; the manager does not examine the institution’s whole financial situation.', 0, '', 'With a mandate for a strategy, acting in line with the mandate is what is required.'],
    ['The client directs trades to a specific broker; execution is somewhat worse. The manager warned the client in writing.', 0, '', 'Best execution is possible only within the client’s instruction.'],
    ['The manager reports its model’s logic and risks but does not publish the code.', 0, '', 'Enough information is needed, not trade secrets.'],
    ['Trading in a bond has stopped; the manager uses a recognised model instead of the last quote, and documents it.', 0, '', 'If the quote no longer reflects value, a recognised method applied in good faith is allowed.'],
    ['Marketing says: “CFA Institute has verified our compliance.”', 1, '', 'It does not verify; saying so is misleading.'],
  ], ['Consistent', 'Not consistent']);

  KT.chapter({
    id: 'caia2reg/amc', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG',
    title: 'Asset Manager Code and Guidance',
    lead: 'The code is the same as at CFA Level III, but here the firm is a hedge fund, a private credit or a buyout manager: untraded assets, side letters, cross trades, performance fees. We calculate what each conflict costs, and practise answers that quote the provision and the fact.',
    tex: T`\text{extra fee} = \htmlClass{c-beta}{\text{overvaluation}}\cdot(\htmlClass{c-prem}{\text{mgmt} + \text{performance fee}})`,
    legend: [['c-beta', 'what the manager estimates'], ['c-prem', 'what the manager earns by it']],
    story: [
      ['ac-prin', '<g fill="currentColor"><rect x="10" y="10" width="28" height="18"/><rect x="46" y="10" width="28" height="18"/><rect x="82" y="10" width="28" height="18"/><rect x="10" y="36" width="28" height="18"/><rect x="82" y="36" width="28" height="18"/></g><rect x="46" y="36" width="28" height="18" fill="var(--hero-accent)"/>', 'Principles', 'Six principles, six components'],
      ['ac-proc', '<path d="M12 32 H50 M50 32 L104 12 M50 32 L104 52" stroke="currentColor" stroke-width="5" fill="none"/><circle cx="50" cy="32" r="8" fill="var(--hero-accent)"/>', 'Investment process', 'Mandate, side letter, fairness'],
      ['ac-trade', '<path d="M20 22 H94 L80 10 M100 42 H26 L40 54" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/>', 'Trading', 'Inside information, cross trades'],
      ['ac-val', '<path d="M12 52 L40 36 L66 42 L108 10" fill="none" stroke="currentColor" stroke-width="5"/><path d="M66 42 L108 26" stroke="var(--hero-accent)" stroke-width="5" stroke-dasharray="7 5"/>', 'Valuation, disclosure', 'Who sets the price?'],
    ],
    secs: [
      ['ac-theory', 'Theory', 'Theory: a code for firms in alternative investments', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset Manager Code</b><p>Voluntary code of the CFA Institute for investment firms.</p></div>
<div><b>Side letter</b><p>Separate agreement between the fund and one investor.</p></div>
<div><b>Cross trade</b><p>Trade between two clients of the same manager.</p></div>
<div><b>Expert network</b><p>Firm that arranges paid conversations with specialists.</p></div>
<div><b>Soft dollars</b><p>Services received for client commissions.</p></div>
<div><b>Fair value</b><p>Careful estimate where there is no market price.</p></div>
<div><b>Style drift</b><p>Departing from the promised strategy without saying so.</p></div>
<div><b>Advisory committee</b><p>Representatives of investors who decide on conflicts.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2005 the Connecticut hedge fund Bayou collapsed. Its founders had set up their own accounting firm years before, and this “independent auditor” certified invented profits. Investors had asked whether there was an auditor; they had not asked who it was. The same year the CFA Institute issued the Asset Manager Code (first version: 2004): duties not for the individual analyst but for the firm, among them independent confirmation, compliance and valuation. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>In traditional funds the market sets the price, and daily redemption disciplines the manager. In alternatives <b>both controls are missing</b>: value is estimated by those paid according to it, and investors cannot leave. So the same provisions carry more weight here. Three questions help in every case: <b>who estimates, who earns by it, and who knows about it?</b></p>
<p>The provisions themselves in detail: <a href="#/cfa3eth/amc">Asset Manager Code (CFA Level III)</a>. This chapter summarises them, and applies them to alternative funds.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Adoption alone is not enough.</b> Policies tailored to the firm must be written and followed.</p>
<p><b>2. Self-declaration.</b> The CFA Institute verifies neither the claim nor actual compliance; the investor’s due diligence remains.</p>
<p><b>3. Local law has priority.</b> The Code may be stricter; if they conflict, the law applies.</p>
<p><b>4. The size of the firm changes the procedure, not the duty.</b> A small firm may outsource risk management or valuation, but not responsibility.</p>
</div>`],
      ['ac-prin', 'Principles', 'Principles and components', T`
<table class="t"><tr><th>Six principles</th><th></th></tr>
<tr><td>1</td><td>professional and ethical conduct at all times</td></tr>
<tr><td>2</td><td>for the benefit of clients</td></tr>
<tr><td>3</td><td>independence and objectivity</td></tr>
<tr><td>4</td><td>skill, competence, diligence</td></tr>
<tr><td>5</td><td>timely and accurate communication with clients</td></tr>
<tr><td>6</td><td>upholding the rules of capital markets</td></tr></table>
<viz comp>
<table class="t"><tr><th>Component</th><th>Number of provisions</th><th>Weak point of alternative funds</th></tr>
<tr><td>A Loyalty to clients</td><td>3</td><td>fee structure, gifts of target companies</td></tr>
<tr><td>B Investment process</td><td>6</td><td>side letters, style drift</td></tr>
<tr><td>C Trading</td><td>5</td><td>private-side information, cross trades</td></tr>
<tr><td>D Risk, compliance, support</td><td>7</td><td>small firm, dominant founder</td></tr>
<tr><td>E Performance, valuation</td><td>2</td><td>own estimate, carved-out record</td></tr>
<tr><td>F Disclosures</td><td>4 (and a list from a to l)</td><td>leverage, liquidity, fees charged to portfolio companies</td></tr></table>
<viz ans>`],
      ['ac-proc', 'Process', 'Investment process: fairness and mandate', T`
<viz side>
<table class="t"><tr><th>Content of a side letter</th><th>Judgement</th></tr>
<tr><td>lower fee for a large amount</td><td>allowed; it takes nothing from others, but disclose that such exist</td></tr>
<tr><td>right to co-invest</td><td>allowed if offered fairly to similar investors for whom it is suitable</td></tr>
<tr><td>preferential redemption, more frequent portfolio data</td><td>harms others: only with disclosure to all, best avoided</td></tr>
<tr><td>excluding certain industries</td><td>allowed</td></tr></table>
<p><b>Change of strategy:</b> investors must be told in advance, with enough time, and if possible allowed to leave without a penalty. For a fund with a declared strategy the investor judges suitability; for a separate account the manager does (written policy statement, yearly review).</p>
<viz pump>
<p><b>Not manipulation:</b> trading for tax reasons, or a large order that moves the price by itself without the intention of misleading.</p>`],
      ['ac-trade', 'Trading', 'Trading: information, commission, cross trades', T`
<viz cross>
<p><b>Material non-public information in alternative funds</b> arrives through the front door: data rooms of borrowers, seats on boards, creditors’ committees, expert networks. Material: a reasonable investor would consider it important. Procedures:</p>
<table class="t"><tr><th>Source</th><th>Procedure</th></tr>
<tr><td>loan data room</td><td>firewall between private and public side, restricted list</td></tr>
<tr><td>board seat</td><td>trading ban, pre-clearance</td></tr>
<tr><td>expert network</td><td>no employees of listed companies about their own firm, a log, compliance listens in at random</td></tr>
<tr><td>own fund’s orders</td><td>also material: may not be passed on</td></tr></table>
<viz soft>
<p><b>Priority of clients:</b> treating all accounts equally, including those in which the manager participates, is acceptable, if it does not disadvantage clients. The manager’s own account may not trade before them.</p>`],
      ['ac-val', 'Valuation, disclosure', 'Risk, valuation and disclosure', T`
<viz mark>
<div class="fgrid"><div class="fcard"><span class="flabel">Extra fee from overvaluation</span>$$\Delta F = N\,w\,e\,(m + g)$$</div><div class="fcard"><span class="flabel">Price impact at the close</span>$$\Delta V = Q\,\sigma\sqrt{b/V_d}$$</div></div>
<table class="t"><tr><th>D: risk, compliance</th><th>Recommendation</th></tr>
<tr><td>compliance officer</td><td>independent, reports to the chief executive or board</td></tr>
<tr><td>independent confirmation</td><td>custodian’s statements are enough; no separate certificate needed</td></tr>
<tr><td>records</td><td>at least seven years, if law does not say otherwise</td></tr>
<tr><td>continuity</td><td>off-site backup, alternative systems, contact lists, tested</td></tr>
<tr><td>risk management</td><td>firm-wide, independent of portfolio managers, stress tests</td></tr></table>
<p><b>What must be disclosed (F):</b> conflicts · disciplinary actions · investment process, lock-up, derivatives, leverage · fees and how they are calculated · soft commissions · performance · valuation methods · voting policy · allocation policy · audit results · changes in personnel or organisation · risk management process. Reports at least quarterly, if possible within 30 days, also during lock-up. Not every item in every letter: a reference that it is available on request can be enough.</p>`],
      ['ac-prac', 'In practice', 'How is it done in practice? Gap analysis at a private credit manager', T`
<ol class="steps">
<li><b>Trigger</b><span class="who">pension fund investor</span><p>“Do you claim compliance with the Asset Manager Code?” The firm: 23 people, 1.9 billion, two funds.</p></li>
<li><b>Inventory</b><span class="who">outside counsel</span><p>Every provision with proof: file, minutes, system. 27 provisions: 17 met, 6 partly, 4 missing.</p></li>
<li><b>Largest gap: valuation</b><p>Loans are valued by the portfolio manager. New: quarterly outside range, committee without the manager’s vote.</p></li>
<li><b>Second: information</b><p>The credit team sits next to the equity team. New: separate floor, separate directories, restricted list.</p></li>
<li><b>Third: side letters</b><p>Eleven letters, two with a preferential redemption right. Renegotiated; a summary goes to all investors.</p></li>
<li><b>Compliance</b><p>Officer reports to the board; may stop a trade.</p></li>
<li><b>Training and test</b><p>One day; an invented tip is sent to three analysts, two report it, one does not: extra training.</p></li>
<li><b>Claim</b><p>Only now, with the prescribed sentence, which also says that the claim has not been verified by the CFA Institute.</p></li>
</ol>`],
    ],
    viz: { comp: vizComp, ans: vizAns, side: vizSide, pump: vizPump, cross: vizCross, soft: vizSoft, mark: vizMark },
    qa: [
      ['Explain why valuation is the most critical provision for private asset managers.', 'There is no market price, the manager estimates the value, and both management and performance fees depend on it. Overvaluation raises fees, improves the reported return and helps raise the next fund; in open funds it also shifts wealth between those who leave and those who stay. The remedy is an independent valuer, consistent recognised methods and disclosure by asset class.', ['no market price', 'fees depend on it', 'independent valuer']],
      ['Discuss whether side letters are compatible with the Code.', 'They are not prohibited. Special terms that take nothing from others, such as a lower fee or excluded industries, are acceptable. Preferential redemption or information can harm other investors: fair dealing requires at least disclosure to all, and preferably avoidance. Co-investment must be allocated fairly among similar investors for whom it is suitable.', ['not prohibited', 'harm to others', 'disclosure, fair allocation']],
      ['Describe the safeguards for a cross trade between two funds of the same manager.', 'The manager acts for both parties, whose interests conflict, and may also earn carried interest from the price. Needed: suitability for both funds, independent valuation, if possible a competing outside offer, consent of both advisory committees, no commission for the manager, and documentation with disclosure.', ['two clients, one agent', 'independent price', 'consent, disclosure']],
      ['How does the suitability requirement differ between a separate account and a pooled fund?', 'For a separate account the manager must know the client’s objectives and constraints and judge suitability, in a written policy statement. For a pooled fund or a single-strategy mandate the manager must act in line with the stated strategy, and disclose enough for investors to judge suitability themselves.', ['B.6', 'B.5', 'IPS vs mandate']],
      ['A firm says: “We are too small for a compliance officer.” Respond.', 'The Code requires a compliance officer regardless of size; the procedure may differ. The function can be combined with other tasks or outsourced, provided that the person is competent, independent of investment and trading, and has access to the head of the firm. Responsibility cannot be outsourced.', ['requirement for all', 'combined or outsourced', 'independence']],
    ],
    probs: [
      ['Calculate and explain (4 points)', 'Fund of 600 million; 50% has no market price and is overvalued by 4%. Management fee 1.5%, performance fee 20%. Extra fee in the first year? Which provision?', [
        ['Overvaluation', T`$$600\cdot 0.5\cdot 0.04 = 12\ \text{million}$$`],
        ['Fees', T`$$12\cdot 0.20 + 12\cdot 0.015 = 2.58\ \text{million}$$`],
        ['Provision', 'E.2: fair value in good faith, by recognised methods; recommended: independent party.']]],
      ['Allocate (3 points)', 'Order for three funds: 500,000, 300,000, 200,000 shares. Filled: 300,000 at 20.00 and 100,000 at 20.80. What does each get?', [
        ['Average price', T`$$\frac{300\cdot 20.00 + 100\cdot 20.80}{400} = 20.20$$`],
        ['Ratio', T`$$400/1000 = 40\%$$`],
        ['Allocation', '200,000, 120,000 and 80,000 shares, all at 20.20.']]],
      ['Judge three statements (6 points)', 'Consistent with the Code? (a) “All our records are deleted after three years; the law does not prescribe any period.” (b) “Investors receive a report once a year, since they cannot leave anyway.” (c) “Our valuation is checked by a second analyst of the same team.”', [
        ['(a)', 'Not consistent with the guidance: at least seven years if law is silent.'],
        ['(b)', 'Not consistent: regular reporting, at least quarterly, is needed even during lock-up so that investors can assess their whole allocation.'],
        ['(c)', 'Weak: not independent; the colleague also shares in the fee. Outside valuer or a committee without the managers.']]],
      ['Cross trade (4 points)', 'Fund A (cost 30, carry 20%) sells to fund B at 66; an independent valuer says 60. Who gains and loses, and how much?', [
        ['Difference', T`$$66 - 60 = 6:\ \text{fund B loses 6}$$`],
        ['Manager', T`$$0.2\cdot 6 = 1.2\ \text{extra carry}$$`],
        ['Investors of A', T`$$6 - 1.2 = 4.8$$`]]],
      ['Closing price (3 points)', 'Position 50 million, daily turnover 2 million, volatility 2.5%; the manager buys for 0.5 million at the close. Rise in value? Judgement?', [
        ['Impact', T`$$2.5\%\cdot\sqrt{0.5/2} = 1.25\%$$`],
        ['Value', T`$$50\cdot 1.25\% = 0.625\ \text{million}$$`],
        ['Judgement', 'If its purpose is to raise the closing price, it violates B.2; the purpose can be recognised by timing and lack of investment reason.']]],
    ],
    vignette: '<p><b>Case.</b> Marram Partners manages two funds: Marram Credit (1.2 billion, private loans, quarterly redemption) and Marram Equity (400 million, listed shares). Its founder, Isidora Kell, wants to claim compliance with the Asset Manager Code.</p><p>The consultant’s findings: (1) loans are valued by the credit portfolio manager; the auditor reviews them yearly. (2) The largest investor, 25% of Marram Credit, may redeem monthly under a side letter; other investors do not know of this. (3) The equity team’s analyst attends the credit team’s morning meeting, where confidential borrower data are discussed. (4) The compliance officer reports to Kell and has no other task. (5) A client directed that its trades go through a certain broker; the firm sent a written warning about worse execution. (6) Client commissions pay for a credit database and for the renovation of the reception. (7) The firm reports quarterly, 25 days after the end of the quarter. (8) The website draft: “CFA Institute certified that Marram meets the Code.”</p>',
    mcq: [
      ['The valuation of loans in finding 1:', ['is a conflict of interest that requires an independent valuer', 'is acceptable because of the yearly audit', 'is prohibited because loans may not be held in funds', 'concerns only component A'], 0, 'The manager’s reward depends on the value they determine. A yearly review comes too late for quarterly redemptions.'],
      ['The side letter of finding 2 violates primarily:', ['fair dealing with all clients', 'best execution', 'record keeping', 'business continuity'], 0, 'One client can leave before the others, with the liquid part. Those remaining bear the disadvantage without knowing about it.'],
      ['The minimum step for the side letter:', ['disclosure to all investors', 'raising the fee', 'deleting the letter from the files', 'approval by the largest investor'], 0, 'Special conditions are not forbidden, but other clients must be able to judge the consequences.'],
      ['Finding 3 concerns:', ['material non-public information', 'soft dollars', 'suitability', 'performance presentation'], 0, 'Whoever trades listed shares must not know the confidential figures of borrowers. An information barrier is missing.'],
      ['The compliance officer’s position in finding 4:', ['is consistent with the Code', 'violates it because Kell is the chief executive', 'violates it because a lawyer is required', 'violates it because it must be outsourced'], 0, 'Reports to the head of the firm, and is independent of investment.'],
      ['Finding 5:', ['is consistent: the client directed it and was warned', 'violates best execution', 'violates loyalty', 'requires consent of the authority'], 0, 'The client may decide on its broker. By warning in writing the firm has fulfilled its duty.'],
      ['In finding 6 which part is acceptable?', ['the credit database, with disclosure', 'the renovation, with disclosure', 'both, with disclosure', 'neither under any circumstances'], 0, 'The database helps with investment decisions for clients. Renovation serves the firm and must be paid out of its own pocket.'],
      ['Finding 7:', ['meets the recommendation', 'is too late', 'is too frequent', 'violates confidentiality'], 0, 'The Code recommends reporting at least quarterly and within 30 days of the end of the quarter.'],
      ['The website draft is:', ['misleading: the CFA Institute does not verify compliance', 'the prescribed sentence', 'acceptable after registration', 'acceptable for firms above 1 billion'], 0, 'The firm itself declares compliance. The prescribed wording states that CFA Institute has not verified it.'],
      ['May Marram claim compliance for the equity fund alone?', ['no: a fund or division is not a separate legal entity making the claim', 'yes, with disclosure', 'yes, if investors agree', 'only after three years'], 0, 'The Code applies to the firm as a whole. Otherwise every firm would mention only its best department.'],
      ['Marram Credit is overvalued by 2% (all loans). Extra performance fee at 20%:', ['4.8 million', '24 million', '2.4 million', '0.48 million'], 0, '1,200 · 2% · 20%.'],
      ['The firm wants to allow the credit fund to buy listed shares. It should:', ['inform investors in advance and give them time to act', 'report it after a year', 'do it below 10% without a word', 'ask the auditor only'], 0, 'Whoever has invested in loans has a right to decide on the new risk before it arises.'],
    ],
    sum: {
      formTitle: 'The Code in a nutshell', formHead: ['Component', 'Key requirement', 'In alternative funds'],
      formulas: [['A Loyalty', 'client first, confidentiality, no gifts', 'fees, gifts of target companies'], ['B Process', 'care, fairness, mandate, suitability', 'side letters, style drift'], ['C Trading', 'inside information, priority, allocation', 'data rooms, cross trades'], ['D Risk, support', 'compliance, records, continuity', 'small firm, founder'], ['E Valuation', 'fair value, honest performance', 'independent valuer'], ['F Disclosure', 'complete, understandable, timely', 'leverage, liquidity, conflicts']],
      mistakes: [['The Code prohibits side letters.', 'Harm and concealment are the problem.'], ['Disclosure makes everything acceptable.', 'Misuse of commissions stays wrong.'], ['An audit equals independent valuation.', 'The audit is yearly and a sample.'], ['Only the name of the component is given.', 'The fact and the remedy earn the points.']],
      terms: [['firewall', 'information barrier within the firm'], ['restricted list', 'securities that may not be traded'], ['portfolio pumping', 'raising closing prices by own purchases'], ['directed brokerage', 'the client chooses the broker'], ['sidecar', 'vehicle for co-investment alongside the fund'], ['data room', 'place where confidential documents are shared']],
      goals: [['Principles and components', '<a href="#ac-prin">Part 1</a>, P3'], ['Investment process', '<a href="#ac-proc">Part 2</a>, T2, T4, P5'], ['Trading', '<a href="#ac-trade">Part 3</a>, T3, P2, P4'], ['Valuation and disclosure', '<a href="#ac-val">Part 4</a>, T1, T5, P1']],
      note: 'Covers readings 1 and 2 together. The CAIA principles themselves: <a href="#/caia1eth/principles">The Eight CAIA Principles</a>. Next: <a href="#/caia2reg/regulation">Global Regulation</a>.',
    },
    defs: { dF: ['Extra fee', ''], N: ['Net assets', ''], w: ['Share of assets without a market price', ''], e: ['Overvaluation of this part', ''], m: ['Management fee', ''], g: ['Performance fee', ''], dV: ['Rise in the value of the position', ''], Q: ['Position', ''], s: ['Daily volatility', ''], b: ['Purchase at the close', ''], Vd: ['Usual daily turnover', ''] },
    symbols: [[T`\Delta F`, 'dF'], ['N', 'N'], ['w', 'w'], ['e', 'e'], ['m', 'm'], ['g', 'g'], [T`\Delta V`, 'dV'], ['Q', 'Q'], [T`\sigma`, 's'], ['b', 'b'], ['V_d', 'Vd']],
    terms: [['high-water mark', 'Performance fee only above the previous highest value.'], ['Best execution', 'The best total result of a trade for the client.'], ['restricted list', 'Securities that may not be traded.'], ['lock-up', 'Period in which investors cannot redeem.'], ['carried interest', 'The manager’s share in the fund’s profit.'], ['pre-clearance', 'Permission before a private trade.']],
  });
})();
