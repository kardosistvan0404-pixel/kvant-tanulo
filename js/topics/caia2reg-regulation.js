/* CAIA Level II · Ethics, Regulation, ESG · 3. Global Regulation
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace, sp } = KT.tools;
  const h1 = sp(p1), s1 = sp(n1);

  function vizUS(root) {
    const f = frame(root, 'With whom must the adviser register? (United States)', 'Simplified decision according to the curriculum; money in millions of dollars. State rules differ.');
    const a = slider(f.ctr, { label: 'Assets under management', min: 5, max: 400, step: 5, value: 130, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Clients (1: only private funds, 2: also managed accounts)', min: 1, max: 2, step: 1, value: 1, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'State requires registration (0: no, 1: yes)', min: 0, max: 1, step: 1, value: 1, format: n0 }, upd);
    function upd() {
      const A = a.value, only = m.value === 1; let r, w;
      if (A < 25) { r = s.value ? 'State authority' : 'None'; w = 'below 25 million: small adviser, a matter for the state'; }
      else if (A < 100) { r = s.value ? 'State authority' : 'SEC'; w = '25 to 100 million: mid-sized; the state, or the SEC if the state does not require it'; }
      else if (only && A < 150) { r = 'Exempt reporting adviser'; w = 'only private funds, below 150 million: exempt, but a part of Form ADV must be filed'; }
      else { r = 'SEC'; w = only ? '150 million or more in private funds' : 'above 100 million with managed accounts'; }
      const L = [['Below 25: state or none', A < 25], ['25–100: state, otherwise SEC', A >= 25 && A < 100], ['100–150, only private funds: exempt, reports', A >= 100 && A < 150 && only], ['100–150 with managed accounts: SEC', A >= 100 && A < 150 && !only], ['150 and above: SEC', A >= 150]];
      f.plot.innerHTML = table(['Range', 'Applies'], L.map(([x, y]) => [x, y ? 'yes' : '–']), [L.findIndex(q => q[1])]);
      f.out.innerHTML = `<span>Result: <b>${r}</b></span><span>${A >= 150 ? 'Form PF is also required above 150 million in private funds.' : 'No Form PF.'}</span>`;
      explain(f.calc, [
        ['Reason:', T`\text{${w}}`],
        ['Independently of registration the prohibition of fraud and fiduciary duty apply to everybody.', null],
        ['If derivatives are traded, registration with the CFTC (as pool operator or trading adviser) may be needed separately.', null],
      ]);
    }
    upd();
  }

  function vizExempt(root) {
    const f = frame(root, 'Which exemption fits the fund?', 'Two separate statutes have to be passed: offering of the units (Securities Act) and the fund itself (1940 Act).');
    const n = slider(f.ctr, { label: 'Number of investors', min: 5, max: 600, step: 5, value: 140, format: n0 }, upd);
    const q = slider(f.ctr, { label: 'Of them qualified purchasers', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    const u = slider(f.ctr, { label: 'Not accredited investors', min: 0, max: 50, step: 1, value: 0, format: n0 }, upd);
    const g = slider(f.ctr, { label: 'Public advertising (0: no, 1: yes)', min: 0, max: 1, step: 1, value: 0, format: n0 }, upd);
    function upd() {
      const o1 = n.value <= 100, o2 = q.value >= 1 && u.value === 0, off = g.value ? u.value === 0 : u.value <= 35, r = [
        ['Offering: Rule 506(b), no advertising', !g.value && u.value <= 35], ['Offering: Rule 506(c), advertising allowed', !!g.value && u.value === 0], ['Fund: 3(c)(1), at most 100 owners', o1], ['Fund: 3(c)(7), only qualified purchasers', o2]];
      f.plot.innerHTML = table(['Route', 'Open?'], r.map(([a, b]) => [a, b ? 'yes' : 'no']), r.map((x, i) => x[1] ? i : -1).filter(i => i >= 0));
      f.out.innerHTML = `<span>Private fund possible: <b>${off && (o1 || o2) ? 'yes' : 'no'}</b></span>${off && (o1 || o2) ? '' : `<span>Problem: ${!off ? 'offering' : 'number and type of owners'}</span>`}`;
      explain(f.calc, [
        ['Offering:', T`\text{${g.value ? `advertising, so all must be accredited and verified: ${u.value} are not` : `without advertising at most 35 may be not accredited: ${u.value}`}}`],
        ['Fund:', T`${n.value} ${o1 ? T`\le` : T`\gt`} 100;\quad \text{qualified: } ${P(q.value, 0)}`],
        ['Accredited (individual): net worth above 1 million without the home, or income above 200,000 (300,000 with a spouse) for two years. Qualified purchaser: 5 million of investments; institution: 25 million.', null],
      ]);
    }
    upd();
  }

  function vizEU(root) {
    const f = frame(root, 'Full authorisation or registration? (AIFMD)', 'Manager established in the European Union, money in million euros.');
    const a = slider(f.ctr, { label: 'Assets under management', min: 10, max: 900, step: 10, value: 320, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Leverage (0: no, 1: yes)', min: 0, max: 1, step: 1, value: 0, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'No redemption for … years', min: 0, max: 12, step: 1, value: 10, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Number of countries of distribution', min: 1, max: 27, step: 1, value: 6, format: n0 }, upd);
    function upd() {
      const lim = !l.value && r.value >= 5 ? 500 : 100, full = a.value >= lim, cp = 60 + 5 * (c.value - 1), cn = 25 + 35 * (c.value - 1);
      f.plot.innerHTML = bars([['Assets', 100 * a.value / 900, full ? C2 : C3, n0(a.value)], ['Threshold', 100 * lim / 900, MUTED, n0(lim)], ['Cost with passport', cp / 9.5, C1, n0(cp) + ' th'], ['Cost country by country', cn / 9.5, C4, n0(cn) + ' th']].map(([x, w, k, t]) => ({ label: x, off: 0, w: Math.min(100, w), color: k, text: t })));
      f.out.innerHTML = `<span><b>${full ? 'Full authorisation' : 'Registration is enough'}</b></span><span>Marketing passport: <b>${full ? 'yes' : 'no'}</b></span><span>Cheaper for distribution: <b>${cp < cn ? 'passport' : 'country by country'}</b></span>`;
      explain(f.calc, [
        ['Threshold:', T`\text{${lim === 500 ? 'unleveraged and closed for at least 5 years: 500' : 'general: 100'}}\ \text{million}`],
        ['Yearly cost with the passport (assumed 60 + 5 per additional country, thousand):', T`60 + 5\cdot ${c.value - 1} = ${cp}`],
        ['Under national private placement regimes (assumed 25 + 35 per additional country):', T`25 + 35\cdot ${c.value - 1} = ${cn}`],
        ['A small manager may choose full authorisation voluntarily in order to obtain the passport.', null],
      ]);
    }
    upd();
  }

  function vizCost(root) {
    const f = frame(root, 'Compliance has economies of scale', 'Fixed cost of rules as a share of assets: why do small managers merge or disappear?');
    const a = slider(f.ctr, { label: 'Assets (million)', min: 25, max: 3000, step: 25, value: 200, format: n0 }, upd);
    const x = slider(f.ctr, { label: 'Fixed cost of compliance (million a year)', min: 0.1, max: 3, step: 0.1, value: 0.7, format: n1 }, upd);
    const v = slider(f.ctr, { label: 'Variable cost (basis points)', min: 0, max: 20, step: 1, value: 3, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Management fee', min: 0.005, max: 0.025, step: 0.0025, value: 0.015, format: p2 }, upd);
    function upd() {
      const c = A => x.value / A + v.value / 1e4, X = linspace(25, 3000, 150), be = x.value / Math.max(1e-6, 0.1 * m.value - v.value / 1e4);
      draw(f.plot, { height: 200, x: { domain: [0, 3000], label: 'Assets (million)', format: n0 }, y: { domain: [0, 0.03], label: 'Cost / assets', format: p1 }, legend: [{ label: 'compliance', color: C2 }, { label: 'management fee', color: C1 }], series: [{ type: 'hline', value: m.value, color: C1, dash: true }, { type: 'line', data: X.map(A => [A, Math.min(0.03, c(A))]), color: C2, width: 3 }, { type: 'points', data: [[a.value, Math.min(0.03, c(a.value))]], color: C3, r: 7 }] });
      f.out.innerHTML = `<span>Compliance: <b>${p2(c(a.value))}</b> of assets, <b>${p0(c(a.value) / m.value)}</b> of the fee income</span><span>${0.1 * m.value > v.value / 1e4 ? `Below 10% of the fee from: <b>${n0(be)} million</b>` : 'It cannot fall below 10% of the fee'}</span>`;
      explain(f.calc, [
        ['Cost ratio:', T`\frac{${F(x.value, 1)}}{${a.value}} + ${F(v.value / 1e4, 4)} = ${P(c(a.value), 2)}`],
        ['Share of fee income:', T`\frac{${P(c(a.value), 2)}}{${P(m.value, 2)}} = ${P(c(a.value) / m.value, 0)}`],
        ['A regulation intended for protection may also protect large firms from small competitors. This is what the capture theory points out.', null],
      ]);
    }
    upd();
  }

  function vizOZ(root) {
    const f = frame(root, 'Rule as a source of return: qualified opportunity zone', 'A capital gain is reinvested in a designated zone, and the gain earned there is tax-free after ten years. Simplified; the postponement of the original tax is ignored.');
    const r = slider(f.ctr, { label: 'Return in the zone', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const o = slider(f.ctr, { label: 'Return elsewhere', min: 0, max: 0.12, step: 0.005, value: 0.07, format: p1 }, upd);
    const t = slider(f.ctr, { label: 'Capital gains tax', min: 0, max: 0.35, step: 0.01, value: 0.24, format: p0 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 1, max: 20, step: 1, value: 10, format: n0 }, upd);
    function upd() {
      const free = n.value >= 10, G = (1 + r.value) ** n.value, z = free ? G : 1 + (G - 1) * (1 - t.value), H = (1 + o.value) ** n.value, e = 1 + (H - 1) * (1 - t.value), az = z ** (1 / n.value) - 1, ae = e ** (1 / n.value) - 1, be = e ** (1 / n.value) - 1;
      f.plot.innerHTML = bars([['Zone, after tax', az, C1], ['Elsewhere, after tax', ae, C2], ['Elsewhere, before tax', o.value, MUTED]].map(([x, v, c]) => ({ label: x, off: 0, w: Math.min(100, 750 * v), color: c, text: p2(v) })));
      f.out.innerHTML = `<span>Better: <b>${az > ae ? 'the zone' : 'elsewhere'}</b></span><span>${free ? `Return in the zone at which they are equal: <b>${p2(be)}</b>` : 'Below ten years there is no exemption'}</span>`;
      explain(f.calc, [
        ['Zone:', free ? T`1.${String(Math.round(1000 * r.value)).padStart(3, '0')}^{${n.value}} = ${F(z, 3)}` : T`1 + (${F(G, 3)} - 1)(1 - ${F(t.value, 2)}) = ${F(z, 3)}`],
        ['Elsewhere:', T`1 + (${F(H, 3)} - 1)(1 - ${F(t.value, 2)}) = ${F(e, 3)}`],
        ['The advantage tends to be built into land prices: the first ones gain, the latecomers pay for it. In addition, a change of the law is a risk.', null],
      ]);
    }
    upd();
  }

  const vizWho = root => caseLab(root, 'Which authority is it?', '', [
    ['Self-regulatory organisation that supervises broker-dealers in the United States.', 1, '', 'FINRA, under the supervision of the SEC.'],
    ['Registers investment advisers with large assets, and receives Form ADV.', 0, '', 'SEC.'],
    ['Supervises commodity pool operators.', 2, '', 'CFTC (with the NFA as self-regulator).'],
    ['Drafts technical standards for the AIFMD, and mediates between member states.', 3, '', 'ESMA.'],
    ['Licenses fund managers in Singapore.', 4, '', 'MAS.'],
    ['Authorises public funds in Hong Kong.', 5, '', 'SFC.'],
    ['Macroprudential supervision of the financial system in the European Union.', 6, '', 'ESRB.'],
  ], ['SEC', 'FINRA', 'CFTC', 'ESMA', 'MAS', 'SFC', 'ESRB']);

  const vizTheory = root => caseLab(root, 'Public interest or capture?', 'Which theory explains it more naturally?', [
    ['After fraud cases an independent custodian is made compulsory for every fund.', 0, '', 'Protection against information asymmetry.'],
    ['Large banks propose a costly reporting system that small competitors cannot afford.', 1, '', 'The regulated group shapes the rule for its own benefit.'],
    ['Capital requirement for institutions whose failure would shake the whole system.', 0, '', 'Externality.'],
    ['The profession decides who may enter, and the number of licences has not changed for 20 years.', 1, '', 'Barrier to entry.'],
    ['Prospectuses must contain the risks in a uniform form.', 0, '', 'Transparency.'],
  ], ['Public interest', 'Capture (private interest)']);

  KT.chapter({
    id: 'caia2reg/regulation', level: 'C2',
    kicker: 'CAIA Level II · Ethics, Regulation, ESG',
    title: 'Global Regulation',
    lead: 'A private fund lives on exemptions: it is allowed much because it is offered to few. We go through who must register with whom in the United States, how the European passport works, what differs in Hong Kong, Singapore, South Korea and Japan, and why a new rule is not only a cost but also an opportunity.',
    tex: T`\text{private fund} = \htmlClass{c-beta}{\text{few or wealthy investors}} + \htmlClass{c-prem}{\text{no public offering}}`,
    legend: [['c-beta', 'who may enter'], ['c-prem', 'how it may be sold']],
    story: [
      ['rg-why', '<path d="M60 8 V54 M26 18 H94 M26 18 L14 40 H38 Z M94 18 L82 40 H106 Z M44 56 H76" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="60" cy="12" r="5" fill="var(--hero-accent)"/>', 'Why regulate?', 'Principles and theories'],
      ['rg-us', '<rect x="14" y="12" width="92" height="40" fill="none" stroke="currentColor" stroke-width="4"/><path d="M14 24 H106 M14 36 H106" stroke="currentColor" stroke-width="3"/><rect x="14" y="12" width="36" height="24" fill="var(--hero-accent)"/>', 'United States', 'Registration and exemptions'],
      ['rg-eu', '<g fill="var(--hero-accent)"><circle cx="60" cy="10" r="4"/><circle cx="76" cy="16" r="4"/><circle cx="82" cy="32" r="4"/><circle cx="76" cy="48" r="4"/><circle cx="60" cy="54" r="4"/><circle cx="44" cy="48" r="4"/><circle cx="38" cy="32" r="4"/><circle cx="44" cy="16" r="4"/></g><rect x="6" y="4" width="108" height="56" fill="none" stroke="currentColor" stroke-width="3"/>', 'Europe', 'UCITS, AIFMD, passport'],
      ['rg-asia', '<path d="M12 50 Q36 20 60 40 T108 16" fill="none" stroke="currentColor" stroke-width="4"/><g fill="var(--hero-accent)"><circle cx="24" cy="36" r="6"/><circle cx="50" cy="35" r="6"/><circle cx="78" cy="40" r="6"/><circle cx="102" cy="20" r="6"/></g>', 'Asia', 'Four markets, four systems'],
    ],
    secs: [
      ['rg-theory', 'Theory', 'Theory: the bargain of private funds', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Registration</b><p>Entry in the authority’s register, with disclosure and inspection.</p></div>
<div><b>Exemption</b><p>Release from a rule if conditions are met.</p></div>
<div><b>Accredited investor</b><p>Wealthy or high-income investor who can bear loss.</p></div>
<div><b>Private placement</b><p>Offering without a public issue.</p></div>
<div><b>UCITS</b><p>European retail fund: open-ended, liquid.</p></div>
<div><b>AIF, AIFM</b><p>European alternative fund, and its manager.</p></div>
<div><b>Passport</b><p>Authorised in one member state, distributed in all.</p></div>
<div><b>Self-regulatory organisation</b><p>Industry body with official powers.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1911 Kansas required a licence for securities, because salesmen were selling farmers companies that had, as a judge put it, no more basis than “so many feet of blue sky”. State securities laws are still called <b>blue sky laws</b>. Federal legislation followed only after 1929; its first administrator was Joseph Kennedy, himself a former speculator: Roosevelt is said to have remarked that it takes one to catch one. The Investment Company Act of 1940 exempted funds with at most 100 owners, meant for family companies; this narrow door is the one through which hedge funds later entered. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea</h3>
<p>The traditional <b>bargain</b>: a private fund accepts a narrow circle of investors and gives up advertising; in return it may use leverage, short selling, illiquid assets and performance fees. The assumption is that wealthy investors can protect themselves. Every question in this chapter is a version of two: <b>who may buy, and how may it be sold?</b></p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. Wealth means expertise.</b> The definition measures money, not knowledge; this is its most frequent criticism.</p>
<p><b>2. Disclosure is enough.</b> It presumes that investors read and understand it.</p>
<p><b>3. The rules stay as they are.</b> They change constantly. This chapter shows the state described in the curriculum; recent changes are in <a href="#/caia2reg/regulation27">Global Regulation Today</a>.</p>
<p><b>4. Borders matter.</b> The place of the manager, of the fund and of the investor may bring in three legal systems at once.</p>
</div>`],
      ['rg-why', 'Why regulate?', 'Why regulate, and who gains by it?', T`
<table class="t"><tr><th>Principle</th><th>Meaning</th></tr>
<tr><td>Transparency</td><td>material information for everybody</td></tr>
<tr><td>Market integrity, fairness</td><td>no manipulation, no insider trading</td></tr>
<tr><td>Protection of the system</td><td>rule of law, stability of the economy</td></tr></table>
<viz theory>
<p><b>Public interest theory:</b> people act through the government for the benefit of society, correcting market failures. <b>Capture theory:</b> regulated groups turn the rules to their own benefit. In reality regulation is a compromise.</p>
<viz cost>
<p><b>Regulation as a source of return:</b> new capital rules after 2008 made lending expensive for banks → private credit funds took over. A tax relief makes an investment worthwhile that would not be otherwise:</p>
<viz oz>`],
      ['rg-us', 'United States', 'United States: who, with whom, under which statute?', T`
<viz who>
<table class="t"><tr><th>Statute</th><th>What does it regulate?</th></tr>
<tr><td>Securities Act, 1933</td><td>issue of securities: registration or exemption</td></tr>
<tr><td>Securities Exchange Act, 1934</td><td>secondary market, exchanges, brokers</td></tr>
<tr><td>Investment Advisers Act, 1940</td><td>advisers: registration, fiduciary duty</td></tr>
<tr><td>Investment Company Act, 1940</td><td>investment companies (mutual funds)</td></tr>
<tr><td>Dodd–Frank Act, 2010</td><td>systemic stability, registration of private fund advisers</td></tr></table>
<viz us>
<p>Foreign manager: must register if it has 15 or more clients and investors in the United States and 25 million or more of assets from them, unless the private fund adviser exemption (below 150 million) applies.</p>
<viz exempt>
<table class="t"><tr><th>Duty of a registered adviser</th><th>Content</th></tr>
<tr><td>Form ADV</td><td>Part 1 for the authority; Part 2 for clients: fees, conflicts, disciplinary matters; yearly update</td></tr>
<tr><td>Form PF</td><td>size, leverage, concentration, liquidity (from 150 million)</td></tr>
<tr><td>Chief compliance officer</td><td>written policies, yearly review</td></tr>
<tr><td>Code of ethics</td><td>reporting private trades; prior approval of new issues and private placements</td></tr>
<tr><td>Marketing</td><td>no misleading statements, no cherry-picked results</td></tr></table>
<p><b>Inspections:</b> regular; for cause (a tip or complaint); sweep (one topic at many firms). <b>Other reports:</b> holding above 5% of a class of listed shares; at least 100 million of listed shares under discretion.</p>`],
      ['rg-eu', 'Europe', 'Europe: UCITS, AIFMD and the passport', T`
<deal pass>
<table class="t"><tr><th></th><th>UCITS</th><th>AIF</th></tr>
<tr><td>What is regulated?</td><td>the fund itself</td><td>the manager, not the fund directly</td></tr>
<tr><td>Investor</td><td>retail</td><td>mostly professional</td></tr>
<tr><td>Assets</td><td>liquid, listed</td><td>anything: private equity, property, hedge fund</td></tr>
<tr><td>Leverage</td><td>strict limit</td><td>“reasonable” limit set by the manager</td></tr>
<tr><td>Liquidity</td><td>frequent redemption</td><td>according to strategy, may be closed-end</td></tr></table>
<viz eu>
<table class="t"><tr><th>Requirement of the AIFMD</th><th>Content</th></tr>
<tr><td>authorisation, own capital</td><td>in the home member state</td></tr>
<tr><td>remuneration</td><td>limits for managers and risk-takers</td></tr>
<tr><td>risk management</td><td>functionally and hierarchically separate from portfolio management; stress tests</td></tr>
<tr><td>depositary, independent valuation</td><td>safekeeping, control</td></tr>
<tr><td>disclosure</td><td>strategy, valuation, liquidity, fees, preferential treatment of any investor</td></tr>
<tr><td>acquisition of control</td><td>report above 50% of an unlisted company</td></tr>
<tr><td>asset stripping ban</td><td>for two years no distribution or capital reduction that hollows out the company</td></tr></table>
<p><b>Supervision:</b> national authorities + ESMA (markets), EBA (banks), EIOPA (insurance, pensions), ESRB (the system as a whole). <b>Lamfalussy process:</b> 1 framework legislation → 2 implementing measures (Commission) → 3 consistent application (authorities’ guidelines) → 4 enforcement. <b>Home state:</b> where the manager is authorised; <b>host state:</b> where the fund is marketed. In a dispute ESMA mediates; a member state may refuse cooperation if it would harm its sovereignty or security.</p>
<p><b>Domiciles:</b> Luxembourg (e.g. the RAIF, which needs no prior approval) and Ireland (e.g. the ICAV). Exempt: holding companies, family offices without outside money, pension institutions, central banks, intra-group funds.</p>`],
      ['rg-asia', 'Asia', 'Asia: four markets', T`
<table class="t"><tr><th></th><th>Authority</th><th>Law</th><th>Characteristics</th></tr>
<tr><td>Hong Kong</td><td>SFC</td><td>Securities and Futures Ordinance</td><td>licence for the manager; private placement: to at most 50 persons, or from a minimum of 500,000 HKD, or to professional investors only</td></tr>
<tr><td>Singapore</td><td>MAS</td><td>Securities and Futures Act</td><td>licence or registration; simplified up to 30 qualified investors and 250 million SGD; lighter regime for venture capital</td></tr>
<tr><td>South Korea</td><td>FSC, inspection: FSS</td><td>FSCMA</td><td>foreign funds are registered; sale only through a local distributor, also to professionals</td></tr>
<tr><td>Japan</td><td>FSA</td><td>FIEA</td><td>registration; the Article 63 exemption is limited and laborious</td></tr></table>
<p><b>Cross-border attempts:</b> ASEAN CIS Framework, Asia Region Funds Passport. They are far less uniform than the European passport. In several countries an <b>unsolicited</b> purchase (the investor makes the first contact) does not require registration; but it must be provable.</p>`],
      ['rg-prac', 'In practice', 'How is it done in practice? One fund on three continents', T`
<ol class="steps">
<li><b>Goal</b><span class="who">founders, Boston</span><p>Long-short fund, 180 million. Investors: American foundations, a Dutch pension fund, a family office in Singapore.</p></li>
<li><b>Adviser</b><span class="who">counsel</span><p>Above 150 million: registration with the SEC, Form ADV, Form PF, compliance officer.</p></li>
<li><b>Fund structure</b><p>Delaware partnership for taxable Americans, Cayman company for the others, with a common master fund.</p></li>
<li><b>Exemptions</b><p>Rule 506(b): no advertising. Section 3(c)(7): only qualified purchasers, since more than 100 owners are expected.</p></li>
<li><b>Netherlands</b><p>No passport for a non-European manager: notification under the national private placement regime.</p></li>
<li><b>Singapore</b><p>Offer to accredited investors under an exemption, through a licensed local intermediary.</p></li>
<li><b>Website</b><p>Name and address only; documents behind a password after checking the investor’s status.</p></li>
<li><b>Calendar</b><p>Table of 22 yearly deadlines by country; the first year costs 410,000 in total, 0.23% of assets.</p></li>
</ol>`],
    ],
    deals: { pass: { w: 740, h: 270, aria: 'European marketing passport', nodes: { M: { x: 100, y: 65, label: 'Manager', sub: 'AIFM', kind: 'me', w: 130 }, H: { x: 370, y: 65, label: 'Home authority', sub: 'authorises once', kind: 'bank', w: 150 }, E: { x: 640, y: 65, label: 'ESMA', sub: 'coordinates', kind: 'mkt', w: 130 }, A: { x: 370, y: 200, label: 'Host countries', sub: 'professional investors', kind: 'mkt', w: 170 } }, edges: [{ from: 'M', to: 'H', label: 'application', color: 'c1', lane: 1 }, { from: 'H', to: 'M', label: 'licence', color: 'c3', lane: 1 }, { from: 'H', to: 'E', label: 'reports', color: 'c4', dash: true }, { from: 'H', to: 'A', label: 'notification', color: 'c3' }], caption: 'One authorisation, one notification, distribution to professional investors in every member state. Without a passport each host country must be asked separately.' } },
    viz: { theory: vizTheory, cost: vizCost, oz: vizOZ, who: vizWho, us: vizUS, exempt: vizExempt, eu: vizEU },
    qa: [
      ['Compare the public interest and capture theories of regulation.', 'Public interest: people act through government for society’s benefit; regulation corrects market failures such as information asymmetry and externalities. Capture: the regulated group influences the rules for its own benefit, for instance by raising barriers to entry. A fixed compliance cost, for example, protects investors and large incumbents at the same time.', ['market failure', 'private benefit', 'example']],
      ['Explain how a hedge fund avoids registering its units and the fund itself in the United States.', 'Two statutes: under the Securities Act the units are sold as a private placement, typically under Rule 506, to accredited investors; without general solicitation at most 35 others may join. Under the Investment Company Act either Section 3(c)(1), at most 100 owners, or 3(c)(7), only qualified purchasers, applies, in both cases without a public offering.', ['Rule 506', '3(c)(1)', '3(c)(7)']],
      ['Contrast UCITS and AIFs.', 'UCITS regulates the product: open-ended, liquid, diversified, strict leverage limits, sold to retail investors. The AIFMD regulates the manager: any other fund, mostly for professional investors, with reasonable leverage set by the manager, a depositary, risk management and reporting. Both have a passport.', ['product vs manager', 'retail vs professional', 'leverage, liquidity']],
      ['What are the advantages of the marketing passport, and who cannot use it?', 'With authorisation in one member state, funds can be marketed to professional investors in all others after a notification, which saves cost and time. Managers below the threshold who are only registered do not have it, nor do non-European managers in practice; they rely on national private placement regimes, country by country.', ['one authorisation', 'small managers', 'national regimes']],
      ['Why can regulatory change be a source of return for alternative funds?', 'Rules that burden one group leave its place to others: private credit grew after bank capital requirements were tightened. Tax incentives, such as opportunity zones, make projects worthwhile. The advantage tends to be built into prices, and may be withdrawn, so regulatory risk must be analysed as well.', ['private credit', 'tax incentive', 'priced in, reversible']],
    ],
    probs: [
      ['Determine and justify (4 points)', 'With whom must the adviser register in the United States? (a) 140 million, only private funds. (b) 140 million, two hedge funds and managed accounts. (c) 60 million; the state requires registration.', [
        ['(a)', 'Exempt private fund adviser (below 150 million); files a part of Form ADV.'],
        ['(b)', 'SEC: above 100 million and not only private funds.'],
        ['(c)', 'State authority: mid-sized adviser.']]],
      ['Choose an exemption (4 points)', 'Fund with 160 investors, all of them accredited, 20 with only 2 million of investments; no advertising. Is it possible? What should be changed?', [
        ['Offering', 'Rule 506(b) in order.'],
        ['3(c)(1)', T`$$160 \gt 100:\ \text{no}$$`],
        ['3(c)(7)', '20 are not qualified purchasers (5 million): no.'],
        ['Solution', 'Two parallel funds: 3(c)(7) for 140 investors, 3(c)(1) for the 20; or excluding the 20.']]],
      ['European threshold (3 points)', 'Manager in Lisbon: (a) 380 million, closed-end for 8 years, unleveraged; (b) the same with leverage. Authorisation?', [
        ['(a)', 'Below 500 million, unleveraged, no redemption for 5 years: registration is enough, but no passport.'],
        ['(b)', 'With leverage the threshold is 100 million: full authorisation.']]],
      ['Cost of compliance (3 points)', 'Fixed cost 0.9 million, variable cost 2 basis points. Assets 150 million and 1,500 million. Ratio to assets?', [
        ['150 million', T`$$0.9/150 + 0.0002 = 0.62\%$$`],
        ['1,500 million', T`$$0.9/1500 + 0.0002 = 0.08\%$$`],
        ['Conclusion', 'about eight times the burden: fixed costs favour large firms']]],
      ['Tax advantage (4 points)', 'Zone: 5.5% a year, tax-free after 10 years. Elsewhere 7%, tax of 25% on the gain at the end. Which is better after 10 years?', [
        ['Zone', T`$$1.055^{10} = 1.708$$`],
        ['Elsewhere', T`$$1 + (1.07^{10} - 1)\cdot 0.75 = 1 + 0.967\cdot 0.75 = 1.725$$`],
        ['Decision', T`$$\text{elsewhere is slightly better: } 5.6\%\text{ a year}$$`]]],
    ],
    vignette: '<p><b>Case.</b> Corvane Capital, a manager from Chicago, runs two private funds with a total of 135 million dollars, and has no managed accounts. Fund One has 85 investors, all accredited, some with 2 million of investments. Fund Two is planned for 250 investors.</p><p>The founder, Teodora Vance, plans the following: raise assets to 220 million; market Fund Two in France and Germany; accept an unsolicited subscription from Seoul; publish on the website that “our three best investments earned 40%”. Vance’s brother, who runs a Dublin-based manager with 420 million euros of closed-end (10 years), unleveraged private equity funds, considers applying voluntarily for full AIFMD authorisation.</p>',
    mcq: [
      ['Corvane’s present status:', ['exempt private fund adviser with limited reporting', 'must be registered with the SEC', 'must be registered with FINRA', 'subject to no rule at all'], 0, 'Only private funds, below 150 million.'],
      ['After reaching 220 million:', ['registration with the SEC and Form PF', 'only state registration', 'nothing changes', 'authorisation by ESMA'], 0, 'The exemption for advisers of private funds ends at 150 million. From there, registration and Form PF are required.'],
      ['Fund One can rely on:', ['Section 3(c)(1)', 'Section 3(c)(7)', 'neither', 'UCITS'], 0, 'At most 100 owners; not all are qualified purchasers.'],
      ['For Fund Two to be exempt:', ['all investors must be qualified purchasers', 'all must be accredited only', 'it must be advertised', 'it must be listed'], 0, '250 owners: only 3(c)(7).'],
      ['Marketing in France and Germany is possible for Corvane through:', ['national private placement regimes', 'the marketing passport', 'the UCITS passport', 'FINRA membership'], 0, 'A manager from outside the EU has no passport. Each country decides itself whether and how it admits the fund.'],
      ['The unsolicited subscription from Seoul:', ['generally does not trigger fund registration', 'is prohibited', 'requires ESMA approval', 'makes the fund a Korean fund'], 0, 'The investor has approached the fund on their own initiative (reverse solicitation). The own country’s rules on taxes and investors still have to be examined.'],
      ['The website sentence is:', ['misleading cherry-picking', 'required by Form ADV', 'acceptable because true', 'a testimonial'], 0, 'Without the other investments it gives a false picture. The SEC’s marketing rule demands fair and balanced presentation.'],
      ['The Dublin manager’s obligation:', ['registration only, below 500 million', 'full authorisation, above 100 million', 'none', 'UCITS authorisation'], 0, 'Unleveraged, closed for at least 5 years.'],
      ['Its main reason to apply voluntarily for full authorisation:', ['the marketing passport', 'lower costs', 'exemption from reporting', 'unlimited asset stripping'], 0, 'Being below the threshold, he does not need it. With authorisation he could offer the funds to professional investors throughout the EU.'],
      ['After buying 70% of an unlisted company, the fund of a fully authorised manager may not for two years:', ['strip the company’s assets through distributions', 'appoint managers', 'invest more', 'report to the authority'], 0, 'The ban on asset stripping is intended to prevent employees and creditors from bearing the costs of the purchase.'],
      ['Who mediates between home and host authorities?', ['ESMA', 'EBA', 'the SEC', 'the IMF'], 0, 'The European Securities and Markets Authority can settle disputes between national supervisors.'],
      ['An accredited investor (individual) must have:', ['net worth above 1 million without the home, or high income', '5 million of investments', '25 million of investments', 'a professional examination'], 0, '5 million in investments would be required of a qualified purchaser. An income above 200,000 (300,000 for couples) is also sufficient.'],
    ],
    sum: {
      formTitle: 'Thresholds to remember', formHead: ['Where', 'Threshold', 'Meaning'],
      formulas: [['US, adviser', '25 / 100 / 150 million USD', 'state / SEC / only private funds'], ['3(c)(1)', '100 owners', ''], ['3(c)(7)', '5 / 25 million of investments', 'individual / institution'], ['Accredited', '1 million, or 200,000 (300,000) income', ''], ['AIFMD', '100 / 500 million EUR', 'leverage, 5 years'], ['Hong Kong', '50 persons; 500,000 HKD', 'private placement'], ['Singapore', '30 investors; 250 million SGD', 'simplified regime']],
      mistakes: [['Exempt = unregulated.', 'Fraud and fiduciary rules remain.'], ['Accredited = qualified purchaser.', '1 million vs 5 million of investments.'], ['The AIFMD regulates the fund.', 'The manager.'], ['One Asian licence is enough for Asia.', 'Country by country.']],
      terms: [['blue sky laws', 'securities laws of US states'], ['general solicitation', 'public advertising'], ['depositary', 'custodian with control duties (Europe)'], ['sweep examination', 'inspection of one topic at many firms'], ['asset stripping', 'hollowing out an acquired company'], ['commodity pool operator', 'manager of a fund trading derivatives']],
      goals: [['Why regulate?', '<a href="#rg-why">Part 1</a>, T1, T5, P4–P5'], ['United States', '<a href="#rg-us">Part 2</a>, T2, P1–P2'], ['Europe', '<a href="#rg-eu">Part 3</a>, T3–T4, P3'], ['Asia', '<a href="#rg-asia">Part 4</a>']],
      note: 'Shows the rules as presented in the curriculum; not legal advice, and several of them have changed. Previous: <a href="#/caia2reg/amc">Asset Manager Code and Guidance</a>. Next: <a href="#/caia2reg/esgalts">ESG and Alternative Investments</a>. Recent changes: <a href="#/caia2reg/regulation27">Global Regulation Today</a>.',
    },
    defs: {},
    symbols: [],
    terms: [['Accredited', 'Meets the wealth or income limit for private placements.'], ['qualified purchasers', 'Investors with at least 5 million (institutions 25 million) of investments.'], ['managed accounts', 'Separate portfolio managed for one client.'], ['Form PF', 'Confidential report of private fund advisers on systemic risk.'], ['Form ADV', 'Registration and disclosure form of advisers.'], ['private placement regime', 'National rules for selling funds without public offering.']],
  });
})();
