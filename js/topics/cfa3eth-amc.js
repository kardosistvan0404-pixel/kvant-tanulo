/* CFA Level III · Ethical and Professional Standards · Asset Manager Code of Professional Conduct
   All explanations, cases and questions are original. */
(function () {
  const T = String.raw;
  const { slider, frame, explain, caseLab, table, bars, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, MUTED } = KT.tools;

  const SIX = ['Loyalty to clients', 'Process and actions', 'Trading', 'Risk, compliance, support', 'Performance and valuation', 'Disclosures'];
  const vizSix = root => caseLab(root, 'Which component does it belong to?', 'Six components, twelve situations.', [
    ['A service provider offers a skiing weekend to the portfolio managers.', 0, '', 'Gifts that could impair independence have to be refused.'],
    ['Illiquid bonds are valued by the manager who holds them.', 4, '', 'Independent valuation is recommended.'],
    ['An order of 100,000 shares is only half filled.', 2, '', 'Pro rata allocation, average price.'],
    ['Flooded office: how do clients reach us tomorrow?', 3, '', 'Business continuity plan.'],
    ['A growth fund starts to buy real estate.', 1, '', 'It must be managed as described; deviations need consent.'],
    ['The authority fined the firm last year.', 5, '', 'Regulatory or disciplinary actions have to be told to clients.'],
    ['Employees’ own trades are forwarded to the compliance officer.', 2, '', 'Clients before own trades.'],
    ['The pay of managers depends only on this year’s return.', 0, '', 'Pay has to be aligned with the client’s interest.'],
    ['Written policy statement, reviewed yearly.', 1, '', ''],
    ['The compliance officer reports to the head of investments.', 3, '', 'Must be independent.'],
    ['Quarterly results within 30 days.', 5, '', ''],
    ['Results before the founding of the firm, at a former employer, mixed with own results.', 4, '', 'Performance must be fair, accurate, relevant, timely, complete.'],
  ], SIX);

  const vizOk = root => caseLab(root, 'Consistent with the Code?', 'Firm Meridian Grove claims compliance.', [
    ['Clients who pay more get weekly calls; the levels are disclosed and open to anybody.', 0, '', ''],
    ['The fund’s style changed from value to growth; the clients were informed three months later.', 1, '', 'Before or at the change, with the possibility of leaving without undue penalty.'],
    ['Client commissions pay for research on emerging bonds used for the clients.', 0, '', 'With disclosure.'],
    ['Client commissions pay for accounting software.', 1, '', 'It serves the management of the firm, not clients.'],
    ['A client prescribes a broker; the firm warns in writing that best execution may suffer.', 0, '', 'Written acknowledgement by the client is recommended.'],
    ['The firm invests its own money in the same fund, on the same terms.', 0, '', 'Allowed if clients do not suffer.'],
    ['The firm’s records are kept for two years, as local law does not prescribe anything.', 1, '', 'At least seven years are recommended if there is no other rule.'],
    ['Valuations are checked only by the firm itself.', 1, '', 'An independent third party has to confirm the information given to clients.'],
    ['Risk is measured by an outside firm.', 0, '', 'It may be outsourced; independence is what matters.'],
    ['“We comply with the Code. It has been approved by the CFA Institute.”', 1, '', 'The claim is self-declared; the Institute does not verify or approve it.'],
    ['Research firms offer trips to luxury resorts; the firm accepts two a year and records them.', 1, '', 'More than minimal value: refuse.'],
    ['A fund managed to an index is sold without examining whether it suits the buyer, but its features are described in detail.', 0, '', 'For a fund with a given style the client decides on suitability.'],
  ], ['Consistent', 'Not consistent']);

  function vizAlloc(root) {
    const f = frame(root, 'Fair allocation of a partial fill', 'Order for four accounts: 40, 30, 20 and 10 thousand shares. It is filled in two parts: 60% of the filled amount at 20.00, 40% at 20.60.');
    const s = slider(f.ctr, { label: 'Share of the order filled', min: 0.1, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const p = slider(f.ctr, { label: 'Price at the end of the day', min: 18, max: 24, step: 0.1, value: 21.5, format: n2 }, upd);
    function upd() {
      const O = [40, 30, 20, 10], N = ['A', 'B', 'C', 'D'], t = 100 * s.value, ap = 0.6 * 20 + 0.4 * 20.6;
      let r1 = t * 0.6, r2 = t * 0.4;
      const bad = O.map(o => { const a = Math.min(o, r1); r1 -= a; const b = Math.min(o - a, r2); r2 -= b; return a * (p.value - 20) + b * (p.value - 20.6); }), good = O.map(o => o * s.value * (p.value - ap)), per = (g, i) => g / O[i];
      f.plot.innerHTML = table(['Account', 'Order', 'Pro rata', 'Gain, thousand', 'Gain per ordered share', '“Largest first”: per ordered share'], O.map((o, i) => [N[i], n0(o), n1(o * s.value), n1(good[i]), n2(per(good[i], i)), n2(per(bad[i], i))]));
      f.out.innerHTML = `<span>Average price: <b>${n2(ap)}</b></span><span>Pro rata everybody gains the same per ordered share: <b>${n2(good[0] / 40)}</b></span><span>With the other method A gets <b>${n2(per(bad[0], 0))}</b>, D <b>${n2(per(bad[3], 3))}</b></span>`;
      explain(f.calc, [
        ['Average price for everybody:', T`0.6\cdot 20.00 + 0.4\cdot 20.60 = ${F(ap, 2)}`],
        ['Account D receives:', T`10\cdot ${F(s.value, 2)} = ${F(10 * s.value, 1)}\ \text{thousand}`],
        ['If the largest client were served first at the first price, the smallest would get what is left, or nothing.', null],
        ['The rule has to be written down before the trade. Extra care: new issues and private placements.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'What does the client have to see? Gross, net, and all costs', 'Account of 5 million, one year.');
    const g = slider(f.ctr, { label: 'Gross return', min: -0.1, max: 0.2, step: 0.005, value: 0.08, format: p1 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0, max: 0.02, step: 0.0005, value: 0.009, format: p2 }, upd);
    const h = slider(f.ctr, { label: 'Performance fee above 5%', min: 0, max: 0.3, step: 0.05, value: 0.1, format: p0 }, upd);
    const s = slider(f.ctr, { label: 'Commissions that also pay for research', min: 0, max: 0.01, step: 0.0005, value: 0.002, format: p2 }, upd);
    function upd() {
      const pf = h.value * Math.max(0, g.value - 0.05), net = g.value - m.value - pf, a = 5e6;
      f.plot.innerHTML = table(['Item', 'Rate', 'Amount'], [['Gross return (after trading costs)', p2(g.value), n0(g.value * a)], ['Management fee', p2(-m.value), n0(-m.value * a)], ['Performance fee', p2(-pf), n0(-pf * a)], ['Net return', p2(net), n0(net * a)], ['Of trading costs: for research', p2(s.value), n0(s.value * a)]], [3]);
      f.out.innerHTML = `<span>All that the client paid visibly and invisibly: <b>${n0((m.value + pf + s.value) * a)}</b></span>`;
      explain(f.calc, [
        ['Performance fee:', T`${F(h.value, 2)}\cdot\max(0,\ ${P(g.value, 1)} - 5\%) = ${P(pf, 2)}`],
        ['Net return:', T`${P(g.value, 2)} - ${P(m.value, 2)} - ${P(pf, 2)} = ${P(net, 2)}`],
        ['Commissions used for research are already within trading costs, so the client does not see them unless we tell: therefore separate disclosure is necessary, with what we received for them.', null],
      ]);
    }
    upd();
  }

  const vizPol = root => caseLab(root, 'Recommend a policy that prevents it', '', [
    ['An employee bought shares on Monday, which the fund bought on Tuesday.', 1, 'Trading.', '', ['Yearly declaration', 'Watch list, prior approval, blackout, statements to compliance', 'Ban on all employee savings']],
    ['Analysts heard of a merger from a colleague at the bank’s other department.', 0, 'Trading.', '', ['Firewall and a record of who knows what', 'Quicker trading', 'Joint meetings with a protocol']],
    ['Clients did not know that the fund used borrowed money.', 2, 'Disclosures.', '', ['Lower leverage', 'A verbal warning when they ask', 'Plain description of strategy, risk factors, leverage']],
    ['The monthly value of a private loan has not changed for two years.', 1, 'Performance and valuation.', '', ['Leave it, as nobody trades it', 'Fair value policy, independent valuer, description of the method', 'Value it at the manager’s forecast']],
    ['After the departure of one person nobody could trade for a week.', 0, 'Risk, compliance, support.', '', ['Enough qualified staff, continuity plan, deputies', 'Higher bonus for that person', 'Fewer trades']],
    ['The firm votes with management in every matter; nobody knows why.', 2, 'Disclosures.', '', ['Never vote', 'Ask the broker', 'Written voting policy, disclosed; votes shown on request']],
  ], ['', '', '']);

  function vizComp(root) {
    const f = frame(root, 'Pay and risk: why the first component speaks of bonuses', 'A manager may choose a calm or a risky portfolio with the same expected return. Bonus: a share of the positive return.');
    const m = slider(f.ctr, { label: 'Expected return', min: 0, max: 0.1, step: 0.005, value: 0.05, format: p1 }, upd);
    const c = slider(f.ctr, { label: 'Swing of the calm portfolio', min: 0.01, max: 0.1, step: 0.005, value: 0.03, format: p1 }, upd);
    const r = slider(f.ctr, { label: 'Swing of the risky portfolio', min: 0.05, max: 0.4, step: 0.01, value: 0.25, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Bonus rate', min: 0, max: 0.3, step: 0.01, value: 0.2, format: p0 }, upd);
    function upd() {
      const B = s => b.value * 0.5 * (Math.max(0, m.value + s) + Math.max(0, m.value - s)), S = s => b.value * m.value;
      f.plot.innerHTML = bars([{ label: 'Calm: bonus', off: 0, w: B(c.value) * 1200, color: C1, text: p2(B(c.value)) }, { label: 'Risky: bonus', off: 0, w: B(r.value) * 1200, color: C2, text: p2(B(r.value)) }, { label: 'Shared loss, both', off: 0, w: S() * 1200, color: C3, text: p2(S()) }]);
      f.out.innerHTML = `<span>Advantage of the risky one for the manager: <b>${p2(B(r.value) - B(c.value))}</b> of assets</span><span>For the client: <b>nothing, only risk</b></span>`;
      explain(f.calc, [
        ['Two equally probable outcomes: expected return ± swing. Risky portfolio:', T`${F(b.value, 2)}\cdot\frac{\max(0,\,${P(m.value + r.value, 1)}) + \max(0,\,${P(m.value - r.value, 1)})}{2} = ${P(B(r.value), 2)}`],
        ['Calm portfolio:', T`${F(b.value, 2)}\cdot\frac{\max(0,\,${P(m.value + c.value, 1)}) + \max(0,\,${P(m.value - c.value, 1)})}{2} = ${P(B(c.value), 2)}`],
        ['If the manager also shared the loss, both would bring the same. So pay has to be long-term, with own money in the fund.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa3eth/amc', level: 'III',
    kicker: 'CFA Level III · Ethical and Professional Standards',
    title: 'Asset Manager Code of Professional Conduct',
    lead: 'The Standards bind people. But a good person in a badly organised firm still harms clients: with a slow allocation, a valuation nobody checks, a bonus that rewards risk. The Asset Manager Code therefore binds the firm itself, in six components.',
    story: [
      ['am-six', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M36 26 H84 M36 38 H84" stroke="var(--hero-accent)" stroke-width="5"/>', 'Purpose', 'Six principles, six components'],
      ['am-inv', '<circle cx="28" cy="20" r="8" fill="currentColor"/><path d="M14 52 C14 34 42 34 42 52" stroke="currentColor" stroke-width="4" fill="none"/><path d="M52 32 H100 M88 20 L102 32 L88 44" stroke="var(--hero-accent)" stroke-width="5" fill="none"/>', 'Client and trading', 'Loyalty, process, allocation'],
      ['am-risk', '<rect x="16" y="34" width="20" height="20" fill="currentColor"/><rect x="50" y="22" width="20" height="32" fill="currentColor"/><rect x="84" y="10" width="20" height="44" fill="var(--hero-accent)"/>', 'Risk and valuation', 'Compliance, independent control'],
      ['am-disc', '<rect x="28" y="8" width="64" height="48" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M40 20 H80 M40 32 H80 M40 44 H62" stroke="var(--hero-accent)" stroke-width="4"/>', 'Disclosures', 'Plain, complete, in time'],
    ],
    secs: [
      ['am-theory', 'Theory', 'Theory: why does the firm need its own code?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Asset Manager Code</b><p>Voluntary, global ethical code for investment firms.</p></div>
<div><b>Client</b><p>Person or entity to whom the firm provides asset management, also fund investors.</p></div>
<div><b>Policies and procedures</b><p>Written rules of the firm, and how they are followed.</p></div>
<div><b>Compliance officer</b><p>Independent, competent, with real powers.</p></div>
<div><b>Soft dollars</b><p>Services paid for by client commissions.</p></div>
<div><b>Best execution</b><p>The best total result of a trade for the client.</p></div>
<div><b>Block trade</b><p>Orders of several accounts together, at one price.</p></div>
<div><b>Fair value</b><p>Market price, or a careful estimate if there is none.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 2003 the New York attorney general <b>Eliot Spitzer</b> showed that several large American mutual fund firms had allowed favoured hedge funds to trade at the previous price after the close, at the expense of small savers. Not one bad analyst was at fault, but the business practice of whole firms. The Asset Manager Code was published in <b>2005</b>, and now hundreds of firms claim compliance. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The Code tells <b>what</b> has to be achieved; the firm works out <b>how</b>, according to its size and clients. A one-person firm and a global one follow the same six principles with different procedures.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Adoption is voluntary, but complete.</b> Whoever claims compliance must meet every requirement.</p>
<p><b>2. Law has priority.</b> If it is stricter, or in conflict, the law is followed.</p>
<p><b>3. Self-declaration.</b> The firm notifies the CFA Institute, which does not check it.</p>
<p><b>4. Rules are followed.</b> A handbook in a drawer is not compliance.</p>
</div>`],
      ['am-six', 'Purpose', 'Purpose, principles, components', T`
<div class="compare">
<div class="card"><h4>Six general principles</h4><p>Act ethically and professionally at all times · for the benefit of clients · with independence and objectivity · with skill, competence and diligence · communicate accurately and regularly · uphold the rules of capital markets.</p></div>
<div class="card"><h4>Six components</h4><p>A: loyalty to clients · B: investment process and actions · C: trading · D: risk management, compliance and support · E: performance and valuation · F: disclosures.</p></div>
</div>
<viz six>
<p><b>What does the firm gain?</b> Trust of clients, an answer to the first page of institutional questionnaires, better internal processes, fewer violations. <b>How does it claim?</b> “[Name] claims compliance with the CFA Institute Asset Manager Code of Professional Conduct. This claim has not been verified by CFA Institute.”</p>`],
      ['am-inv', 'Client and trading', 'Loyalty, investment process, trading', T`
<table class="t"><tr><th>Component</th><th>Requirement</th><th>Recommended procedure</th></tr>
<tr><td rowspan="3">A: loyalty</td><td>client before the firm’s interest</td><td>pay aligned with clients, no reward for excessive risk</td></tr>
<tr><td>confidentiality</td><td>privacy policy, anti-money-laundering rules</td></tr>
<tr><td>refuse gifts and business that impair independence</td><td>limit, record, no cash gifts</td></tr>
<tr><td rowspan="5">B: process</td><td>reasonable care and judgment</td><td>–</td></tr>
<tr><td>no manipulation of price or volume</td><td>–</td></tr>
<tr><td>fair treatment</td><td>service levels are disclosed, open to all</td></tr>
<tr><td>reasonable basis</td><td>own examination of outside research; understand complex products</td></tr>
<tr><td>manage as promised; know the client</td><td>written policy statement, yearly review; report of deviations</td></tr></table>
<viz comp>
<table class="t"><tr><th>C: trading</th><th>Recommended procedure</th></tr>
<tr><td>no trading on inside information</td><td>firewalls; test for materiality; also applies to information about own holdings and pending orders</td></tr>
<tr><td>client before own trades</td><td>prior approval for issues and private placements, watch list, statements to compliance</td></tr>
<tr><td>commissions only for the direct benefit of clients’ investments</td><td>disclosure, or no soft dollars at all</td></tr>
<tr><td>best execution</td><td>if the client directs brokerage: written warning</td></tr>
<tr><td>fair allocation</td><td>block trades, pro rata, one price; written rules for new issues</td></tr></table>
<viz alloc>`],
      ['am-risk', 'Risk and valuation', 'Risk management, compliance, performance, valuation', T`
<deal org>
<table class="t"><tr><th>D: requirement</th><th>Recommended procedure</th></tr>
<tr><td>Written policies for the Code and law</td><td>tailored to the firm’s size</td></tr>
<tr><td>Compliance officer</td><td>independent of investment and operations; directly to the chief executive or board; every employee signs</td></tr>
<tr><td>Independent confirmation of client information</td><td>audit, custodian’s statements</td></tr>
<tr><td>Records</td><td>at least seven years, if law does not say otherwise</td></tr>
<tr><td>Qualified staff and resources</td><td>may be outsourced, responsibility stays</td></tr>
<tr><td>Business continuity plan</td><td>backup of data, reserve systems, contact with staff, clients and suppliers; tested</td></tr>
<tr><td>Firm-wide risk process</td><td>independent of portfolio managers; stress tests and scenarios</td></tr></table>
<p><b>E: performance and valuation.</b> Results must be fair, accurate, relevant, timely and complete (following GIPS is a good way). Holdings are valued at market price; where there is none, at fair value, by recognised methods. Since fees depend on value, an independent third party should do it.</p>
<viz ok>`],
      ['am-disc', 'Disclosures', 'What has to be told to clients, and how?', T`
<p>Communication should be <b>continuous and timely</b>, truthful, accurate, complete, and <b>understandable</b>: plain language, suitable form. Everything material:</p>
<table class="t"><tr><th>About…</th><th>What?</th></tr>
<tr><td>the firm</td><td>conflicts of interest, disciplinary actions, significant changes of staff or ownership</td></tr>
<tr><td>the process</td><td>strategy, risk factors, lock-up periods, derivatives, leverage</td></tr>
<tr><td>costs</td><td>fees and how they are calculated, gross and net returns, soft dollars and bundled fees with what was received</td></tr>
<tr><td>results</td><td>regularly; recommended: at least quarterly, within 30 days</td></tr>
<tr><td>valuation</td><td>methods, by asset class</td></tr>
<tr><td>voting</td><td>policy, unusual cases, delegated votes; own votes on request</td></tr>
<tr><td>trade allocation</td><td>rules of allocation</td></tr>
<tr><td>audit and risk</td><td>results of audits, risk process, changes in it</td></tr></table>
<viz net>
<viz pol>`],
      ['am-prac', 'In practice', 'How is it done in practice? Adoption in a firm of fourteen people', T`
<ol class="steps">
<li><b>Decision</b><span class="who">partners</span><p>Two pension funds have asked for it in tenders.</p></li>
<li><b>Gap analysis</b><p>54 points; 19 missing or not written.</p></li>
<li><b>Largest gap</b><p>The founder values private loans: an outside valuer from next quarter.</p></li>
<li><b>Compliance</b><span class="who">lawyer, part-time</span><p>Reports to the board, not to the founder.</p></li>
<li><b>Handbook</b><p>30 pages: own trades, gifts, allocation, soft dollars, continuity.</p></li>
<li><b>Training and signature</b><p>Every employee, every year.</p></li>
<li><b>Test</b><p>One day of work from outside the office; two systems did not start.</p></li>
<li><b>Notification and claim</b><p>To the CFA Institute, then on the website, with the exact sentence.</p></li>
</ol>`],
    ],
    deals: {
      org: { w: 740, h: 295, aria: 'Independent controls around the portfolio managers', nodes: { B: { x: 370, y: 45, label: 'Board', kind: 'me', w: 130 }, P: { x: 110, y: 135, label: 'Managers', sub: 'investment', kind: 'mkt', w: 140 }, C: { x: 630, y: 135, label: 'Compliance', sub: 'risk', kind: 'bank', w: 140 }, V: { x: 370, y: 230, label: 'Third party', sub: 'custody, valuation', kind: 'bank', w: 160 } }, edges: [{ from: 'P', to: 'B', label: 'results', color: 'c1' }, { from: 'C', to: 'B', label: 'direct reports', color: 'c3' }, { from: 'C', to: 'P', label: 'limits, checks', color: 'c2' }, { from: 'V', to: 'C', label: 'statements', color: 'c4' }], caption: 'Those who take risk do not measure it, do not value it, and do not supervise those who do.' },
    },
    viz: { six: vizSix, ok: vizOk, alloc: vizAlloc, net: vizNet, pol: vizPol, comp: vizComp },
    qa: [
      ['How does the Asset Manager Code differ from the Standards of Professional Conduct?', 'The Standards bind individual members and candidates, the Code binds firms that adopt it. In content they overlap, but the Code adds organisational duties: compliance officer, risk process, continuity plan, independent confirmation, detailed disclosures. It is voluntary, but whoever claims compliance must meet all of it.', ['firm versus individual', 'organisational duties', 'voluntary but complete']],
      ['Why must the compliance officer be independent?', 'Because they check those who bring in the money. If they report to the head of investments, their pay and position depend on them, so problems stay hidden. A direct line to the chief executive or board, enough resources and access to all trades make the task possible.', ['checks the earners', 'direct line', 'access and resources']],
      ['How should trades be allocated among clients?', 'By written rules known in advance: orders of suitable accounts together, at one average price, partial fills pro rata. New issues and private placements need separate rules. Clients have to know the policy. It is forbidden to decide after the price movement who gets the good trades.', ['written, in advance', 'block, pro rata, one price', 'no decision afterwards']],
      ['What does the Code say about suitability for funds and for single clients?', 'For a single client the firm must know the goals and constraints, fix them in writing and act accordingly. For a fund with a given strategy the investor judges suitability, therefore the firm must describe it understandably and manage it as described. Deviations need the client’s consent, and changes a chance to leave.', ['single client: policy statement', 'fund: description and adherence', 'change: chance to leave']],
      ['Why is it a question of ethics who values illiquid assets?', 'Because fees and results depend on value, and nobody contradicts an untraded price. A manager valuing own positions can raise the fee, or hide a loss, even unintentionally. An independent party, a written method and its disclosure protect both client and firm.', ['fee depends on value', 'no market price', 'independent, written, disclosed']],
    ],
    probs: [
      ['Determine consistency and justify (6 points)', 'Firm Larkspur claims compliance. (a) Compliance is led by the operations director. (b) Records are kept for five years, as local law prescribes. (c) For the newest fund it is not checked if it suits each investor, but its strategy is described in detail.', [
        ['(a)', 'Not consistent: the officer must be independent of investment and operations.'],
        ['(b)', 'Consistent: the legal rule applies; seven years is a recommendation where there is none.'],
        ['(c)', 'Consistent: for a fund with a given strategy disclosure lets the investor decide.']]],
      ['Recommend procedures (4 points)', 'A manager shares the good trades of the day among the accounts in the evening. The accounts of two friends are always among the winners. Recommend two procedures.', [
        ['1', 'Accounts and amounts have to be recorded before the order; with a partial fill pro rata, at the average price.'],
        ['2', 'Compliance compares the results of similar accounts every month, and examines outliers.']]],
      ['Calculate the allocation (3 points)', 'Order: X 60,000, Y 30,000, Z 10,000. Filled: 25,000 at 12.00 and 15,000 at 12.40. What does each get, at what price?', [
        ['Average price', T`$$\frac{25\cdot 12.00 + 15\cdot 12.40}{40} = 12.15$$`],
        ['Ratio', T`$$40/100 = 40\%$$`],
        ['Allocation', 'X 24,000, Y 12,000, Z 4,000 shares, each at 12.15.']]],
      ['Correct the disclosure (4 points)', '“Our fees are in line with the market. Net return on request. In some cases brokers provide us with additional services.”', [
        ['Fees', 'Rate, basis and method of calculation have to be given, in plain words.'],
        ['Return', 'Both gross and net returns.'],
        ['Services', 'What the firm receives for client commissions, and how the client benefits.']]],
      ['Identify the component (3 points)', '(a) An accepted dinner of 700 euros from a broker. (b) No plan for a power cut. (c) Yearly report arrives in August.', [
        ['(a)', 'Loyalty to clients.'],
        ['(b)', 'Risk management, compliance and support.'],
        ['(c)', 'Disclosures: timely communication.']]],
    ],
    vignette: '<p><b>Case.</b> Hesper Capital manages 2.4 billion for pension funds and wealthy families. Its chief executive, Lucasta Bremmer, wants to claim compliance with the Asset Manager Code, and commissions a consultant.</p><p>The consultant finds: the compliance officer is Bremmer’s deputy in investments. Employees may trade freely, but send a list at year-end. Private loans (12% of assets) are valued by the credit team; the method is not described anywhere. Research paid by client commissions is used for clients, and is disclosed, as is a coffee supplier paid in the same way.</p><p>Orders are grouped in the morning, partial fills are allocated pro rata. In the family accounts there is a written policy statement; the average age of the documents is six years. The income fund began to sell options in March; investors read about it in the September report. Quarterly results are sent out after 25 days. There is a continuity plan, tested in May. Bremmer proposes for the website: “Compliant with the Asset Manager Code, except for private loans”.</p>',
    mcq: [
      ['The position of the compliance officer:', ['violates the Code: not independent', 'is correct, since a senior person', 'is correct if clients know about it'], 0, 'The compliance officer must be independent of investment and operations and report directly to the chief executive or the board.'],
      ['The practice on employees’ trades should be changed first by:', ['prior approval and regular statements', 'a shorter list', 'bonus for reporting'], 0, 'After the fact it prevents nothing.'],
      ['Valuation of private loans:', ['needs an independent valuer and a described method', 'is right, as the team knows them best', 'should be done at purchase price'], 0, 'Whoever holds the assets has an interest in high values. The Code requires fair, accepted valuation methods, disclosed to clients.'],
      ['The coffee supplier paid from client commissions:', ['is not consistent, even if disclosed', 'is consistent because disclosed', 'is consistent if below 1%'], 0, 'No direct benefit to clients’ investments.'],
      ['Research paid from client commissions:', ['is consistent', 'is forbidden', 'needs consent of the authority'], 0, 'The Code permits soft commissions for research that benefits clients, if disclosed. The coffee supplier, on the other hand, is not research.'],
      ['The allocation of trades:', ['is consistent', 'violates fair treatment', 'violates best execution'], 0, 'Pro rata allocation of grouped orders treats clients fairly. No account is given preference.'],
      ['Policy statements of family accounts:', ['have to be reviewed at least yearly', 'are fine if signed', 'are not necessary'], 0, 'Objectives and constraints change. The Code recommends at least an annual review; documents six years old show that this is missing.'],
      ['Options in the income fund:', ['should have been communicated in advance, with a chance to leave', 'were reported in time', 'are only a matter of risk management'], 0, 'A change of strategy increases risk. Clients should be able to decide before it takes effect whether they want to remain.'],
      ['Sending out quarterly results after 25 days:', ['meets the recommendation', 'is too late', 'is not sufficient, since monthly is required'], 0, 'Within 30 days.'],
      ['The proposed website sentence:', ['is not allowed: no partial compliance', 'is correct, as it is honest', 'is correct with the approval of the CFA Institute'], 0, 'Compliance can only be claimed as a whole. An exception contradicts the claim, however openly it is mentioned.'],
      ['Who verifies the claim of compliance?', ['nobody has to; the firm declares it, and says it was not verified', 'the CFA Institute', 'the state authority'], 0, 'The Code is voluntary, and the firm is responsible for its own claim. The prescribed wording states that CFA Institute has not verified it.'],
      ['Which is the clearest benefit of adoption for Hesper?', ['trust and an advantage in tenders', 'higher returns', 'exemption from local law'], 0, 'Many institutional investors ask for it. The Code promises neither returns nor exemption from the law.'],
    ],
    sum: {
      formTitle: 'The six components', formHead: ['Component', 'Most important requirement', 'Typical gap'],
      formulas: [['A: loyalty', 'client first, confidentiality, no gifts', 'bonus for risk'], ['B: process', 'care, fairness, basis, mandate', 'silent style change'], ['C: trading', 'clients first, best execution, allocation', 'decision in the evening'], ['D: risk, compliance', 'independent officer, plan, records', 'reports to investments'], ['E: valuation', 'fair value, honest performance', 'valued by the manager'], ['F: disclosures', 'plain, complete, timely', 'hidden costs']],
      mistakes: [['The CFA Institute approves the firm.', 'Self-declaration.'], ['Partial compliance is possible.', 'All or nothing.'], ['Disclosure solves everything.', 'Coffee from commissions is still wrong.'], ['Small firms cannot adopt it.', 'Procedures can be tailored, functions outsourced.']],
      terms: [['firewall', 'information barrier between departments'], ['watch list', 'securities employees may trade only with permission'], ['pro rata', 'in proportion to the orders'], ['directed brokerage', 'the client chooses the broker'], ['continuity plan', 'plan for operating after a disaster'], ['bundled fee', 'several services at one price']],
      goals: [['Purpose of the Code and its benefits', '<a href="#am-six">Part 1</a>, T1'], ['Responsibilities under the six components', '<a href="#am-inv">Part 2</a>, <a href="#am-risk">Part 3</a>, T2–T5'], ['Are practices consistent with it?', '<a href="#am-risk">Part 3</a>, P1, P5'], ['Recommended procedures', '<a href="#am-disc">Part 4</a>, P2–P4']],
      note: 'The same in 2026 and in 2027. Previous: <a href="#/cfa3eth/apply">Application of the Code and Standards: Level III</a>. Next, on the chosen pathway: <a href="#/cfa3pm/index">Index-Based Equity Strategies</a>, <a href="#/cfa3mp/structures">Private Investments and Structures</a> or <a href="#/cfa3pw/industry">The Private Wealth Management Industry</a>.',
    },
    terms: [['Soft dollars', 'Services received for client commissions.'], ['GIPS', 'Global standards of performance presentation.'], ['private placements', 'Sale of securities to selected investors.'], ['Fair value', 'Price in an orderly transaction between willing parties.'], ['lock-up periods', 'Time without redemption.'], ['custodian', 'Keeps the assets.'], ['leverage', 'Investing with borrowed money.']],
  });
})();
