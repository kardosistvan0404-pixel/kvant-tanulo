/* CFA Level I · Economics · Reading 16: Introduction to Geopolitics
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, an, ap, linspace, bars } = KT.tools;

  const TYPES = { '00': ['Autarky', 'relies on itself, closed to others', C2], '01': ['Hegemony', 'open to the world, but sets the rules itself', C4], '10': ['Bilateralism', 'agrees with partners one by one', C5], '11': ['Multilateralism', 'agrees with many countries, common rules', C3] };
  function vizMap(root) {
    const f = frame(root, 'Where does the country stand?', 'Two separate questions: does it cooperate with others, and is it open to the world economy?');
    const c = slider(f.ctr, { label: 'Cooperation', min: 0, max: 10, step: 0.5, value: 7, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Globalization', min: 0, max: 10, step: 0.5, value: 3, format: n1 }, upd);
    function upd() {
      const k = (c.value >= 5 ? '1' : '0') + (g.value >= 5 ? '1' : '0'), t = TYPES[k];
      draw(f.plot, { height: 400, autoFit: false, x: { domain: [0, 10], label: 'Nationalism  →  Globalization', format: () => '', ticks: [0, 5, 10] }, y: { domain: [0, 10], label: 'Noncooperation  →  Cooperation', format: () => '', ticks: [0, 5, 10] }, series: [{ type: 'segment', from: [5, 0], to: [5, 10], color: MUTED, width: 1.5 }, { type: 'segment', from: [0, 5], to: [10, 5], color: MUTED, width: 1.5 }, { type: 'points', data: [[g.value, c.value]], color: t[2], r: 11 }], labels: [{ x: 2.5, y: 9.2, text: 'Bilateralism', color: C5, anchor: 'middle' }, { x: 7.5, y: 9.2, text: 'Multilateralism', color: C3, anchor: 'middle' }, { x: 2.5, y: 0.7, text: 'Autarky', color: C2, anchor: 'middle' }, { x: 7.5, y: 0.7, text: 'Hegemony', color: C4, anchor: 'middle' }] });
      f.out.innerHTML = `<span>Archetype: <b>${t[0]}</b></span><span>${t[1]}</span>`;
      const mid = Math.abs(c.value - 5) < 1.5 || Math.abs(g.value - 5) < 1.5;
      explain(f.calc, [
        [`The country ${c.value >= 5 ? 'cooperates more than it opposes others' : 'rarely looks for agreement'}: this selects the ${c.value >= 5 ? 'upper' : 'lower'} half.`, null],
        [`It is ${g.value >= 5 ? 'open to trade, capital and culture' : 'mainly concerned with its own economy'}: this selects the ${g.value >= 5 ? 'right' : 'left'} half.`, null],
        [mid ? 'The point is close to a dividing line. Real countries usually are: they cooperate on trade, for example, and compete in defence.' : 'The position is fairly clear, but it may change after an election or in another field.', null],
      ]);
    }
    upd();
  }

  function vizRisk(root) {
    const f = frame(root, 'Which risk deserves our attention?', 'Each point is a risk. The curves connect risks with the same expected loss. The large point is yours.');
    const p = slider(f.ctr, { label: 'Likelihood within a year', min: 0.01, max: 0.95, step: 0.01, value: 0.15, format: p0 }, upd);
    const l = slider(f.ctr, { label: 'Portfolio loss if it happens', min: 0.01, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const OTH = [[0.5, 0.04, 'election'], [0.05, 0.3, 'war near a supplier'], [0.8, 0.02, 'new customs rules'], [0.25, 0.1, 'cyber attack']];
    function upd() {
      const e = p.value * l.value, iso = q => linspace(q / 0.42, 1, 60).map(x => [x, q / x]);
      draw(f.plot, { height: 340, autoFit: false, x: { domain: [0, 1], label: 'Likelihood', format: p0, ticks: linspace(0, 1, 5) }, y: { domain: [0, 0.42], label: 'Impact (loss)', format: p0 }, series: [...[0.01, 0.03, 0.06].map(q => ({ type: 'line', data: iso(q), color: MUTED, width: 1.5, dash: '5 4', name: 'Expected loss ' + p0(q) })), { type: 'points', data: OTH.map(o => [o[0], o[1]]), color: C1, r: 5 }, { type: 'points', data: [[p.value, l.value]], color: e > 0.03 ? C2 : e > 0.01 ? C4 : C3, r: 10 }], labels: OTH.map(o => ({ x: o[0], y: o[1] + 0.022, text: o[2], color: 'var(--text-secondary)', anchor: 'middle' })) });
      f.out.innerHTML = `<span>Expected loss: <b>${p1(e)}</b></span><span>${e > 0.03 ? '<b>Analyse in detail, maybe hedge</b>' : e > 0.01 ? '<b>Watch the signposts</b>' : '<b>Low priority</b>'}</span>`;
      explain(f.calc, [
        ['Expected loss = likelihood times impact:', T`${P(p.value, 0)}\cdot ${P(l.value, 0)} = ${P(e, 1)}`],
        ['The third dimension is velocity, how quickly prices react. Two risks with equal expected loss need different answers: against a fast one we must be protected in advance, with a slow one we have time to adjust.', null],
        [l.value >= 0.25 && p.value <= 0.05 ? 'Rare but very large: the expected loss is misleading here. This is the area of black swans, for which a stress test is more useful than an average.' : 'The limits of 1% and 3% are only an example. Every investor sets their own.', null],
      ]);
    }
    upd();
  }

  function vizPrem(root) {
    const f = frame(root, 'What does tension cost on the stock exchange?', 'A company pays a growing dividend, 5 per share next year. Geopolitical risk is part of the return that investors require.');
    const r = slider(f.ctr, { label: 'Geopolitical risk premium', min: 0, max: 0.05, step: 0.0025, value: 0.01, format: p2 }, upd);
    const g = slider(f.ctr, { label: 'Dividend growth', min: 0, max: 0.05, step: 0.005, value: 0.03, format: p1 }, upd);
    function upd() {
      const b = 0.08, v = x => 5 / (b + x - g.value), a = v(0), c = v(r.value);
      draw(f.plot, { height: 300, x: { domain: [0, 0.05], label: 'Risk premium', format: p0 }, y: { domain: [0, a * 1.1], label: 'Share value', format: an }, autoFit: false, series: [{ type: 'line', data: linspace(0, 0.05, 80).map(x => [x, v(x)]), color: C1, width: 3 }, { type: 'segment', from: [r.value, 0], to: [r.value, c], color: C4, width: 1.5, dash: '5 4' }, { type: 'points', data: [[r.value, c]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Value without tension: <b>${n1(a)}</b></span><span>With the premium: <b>${n1(c)}</b></span><span>Change: <b>${p1(c / a - 1)}</b></span>`;
      explain(f.calc, [
        ['Required return without geopolitical risk 8%, so the value is:', T`\frac{5}{8\% - ${P(g.value, 1)}} = ${F(a, 1)}`],
        ['With the extra premium:', T`\frac{5}{8\% + ${P(r.value)} - ${P(g.value, 1)}} = ${F(c, 1)}`],
        ['The change in value although the company pays the same dividend:', T`\frac{${F(c, 1)}}{${F(a, 1)}} - 1 = ${P(c / a - 1, 1)}`],
        ['The effect is larger for a growing company, because more of its value lies in the distant future.', null],
      ]);
    }
    upd();
  }

  function vizScen(root) {
    const f = frame(root, 'Scenario analysis of a portfolio', 'Three pictures of the next year: calm, tension and conflict. Calm gets the remaining probability.');
    const a = slider(f.ctr, { label: 'Probability of tension', min: 0, max: 0.6, step: 0.05, value: 0.3, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Probability of conflict', min: 0, max: 0.4, step: 0.05, value: 0.1, format: p0 }, upd);
    const h = slider(f.ctr, { label: 'Share moved to gold and safe bonds', min: 0, max: 1, step: 0.05, value: 0, format: p0 }, upd);
    function upd() {
      const pr = [1 - a.value - b.value, a.value, b.value], E = [0.1, -0.05, -0.35], S = [0.02, 0.05, 0.1], R = E.map((e, i) => e * (1 - h.value) + S[i] * h.value), m = R.reduce((s, r, i) => s + r * pr[i], 0);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0.3, 3.7], label: '', format: v => ['', 'Calm', 'Tension', 'Conflict'][v] + ' ' + p0(pr[v - 1]), ticks: [1, 2, 3] }, y: { domain: [-0.4, 0.2], label: 'Portfolio return', format: p0 }, legend: [{ label: 'Expected return', color: C4 }], series: [{ type: 'hline', value: 0 }, ...R.map((r, i) => ({ type: 'segment', from: [i + 1, 0], to: [i + 1, r], color: r >= 0 ? C3 : C2, width: 64 })), { type: 'hline', value: m, color: C4, width: 2.5 }] });
      f.out.innerHTML = `<span>Expected return: <b>${p1(m)}</b></span><span>Worst case: <b>${p1(Math.min(...R))}</b></span>`;
      explain(f.calc, [
        ['Return in each scenario = shares part + safe part. In a conflict:', T`${F(1 - h.value)}\cdot(-35\%) + ${F(h.value)}\cdot 10\% = ${P(R[2], 1)}`],
        ['The probability-weighted average:', T`${P(pr[0], 0)}\cdot ${PP(R[0], 1)} + ${P(pr[1], 0)}\cdot ${PP(R[1], 1)} + ${P(pr[2], 0)}\cdot ${PP(R[2], 1)} = ${P(m, 1)}`],
        ['The safe part costs return in calm times and softens the fall in bad ones. Whether it is worth it depends on how much loss the client can bear.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1econ/geopolitics',
    kicker: 'CFA Level I · Economics · Reading 16',
    title: 'Introduction to Geopolitics',
    lead: 'A strait is closed, a country votes, a government bans the export of a metal. None of this appears in a balance sheet, yet share prices move within minutes. This chapter gives a map for thinking about the relations of countries, and a method for deciding which of a hundred possible dangers an investor should really deal with.',
    tex: T`\text{priority of a risk} \;\leftarrow\; \htmlClass{c-beta}{\text{likelihood}},\ \ \htmlClass{c-prem}{\text{impact}},\ \ \text{velocity}`,
    legend: [['c-beta', 'how probable is it?'], ['c-prem', 'how much does it hurt?']],
    story: [
      ['gp-actor', '<circle cx="34" cy="24" r="10" fill="currentColor"/><circle cx="86" cy="24" r="10" fill="currentColor"/><path d="M44 24 H76" stroke="var(--hero-accent)" stroke-width="4"/><path d="M34 40 V56 M86 40 V56" stroke="currentColor" stroke-width="4"/>', 'Actors', 'Who acts, and why?'],
      ['gp-map', '<path d="M60 6 V58 M22 32 H98" stroke="currentColor" stroke-width="3"/><circle cx="80" cy="18" r="7" fill="var(--hero-accent)"/>', 'Four archetypes', 'Open or closed, friend or rival'],
      ['gp-tool', '<path d="M20 50 L60 10 L100 50" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="50" r="7" fill="var(--hero-accent)"/><circle cx="60" cy="10" r="7" fill="var(--hero-accent)"/><circle cx="100" cy="50" r="7" fill="var(--hero-accent)"/>', 'Tools', 'Security, economy, finance'],
      ['gp-risk', '<path d="M60 8 L104 56 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 24 V40" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="48" r="3" fill="var(--hero-accent)"/>', 'Risk', 'Likely, large, fast?'],
    ],
    secs: [
      ['gp-theory', 'Theory', 'Theory: why should an investor care about foreign policy?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Geopolitics</b><p>The relations of countries, and the study of how geography influences them.</p></div>
<div><b>State actor</b><p>A national government or political organization with authority.</p></div>
<div><b>Nonstate actor</b><p>Companies, non-governmental organizations, individuals who influence events without being a government.</p></div>
<div><b>Cooperation</b><p>Countries agree with each other: diplomatic, military, economic or cultural agreements.</p></div>
<div><b>Globalization</b><p>The long-term integration of economies and cultures across the world.</p></div>
<div><b>Nationalism</b><p>Here only an economic term: the country follows its own interests independently of, or against, others.</p></div>
<div><b>Geopolitical risk</b><p>The possibility of events that disturb peaceful international relations.</p></div>
<div><b>Risk premium</b><p>Extra return that investors demand for bearing a risk.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The word was coined by the Swede <b>Rudolf Kjellén</b> around 1900. <b>Halford Mackinder</b> argued in 1904 that whoever controls the interior of Eurasia controls the world, while <b>Alfred Mahan</b> emphasized control of the seas. The expression “soft power” comes from <b>Joseph Nye</b> (around 1990): a country may also influence others by being attractive, without force or money. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: interests, not feelings</h3>
<p>Countries cooperate if it is useful for them. A country rich in ores but without fertile land has to exchange ore for food, so it is interested in open sea routes and joins agreements that protect them. If we know what a country has, what it lacks and what it fears, we can often predict its behaviour better than from the speeches of its politicians.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Countries follow their interests.</b> Leaders also have interests of their own, for example winning the next election. Short political cycles may produce steps that hurt the country in the long run.</p>
<p><b>2. The past helps us estimate the future.</b> Rare events have few precedents, so any stated probability is a judgement, not a measurement.</p>
<p><b>3. Categories have clear borders.</b> In reality every country stands somewhere on a scale, and at different points in different matters.</p>
<p><b>4. Markets notice the risk.</b> If everyone is prepared for an event, prices already contain it, and even bad news may cause a rise.</p>
</div>`],
      ['gp-actor', 'Actors and interests', 'Who acts, and why do they cooperate?', T`
<div class="compare">
<div><b>State actors</b><p>Governments. They sign treaties, declare war, impose tariffs and sanctions.</p></div>
<div><b>Nonstate actors</b><p>Companies, organizations, individuals. They take their resources to where they are worth most, often abroad. Their tools: <b>portfolio investment</b> (buying foreign securities) and <b>foreign direct investment</b> (owning a factory or company abroad).</p></div>
</div>
<h3>What does cooperation depend on?</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">National interest</span><p>A hierarchy: at the top stands survival (safety, food, energy), then economic and other aims.</p></div>
<div class="fcard"><span class="flabel">Geography and resources</span><p>What it has, what it lacks, where it lies. Coastal countries play a leading role in shipping, landlocked ones depend on their neighbours.</p></div>
<div class="fcard"><span class="flabel">Standardization</span><p>Common rules make cooperation cheaper. An example is IFRS, the common accounting standard.</p></div>
<div class="fcard"><span class="flabel">Culture and institutions</span><p>Common language, emigration, laws, customs. Strong institutions make agreements lasting.</p></div>
<div class="fcard"><span class="flabel">Soft power</span><p>Influence without force: films, universities, language, tourism.</p></div>
<div class="fcard"><span class="flabel">Decision makers and time</span><p>Who is in power, and how long until the next election?</p></div>
</div>
<p>In the economy cooperation means the free movement of goods, services and capital, harmonized tariffs, common standards and the exchange of technology. It is a scale and not a yes-or-no question, and it can change with a new government.</p>`],
      ['gp-map', 'Globalization, archetypes', 'Globalization and the four archetypes', T`
<p>Trade as a proportion of world output grew from about a quarter in the early 1970s to about 60% before the crisis of 2008, and has stayed around that level since then. So openness does not grow for ever. Next to globalization there is always an opposite force: nationalism.</p>
<viz map>
<table class="t"><tr><th>Archetype</th><th>Cooperation</th><th>Globalization</th><th>How to recognize it</th></tr>
<tr><td><b>Autarky</b></td><td>no</td><td>no</td><td>self-sufficiency, state control of industry and media</td></tr>
<tr><td><b>Hegemony</b></td><td>no</td><td>yes</td><td>large and open country that influences others by its weight</td></tr>
<tr><td><b>Bilateralism</b></td><td>yes</td><td>no</td><td>separate agreements with one partner at a time</td></tr>
<tr><td><b>Multilateralism</b></td><td>yes</td><td>yes</td><td>many partners, common rules. If only with neighbours: <b>regionalism</b></td></tr></table>
<div class="box key"><p><b>The best-known trap:</b> hegemony is <i>globalized</i> but <i>not cooperative</i>. Bilateralism is <i>cooperative</i> but <i>nationalist</i>.</p></div>
<h3>What do companies gain and lose with globalization?</h3>
<div class="compare">
<div><b>Gain</b><p>Higher sales in new markets, cheaper production, access to resources, higher return and diversification for investors.</p></div>
<div><b>Lose</b><p>Dependence on distant suppliers, unequal distribution of gains, exposure to foreign law and politics. After the pandemic of 2020 many firms moved suppliers closer to home, or keep two instead of one.</p></div>
</div>`],
      ['gp-org', 'International organizations', 'Three organizations that are easy to mix up', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">International Monetary Fund (IMF)</span><p><b>Stability of money.</b> Monetary cooperation, stable exchange rates, a multilateral payment system. It lends temporarily to members with <b>balance of payments difficulties</b>, usually with conditions.</p></div>
<div class="fcard"><span class="flabel">World Bank</span><p><b>Fight against poverty.</b> Cheap loans, interest-free credit, grants and advice to developing countries for education, health and infrastructure. Its two parts: <b>IBRD</b> for middle-income and creditworthy poorer countries, <b>IDA</b> for the poorest.</p></div>
<div class="fcard"><span class="flabel">World Trade Organization (WTO)</span><p><b>Rules of trade.</b> It manages the agreements signed by the members, and offers a procedure for settling disputes, so that a trade quarrel does not turn into a political or military conflict.</p></div>
</div>
<div class="box"><p><b>Which one do we call?</b> The country is running out of foreign currency: IMF. It wants to build a water network: World Bank. Its neighbour has imposed an illegal tariff: WTO.</p></div>`],
      ['gp-tool', 'Tools', 'The tools of geopolitics', T`
<table class="t"><tr><th></th><th>Cooperative</th><th>Noncooperative</th></tr>
<tr><td><b>National security</b></td><td>alliances and defence agreements</td><td>armed conflict, espionage</td></tr>
<tr><td><b>Economic</b></td><td>free trade area, common market, economic and monetary union</td><td>domestic content rules, voluntary export restraints, nationalization</td></tr>
<tr><td><b>Financial</b></td><td>free exchange of currencies, open to foreign investment</td><td>restricted currencies, limited foreign investment, sanctions</td></tr></table>
<ul>
<li>A security tool may be <b>active</b> (in use now) or <b>threatened</b> (not in use, but likely).</li>
<li><b>Armed conflict</b> has the strongest effect on a region: it destroys capital and makes people flee.</li>
<li><b>Sanctions</b> limit the financial interests of a country, company or person. Often they accompany security tools.</li>
<li><b>Nationalization</b>: the state takes over companies or whole industries.</li>
</ul>
<deal sanc>
<p>Tools that connect countries <i>reduce</i> the probability of conflict, since it would hurt both sides. At the same time the mutual dependence creates a new risk: a problem spreads quickly from one country to the other.</p>`],
      ['gp-risk', 'Geopolitical risk', 'Geopolitical risk: types and three questions', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Event risk</span><p>We know <b>when</b>, but not what the result will be. Elections, referendums, the expiry of an agreement.</p></div>
<div class="fcard"><span class="flabel">Exogenous risk</span><p>Comes <b>unexpectedly</b>: outbreak of war, rebellion, terrorist attack.</p></div>
<div class="fcard"><span class="flabel">Thematic risk</span><p><b>Known</b> and develops slowly over many years: migration, climate change, cyber threats.</p></div>
</div>
<h3>Likelihood, impact, velocity</h3>
<viz risk>
<table class="t"><tr><th>Velocity</th><th>What does it affect?</th><th>For whom is it important?</th></tr>
<tr><td><b>High</b> (days, weeks)</td><td>market prices, flight to safe assets. A rare, extreme case is a <b>black swan</b>.</td><td>short-term investors. Those with a long horizon usually need not react.</td></tr>
<tr><td><b>Medium</b> (months)</td><td>costs, supply chains and investments of certain companies or industries</td><td>everybody</td></tr>
<tr><td><b>Low</b> (years)</td><td>environmental, social and governance (ESG) factors</td><td>long-term investors</td></tr></table>
<p>Cooperative, globalized countries are less exposed to armed conflict, but more to a break in supply chains. There is no country without risk, only different risks.</p>`],
      ['gp-inv', 'Impact on investments', 'What does it do to the value of investments?', T`
<p>A higher risk raises the risk premium demanded by investors, and so reduces the value of the same cash flow.</p>
<viz prem>
<h3>How do we analyse it?</h3>
<ol class="steps">
<li><b>Selection</b><p>Analysis costs time and money. We deal only with risks whose impact may be large.</p></li>
<li><b>Discrete or broad?</b><p>Does it affect one company or industry (discrete), or a whole country, region or the world (broad)?</p></li>
<li><b>Where is the business cycle?</b><p>The same shock hurts more in a recession than in an expansion.</p></li>
<li><b>Scenario analysis</b><p>Qualitative (stories) or quantitative (numbers and probabilities).</p></li>
<li><b>Signposts</b><p>Data that show in advance whether the probability is rising: market volatility, movement of troops, credit default swap spreads, diplomatic statements.</p></li>
</ol>
<viz scen>
<div class="box warn"><p><b>Do not react to everything.</b> History shows that markets usually recover from isolated events within weeks or months. Selling in a panic often causes a greater loss than the event itself.</p></div>`],
      ['gp-prac', 'In practice', 'How does a fund deal with the closing of a strait?', T`
<p>A fund holds shares of European chemical companies. One fifth of the region’s gas arrives through one sea strait.</p>
<ol class="steps">
<li><b>Naming the risk</b><span class="who">analyst</span><p>Closing of the strait: exogenous, high velocity, broad regional impact.</p></li>
<li><b>Exposure</b><span class="who">analyst</span><p>Energy is 30% of costs at company A, 8% at company B. If gas becomes 50% more expensive, the costs of A rise by 15%, those of B by 4%.</p></li>
<li><b>Probability</b><span class="who">geopolitical adviser</span><p>10% within a year, with the reasons written down so that it can be reviewed later.</p></li>
<li><b>Signposts</b><span class="who">analyst</span><p>Insurance prices for tankers, implied volatility of gas, naval exercises. Each has a value at which the probability is raised.</p></li>
<li><b>Decision</b><span class="who">portfolio manager</span><p>Replaces a part of A with B, and buys a small call option on gas. The cost is 0.2% of the portfolio a year.</p></li>
<li><b>Review</b><span class="who">risk committee</span><p>Every quarter: has the probability changed, and is the protection still worth its price?</p></li>
</ol>`],
    ],
    deals: {
      sanc: { w: 720, h: 265, aria: 'How a financial sanction works', nodes: { S: { x: 120, y: 60, label: 'Sanctioning country', sub: 'issues the ban', kind: 'me', w: 185 }, B: { x: 590, y: 60, label: 'International bank', sub: 'must obey', kind: 'bank', w: 180 }, T: { x: 590, y: 215, label: 'Sanctioned company', sub: 'loses its account', kind: 'mkt', w: 185 }, K: { x: 120, y: 215, label: 'Its foreign buyer', sub: 'cannot pay', w: 170 } },
        edges: [{ from: 'S', to: 'B', label: 'ban on dealing with it', color: 'c2', side: -1 }, { from: 'B', to: 'T', label: 'no payments', color: 'c2', dash: '6 4', side: -1 }, { from: 'K', to: 'T', label: 'payment blocked', color: 'muted', dash: '6 4', side: -1 }],
        caption: 'The sanctioning country does not touch the company itself. It is enough to forbid the banks to serve it, and trade stops even with buyers from third countries.' },
    },
    viz: { map: vizMap, risk: vizRisk, prem: vizPrem, scen: vizScen },
    qa: [
      ['Describe geopolitics from the viewpoint of cooperation and competition.', 'Geopolitics studies the relations of state and nonstate actors and the influence of geography on them. Countries cooperate in diplomatic, military, economic and cultural matters when it serves their national interests, which form a hierarchy with survival at the top. Resources, geography, culture, institutions and the length of the political cycle also have an influence. Cooperation is a scale and not a category: a country may cooperate in trade and compete in defence, and its position may change with a new government.', ['state and nonstate actors', 'national interest', 'resources, culture, institutions', 'a scale that changes']],
      ['Present the four archetypes of country behaviour.', '<b>Autarky</b>: neither cooperative nor globalized, aims at self-sufficiency, often with strong state control. <b>Hegemony</b>: globalized but not cooperative, a large country that influences others by its weight. <b>Bilateralism</b>: cooperative but nationalist, agreements with one partner at a time. <b>Multilateralism</b>: cooperative and globalized, extensive cooperation with many partners under common rules. A special case of it is regionalism, limited to neighbouring countries. Real countries rarely fit one box exactly.', ['two axes', 'autarky and multilateralism as extremes', 'hegemony globalized', 'bilateralism nationalist']],
      ['Compare the roles of the IMF, the World Bank and the WTO.', 'The <b>IMF</b> watches over the stability of the international monetary system, and lends temporarily to countries with balance of payments problems. The <b>World Bank</b> supports the long-term development of poorer countries with cheap loans, grants and knowledge, to reduce poverty. The <b>WTO</b> deals with the rules of trade between nations, manages agreements and settles disputes. In short: IMF money, World Bank development, WTO trade.', ['payments difficulties', 'development and poverty', 'rules and disputes']],
      ['What are the three types of geopolitical risk? Give an example of each.', '<b>Event risk</b>: the date is known, the result is not, for example a presidential election. <b>Exogenous risk</b>: an unexpected event, for example the outbreak of a war. <b>Thematic risk</b>: a known process that develops over a long time, for example migration, climate change or cyber attacks. The distinction matters because they need different preparation: we can prepare for event risk before the date, need permanent protection or reserves against exogenous risk, and build thematic risk into long-term asset allocation.', ['known date', 'unexpected', 'slow and known', 'different preparation']],
      ['How would you decide which geopolitical risks to analyse?', 'I ask three questions. How <b>likely</b> is it? How large would its <b>impact</b> on my investments be, and is it discrete or broad? What is its <b>velocity</b>? Risks with a small impact are set aside even if they are likely. An investor with a long horizon rarely has to react to short-term shocks, and pays more attention to thematic risks. For the selected risks I run scenario analysis and choose signposts that show if the probability is changing. The probabilities remain subjective, so I also check what happens if they are twice as high.', ['likelihood', 'impact, discrete or broad', 'velocity and horizon', 'scenarios and signposts']],
    ],
    probs: [
      ['Expected loss', 'Risk A: likelihood 60%, loss 3%. Risk B: likelihood 8%, loss 30%. Which has the larger expected loss, and which deserves more attention?', [
        ['Risk A', T`$$60\%\cdot 3\% = 1.8\%$$`],
        ['Risk B', T`$$8\%\cdot 30\% = 2.4\%$$`],
        ['Interpretation', 'B is larger by expected loss too, but the real reason for attention is that a 30% loss could endanger the client’s goals. A 3% loss is an ordinary bad month.']]],
      ['Value of a risk premium', 'A share will pay a dividend of 4 next year, growing at 2% a year. The required return was 9%. Because of a neighbouring conflict investors now demand 10.5%. By how much does the value fall?', [
        ['Before', T`$$\frac{4}{0.09 - 0.02} = 57.14$$`],
        ['After', T`$$\frac{4}{0.105 - 0.02} = 47.06$$`],
        ['Change', T`$$\frac{47.06}{57.14} - 1 = -17.6\%$$`],
        ['Interpretation', 'The company has not lost a single customer. Only the discount rate has changed.']]],
      ['Scenario analysis', 'Calm: 70%, return 9%. Trade war: 25%, return −8%. Armed conflict: 5%, return −40%. What is the expected return? What if the probability of conflict is really 15% (and calm 60%)?', [
        ['Original', T`$$0.7\cdot 9 + 0.25\cdot(-8) + 0.05\cdot(-40) = 6.3 - 2.0 - 2.0 = 2.3\%$$`],
        ['Modified', T`$$0.6\cdot 9 - 2.0 - 0.15\cdot 40 = 5.4 - 2.0 - 6.0 = -2.6\%$$`],
        ['Interpretation', 'The sign of the result depends on a probability that nobody can measure. Therefore a range is more honest than a single number.']]],
      ['Classification', 'Which archetype, tool or risk is it? (a) A country signs separate trade agreements with 14 partners, and does not join any bloc. (b) A government takes over the copper mines. (c) A referendum next June. (d) Rising sea level near the ports.', [
        ['(a)', 'Bilateralism: cooperative, but one partner at a time.'],
        ['(b)', 'Nationalization, a noncooperative economic tool.'],
        ['(c)', 'Event risk: the date is known.'],
        ['(d)', 'Thematic risk with low velocity.']]],
    ],
    mcq: [
      ['A country is open to world trade and capital, but influences others with its size instead of reaching agreements. This is:', ['hegemony', 'bilateralism', 'multilateralism'], 0, 'Globalized but not cooperative.'],
      ['Autarky is characterized by:', ['cooperation and globalization', 'cooperation and nationalism', 'noncooperation and nationalism'], 2, 'It aims at self-sufficiency.'],
      ['Which is a nonstate actor?', ['A central government', 'A multinational company', 'A ministry of defence'], 1, 'It influences international relations without government authority.'],
      ['Which organization lends to a country that cannot pay for its imports because it has run out of foreign currency?', ['IMF', 'World Bank', 'WTO'], 0, 'This is a balance of payments difficulty.'],
      ['The main task of the WTO is:', ['financing infrastructure', 'the rules of international trade and the settlement of disputes', 'stabilizing exchange rates'], 1, 'The first is the World Bank’s task, the last the IMF’s.'],
      ['The date of a presidential election is known, its result is not. For investors this is:', ['event risk', 'exogenous risk', 'thematic risk'], 0, 'Known date, unknown outcome.'],
      ['A noncooperative economic tool is:', ['a customs union', 'nationalization', 'currency exchange restrictions'], 1, 'Restrictions on currencies are a financial tool, and a customs union is cooperative.'],
      ['The velocity of a geopolitical risk means:', ['its probability', 'the size of its effect', 'how quickly it affects the value of investments'], 2, 'The other two are likelihood and impact.'],
      ['Which risk is most important for a pension fund with a 40-year horizon?', ['Exogenous risk with high velocity', 'Thematic risk', 'Black swan risk'], 1, 'Its effects last for decades. The fund can usually wait out short shocks.'],
      ['Cooperative and globalized countries probably have a:', ['lower risk of armed conflict and a higher risk of supply chain disruption', 'lower risk of both', 'higher risk of both'], 0, 'Mutual dependence protects them from one and exposes them to the other.'],
      ['A signpost in the analysis of geopolitical risk is:', ['data that shows a change in the likelihood of an event', 'the largest possible loss', 'a treaty between two countries'], 0, 'For example market volatility.'],
      ['The effect of a geopolitical shock on investment values is typically largest when the economy is:', ['expanding', 'at its peak', 'in recession'], 2, 'Then companies and investors are already weak.'],
    ],
    sum: {
      formTitle: 'Which question, and which category?',
      formHead: ['The question mentions', 'Answer', 'Watch out for'],
      formulas: [
        ['cooperative + globalized', 'multilateralism', 'only with neighbours: regionalism'],
        ['cooperative + nationalist', 'bilateralism', 'it may have many partners, but one at a time'],
        ['not cooperative + globalized', 'hegemony', 'open, but not cooperative'],
        ['not cooperative + nationalist', 'autarky', 'self-sufficiency'],
        ['known date', 'event risk', 'the result is unknown'],
        ['unexpected', 'exogenous risk', 'black swan: rare and extreme'],
        ['long, known process', 'thematic risk', 'low velocity'],
      ],
      mistakes: [['Mixing up hegemony and bilateralism.', 'Hegemony is open and does not cooperate. Bilateralism cooperates and is nationalist.'], ['Mixing up the IMF and the World Bank.', 'IMF: temporary payment problems. World Bank: long-term development.'], ['Calling sanctions an economic tool.', 'In this classification they are a financial tool.'], ['“We must react to every news item.”', 'Only if its impact is large and its velocity matters on our horizon.']],
      terms: [['geopolitics', 'relations of countries and the influence of geography on them'], ['soft power', 'influence without force'], ['regionalism', 'multilateral cooperation with neighbours'], ['foreign direct investment', 'ownership of production capacity abroad'], ['sanctions', 'restriction of the financial interests of an actor'], ['black swan', 'rare, extreme, unexpected event'], ['likelihood, impact, velocity', 'the three dimensions of a risk'], ['signpost', 'data that signals a change in likelihood']],
      goals: [['Describe geopolitics from the viewpoint of cooperation and competition', '<a href="#gp-actor">Part 1</a>, T1'], ['Describe geopolitics and its relation to globalization', '<a href="#gp-map">Part 2</a>, T2'], ['Describe the World Bank, the IMF and the WTO', '<a href="#gp-org">Part 3</a>, T3'], ['Describe the tools of geopolitics and their effects', '<a href="#gp-tool">Part 4</a>, P4'], ['Describe geopolitical risk and its impact on investments', '<a href="#gp-risk">Parts 5 and 6</a>, T4, T5, P1, P2, P3']],
      note: '<b>Which year is your exam?</b> The economics readings of Level I are the same in 2026 and 2027.',
    },
    terms: [['nonstate actors', 'Companies, organizations and individuals who influence events without being a government.'], ['risk premium', 'Extra return demanded for bearing risk.'], ['foreign direct investment', 'Ownership of a factory or company in another country.'], ['balance of payments', 'The record of all payments between a country and the rest of the world.'], ['voluntary export restraints', 'A country limits its own exports, usually to avoid a tariff.'], ['domestic content rules', 'A fixed share of the product must be made at home.'], ['nationalization', 'The state takes over companies or industries.'], ['black swan', 'A very rare, extreme event that surprises everyone.'], ['stress test', 'A calculation of the loss in an extreme but possible situation.'], ['implied volatility', 'The volatility that option prices contain.'], ['supply chains', 'The series of suppliers from raw material to finished product.'], ['scenario analysis', 'Calculating the result under several possible futures.']],
  });
})();
