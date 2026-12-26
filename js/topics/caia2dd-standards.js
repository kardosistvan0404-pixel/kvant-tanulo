/* CAIA Level II · Due Diligence, Manager Selection · Operational Due Diligence and Standards (new chapter)
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normCdf, normPdf, mean, sdev, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);
  const br = (x, d = 1) => (x < 0 ? `(${P(x, d)})` : P(x, d)), pr = (x, d = 1) => (x < 0 ? `(${F(x, d)})` : F(x, d));

  function vizAlfa(root) {
    const f = frame(root, 'What remains of the alpha?', 'Two funds: one clever with weak controls, one modest with good controls.');
    const a = slider(f.ctr, { label: 'Fund A: alpha', min: 0, max: 0.08, step: 0.0025, value: 0.03, format: p2 }, upd);
    const p = slider(f.ctr, { label: 'Fund A: yearly probability of operational failure', min: 0, max: 0.06, step: 0.002, value: 0.02, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Fund B: alpha', min: 0, max: 0.08, step: 0.0025, value: 0.0175, format: p2 }, upd);
    const q = slider(f.ctr, { label: 'Fund B: yearly probability', min: 0, max: 0.06, step: 0.002, value: 0.002, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss in the event of failure', min: 0.2, max: 1, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const A = a.value - p.value * l.value, B = b.value - q.value * l.value, X = linspace(0, 15, 60), S = (x, t) => 1 - (1 - x) ** t;
      draw(f.plot, { height: 190, x: { domain: [0, 15], label: 'Years', format: n0 }, y: { domain: [0, Math.max(0.05, S(p.value, 15), S(q.value, 15)) * 1.1], label: 'Probability of failure so far', format: p0 }, legend: [{ label: 'fund A', color: C2 }, { label: 'fund B', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, S(p.value, t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, S(q.value, t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>Alpha after expected failures: A <b>${h2(A)}</b>, B <b>${h2(B)}</b></span><span>Failure of A within ten years: <b>${p1(S(p.value, 10))}</b></span><span>A pays only with a failure probability below <b>${p2(Math.max(0, (a.value - B) / l.value))}</b></span>`;
      explain(f.calc, [
        ['Fund A:', T`${P(a.value, 2)} - ${P(p.value, 1)}\cdot ${P(l.value, 0)} = ${P(A, 2)}`],
        ['Fund B:', T`${P(b.value, 2)} - ${P(q.value, 1)}\cdot ${P(l.value, 0)} = ${P(B, 2)}`],
        ['Ten years with A:', T`1 - (1 - ${F(p.value, 3)})^{10} = ${P(S(p.value, 10), 1)}`],
        ['The calculation is only a thinking aid, since nobody knows these probabilities to a tenth of a percent. But it shows the order of magnitude: one percentage point more risk of failure costs about as much alpha as a very good manager earns in extra return.', null],
      ]);
    }
    upd();
  }

  function vizSignal(root) {
    const f = frame(root, 'When does a voluntary standard separate good from bad?', 'Both kinds of manager gain investors by joining, but meeting the rules costs them different amounts.');
    const g = slider(f.ctr, { label: 'Advantage of joining (million a year)', min: 0, max: 10, step: 0.5, value: 4, format: n1 }, upd);
    const a = slider(f.ctr, { label: 'Cost for a well-organised manager', min: 0, max: 10, step: 0.5, value: 1, format: n1 }, upd);
    const b = slider(f.ctr, { label: 'Cost for a badly organised one, if really observed', min: 0, max: 20, step: 0.5, value: 7, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Probability that mere pretence is found out', min: 0, max: 1, step: 0.05, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Damage when found out', min: 0, max: 40, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const G = g.value - a.value, H = g.value - b.value, L = g.value * (1 - c.value) - c.value * d.value, bad = Math.max(0, H, L), how = bad === 0 ? 'stays away' : L >= H ? 'joins and pretends' : 'joins and improves';
      f.plot.innerHTML = table(['Manager', 'Advantage of really joining', 'Advantage of pretending', 'Decision'], [['Well organised', s1(G), '', G > 0 ? 'joins' : 'stays away'], ['Badly organised', s1(H), s1(L), how]], [1]);
      f.out.innerHTML = `<span>${G > 0 && bad === 0 ? '<b>The signal separates</b>: whoever has joined is good' : G > 0 && how === 'joins and pretends' ? '<b>The signal is worthless</b>: everybody joins, nobody checks' : G > 0 ? 'Everybody really meets the standard' : 'Nobody has a reason to join'}</span>`;
      explain(f.calc, [
        ['Real observance by the badly organised manager:', T`${F(g.value, 1)} - ${F(b.value, 1)} = ${F(H, 1)}`],
        ['Pretence:', T`${F(1 - c.value, 2)}\cdot ${F(g.value, 1)} - ${F(c.value, 2)}\cdot ${d.value} = ${F(L, 1)}`],
        ['A voluntary standard works if observing it is much cheaper for the good than for the bad, and if pretence is found out often enough. The investor’s own examination is part of the signal: whoever only asks “Have you signed?” destroys its value.', null],
      ]);
    }
    upd();
  }

  const vizArea = root => caseLab(root, 'Which area of the standards?', 'Assign the finding.', [
    ['The investor learns only from the press that the fund has a new, more expensive counterparty.', 0, '', 'Important business partners are to be disclosed.'],
    ['Prices for illiquid loans come from the desk that trades them.', 1, '', 'Valuation is to be separated from trading.'],
    ['The head of risk reports to the portfolio manager and receives a bonus from the profits of the trades.', 2, '', 'Monitoring must be independent.'],
    ['The board of the fund consists of the manager’s three partners.', 3, '', ''],
    ['The letters show the performance fee, but not the basis on which it is calculated.', 0, '', ''],
    ['Nobody has ever calculated how fast the portfolio could be sold compared with the redemption terms.', 2, '', 'Liquidity risk.'],
  ], ['Disclosure', 'Valuation', 'Risk management', 'Governance']);

  const vizComply = root => caseLab(root, 'Comply or explain: is the explanation acceptable?', 'The manager departs from a standard and gives a reason.', [
    ['“We have no separate valuation department. All our positions are listed; the administrator obtains prices from two sources and we have no influence.”', 0, '', 'The purpose of the rule is achieved in another way.'],
    ['“An independent valuation is not necessary, because we know our loans best.”', 1, '', 'Knowledge is not the question, but interest.'],
    ['“We do not disclose this, for competitive reasons.” (Asked about the calculation of the fee.)', 1, '', 'A fee formula is not a trade secret.'],
    ['“With four employees we cannot separate risk control; an external firm calculates it daily and reports to the board as well.”', 0, '', 'Proportionate solution with independence.'],
    ['“We are working on it.” (The same sentence as last year.)', 1, '', 'No measure, no date.'],
    ['“We state position data only with a delay of 30 days; the administrator confirms the total amounts to you at any time.”', 0, '', 'Reasonable balance of interests.'],
  ], ['Acceptable', 'Not acceptable']);

  const vizEvid = root => caseLab(root, 'How strong is this evidence?', 'The manager answers in the questionnaire. What do you have in your hand?', [
    ['“We reconcile daily with three parties.”', 0, '', 'A mere statement.'],
    ['The handbook contains a page on reconciliation.', 1, '', 'A document shows intention, not practice.'],
    ['The administrator confirms, contacted directly, the list of open differences of the last twelve months.', 2, '', 'Independent and dated.'],
    ['The manager forwards an e-mail from the bank as a PDF.', 1, '', 'The document passed through the manager’s hands.'],
    ['During the visit you follow one of yesterday’s trades, chosen by you, through all systems.', 2, '', 'Own observation, own selection.'],
    ['The manager says on the telephone that the auditor was satisfied.', 0, '', ''],
  ], ['Statement', 'Document', 'Independent confirmation']);

  function vizBayes(root) {
    const f = frame(root, 'What does a red flag prove?', 'From 1000 funds: how many of the conspicuous ones are really bad?');
    const p = slider(f.ctr, { label: 'Share of seriously defective funds', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Flag appears with a defective fund', min: 0.2, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    const e = slider(f.ctr, { label: 'Flag appears with a sound fund', min: 0.01, max: 0.4, step: 0.01, value: 0.08, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Number of independent flags', min: 1, max: 4, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const A = p.value * s.value ** k.value, B = (1 - p.value) * e.value ** k.value, q = A / (A + B), post = j => p.value * s.value ** j / (p.value * s.value ** j + (1 - p.value) * e.value ** j);
      f.plot.innerHTML = bars([0, 1, 2, 3, 4].map(j => ({ label: `${j} flag${j === 1 ? '' : 's'}`, off: 0, w: 100 * post(j), color: j === k.value ? C2 : MUTED, text: p1(post(j)) })));
      f.out.innerHTML = `<span>Defective with flag${k.value > 1 ? 's' : ''}: <b>${n1(1000 * A)}</b> of 1000</span><span>Sound with flag${k.value > 1 ? 's' : ''}: <b>${n1(1000 * B)}</b></span><span>Probability of a serious defect: <b>${p1(q)}</b></span>`;
      explain(f.calc, [
        ['Bayes’ rule:', T`\frac{${F(p.value, 3)}\cdot ${F(s.value, 2)}^{${k.value}}}{${F(p.value, 3)}\cdot ${F(s.value, 2)}^{${k.value}} + ${F(1 - p.value, 3)}\cdot ${F(e.value, 2)}^{${k.value}}} = ${P(q, 1)}`],
        ['One flag is mostly a false alarm and therefore a reason to ask, not to condemn. Several flags from different areas are quite another matter, provided they are truly independent: “late accounts” and “late NAV” may have the same harmless cause.', null],
      ]);
    }
    upd();
  }

  function vizCut(root) {
    const f = frame(root, 'How strict should one be?', 'Sound and defective funds receive scores that overlap. Below the threshold a fund is rejected.');
    const c = slider(f.ctr, { label: 'Threshold (score from 1 to 5)', min: 1.5, max: 4.5, step: 0.1, value: 3, format: n1 }, upd);
    const p = slider(f.ctr, { label: 'Share of defective funds', min: 0.01, max: 0.3, step: 0.01, value: 0.05, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Damage from accepting a defective one (million)', min: 1, max: 60, step: 1, value: 30, format: n0 }, upd);
    const y = slider(f.ctr, { label: 'Damage from rejecting a sound one (million)', min: 0.1, max: 5, step: 0.1, value: 1, format: n1 }, upd);
    function upd() {
      const mg = 3.8, mb = 2.4, s = 0.55, acc = t => 1 - normCdf((t - mb) / s), rej = t => normCdf((t - mg) / s), cost = t => p.value * acc(t) * x.value + (1 - p.value) * rej(t) * y.value, X = linspace(1, 5, 100), t0 = linspace(1.5, 4.5, 300).reduce((u, v) => (cost(v) < cost(u) ? v : u), 1.5);
      draw(f.plot, { height: 200, x: { domain: [1, 5], label: 'Score', format: n1 }, y: { domain: [0, normPdf(0) * 1.1], label: 'Frequency within the group', format: n1 }, legend: [{ label: 'sound funds', color: C1 }, { label: 'defective funds', color: C2 }], series: [{ type: 'line', data: X.map(t => [t, normPdf((t - mg) / s)]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, normPdf((t - mb) / s)]), color: C2, width: 3 }, { type: 'vline', value: c.value, color: C4 }] });
      f.out.innerHTML = `<span>Defective ones accepted: <b>${p1(acc(c.value))}</b></span><span>Sound ones rejected: <b>${p1(rej(c.value))}</b></span><span>Expected damage per examined fund: <b>${n2(cost(c.value))}</b> million</span><span>Best threshold: <b>${n1(t0)}</b></span>`;
      explain(f.calc, [
        ['Expected damage:', T`${F(p.value, 2)}\cdot ${F(acc(c.value), 3)}\cdot ${x.value} + ${F(1 - p.value, 2)}\cdot ${F(rej(c.value), 3)}\cdot ${F(y.value, 1)} = ${F(cost(c.value), 2)}`],
        ['Both errors cannot be avoided at the same time. Since a failure costs far more than a missed opportunity, the threshold is set strictly. Other good funds are available; lost capital is not.', null],
      ]);
    }
    upd();
  }

  function vizAgain(root) {
    const f = frame(root, 'How often should the examination be repeated?', 'Defects arise at random after the first examination and remain undiscovered until the next.');
    const l = slider(f.ctr, { label: 'Yearly probability that a serious defect arises', min: 0.01, max: 0.2, step: 0.01, value: 0.04, format: p0 }, upd);
    const m = slider(f.ctr, { label: 'Months between examinations', min: 3, max: 60, step: 3, value: 12, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Yearly damage from an undiscovered defect (million)', min: 0.5, max: 20, step: 0.5, value: 6, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Cost per examination (thousand)', min: 5, max: 100, step: 5, value: 30, format: n0 }, upd);
    function upd() {
      const D = x => l.value * h.value * x / 24, K = x => c.value / 1000 * 12 / x, tot = x => D(x) + K(x), X = linspace(3, 60, 76), o = Math.min(60, Math.max(3, 12 * Math.sqrt(2 * c.value / 1000 / (l.value * h.value))));
      draw(f.plot, { height: 200, x: { domain: [0, 60], label: 'Months between examinations', format: n0 }, y: { domain: [0, Math.max(tot(3), tot(60)) * 1.08], label: 'Million a year', format: n2 }, legend: [{ label: 'total', color: C1 }, { label: 'damage', color: C2 }, { label: 'examinations', color: MUTED }], series: [{ type: 'line', data: X.map(x => [x, tot(x)]), color: C1, width: 3 }, { type: 'line', data: X.map(x => [x, D(x)]), color: C2, width: 2 }, { type: 'line', data: X.map(x => [x, K(x)]), color: MUTED, width: 2, dash: true }, { type: 'points', data: [[m.value, tot(m.value)]], color: C4, r: 7 }] });
      f.out.innerHTML = `<span>A defect remains undiscovered for <b>${n1(m.value / 2)}</b> months on average</span><span>Yearly cost: <b>${n0(1000 * tot(m.value))}</b> thousand</span><span>Cheapest interval: about <b>${n0(o)}</b> months</span>`;
      explain(f.calc, [
        ['Damage:', T`${F(l.value, 2)}\cdot ${F(h.value, 1)}\cdot\frac{${m.value}}{24} = ${F(D(m.value), 3)}`],
        ['Examinations:', T`\frac{12}{${m.value}}\cdot ${F(c.value / 1000, 3)} = ${F(K(m.value), 3)}`],
        ['Best interval in years:', T`\sqrt{\frac{2K}{\lambda D}} = ${F(Math.sqrt(2 * c.value / 1000 / (l.value * h.value)), 2)}`],
        ['A yearly rhythm is a reasonable rule of thumb. More effective still is the additional examination on an event: whoever learns about the change of auditor on the same day need not wait for the date in the calendar.', null],
      ]);
    }
    upd();
  }

  function vizKeys(root) {
    const f = frame(root, 'Digital assets: how many keys, how many signatures?', 'Whoever has the key owns the coins. n keys exist, m of them are needed for a transfer.');
    const n = slider(f.ctr, { label: 'Existing keys (n)', min: 1, max: 7, step: 1, value: 3, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Required signatures (m)', min: 1, max: 7, step: 1, value: 2, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Probability that a key is lost', min: 0.001, max: 0.1, step: 0.001, value: 0.02, format: p1 }, upd);
    const s = slider(f.ctr, { label: 'Probability that a key is stolen', min: 0.001, max: 0.1, step: 0.001, value: 0.01, format: p1 }, upd);
    function upd() {
      const N = n.value, M = Math.min(m.value, N), ch = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return r; }, tail = (k, q) => { let x = 0; for (let i = k; i <= N; i++) x += ch(N, i) * q ** i * (1 - q) ** (N - i); return x; }, L = tail(N - M + 1, l.value), S = tail(M, s.value), e = x => (x < 0.00001 ? '&lt; 0.001%' : (100 * x).toFixed(3) + '%'), rows = Array.from({ length: N }, (_, i) => { const k = i + 1; return [`${k} of ${N}`, e(tail(N - k + 1, l.value)), e(tail(k, s.value)), e(tail(N - k + 1, l.value) + tail(k, s.value))]; });
      f.plot.innerHTML = table(['Rule', 'Access lost', 'Stolen', 'Together'], rows, [M - 1]);
      f.out.innerHTML = `<span>Rule: <b>${M} of ${N}</b></span><span>Access lost: <b>${e(L)}</b></span><span>Stolen: <b>${e(S)}</b></span>${m.value > N ? '<span>(more signatures than keys is impossible)</span>' : ''}`;
      explain(f.calc, [
        ['Access is lost if so many keys are gone that fewer than m remain:', T`P(\text{at least } ${N - M + 1}\ \text{lost})`],
        ['Theft succeeds with at least m stolen keys:', T`P(\text{at least } ${M}\ \text{stolen})`],
        ['More required signatures help against theft but increase the danger of losing access; the middle is best. The calculation assumes independence. If all keys lie in the same safe or with the same person, three keys are worth no more than one.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia2dd/standards', level: 'C2',
    kicker: 'CAIA Level II · Due Diligence, Manager Selection · New chapter',
    title: 'Operational Due Diligence and Standards',
    lead: 'Nobody can check everything. A common standard says what is at least to be expected, a questionnaire collects the answers, and then comes the hard part: separating words from evidence, weighing findings, and saying no although everyone else is enthusiastic.',
    tex: T`\alpha_{net} = \htmlClass{c-beta}{\alpha} - \htmlClass{c-prem}{p\cdot \ell}`,
    legend: [['c-beta', 'alpha promised'], ['c-prem', 'expected operational loss']],
    story: [
      ['st-std', '<rect x="14" y="10" width="20" height="44" fill="currentColor"/><rect x="40" y="10" width="20" height="44" fill="currentColor" opacity=".7"/><rect x="66" y="10" width="20" height="44" fill="currentColor" opacity=".5"/><rect x="92" y="10" width="16" height="44" fill="var(--hero-accent)"/>', 'The standards', 'Comply or explain'],
      ['st-ddq', '<rect x="24" y="6" width="72" height="52" rx="4" fill="none" stroke="currentColor" stroke-width="4"/><path d="M34 20 L40 26 L50 14 M34 42 L40 48 L50 36" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M58 20 H86 M58 42 H86" stroke="currentColor" stroke-width="4"/>', 'Questionnaire', 'Words and evidence'],
      ['st-weigh', '<path d="M60 8 V56 M24 18 H96" stroke="currentColor" stroke-width="4"/><path d="M12 40 A12 12 0 0 0 36 40 Z" fill="currentColor"/><path d="M84 32 A12 12 0 0 0 108 32 Z" fill="var(--hero-accent)"/><path d="M24 18 V40 M96 18 V32" stroke="currentColor" stroke-width="2"/>', 'Weighing findings', 'How much does a flag prove?'],
      ['st-dec', '<circle cx="60" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><path d="M44 48 L76 16" stroke="var(--hero-accent)" stroke-width="7"/>', 'Decision', 'Veto and repetition'],
    ],
    secs: [
      ['st-theory', '0. Theory', 'Why does operational risk earn nothing?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>IDD and ODD</b><p>Investment due diligence examines the strategy, operational due diligence the organisation behind it.</p></div>
<div><b>Standard</b><p>A generally recognised statement of what good practice requires.</p></div>
<div><b>Signatory</b><p>A manager who has undertaken to observe the standard.</p></div>
<div><b>Comply or explain</b><p>Departures are permitted if they are disclosed and justified.</p></div>
<div><b>DDQ</b><p>Due diligence questionnaire: standardised questions to the manager.</p></div>
<div><b>Red flag</b><p>A conspicuous finding that calls for clarification.</p></div>
<div><b>Veto</b><p>The right to reject a fund alone, whatever others think of it.</p></div>
<div><b>False alarm</b><p>A flag raised by a fund that is in order.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Before the financial crisis the hedge fund industry came under political pressure: too opaque, too powerful. In 2007 a group of large, mainly London-based managers formed a working party that developed voluntary standards; in 2008 the Hedge Fund Standards Board was established to look after them. Later it was renamed <b>Standards Board for Alternative Investments (SBAI)</b>, since the questions are the same for other private strategies. It is supported by managers <b>and</b> by large investors. The standards are revised from time to time. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a risk without a premium</h3>
<p>Market risk is rewarded because it cannot be diversified away: somebody must bear it and wants to be paid. A fraud affects one single fund. Whoever does not invest there has avoided it, and <b>gives up nothing</b>. Someone who accepts operational risk therefore gives the manager an option free of charge.</p>
<viz vizAlfa>
<div class="fgrid"><div class="fcard"><span class="flabel">Alpha after expected failures</span>$$\alpha_{net} = \alpha - p\,\ell$$</div><div class="fcard"><span class="flabel">Failure within T years</span>$$1 - (1-p)^T$$</div></div>
<h3>The fraud triangle</h3>
<deal triangle>
<p>Three things come together in fraud: <b>pressure</b> (poor returns, departing investors), <b>opportunity</b> (nobody checks the values) and <b>justification</b> (“I will make up for it next month”). An investor can influence neither the pressure nor the conscience. The <b>opportunity</b>, however, can be removed. The whole of operational due diligence is about this one corner.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Alternatives exist.</b> Avoiding costs nothing only if there are other funds with comparable returns. Where there are only three managers in a niche, rejection has a price. Then one negotiates improvements rather than lowering the requirements.</p>
<p><b>2. Observing a standard is cheaper for good managers than for bad ones.</b> If this were not so, joining would say nothing about quality.</p>
<p><b>3. Not all defects can offset each other.</b> A weighted average assumes that excellence here makes up for weakness there. For critical controls that is wrong: a house without foundations is not improved by a beautiful roof.</p>
<p><b>4. Documents are genuine until proven otherwise, but only third parties prove it.</b> Most major frauds had flawless papers. This is why every important statement needs a source that does not depend on the manager.</p>
</div>`],
      ['st-std', '1. The standards', 'Comply or explain', T`
<h3>Four areas</h3>
<table class="t"><thead><tr><th>Area</th><th>What is expected in essence</th><th>Why</th></tr></thead><tbody>
<tr><td><b>Disclosure</b></td><td>strategy and its risks, fees and how they are calculated, what influences performance, terms of exit, important business partners</td><td>investors can compare and decide</td></tr>
<tr><td><b>Valuation</b></td><td>function separate from portfolio management, written policy, treatment of assets that are difficult to value, disclosure of their share</td><td>value determines fees, entries and exits</td></tr>
<tr><td><b>Risk management</b></td><td>framework, monitoring independent of trading, liquidity of the portfolio against redemption terms, market and counterparty risk, operational risk and outsourcing</td><td>losses that nobody had expected should not occur</td></tr>
<tr><td><b>Governance</b></td><td>independent supervision of the fund, conflicts of interest, separation of important functions, compliance</td><td>somebody must be able to say no to the manager</td></tr>
</tbody></table>
<viz vizArea>
<h3>Comply or explain</h3>
<p>Alternative funds are too different for rigid rules. A stock-picker with four employees cannot have a valuation department. That is why a signatory may depart from a standard if this is <b>disclosed and justified</b>. The question is then: Is the <b>purpose</b> of the rule achieved in another way?</p>
<viz vizComply>
<h3>What does a signature prove?</h3>
<viz vizSignal>
<table class="t"><thead><tr><th>Benefit</th><th>Limitation</th></tr></thead><tbody>
<tr><td>common basis: the investor need not invent every question</td><td>self-declaration, not a certificate</td></tr>
<tr><td>pressure on the entire industry to improve</td><td>nobody checks every explanation</td></tr>
<tr><td>departures become visible</td><td>minimum, not best practice for every strategy</td></tr>
<tr><td>flexible for different sizes</td><td>an explanation may be polite but empty</td></tr>
</tbody></table>
<p>Compare this with the performance standards GIPS (<a href="#/cfa1eth/gips">there</a>), which rely on the same idea: voluntary, but binding once claimed, and with optional verification by third parties. Other sources of good practice are the questionnaires of AIMA, the principles of the ILPA for private equity, and the IPEV valuation guidelines.</p>`],
      ['st-ddq', '2. Questionnaire', 'From words to evidence', T`
<h3>The questionnaire: a beginning</h3>
<p>A standardised questionnaire saves both sides time and makes answers comparable. But it is written by the marketing or legal department, not by the bookkeeper. Good examiners read it in three ways:</p>
<ul>
<li><b>What is missing?</b> “Not applicable” often marks the interesting place.</li>
<li><b>What has changed?</b> Compare with last year’s version, word by word.</li>
<li><b>What contradicts something else?</b> “Daily reconciliation” with two back office employees and 4,000 trades a day?</li>
</ul>
<h3>Three levels of evidence</h3>
<viz vizEvid>
<deal evid>
<p>The rule is: the greater the damage if an answer were wrong, the higher the level required. For office hours a statement suffices. For the existence of assets nothing but <b>direct confirmation</b> by custodian and bank will do.</p>
<h3>Which area at which level?</h3>
<table class="t"><thead><tr><th>Area</th><th>Question</th><th>Evidence that counts</th></tr></thead><tbody>
<tr><td>Assets</td><td>Do they exist, who holds them?</td><td>custodian, bank, contacted directly</td></tr>
<tr><td>Valuation</td><td>Who sets prices of illiquid items?</td><td>minutes, price sources, comparison with the administrator</td></tr>
<tr><td>Cash</td><td>Who can transfer money?</td><td>list of authorised persons from the bank</td></tr>
<tr><td>Audit</td><td>Who audits, what did they say?</td><td>accounts received from the auditor</td></tr>
<tr><td>People</td><td>Is the biography correct?</td><td>register, university, former employers</td></tr>
<tr><td>Technology</td><td>Does the backup work?</td><td>report of the last test</td></tr>
<tr><td>Compliance</td><td>Were there incidents?</td><td>correspondence with the authority, on site</td></tr>
</tbody></table>
<h3>Digital assets: additional questions</h3>
<p>With tokens there is no custodian bank by nature: whoever knows the private key can dispose of them, finally and irrevocably. Therefore one also examines:</p>
<ul>
<li><b>Custody and keys</b>: who holds them, how many signatures are needed, what happens after a loss, is there insurance?</li>
<li><b>Exchanges and counterparties</b>: how much lies on trading platforms, and for how long?</li>
<li><b>Agreement</b> between the blockchain and one’s own books.</li>
<li><b>Pricing</b> of rarely traded tokens, locked tokens at a discount.</li>
<li><b>Technology and rights</b>: white paper, audited smart contracts, licences.</li>
</ul>
<viz vizKeys>`],
      ['st-weigh', '3. Weighing findings', 'How much does a flag prove?', T`
<h3>One flag is a question</h3>
<viz vizBayes>
<div class="fgrid"><div class="fcard"><span class="flabel">Defect given a flag</span>$$\frac{p\,s}{p\,s + (1-p)\,e}$$</div><div class="fcard"><span class="flabel">After k independent flags</span>$$\frac{p\,s^k}{p\,s^k + (1-p)\,e^k}$$</div></div>
<p>So a flag is first followed up: ask, wait for the answer, check the answer with a third party. The reaction of the manager is itself a finding. Annoyance at a justified question weighs more heavily than many a missing document.</p>
<h3>Critical, important, desirable</h3>
<table class="t"><thead><tr><th>Class</th><th>Examples</th><th>Consequence</th></tr></thead><tbody>
<tr><td><b>Critical</b></td><td>no independent custody; self-valuation of illiquid assets; one person can move money; false statement about the biography</td><td>rejection, whatever the rest looks like</td></tr>
<tr><td><b>Important</b></td><td>reconciliation only with one party; emergency plan untested; missing key person clause</td><td>condition with a date, smaller amount</td></tr>
<tr><td><b>Desirable</b></td><td>handbook out of date; no deputy for the head of compliance</td><td>recommendation, look again next year</td></tr>
</tbody></table>
<p>A <b>score with weights</b> is useful for ranking and for following a fund over time. It must not hide a critical defect: scores of 4, 5, 4 and 1 give an average of 3.5, a respectable number. The 1 is for custody. The decision is no.</p>
<h3>Strictness has a price</h3>
<viz vizCut>`],
      ['st-dec', '4. Decision', 'Veto, conditions, repetition', T`
<h3>Who decides?</h3>
<deal veto>
<p>In many institutions a fund must pass <b>two independent gates</b>. The investment team cannot overrule the operational one, and the latter cannot recommend a fund because of its returns. Independence requires:</p>
<ul><li>a separate reporting line,</li><li>pay that does not depend on the number of investments,</li><li>a written vote, so that nobody can say afterwards that they had warned.</li></ul>
<h3>Three possible results</h3>
<table class="t"><thead><tr><th>Result</th><th>Meaning</th></tr></thead><tbody>
<tr><td><b>Approve</b></td><td>no critical defect, important ones remedied</td></tr>
<tr><td><b>Approve with conditions</b></td><td>concrete measure, responsible person, date, consequence if it is missed. Best before the first payment, since the influence disappears afterwards</td></tr>
<tr><td><b>Reject</b></td><td>with an explanation to the fund, so that it can improve and return</td></tr>
</tbody></table>
<h3>How is the work organised?</h3>
<p>Dedicated, shared, modular or hybrid: the models are explained in <a href="#/caia2dd/operations">chapter 34</a>. The decisive point is always the same: does the person who says no have to fear anything?</p>
<h3>Once is not enough</h3>
<viz vizAgain>
<div class="fgrid"><div class="fcard"><span class="flabel">Cheapest interval (years)</span>$$\sqrt{\frac{2K}{\lambda D}}$$</div></div>
<p>Events that trigger a new examination at once: change of administrator, auditor or custodian; departure of finance or compliance chiefs; late accounts; strong growth or large outflows; a new strategy; proceedings by an authority.</p>
<h3>And if a defect comes to light afterwards?</h3>
<p>First obtain facts, then exercise rights: demand information, vote on the advisory committee, stop further payments if the contract allows it, give notice in time, sell the interest. It helps enormously if the <a href="#/caia2dd/terms">terms</a> were negotiated with this day in mind.</p>`],
      ['st-prac', 'In practice', 'From the first list to the vote', T`
<ol class="steps">
<li><b>Documents</b><span class="who">analyst, week 1</span><p>Prospectus, partnership agreement, audited accounts, manuals, completed standard questionnaire. Which standards has the manager signed, and which departures are explained?</p></li>
<li><b>Service providers, directly</b><span class="who">week 2</span><p>Own search for the telephone number, own e-mail. A confirmation handed over by the manager is not one.</p></li>
<li><b>Visit</b><span class="who">two people, one day</span><p>Separate conversations with finance, compliance and IT. Do the answers agree?</p></li>
<li><b>Follow one trade</b><span class="who">on the screen</span><p>From decision to settlement, selected by the examiner.</p></li>
<li><b>Follow one payment</b><span class="who">finance</span><p>Who initiates it, who approves it, who releases it at the bank? How is a changed account number confirmed?</p></li>
<li><b>Background checks</b><span class="who">external firm</span><p>For everyone who controls risk or cash, not only for owners.</p></li>
<li><b>Written opinion</b><span class="who">ODD team</span><p>Classify findings as critical, important, desirable. Then: approve, approve with conditions, reject.</p></li>
<li><b>Review</b><span class="who">yearly and on events</span><p>Conditions met? Questionnaire compared with last year? What did the last crisis teach us?</p></li>
</ol>`],
    ],
    deals: {
      triangle: { w: 740, h: 270, aria: 'Fraud triangle', nodes: { P: { x: 370, y: 65, label: 'Pressure', sub: 'poor returns, outflows', kind: 'mkt', w: 180 }, O: { x: 130, y: 205, label: 'Opportunity', sub: 'nobody checks', kind: 'me', w: 160 }, J: { x: 610, y: 205, label: 'Justification', sub: '“only this once”', kind: 'mkt', w: 160 } }, edges: [{ from: 'P', to: 'O', color: 'muted', both: true }, { from: 'P', to: 'J', color: 'muted', both: true }, { from: 'O', to: 'J', label: 'only this corner can be closed from outside', color: 'c2', both: true }], caption: 'If one corner is missing, fraud becomes much less likely. Separation of duties and independent valuation close the one on the left.' },
      evid: { w: 740, h: 170, aria: 'Three levels of evidence', nodes: { A: { x: 110, y: 70, label: 'Statement', sub: 'questionnaire', kind: 'mkt', w: 150 }, B: { x: 370, y: 70, label: 'Document', sub: 'manual, minutes', kind: 'bank', w: 150 }, C: { x: 630, y: 70, label: 'Confirmation', sub: 'third party, visit', kind: 'me', w: 150 } }, edges: [{ from: 'A', to: 'B', label: 'show me', color: 'c1' }, { from: 'B', to: 'C', label: 'prove it', color: 'c2' }], caption: 'The further to the right, the less the evidence depends on the manager.' },
      veto: { w: 740, h: 270, aria: 'Two independent gates', nodes: { F: { x: 90, y: 135, label: 'Fund', kind: 'mkt', w: 110 }, I: { x: 350, y: 65, label: 'Investment team', sub: 'strategy, returns', kind: 'me', w: 170 }, O: { x: 350, y: 205, label: 'Operational team', sub: 'processes, people', kind: 'bank', w: 170 }, C: { x: 640, y: 135, label: 'Committee', sub: 'needs both', kind: 'me', w: 140 } }, edges: [{ from: 'F', to: 'I', label: 'IDD', color: 'c1' }, { from: 'F', to: 'O', label: 'ODD', color: 'c1' }, { from: 'I', to: 'C', label: 'yes / no', color: 'c1' }, { from: 'O', to: 'C', label: 'veto', color: 'c2' }], caption: 'Two yes votes are needed, one no is enough.' },
    },
    viz: { vizAlfa, vizArea, vizComply, vizSignal, vizEvid, vizKeys, vizBayes, vizCut, vizAgain },
    qa: [
      ['The investment team is enthusiastic about a fund; the operational team rejects it because the manager values illiquid positions itself. What should the committee do?', 'It should respect the veto. Self-valuation affects fees and performance, so the investment team’s arguments rest on unreliable numbers too. Operational risk bears no premium and is not compensated by expected return. The committee may name conditions for a new examination: independent administrator, written valuation policy, regular external prices.', ['veto', 'unreliable numbers', 'conditions']],
      ['Explain “comply or explain”, including its strength and its weakness.', 'Signatories observe the standards or disclose and justify departures. The strength is flexibility: different strategies and sizes can achieve the purpose in different ways, and departures become visible. The weakness is self-declaration: nobody certifies observance, and whether an explanation is acceptable must be judged by the investor.', ['disclose and justify', 'flexible', 'self-declaration']],
      ['Why is there no risk premium for operational risk, and what follows from this?', 'It is specific to one fund and can be avoided by not investing, without giving up any return; an equilibrium therefore pays nothing for it. It follows that defects may not be weighed against alpha, that critical defects lead to rejection, and that effort for the examination is worthwhile even though it brings no visible return.', ['avoidable', 'no trade-off', 'veto']],
      ['How does operational due diligence differ for a fund with digital assets?', 'The focus is on custody: who holds the keys, how many approvals are required, what happens on loss, and is there insurance. In addition: counterparty risk of trading platforms, agreement between blockchain and books, prices for illiquid or locked tokens, examination of smart contracts, and licences. Transfers are irrevocable, so prevention matters more than correction.', ['keys', 'platforms', 'pricing, rights']],
      ['Why is a weighted score not sufficient for the decision?', 'It assumes that strengths compensate for weaknesses. In the case of critical controls, such as independent custody, that is not true. A fund can achieve a good average and still offer the opportunity for fraud. Hence minimum requirements per area are added; the score serves comparison, ranking and observation over time.', ['compensation', 'critical controls', 'minimum']],
    ],
    probs: [
      ['What is the alpha worth? (4 points)', 'Fund A: alpha 3%, yearly probability of an operational failure 2%. Fund B: alpha 1.8%, probability 0.2%. A failure costs 80%. Net alpha of both? Probability of a failure of A within ten years?', [
        ['A', T`$$3.0 - 0.02\cdot 80 = 1.40\%$$`],
        ['B', T`$$1.8 - 0.002\cdot 80 = 1.64\%$$`],
        ['Ten years', T`$$1 - 0.98^{10} = 18.3\%$$`],
        ['Interpretation', 'The modest fund is better even before considering the dispersion.']]],
      ['Return on the examination (3 points)', 'Investment of 50 million, examination 100,000. It lowers the yearly probability of failure from 1.0% to 0.4%; loss 80%. Yearly benefit? After what time is the cost recovered?', [
        ['Benefit', T`$$0.006\cdot 0.8\cdot 50 = 0.24\ \text{million}$$`],
        ['Recovered after', T`$$0.10/0.24 = 0.42\ \text{years, about 5 months}$$`]]],
      ['Red flags (5 points)', '2% of all funds have a serious defect. A certain flag appears with 75% of them and with 8% of sound funds. Probability of a defect after one flag, and after two independent ones of this kind?', [
        ['One flag', T`$$\frac{0.02\cdot 0.75}{0.02\cdot 0.75 + 0.98\cdot 0.08} = \frac{0.0150}{0.0934} = 16.1\%$$`],
        ['Two flags', T`$$\frac{0.02\cdot 0.5625}{0.02\cdot 0.5625 + 0.98\cdot 0.0064} = \frac{0.01125}{0.01752} = 64.2\%$$`],
        ['Interpretation', 'The first is mostly a false alarm, the second no longer.']]],
      ['Score with minimum (3 points)', 'Valuation 4, compliance 5, technology 4, custody 1 (out of 5, equal weights). Threshold for the average 3.0; at least 2 in every critical area. Decision?', [
        ['Average', T`$$(4 + 5 + 4 + 1)/4 = 3.5 \gt 3.0$$`],
        ['Minimum', 'Custody 1 is below 2.'],
        ['Decision', 'Reject. The average has no say.']]],
      ['Keys (5 points)', 'Two of three keys are needed for a transfer. Each is lost with 2% and stolen with 1% probability, independently. Probability of losing access and of theft? Compare with a single key.', [
        ['Access lost: at least two lost', T`$$3\cdot 0.02^2\cdot 0.98 + 0.02^3 = 0.118\%$$`],
        ['Theft: at least two stolen', T`$$3\cdot 0.01^2\cdot 0.99 + 0.01^3 = 0.030\%$$`],
        ['Single key', T`$$2\%\ \text{and } 1\%$$`],
        ['Interpretation', 'Both dangers fall greatly, as long as the keys are really kept separately.']]],
    ],
    vignette: '<p><b>Case.</b> The Aldergrove University endowment examines two funds. <b>Corvid Digital</b> trades crypto assets, alpha estimated at 6%. It has signed the SBAI standards. Departure on valuation: “Independent valuation is unnecessary as our team knows the tokens best.” Founder Priyanka Sørby alone holds the private key. 30% of assets are locked tokens, carried at the last market price. The questionnaire says “daily reconciliation”; the evidence is a page in the handbook. When asked for the telephone number of the auditor, Sørby replies: “I will forward you his mail.”</p><p><b>Linden Macro</b>: alpha estimated at 2%, all positions listed, independent administrator, custodian confirmed directly. Emergency plan untested for two years. Aldergrove assumes a yearly operational failure probability of 5% for Corvid and 0.3% for Linden, with a loss of 90% each. The scoring: Corvid 3.4 on average with custody at 1, Linden 3.9 with a minimum of 3. The investment team wants Corvid.</p>',
    mcq: [
      ['Net alpha of Corvid after expected operational losses:', ['1.5%', '5.1%', '−1.5%', '4.5%'], 0, '6 − 0.05 · 90.'],
      ['Net alpha of Linden:', ['1.73%', '1.70%', '2.27%', '1.97%'], 0, '2 − 0.003 · 90 = 1.73.'],
      ['The probability that Corvid fails operationally within five years is about:', ['23%', '25%', '5%', '45%'], 0, '1 − 0.95⁵ = 22.6%.'],
      ['Corvid’s signature under the standards proves:', ['that it has undertaken to comply or to explain', 'that it has been certified', 'that its valuation is correct', 'that the SBAI is liable'], 0, 'Membership is a voluntary commitment. Nobody checks from outside whether every standard is observed.'],
      ['The explanation regarding valuation is:', ['not acceptable, since it ignores the conflict of interest', 'acceptable, since knowledge matters', 'acceptable, since it was disclosed', 'not necessary at all'], 0, 'Those who know the tokens best also earn from high prices. This is exactly what independent valuation protects against.'],
      ['The most dangerous defect at Corvid is:', ['a single person holds the only key', 'the handbook is short', 'it trades crypto assets', 'the alpha is estimated'], 0, 'If something happens to the founder, or the key is lost or stolen, the whole fund is gone, irrevocably.'],
      ['The locked tokens should be valued:', ['below the market price of free tokens', 'exactly at the last market price', 'at the issue price', 'above it, because they are scarce'], 0, 'They cannot be sold now.'],
      ['The page in the handbook is evidence of the level:', ['document', 'independent confirmation', 'statement of a third party', 'own observation'], 0, 'The handbook shows what is intended. Whether reconciliation takes place each day would be proved by records or observation.'],
      ['The correct reaction to the forwarded mail:', ['look up the auditor oneself and contact them directly', 'accept it', 'ask for a second mail', 'ask the founder to sign it'], 0, 'A message passed on by the founder may be forged. In the Bayou case even the auditor was invented.'],
      ['Corvid’s average of 3.4 should be:', ['overridden by the minimum requirement for custody', 'compared only with Linden’s', 'raised because of the alpha', 'calculated without custody'], 0, 'A good average cannot balance a fatal weakness. Custody is a condition, not an item to be offset.'],
      ['The untested emergency plan at Linden belongs to the class:', ['important: condition with a date', 'critical: rejection', 'irrelevant', 'fraud'], 0, 'It does not endanger assets at once, but should be remedied. A test by an agreed date is appropriate.'],
      ['The appropriate decision:', ['reject Corvid, approve Linden with a condition', 'approve both', 'approve Corvid with half the amount', 'reject both'], 0, 'Expected return after operational loss: Corvid 6% − 5% · 90% = 1.5%, Linden 2% − 0.3% · 90% = 1.7%. In addition Corvid fails the minimum requirement.'],
    ],
    sum: {
      formulas: [['net alpha', T`$\alpha - p\,\ell$`, 'probability times loss'], ['failure in T years', T`$1-(1-p)^T$`, 'constant probability'], ['defect given flags', T`$\dfrac{p s^k}{p s^k + (1-p)e^k}$`, 'only independent flags'], ['access lost, m of n', T`$P(\ge n-m+1\ \text{lost})$`, ''], ['theft, m of n', T`$P(\ge m\ \text{stolen})$`, '']],
      mistakes: [['Signed = certified.', 'A self-declaration.'], ['Good average = approve.', 'First look at the minimum.'], ['A flag proves fraud.', 'It calls for clarification.'], ['More alpha compensates.', 'No premium for avoidable risk.']],
      terms: [['SBAI', 'Standards Board for Alternative Investments'], ['comply or explain', 'observe or disclose and justify'], ['fraud triangle', 'pressure, opportunity, justification'], ['critical defect', 'leads to rejection on its own'], ['multi-signature', 'several keys required for one transfer'], ['DDQ', 'due diligence questionnaire']],
      goals: [['Alternative Investment Standards', '<a href="#st-std">Part 1</a>, T2'], ['Questionnaire', '<a href="#st-ddq">Part 2</a>, T4, P5'], ['Weighing findings', '<a href="#st-weigh">Part 3</a>, T5, P3–P4'], ['Decision', '<a href="#st-dec">Part 4</a>, T1, T3, P1–P2']],
      note: 'New chapter for the 2026/2027 curriculum, written from public sources and general literature; the official text may differ in emphasis. The current wording of the standards is on the website of the SBAI. Previous: <a href="#/caia2dd/terms">Due Diligence of Terms and Business</a>. Next: <a href="#/caia2vc/factor">Volatility as a Factor Exposure</a>.',
    },
    defs: { al: ['Alpha promised or estimated', ''], an: ['Alpha after expected failures', ''], p: ['Probability of a failure or defect', ''], l: ['Loss in the event of failure', ''], T: ['Number of years', ''], s: ['Flag with a defective fund', 'probability'], e: ['Flag with a sound fund', 'probability of a false alarm'], k: ['Number of flags', ''], K: ['Cost of one examination', ''], la: ['Rate at which defects arise', 'per year'], D: ['Yearly damage of an undiscovered defect', ''] },
    symbols: [[T`\alpha`, 'al'], [T`\alpha_{net}`, 'an'], ['p', 'p'], [T`\ell`, 'l'], ['T', 'T'], ['s', 's'], ['e', 'e'], ['k', 'k'], ['K', 'K'], [T`\lambda`, 'la'], ['D', 'D']],
    terms: [['private key', 'Secret number that gives control over digital assets.'], ['smart contracts', 'Programs on a blockchain that execute agreements automatically.'], ['locked tokens', 'Tokens that may not be sold before a certain date.'], ['white paper', 'Founding document describing a token project.'], ['custodian', 'Institution that holds the assets.'], ['administrator', 'Independent company that keeps the books and calculates the value.'], ['clawback', 'Repayment of excess profit share.']],
  });
})();
