/* CAIA Level I · Hedge Funds · Event-Driven Hedge Funds
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, rng, normal, mean, sdev, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), s1 = sp(n1), s2 = sp(n2);
  const mid = (x, k = 1) => ({ off: x < 0 ? Math.max(0, 50 + x * k) : 50, w: Math.min(50, Math.abs(x) * k) });

  function vizProb(root) {
    const f = frame(root, 'What probability does the market see?', 'Cash offer: 60 per share. If the deal fails, the price returns to its fundamental value.');
    const p = slider(f.ctr, { label: 'Price of the target now', min: 42, max: 63, step: 0.25, value: 56, format: n2 }, upd);
    const d = slider(f.ctr, { label: 'Price if the deal fails', min: 30, max: 41, step: 0.5, value: 40, format: n1 }, upd);
    const m = slider(f.ctr, { label: 'Months until closing', min: 1, max: 18, step: 1, value: 6, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Our own estimate of success', min: 0.3, max: 1, step: 0.01, value: 0.85, format: p0 }, upd);
    const r = slider(f.ctr, { label: 'Riskless rate', min: 0, max: 0.08, step: 0.005, value: 0.04, format: p1 }, upd);
    function upd() {
      const PV = p.value * (1 + r.value * m.value / 12), pi = (PV - d.value) / (60 - d.value), e = q.value * 60 + (1 - q.value) * d.value, R = e / p.value - 1;
      f.plot.innerHTML = bars([['Deal succeeds', 60 - p.value, C3], ['Deal fails', d.value - p.value, C2], ['Expected gain', e - p.value, C1]].map(([t, v, c]) => ({ label: t, ...mid(v, 1.4), color: c, text: s2(v) })));
      f.out.innerHTML = `<span>Implied probability: <b>${pi > 1 ? 'above 100%: a higher bid is expected' : p1(pi)}</b></span><span>Expected return: <b>${h1(R)}</b>, annualised ${h1(R * 12 / m.value)}</span>`;
      explain(f.calc, [
        ['Price now, with interest until closing:', T`${F(p.value, 2)}\cdot\left(1 + ${P(r.value, 1)}\cdot\tfrac{${m.value}}{12}\right) = ${F(PV, 2)}`],
        ['Implied (risk-neutral) probability:', T`\frac{${F(PV, 2)} - ${F(d.value, 1)}}{60 - ${F(d.value, 1)}} = ${P(pi, 1)}`],
        ['By our own estimate:', T`${F(q.value, 2)}\cdot 60 + ${F(1 - q.value, 2)}\cdot ${F(d.value, 1)} = ${F(e, 2)}\ \Rightarrow\ ${P(R, 1)}`],
        [q.value > pi ? 'We are more optimistic than the market: buying the target is worthwhile by our estimate.' : 'We are more pessimistic than the market: stay away, or take the opposite side.', null],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Two option views of the same position', 'Price in case of success and of failure. Bond plus long binary call, or bond plus short binary put: the payoff is the same.');
    const u = slider(f.ctr, { label: 'Price on success', min: 45, max: 90, step: 1, value: 60, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Price on failure', min: 10, max: 44, step: 1, value: 40, format: n0 }, upd);
    const p = slider(f.ctr, { label: 'Position in the interval (price now)', min: 0.05, max: 0.95, step: 0.05, value: 0.8, format: p0 }, upd);
    function upd() {
      const D = u.value - d.value, S = d.value + p.value * D;
      f.plot.innerHTML = table(['', 'Now', 'On success', 'On failure'], [
        ['Shares of the target', n1(S), n0(u.value), n0(d.value)],
        ['<b>Call view:</b> bond', n0(d.value), n0(d.value), n0(d.value)], ['+ long binary call', n1(S - d.value), n0(D), '0'],
        ['<b>Put view:</b> bond', n0(u.value), n0(u.value), n0(u.value)], ['− short binary put', '−' + n1(u.value - S), '0', '−' + n0(D)]]);
      f.out.innerHTML = `<span>Premium of the call: <b>${n1(S - d.value)}</b></span><span>Premium received for the put: <b>${n1(u.value - S)}</b></span>`;
      explain(f.calc, [
        ['Payoff of both options:', T`${u.value} - ${d.value} = ${D}`],
        ['Call view:', T`${d.value} + ${F(S - d.value, 1)} = ${F(S, 1)}`],
        ['Put view:', T`${u.value} - ${F(u.value - S, 1)} = ${F(S, 1)}`],
        ['(Interest is ignored.) The put view shows best that the fund <b>sells insurance</b>: for a premium of ' + n1(u.value - S) + ' it takes over a possible loss of ' + D + '. The call view shows that it bets on the event.', null],
      ]);
    }
    upd();
  }

  function vizSwap(root) {
    const f = frame(root, 'Stock-for-stock deal, hedged', 'Acquirer: 50 before the announcement; target: 28. We buy one target share, and sell short as many acquirer shares as we will get in exchange.');
    const x = slider(f.ctr, { label: 'Exchange ratio', min: 0.4, max: 1.2, step: 0.05, value: 0.8, format: n2 }, upd);
    const a = slider(f.ctr, { label: 'Acquirer after the announcement', min: 40, max: 55, step: 0.5, value: 48, format: n1 }, upd);
    const t = slider(f.ctr, { label: 'Target after the announcement', min: 18, max: 60, step: 0.5, value: 36, format: n1 }, upd);
    const z = slider(f.ctr, { label: 'Acquirer’s price at closing', min: 20, max: 80, step: 1, value: 48, format: n0 }, upd);
    function upd() {
      const s = x.value * a.value - t.value, L = 28 - x.value * 50 + s;
      f.plot.innerHTML = table(['Leg', 'Success', 'Failure (old prices)'], [
        ['Target, 1 share', s2(x.value * z.value - t.value), s2(28 - t.value)], [`Acquirer, −${n2(x.value)} share`, s2(x.value * (a.value - z.value)), s2(x.value * (a.value - 50))], ['<b>Total</b>', '<b>' + s2(s) + '</b>', '<b>' + s2(L) + '</b>']], [2]);
      f.out.innerHTML = `<span>Spread: <b>${n2(s)}</b> = ${h1(s / t.value)}</span><span>Failure probability at break-even: <b>${s > 0 && L < 0 ? p0(s / (s - L)) : 'not defined'}</b></span>`;
      explain(f.calc, [
        ['Hedge ratio = exchange ratio. Spread:', T`${F(x.value, 2)}\cdot ${F(a.value, 1)} - ${F(t.value, 1)} = ${F(s, 2)}`],
        ['On success the shares received close the short position, whatever the acquirer’s price is:', T`(${F(x.value * z.value, 2)} - ${F(t.value, 1)}) + ${F(x.value, 2)}\cdot(${F(a.value, 1)} - ${z.value}) = ${F(s, 2)}`],
        ['On failure:', T`(28 - ${F(t.value, 1)}) + ${F(x.value, 2)}\cdot(${F(a.value, 1)} - 50) = ${F(L, 2)}`],
        ['Move the acquirer’s closing price: the total does not change. Only the risk of the deal remains.', null],
      ]);
    }
    upd();
  }

  function vizDeals(root) {
    const f = frame(root, 'Portfolio of deals', '40 simultaneous deals with equal weights. In a recession, many fail together.');
    const g = slider(f.ctr, { label: 'Gain on success', min: 0.01, max: 0.12, step: 0.005, value: 0.05, format: p1 }, upd);
    const l = slider(f.ctr, { label: 'Loss on failure', min: 0.05, max: 0.5, step: 0.01, value: 0.3, format: p0 }, upd);
    const a = slider(f.ctr, { label: 'Failures in normal times', min: 0, max: 0.2, step: 0.01, value: 0.06, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Failures in a recession', min: 0, max: 0.6, step: 0.01, value: 0.25, format: p0 }, upd);
    const w = slider(f.ctr, { label: 'Leverage', min: 1, max: 4, step: 0.5, value: 1.5, format: v => n1(v) + '×' }, upd);
    function upd() {
      const r = q => w.value * ((1 - q) * g.value - q * l.value), be = g.value / (g.value + l.value), X = linspace(0, 0.6, 30);
      draw(f.plot, { height: 210, x: { domain: [0, 0.6], label: 'Share of failed deals', format: p0 }, y: { domain: [Math.min(r(0.6), -0.05) * 1.1, Math.max(r(0) * 1.5, 0.05)], label: 'Return of the portfolio', format: p0 }, series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(q => [q, r(q)]), color: C1, width: 3 }, { type: 'points', data: [[a.value, r(a.value)]], color: C3, r: 7 }, { type: 'points', data: [[b.value, r(b.value)]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Normal times: <b>${h1(r(a.value))}</b></span><span>Recession: <b>${h1(r(b.value))}</b></span><span>Break-even failure rate: ${p0(be)}</span>`;
      explain(f.calc, [
        ['Normal times:', T`${F(w.value, 1)}\cdot(${F(1 - a.value, 2)}\cdot ${P(g.value, 1)} - ${F(a.value, 2)}\cdot ${P(l.value, 0)}) = ${P(r(a.value), 1)}`],
        ['Recession:', T`${F(w.value, 1)}\cdot(${F(1 - b.value, 2)}\cdot ${P(g.value, 1)} - ${F(b.value, 2)}\cdot ${P(l.value, 0)}) = ${P(r(b.value), 1)}`],
        ['Many deals diversify away the risk of single deals, but not the <b>common</b> cause: when financing dries up, everything fails together. Hence the negative skewness, and some hidden stock market beta.', null],
      ]);
    }
    upd();
  }

  function vizAct(root) {
    const f = frame(root, 'Is activism worth it?', 'Company worth 4,000 million. The activist buys a share of it, pays all the costs of the proxy battle, but gets only its proportion of the gain.');
    const s = slider(f.ctr, { label: 'Stake', min: 0.01, max: 0.15, step: 0.005, value: 0.06, format: p1 }, upd);
    const g = slider(f.ctr, { label: 'Increase in value on success', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const q = slider(f.ctr, { label: 'Probability of success', min: 0.05, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Costs of the campaign (million)', min: 1, max: 40, step: 1, value: 12, format: n0 }, upd);
    function upd() {
      const G = q.value * g.value * 4000, own = s.value * G, net = own - c.value, be = G > 0 ? c.value / G : NaN;
      f.plot.innerHTML = bars([['Activist’s share', own, C1], ['Costs', -c.value, C2], ['Activist, net', net, C3], ['Other shareholders', G - own, MUTED]].map(([t, v, k]) => ({ label: t, ...mid(v, 0.031 * 4), color: k, text: s1(v) })));
      f.out.innerHTML = `<span>Net result: <b>${s1(net)} million</b> = ${h1(net / (s.value * 4000))} on the stake</span><span>Minimum stake: <b>${be <= 1 ? p1(be) : 'none is enough'}</b></span>`;
      explain(f.calc, [
        ['Expected increase of the whole company:', T`${F(q.value, 2)}\cdot ${P(g.value, 0)}\cdot 4{,}000 = ${F(G, 0)}`],
        ['The activist’s share, less costs:', T`${P(s.value, 1)}\cdot ${F(G, 0)} - ${c.value} = ${F(net, 1)}`],
        ['The others are <b>free riders</b>: they receive the gain without costs. That is why activists hold concentrated positions, and why they need followers at voting.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Who is who in a proxy battle?', 'Active or passive, initiator or follower, activist or pacifist?', [
    ['A fund buys 7% in order to have the property portfolio sold, and nominates three directors.', 0, '', 'It bought for the purpose of activism, and started it.'],
    ['Another fund reads the filing about the 7% stake, buys, and votes along.', 1, '', 'It bought because of the campaign: member of the “wolf pack”.'],
    ['An index fund that has held the shares for years supports the activist’s proposal at the vote.', 2, '', 'It did not buy for this reason, but its votes decide.'],
    ['The employees’ pension fund votes with management.', 3, '', 'Supports the status quo.'],
    ['An asset manager, long dissatisfied with the CEO of a company in its portfolio, starts the campaign itself.', 4, '', 'Rarer: a passive holder becomes an initiator.'],
  ], ['Active initiator', 'Active follower', 'Passive follower', 'Pacifist', 'Passive initiator']);

  function vizDist(root) {
    const f = frame(root, 'Distressed bond: time is money', 'Purchase price and recovery value in per cent of face value; no interest is paid during the procedure.');
    const p = slider(f.ctr, { label: 'Purchase price', min: 10, max: 80, step: 1, value: 45, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Recovery value', min: 5, max: 100, step: 1, value: 65, format: n0 }, upd);
    const t = slider(f.ctr, { label: 'Years until the end of the procedure', min: 0.5, max: 5, step: 0.25, value: 2, format: n2 }, upd);
    function upd() {
      const y = u => (r.value / p.value) ** (1 / u) - 1, X = linspace(0.5, 5, 60), ys = X.map(y);
      draw(f.plot, { height: 210, x: { domain: [0.5, 5], label: 'Years', format: n1 }, y: { domain: [Math.min(0, ...ys) * 1.05 - 0.01, Math.max(...ys, 0.05) * 1.08], label: 'Annualised return', format: p0 }, series: [{ type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[t.value, y(t.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Total return: <b>${h1(r.value / p.value - 1)}</b></span><span>Annualised: <b>${h1(y(t.value))}</b></span><span>One year longer: ${h1(y(t.value + 1))}</span>`;
      explain(f.calc, [
        ['Total return:', T`\frac{${r.value}}{${p.value}} - 1 = ${P(r.value / p.value - 1, 1)}`],
        ['Annualised:', T`\left(\frac{${r.value}}{${p.value}}\right)^{1/${F(t.value, 2)}} - 1 = ${P(y(t.value), 1)}`],
        ['Two estimates decide: <b>how much</b> we get back, and <b>when</b>. Similar companies have spent seven months or three years under court protection.', null],
      ]);
    }
    upd();
  }

  function vizCap(root) {
    const f = frame(root, 'Capital structure arbitrage', 'Senior bond at 60: we buy 100 of face value; subordinated bond at 30: we sell short. Debts: 500 senior, 300 subordinated (million).');
    const v = slider(f.ctr, { label: 'Value to be distributed (million)', min: 0, max: 800, step: 10, value: 420, format: n0 }, upd);
    const h = slider(f.ctr, { label: 'Subordinated face value sold per 100 senior', min: 0, max: 200, step: 10, value: 100, format: n0 }, upd);
    function upd() {
      const S = x => 100 * Math.min(x, 500) / 500, J = x => 100 * Math.max(Math.min(x - 500, 300), 0) / 300, g = x => S(x) - 60 - h.value / 100 * (J(x) - 30), X = linspace(0, 800, 80), ys = X.map(g);
      draw(f.plot, { height: 220, x: { domain: [0, 800], label: 'Value to be distributed (million)', format: n0 }, y: { domain: [Math.min(...ys, 0) - 8, Math.max(...ys, 0) + 8], label: 'Profit per 100 senior', format: n0 }, legend: [{ label: 'long senior', color: C4 }, { label: 'hedged position', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED, dash: true }, { type: 'line', data: X.map(x => [x, S(x) - 60]), color: C4, width: 2, dash: true }, { type: 'line', data: X.map((x, i) => [x, ys[i]]), color: C1, width: 3 }, { type: 'points', data: [[v.value, g(v.value)]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Recovery: senior <b>${n0(S(v.value))}</b>, subordinated <b>${n0(J(v.value))}</b></span><span>Profit: <b>${s1(g(v.value))}</b></span>`;
      explain(f.calc, [
        ['Senior leg:', T`${F(S(v.value), 1)} - 60 = ${F(S(v.value) - 60, 1)}`],
        ['Subordinated leg:', T`${F(h.value / 100, 1)}\cdot(30 - ${F(J(v.value), 1)}) = ${F(h.value / 100 * (30 - J(v.value)), 1)}`],
        ['Best outcome: value just covers the senior debt, and nothing remains for the junior one. Losses come if hardly anything remains, or if everybody is paid in full and the junior bond has risen more.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'caia1hf/event', level: 'C1',
    kicker: 'CAIA Level I · Hedge Funds',
    title: 'Event-Driven Hedge Funds',
    lead: 'A merger, a boardroom battle, a bankruptcy: events which happen once and in which most shareholders would rather not take part. Event-driven funds take over this uncertainty for a premium. We calculate what probability the market sees, and what happens when it is wrong.',
    tex: T`\pi = \frac{\htmlClass{c-beta}{P} - D}{\htmlClass{c-prem}{U} - D}`,
    legend: [['c-beta', 'price now'], ['c-prem', 'price if the event takes place']],
    story: [
      ['ev-what', '<path d="M10 20 H56 M56 20 V44 H112" fill="none" stroke="currentColor" stroke-width="4"/><path d="M10 14 H56 L112 6" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Insurance for sale', 'Binary options and probability'],
      ['ev-act', '<path d="M14 40 L70 14 V58 L14 48 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M82 24 L106 14 M84 36 H110 M82 48 L106 58" stroke="var(--hero-accent)" stroke-width="5"/>', 'Activists', 'Agency costs, proxy battle, agendas'],
      ['ev-merger', '<circle cx="44" cy="32" r="24" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="76" cy="32" r="24" fill="none" stroke="var(--hero-accent)" stroke-width="5"/>', 'Merger arbitrage', 'Spread, hedge, what can go wrong'],
      ['ev-dist', '<path d="M8 56 V20 L30 34 V20 L52 34 V20 L74 34 V56 Z" fill="none" stroke="currentColor" stroke-width="4"/><path d="M84 12 L108 36 M108 12 L84 36" stroke="var(--hero-accent)" stroke-width="5"/>', 'Distressed', 'Recovery, time, capital structure'],
    ],
    secs: [
      ['ev-theory', 'Theory', 'Theory: insuring against the unusual', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Event risk</b><p>Uncertainty about the outcome of one particular event.</p></div>
<div><b>Target, acquirer</b><p>The company to be bought, and the buyer.</p></div>
<div><b>Merger spread</b><p>Offered value minus the current price of the target.</p></div>
<div><b>Proxy battle</b><p>Fight for the voting rights of shareholders not attending.</p></div>
<div><b>Agency costs</b><p>Loss from the conflict between owners and managers.</p></div>
<div><b>Free rider</b><p>Enjoys the result without sharing the cost.</p></div>
<div><b>Recovery value</b><p>What the creditor finally gets.</p></div>
<div><b>One-off transaction</b><p>Unique deal; needs special expertise.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Risk arbitrage was professionalised on Wall Street in the 1940s by Gustave Levy, later head of Goldman Sachs, when railway and utility companies were being reorganised by law and old securities were exchanged for new ones. For decades it was a closely guarded craft of partners. In the 1980s takeover wave it became famous, and notorious: Ivan Boesky, its best-known practitioner, went to prison for buying on inside information about deals. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>You have sold your flat, but the buyer’s loan approval will take three months. Somebody offers you 96% of the price now, and takes over the waiting and the risk. Nine times out of ten they collect the 4%; the tenth time they are left with a flat that must be sold again, at a lower price. <b>The merger arbitrageur does exactly this with shares: gains little and often, loses rarely and much.</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. There are two outcomes.</b> In reality, a higher bid, a changed price or a delay may also come.</p>
<p><b>2. The price after failure is known.</b> It is only an estimate: the market may have fallen in the meantime.</p>
<p><b>3. Events are independent.</b> In good times this is nearly so, in crises it is not.</p>
<p><b>4. Information is legal.</b> The advantage must come from analysis, not from inside information.</p>
</div>`],
      ['ev-what', 'Insurance', 'Insurance for sale', T`
<p>The four styles: <b>activist</b>, <b>merger arbitrage</b>, <b>distressed</b>, and <b>multistrategy</b> (together with special situations). Their return comes mostly from three sources: a premium for event risk, a premium for liquidity, and analysis.</p>
<div class="fgrid"><div class="fcard"><span class="flabel">Implied probability of success</span>$$\pi = \frac{P(1 + r_f T) - D}{U - D}$$</div><div class="fcard"><span class="flabel">Expected return</span>$$E(R) = \frac{q\,U + (1-q)D}{P} - 1$$</div></div>
<viz prob>
<viz opt>
<p>The fund can also take the opposite side, if it believes that the event will not take place. The probability of mergers is higher in rising markets, so the position is not entirely free from market risk. The binary view does not fit activists and distressed debt so well: there the outcome is not yes or no, and takes long.</p>`],
      ['ev-act', 'Activists', 'Activist investing', T`
<p><b>Agency theory:</b> owners (principals) hire managers (agents), whose interests differ: high pay, comfort, too much caution, empire building. <b>Agency costs</b> are the costs of alignment, plus the loss from conflicts which are not worth resolving.</p>
<viz who>
<table class="t"><tr><th>Five dimensions</th><th></th></tr>
<tr><td>Aim</td><td>financial · social</td></tr><tr><td>Attitude</td><td>activist · pacifist</td></tr><tr><td>Role</td><td>initiator · follower</td></tr><tr><td>Tone</td><td>friendly · hostile</td></tr><tr><td>Reason for holding</td><td>active (bought for this) · passive (already held it)</td></tr></table>
<viz act>
<h3>Three typical agendas</h3>
<ol><li><b>Board and pay:</b> interlocking boards, excessive or non-incentive compensation, replacing the CEO.</li>
<li><b>Capital structure and dividends:</b> paying out superfluous cash, buyback, more debt.</li>
<li><b>Mergers and divestitures:</b> <b>spin-off</b> (shareholders receive shares of the new company in proportion), <b>split-off</b> (they choose which one to keep), sale and leaseback of property.</li></ol>
<p><b>Defence:</b> with a <b>staggered board</b> only a part of the directors can be replaced each year. <b>Disclosure in the United States:</b> an activist above 5% files Form 13D (a passive holder the shorter 13G); large managers file their holdings each quarter on Form 13F. The price generally jumps at the news of an activist’s entry. Coordinated action without disclosure is illegal.</p>`],
      ['ev-merger', 'Mergers', 'Merger arbitrage', T`
<deal arb>
<p>In a <b>cash</b> deal it is enough to buy the target. In a <b>stock-for-stock</b> deal we also sell the acquirer’s shares short, in the exchange ratio.</p>
<viz swap>
<table class="t"><tr><th>Risk</th><th>What can happen?</th></tr>
<tr><td>Regulatory</td><td>antitrust review: yes, no, or conditional; national security</td></tr>
<tr><td>Financing</td><td>the acquirer does not get the loan (typical for leveraged buyouts)</td></tr>
<tr><td>Shareholders</td><td>they vote against it</td></tr>
<tr><td>Defence of the target</td><td>poison pill, another friendly buyer</td></tr>
<tr><td>Bidding war</td><td>usually good: the target rises, the original acquirer often falls</td></tr></table>
<viz deals>
<p>Historically merger arbitrage funds had far lower volatility and drawdown than world equities, with negative skewness and fat tails: slow gain, sudden loss. In bad markets fewer deals are born and more fail.</p>`],
      ['ev-dist', 'Distressed', 'Distressed securities', T`
<p>In bankruptcy a company is either <b>liquidated</b> (its assets are sold, Chapter 7 in the US) or <b>reorganised</b> (Chapter 11). Order of payment: secured creditors, senior unsecured, subordinated, and finally shareholders. Many institutions must sell downgraded bonds, whoever the buyer is: this is the origin of the liquidity premium.</p>
<viz dist>
<h3>Strategies</h3>
<ul><li><b>Short selling of shares:</b> the share of a highly indebted company is like a call option on its assets, so this is a <b>naked short call</b>: limited gain, and an enormous loss if the company recovers.</li>
<li><b>Undervalued bonds:</b> recovery value must be estimated better than the market does; industry risk can be hedged with short positions in competitors.</li>
<li><b>Activism in the procedure:</b> with more than a third of a class of claims the plan can be blocked; negotiating a better share.</li>
<li><b>Capital structure arbitrage:</b> long one security of the company, short another one.</li>
<li><b>Buying the company</b> through its debt: the creditor becomes owner at the end of reorganisation. This overlaps with private equity.</li></ul>
<viz cap>
<p><b>Multistrategy event funds</b> mix them: mergers flourish in good times, defaults in bad times, so capital can move from one to the other. The returns of distressed funds are positively autocorrelated: a sign of illiquid, slowly updated prices.</p>
<p>See also: <a href="#/caia1hf/industry">Structure of the Hedge Fund Industry</a> and <a href="#/cfa2alt/hedge">Hedge Fund Strategies</a>.</p>`],
      ['ev-prac', 'In practice', 'How is it done in practice? A deal from announcement to closing', T`
<ol class="steps">
<li><b>7:05 Announcement</b><span class="who">analyst</span><p>Cash offer of 42 for a software company; yesterday’s close was 31.</p></li>
<li><b>First calculation</b><p>Opens at 40. Spread 2 = 5%, expected closing in 7 months. If it fails: about 30.</p></li>
<li><b>Implied probability</b><p>(40 · 1.023 − 30)/(42 − 30) = 91%.</p></li>
<li><b>Documents</b><span class="who">lawyer</span><p>Financing committed by three banks. The two companies have a common market share of 55% in one product: conditional approval is likely.</p></li>
<li><b>Own estimate</b><p>94%. Expected value 41.3, which is 3.2% in 7 months: a small position.</p></li>
<li><b>Size</b><span class="who">risk manager</span><p>If it fails, the loss may be at most 0.5% of the fund. Loss per share 25%, so position at most 2%.</p></li>
<li><b>Month 4</b><p>The authority asks for more data: price 38.5. The team finds a precedent for selling the overlapping product, and buys more.</p></li>
<li><b>Month 8</b><p>Conditional approval, closing at 42. Afterwards they compare the estimate with the outcome for each of the year’s 60 deals.</p></li>
</ol>`],
    ],
    deals: {
      arb: { w: 740, h: 250, aria: 'Merger arbitrage in a stock swap', nodes: { F: { x: 370, y: 45, label: 'Arbitrage fund', kind: 'me', w: 160 }, A: { x: 130, y: 185, label: 'Acquirer’s shares', sub: 'short', kind: 'mkt', w: 170 }, B: { x: 610, y: 185, label: 'Target’s shares', sub: 'long', kind: 'mkt', w: 160 } }, edges: [{ from: 'F', to: 'A', label: 'sells x shares short', color: 'c2' }, { from: 'B', to: 'F', label: 'buys 1 share', color: 'c1' }, { from: 'A', to: 'B', label: 'offer: x own shares for 1', color: 'muted', dash: true }], caption: 'At closing, the fund receives x acquirer shares for its target share, and returns the borrowed ones with them.' },
    },
    viz: { prob: vizProb, opt: vizOpt, who: vizWho, act: vizAct, swap: vizSwap, deals: vizDeals, dist: vizDist, cap: vizCap },
    qa: [
      ['Explain why merger arbitrage may be regarded as selling insurance.', 'After the announcement, shareholders of the target can sell at a price near the offer and so get rid of the risk of failure. The arbitrageur buys from them: if the deal closes, they earn the small remaining spread, an “insurance premium”; if it fails, they bear the large loss. The payoff corresponds to a bond minus a binary put option.', ['small premium', 'large, rare loss', 'short binary put']],
      ['Distinguish active initiators, active followers, passive followers and pacifists.', 'Active initiators buy shares in order to start a campaign, and bear its cost. Active followers buy because of the initiator’s campaign. Passive followers had already held the shares for other reasons, and support the activist at voting; success usually depends on them. Pacifists support management.', ['bought for activism', 'already held', 'deciding votes']],
      ['What is the free rider problem in activism, and what does it imply for portfolios of activist funds?', 'All shareholders receive the increase in value in proportion to their stakes, while the initiator pays the cost of research and the proxy battle. It is therefore worthwhile only with a large stake. Consequently, activist portfolios are concentrated, less liquid, and have a volatility similar to that of shares.', ['costs borne by one', 'gains shared', 'concentration']],
      ['How does the hedged position in a stock-for-stock merger work, and what risk remains?', 'We buy a target share and sell short as many acquirer shares as the exchange ratio. If the deal closes, the shares received cover the short position, so the profit equals the initial spread regardless of share prices. What remains is the risk of the deal: if it fails, the target falls and the acquirer often rises, and we lose on both legs.', ['exchange ratio', 'locked-in spread', 'both legs lose']],
      ['Why is short selling the shares of a distressed company compared to a naked call?', 'With high leverage, equity is like a call option on the assets of the company. The short seller has therefore sold a call without owning the assets: the maximum gain is the present low price, but if the company unexpectedly recovers, the price may multiply, and the loss is theoretically unlimited. The distribution of returns is negatively skewed.', ['equity as call', 'limited gain', 'unlimited loss']],
    ],
    probs: [
      ['Implied probability', 'Cash offer 75, target now 71, value on failure 55, interest zero. Implied probability of success? Expected gain by an own estimate of 85%?', [
        ['Implied', T`$$(71 - 55)/(75 - 55) = 80\%$$`],
        ['Own estimate', T`$$0.85\cdot 75 + 0.15\cdot 55 = 72.0\ \Rightarrow\ +1.0$$`],
        ['Return', T`$$1/71 = 1.4\%\text{ until closing}$$`]]],
      ['Option view', 'Offer 34, price now 31, on failure 22, zero interest. Give both option views.', [
        ['Call view', 'Riskless bond of 22 + long binary call paying 12, for a premium of 9.'],
        ['Put view', 'Riskless bond of 34 + short binary put paying 12, for a premium of 3 received.'],
        ['Check', T`$$22 + 9 = 34 - 3 = 31$$`]]],
      ['Stock swap', 'Acquirer gives 1.5 own shares for one of the target. Before: acquirer 40, target 45. After: 38 and 53. Position for one target share? Profit and loss?', [
        ['Position', 'Buy 1 target, sell 1.5 acquirer short.'],
        ['Success', T`$$1.5\cdot 38 - 53 = +4$$`],
        ['Failure, old prices', T`$$(45 - 53) + 1.5\cdot(38 - 40) = -11$$`],
        ['Break-even probability of success', T`$$11/(11 + 4) = 73\%$$`]]],
      ['Distressed bond', 'Bond bought at 40, recovery 58. Annualised return if the procedure takes 1.5 years, and if 3?', [
        ['Total', T`$$58/40 - 1 = 45\%$$`],
        ['1.5 years', T`$$1.45^{1/1.5} - 1 = 28.1\%$$`],
        ['3 years', T`$$1.45^{1/3} - 1 = 13.2\%$$`]]],
      ['Capital structure', 'Long senior bond at 70, short subordinated bond at 35, equal face values. Results if recoveries are (a) 90 and 20, (b) 100 and 80, (c) 30 and 0?', [
        ['(a)', T`$$(90-70) + (35-20) = +35$$`],
        ['(b)', T`$$30 - 45 = -15$$`],
        ['(c)', T`$$-40 + 35 = -5$$`]]],
    ],
    mcq: [
      ['The usual return distribution of merger arbitrage:', ['frequent small gains, rare large losses', 'frequent small losses, rare large gains', 'normal', 'uniform'], 0, 'Most deals close and bring the small spread. If one fails, the target falls back a long way.'],
      ['Offer 50, price 46, on failure 36, zero interest. Implied probability:', ['71%', '29%', '92%', '80%'], 0, '10/14.'],
      ['Traditional position in a stock-for-stock deal:', ['long target, short acquirer', 'long acquirer, short target', 'long both', 'short both'], 0, 'At closing, target shares become acquirer shares. The short position locks in the exchange ratio and thus the spread.'],
      ['If a bidding war breaks out, the traditional merger arbitrage position usually:', ['gains', 'loses', 'does not change', 'must be closed by law'], 0, 'A higher offer raises the price of the target held, while the acquirer sold short often falls.'],
      ['An activist buys more than 5% of a US company. What must be filed?', ['Form 13D', 'Form 13F', 'Form 13G', 'nothing up to 10%'], 0, 'Form 13D discloses stake and intentions. Form 13G is for passive investors, 13F lists the quarterly holdings of large managers.'],
      ['A shareholder who has long held shares and now votes with the activist:', ['passive follower', 'active initiator', 'pacifist', 'active follower'], 0, 'The follower did not start the campaign and did not buy because of it, but supports it with votes.'],
      ['What hinders the activist from taking over the board quickly?', ['staggered terms', 'high dividend', 'low leverage', 'Form 13F'], 0, 'Only part of the seats are open for election each year, so a majority takes at least two years.'],
      ['Shareholders receive shares of the new company in proportion and keep the old ones. This is:', ['spin-off', 'split-off', 'stock-for-stock merger', 'buyback'], 0, 'In a split-off, shareholders would have to give up old shares in exchange. In the spin-off they keep them.'],
      ['The risk that the acquirer cannot raise the purchase price:', ['financing risk', 'regulatory risk', 'recovery risk', 'model risk'], 0, 'If the banks withdraw, the deal fails although authorities and shareholders agree.'],
      ['Short selling a distressed company’s shares is most similar to:', ['short naked call', 'long put with limited loss', 'long call', 'covered call'], 0, 'At most the current price can be won, but the loss is unlimited if the company is rescued. This is the profile of a sold call.'],
      ['Senior bond long, junior bond short. The best outcome:', ['senior is paid in full, junior gets nothing', 'both are paid in full', 'neither gets anything', 'both fall by the same percentage'], 0, 'The long position gains to the maximum and the short one falls to zero. In the other cases one side cancels the other.'],
      ['Why do merger arbitrage and distressed investing go well together in one fund?', ['their opportunities appear in opposite phases of the cycle', 'both need no analysis', 'both have positive skewness', 'their returns are perfectly correlated'], 0, 'Mergers are frequent in good times, insolvencies in bad ones, so the team and capital can be shifted.'],
    ],
    sum: {
      formulas: [['implied probability', T`$(P(1 + r_f T) - D)/(U - D)$`, 'binary outcome'], ['spread, stock swap', T`$x\cdot P_A - P_T$`, 'x: exchange ratio'], ['loss on failure', 'both legs return to old prices', ''], ['distressed return', T`$(\text{recovery}/\text{price})^{1/T} - 1$`, '']],
      mistakes: [['The spread is riskless profit.', 'It is a premium for deal risk.'], ['Many deals = no risk.', 'In crises they fail together.'], ['Implied probability = true probability.', 'It also contains a risk premium and the assumed price on failure.'], ['Senior long, junior short is always hedged.', 'It loses if both recover well.']],
      terms: [['agency costs', 'costs of conflicts between owners and managers'], ['wolf pack', 'investors following an activist'], ['interlocking boards', 'managers sitting on each other’s boards'], ['antitrust review', 'examination by the competition authority'], ['liquidation, reorganisation', 'sale of assets; continued operation with new capital structure'], ['market segmentation', 'different markets price the same company differently']],
      goals: [['Sources of return', '<a href="#ev-what">Part 1</a>, T1, P1–P2'], ['Activism', '<a href="#ev-act">Part 2</a>, T2–T3'], ['Merger arbitrage', '<a href="#ev-merger">Part 3</a>, T4, P3'], ['Distressed', '<a href="#ev-dist">Part 4</a>, T5, P4–P5']],
      note: 'Previous: <a href="#/caia1hf/macro">Macro and Managed Futures Funds</a>. Next: <a href="#/caia1hf/relval">Relative Value Hedge Funds</a>.',
    },
    defs: { pi: ['Implied probability of success', 'What the market price suggests.'], P: ['Price of the target now', ''], D: ['Price if the event fails', ''], U: ['Price if the event takes place', ''], rf: ['Riskless rate', ''], T: ['Time until the event, in years', ''], q: ['Own estimate of the probability of success', ''], ER: ['Expected return', ''], x: ['Exchange ratio', 'Acquirer shares for one target share.'], PA: ['Price of the acquirer', ''], PT: ['Price of the target', ''] },
    symbols: [['\\pi', 'pi'], ['P', 'P'], ['D', 'D'], ['U', 'U'], ['r_f', 'rf'], ['T', 'T'], ['q', 'q'], ['E(R)', 'ER'], ['x', 'x'], ['P_A', 'PA'], ['P_T', 'PT']],
    terms: [['poison pill', 'Right of existing shareholders to buy cheap new shares if somebody acquires too large a stake.'], ['buyback', 'The company buys its own shares.'], ['leveraged buyouts', 'Acquisitions financed mostly by debt.'], ['prime broker', 'Bank that lends money and securities to the fund.'], ['subordinated', 'Paid only after senior creditors.'], ['inside information', 'Material information not yet public; trading on it is illegal.']],
  });
})();
