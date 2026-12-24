/* FRM Part II · Current Issues · Digital Resilience and Financial Stability
   All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, button, frame, explain, bars, table, caseLab, F, P, p0, p1, p2, n0, n1, n2, n3, n4, C1, C2, C3, C4, C5, MUTED, linspace, rng, normal, normPdf, normCdf, normInv, mean, sdev, hist, band, mols, tree, sp, FP, PP, tCdf, tInv, tPdf, chiCdf, chiInv, chiPdf, fCdf, fInv, fPdf } = KT.tools;
  const h1 = sp(p1), h0 = sp(p0), h2 = sp(p2), s1 = sp(n1), s2 = sp(n2), s0 = sp(n0);

  const hr = v => v < 1 ? `${n0(60 * v)} min` : v < 48 ? `${n0(v)} h` : `${n0(v / 24)} days`;

  function vizTyp(root) {
    caseLab(root, 'Which property of information is harmed?', 'Confidentiality, integrity or availability?', [
      ['Encryption by blackmailers: branches cannot open accounts for three days.', 2, 'Availability', 'Often combined with theft of data.'],
      ['Customer data appear on the internet.', 0, 'Confidentiality', 'Irreversible.'],
      ['Balances have been altered unnoticed for weeks; backups contain the error too.', 1, 'Integrity', 'The most difficult case: from which point can one trust data?'],
      ['A faulty update by a security firm shuts down 8.5 million computers (July 2024).', 2, 'Availability', 'No attack: ICT risk, with the same effect.'],
      ['Encrypted payment messages are recorded in order to decrypt them in ten years.', 0, 'Confidentiality', '“Harvest now, decrypt later”.'],
    ], ['Confidentiality', 'Integrity', 'Availability']);
  }

  function vizCon(root) {
    const f = frame(root, 'Same average, different danger', '20 banks. Each with its own provider, or all with the same one. Outage probability per provider and year.');
    const p = slider(f.ctr, { label: 'Outage probability', min: 0.005, max: 0.2, step: 0.005, value: 0.02, format: p1 }, upd), s = slider(f.ctr, { label: 'Banks with the common provider', min: 0, max: 20, step: 1, value: 20, format: n0 }, upd);
    function upd() {
      const bin = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c * p.value ** k * (1 - p.value) ** (n - k); }, m = 20 - s.value, D = Array.from({ length: 21 }, (_, k) => (k <= m ? bin(m, k) * (s.value > 0 ? 1 - p.value : 1) : 0) + (s.value > 0 && k >= s.value && k - s.value <= m ? bin(m, k - s.value) * p.value : 0)), A = Array.from({ length: 21 }, (_, k) => bin(20, k)), big = D.slice(10).reduce((x, y) => x + y, 0), bigA = A.slice(10).reduce((x, y) => x + y, 0);
      f.plot.innerHTML = bars([[0, 0, 'None'], [1, 1, '1 bank'], [2, 4, '2 to 4'], [5, 9, '5 to 9'], [10, 20, '10 and more']].map(([a, b, l]) => { const z = D.slice(a, b + 1).reduce((x, y) => x + y, 0); return { label: l, off: 0, w: 100 * z, color: a >= 10 ? C2 : C1, text: p1(z) }; }));
      f.out.innerHTML = `<span>Average number affected: <b>${n2(20 * p.value)}</b> in either case</span><span>Ten or more at once: <b>${p1(big)}</b>, independent ${bigA < 0.0005 ? 'practically 0' : p1(bigA)}</span>`;
      explain(f.calc, [['Independent: at least one is hit with', T`1-(1-${F(p.value, 3)})^{20} = ${P(1 - (1 - p.value) ** 20, 1)}`], ['The bank sees the same probability in both cases, perhaps even a lower one with the large provider. Only the system sees the difference.', null]]);
    }
    upd();
  }

  function vizTol(root) {
    const f = frame(root, 'Impact tolerance: does recovery take place in time?', 'Damage grows with duration; tolerance is the longest outage that is bearable.');
    const d = slider(f.ctr, { label: 'Detection (hours)', min: 0, max: 72, step: 1, value: 6, format: hr }, upd), i = slider(f.ctr, { label: 'Isolation and decision', min: 0, max: 48, step: 1, value: 8, format: hr }, upd), r = slider(f.ctr, { label: 'Restoration from backup', min: 1, max: 168, step: 1, value: 30, format: hr }, upd), t0 = slider(f.ctr, { label: 'Tolerance for payments', min: 2, max: 96, step: 2, value: 24, format: hr }, upd);
    function upd() {
      const S = d.value + i.value + r.value, M = Math.max(S, t0.value), w = x => 100 * x / M;
      f.plot.innerHTML = bars([{ label: 'Detection', off: 0, w: w(d.value), color: C4, text: hr(d.value) }, { label: 'Isolation, decision', off: w(d.value), w: w(i.value), color: C1, text: hr(i.value) }, { label: 'Restoration', off: w(d.value + i.value), w: w(r.value), color: C1, text: hr(r.value) }, { label: 'Tolerance', off: 0, w: w(t0.value), color: C2, text: hr(t0.value) }]);
      f.out.innerHTML = `<span>Total outage <b>${hr(S)}</b></span><span>${S <= t0.value ? 'Within tolerance' : `<b>Exceeds tolerance by ${hr(S - t0.value)}</b>: invest in the longest part or in a substitute procedure`}</span>`;
      explain(f.calc, [['', T`${d.value} + ${i.value} + ${r.value} = ${S}\ \text{h}\ ${S <= t0.value ? '\\le' : '\\gt'}\ ${t0.value}\ \text{h}`], ['The question is not how probable the event is, but whether one survives it.', null]]);
    }
    upd();
  }

  function vizLoss(root) {
    const f = frame(root, 'Loss distribution of cyber events', 'Poisson frequency, lognormal severity (median 1 million). Simulation of 20,000 years.');
    const l = slider(f.ctr, { label: 'Events a year', min: 0.2, max: 6, step: 0.1, value: 1.5, format: n1 }, upd), s = slider(f.ctr, { label: 'Dispersion of severity (σ)', min: 0.5, max: 2.4, step: 0.1, value: 1.8, format: n1 }, upd);
    function upd() {
      const R = rng(7), X = []; for (let k = 0; k < 20000; k++) { let p = Math.exp(-l.value), u = R(), c = 0, a = p; while (u > a && c < 60) { c++; p *= l.value / c; a += p; } let z = 0; for (let j = 0; j < c; j++) z += Math.exp(s.value * normal(R)); X.push(z); } X.sort((a, b) => a - b); const q = u => X[Math.floor(u * 20000)], e = l.value * Math.exp(s.value ** 2 / 2), Q = [['Median', q(0.5)], ['Mean (formula)', e], ['95%', q(0.95)], ['99%', q(0.99)], ['99.9%', q(0.999)]], M = Q[4][1];
      f.plot.innerHTML = bars(Q.map(([n, v], i) => ({ label: n, off: 0, w: 100 * v / M, color: i > 2 ? C2 : C1, text: `${n1(v)} million` })));
      f.out.innerHTML = `<span>99.9% is <b>${n0(q(0.999) / e)}</b> times the mean</span>`;
      explain(f.calc, [['', T`E = \lambda\,e^{\mu+\sigma^2/2} = ${F(l.value, 1)}\cdot e^{${F(s.value ** 2 / 2, 2)}} = ${F(e, 1)}`], ['Two assumptions are wrong for cyber risk: attackers learn (past is no good sample), and events are not independent (common software). Capital does not restore a system either.', null]]);
    }
    upd();
  }

  function vizMos(root) {
    const f = frame(root, 'Mosca’s inequality: too late already?', 'Years for which data must remain secret + years of migration against years until a powerful quantum computer.');
    const x = slider(f.ctr, { label: 'X: data must remain secret for', min: 0, max: 40, step: 1, value: 10, format: v => `${n0(v)} years` }, upd), y = slider(f.ctr, { label: 'Y: migration takes', min: 1, max: 20, step: 1, value: 7, format: v => `${n0(v)} years` }, upd), z = slider(f.ctr, { label: 'Z: quantum computer in', min: 3, max: 40, step: 1, value: 15, format: v => `${n0(v)} years` }, upd);
    function upd() {
      const M = Math.max(x.value + y.value, z.value);
      f.plot.innerHTML = bars([{ label: 'Migration', off: 0, w: 100 * y.value / M, color: C1, text: `${n0(y.value)}` }, { label: 'Secrecy of the last old data', off: 100 * y.value / M, w: 100 * x.value / M, color: C4, text: `${n0(x.value)}` }, { label: 'Quantum computer', off: 0, w: 100 * z.value / M, color: C2, text: `${n0(z.value)}` }]);
      f.out.innerHTML = `<span>${x.value + y.value > z.value ? `<b>${n0(x.value + y.value - z.value)} years too late</b>: data intercepted then can be read in time` : `${n0(z.value - x.value - y.value)} years in reserve`}</span><span>Latest start: ${z.value - x.value - y.value >= 0 ? `in ${n0(z.value - x.value - y.value)} years` : `${n0(x.value + y.value - z.value)} years ago`}</span>`;
      explain(f.calc, [['', T`X + Y = ${x.value + y.value}\ ${x.value + y.value > z.value ? '>' : '\\le'}\ Z = ${z.value}`], ['Z is unknown; estimates range from 5 to over 30 years. X differs by kind of data: card payment months, health data decades.', null]]);
    }
    upd();
  }

  KT.chapter({
    id: 'frm2ci/resilience', level: 'F2',
    kicker: 'FRM Part II · Current Issues · New reading',
    title: 'Digital Resilience and Financial Stability',
    lead: 'For decades security meant building the wall higher. Then supervisors realised that the attacker must succeed once, the defender every day. Since then the question has been a different one: assume they are already inside. How long until salaries are paid again? And a second, stranger question: what if somebody records everything today that can only be decrypted in ten years?',
    tex: T`\htmlClass{c-beta}{X} + Y \gt \htmlClass{c-prem}{Z}`,
    legend: [['c-beta', 'how long data must remain secret'], ['c-prem', 'time until the quantum computer; Y: migration']],
    story: [
      ['re-dep', '<circle cx="60" cy="32" r="11" fill="var(--hero-accent)"/><circle cx="20" cy="14" r="7" fill="currentColor"/><circle cx="100" cy="14" r="7" fill="currentColor"/><circle cx="20" cy="50" r="7" fill="currentColor"/><circle cx="100" cy="50" r="7" fill="currentColor"/><path d="M27 17 L50 28 M93 17 L70 28 M27 47 L50 36 M93 47 L70 36" stroke="currentColor" stroke-width="4"/>', 'Dependence', 'One provider for all'],
      ['re-out', '<path d="M10 20 H38 V52 H78 V20 H110" fill="none" stroke="var(--hero-accent)" stroke-width="7"/><path d="M38 20 H78" stroke="currentColor" stroke-width="4" stroke-dasharray="6 5"/>', 'Outages', 'How long until recovery?'],
      ['re-qua', '<circle cx="60" cy="32" r="6" fill="var(--hero-accent)"/><ellipse cx="60" cy="32" rx="44" ry="14" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="60" cy="32" rx="44" ry="14" fill="none" stroke="currentColor" stroke-width="4" transform="rotate(60 60 32)"/><ellipse cx="60" cy="32" rx="44" ry="14" fill="none" stroke="currentColor" stroke-width="4" transform="rotate(-60 60 32)"/>', 'Quantum threat', 'Recorded today, read later'],
      ['re-pol', '<path d="M60 6 L98 18 V34 C98 48 80 56 60 60 C40 56 22 48 22 34 V18 Z" fill="none" stroke="currentColor" stroke-width="6"/><path d="M44 32 L56 44 L78 22" fill="none" stroke="var(--hero-accent)" stroke-width="7"/>', 'Policy tools', 'Tests instead of buffers'],
    ],
    secs: [
      ['re-theory', '0. Theory', 'Assume that it happens', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Cyber risk</b><p>Harm by deliberate attack.</p></div>
<div><b>ICT risk</b><p>Technical failure, error, faulty update.</p></div>
<div><b>Operational resilience</b><p>Ability to continue critical services during disruption.</p></div>
<div><b>CIA</b><p>Confidentiality, integrity, availability.</p></div>
<div><b>Impact tolerance</b><p>Longest bearable outage of a service.</p></div>
<div><b>DORA</b><p>EU regulation on digital resilience, applied since January 2025.</p></div>
<div><b>PQC</b><p>Post-quantum cryptography: software methods that quantum computers do not break.</p></div>
<div><b>Crypto-agility</b><p>Ability to exchange the algorithm without rebuilding systems.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>Two sources: an article of Banco de España on digital resilience and financial stability (autumn 2022; the only text that stays on the list from one year to the next), and BIS Paper 158 of July 2025 on preparing for quantum computers, new for 2027. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: look forwards, not back</h3>
<p>Operational risk in the traditional sense counts past losses. Resilience starts from the assumption that disruption occurs, and examines the service, not the event.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. History shows little.</b> The opponent adapts; every incident teaches both sides.</p>
<p><b>2. Events are connected.</b> Common software and providers make many victims at once.</p>
<p><b>3. Nobody can protect oneself alone.</b> The system is as strong as its weakest member.</p>
</div>`],
      ['re-dep', '1. Dependence', 'One provider for all', T`
<viz vizTyp>
<viz vizCon>
<h3>Externalities</h3>
<ul><li><b>Free riding:</b> a bank calculates its own damage, not that of others; hence too little is invested.</li><li><b>Confidence:</b> an attack on one raises doubts about all.</li><li><b>Coordination:</b> everyone protects itself, disconnects others and thereby stops payment traffic.</li><li><b>Concentration:</b> few cloud and software providers.</li></ul>
<p>This justifies minimum standards, common tests and exchange of information.</p>`],
      ['re-out', '2. Outages', 'How long until recovery?', T`
<viz vizTol>
<p>From an operational event to a financial crisis: outage → liquidity (payments missing) → confidence (withdrawals) → contagion. What makes cyber shocks different: intention, adaptation, long concealment, speed, and possible loss of trust in data themselves.</p>
<viz vizLoss>
<table class="t"><thead><tr><th>Event</th><th>Lesson</th></tr></thead><tbody>
<tr><td>Bangladesh Bank, 2016</td><td>81 million dollars by genuine-looking payment orders</td></tr>
<tr><td>NotPetya, 2017</td><td>spread by the update of accounting software; about 10 billion of damage worldwide</td></tr>
<tr><td>ION, 2023</td><td>derivatives processed by hand for days, because one supplier had failed</td></tr>
<tr><td>CrowdStrike, 2024</td><td>no attack, 8.5 million computers</td></tr>
</tbody></table>`],
      ['re-qua', '3. Quantum threat', 'Recorded today, read later', T`
<viz vizMos>
<p>Today’s public-key methods (RSA, elliptic curves) rest on problems that a sufficiently powerful quantum computer solves quickly. Symmetric encryption is less affected: double key length suffices. Endangered are confidentiality (harvest now, decrypt later) and signatures, that is, proof of who gave an order.</p>
<table class="t"><thead><tr><th></th><th>Post-quantum cryptography</th><th>Quantum key distribution</th></tr></thead><tbody>
<tr><td>Basis</td><td>new mathematical problems, software</td><td>laws of physics, special network</td></tr>
<tr><td>When</td><td>now: first standards since August 2024 (NIST FIPS 203 to 205)</td><td>longer term, limited distance</td></tr>
<tr><td>Weakness</td><td>newer algorithms, larger keys</td><td>expensive, does not replace authentication</td></tr>
</tbody></table>
<deal dealRe>
<p><b>Roadmap of the BIS:</b> awareness → inventory of all cryptography in use → priorities by sensitivity and lifetime → migration plan with hybrid methods (old and new together) → crypto-agility → execution, tests, suppliers. No binding deadline; for orientation: the US draft plan deprecates RSA-2048 after 2030 and disallows it after 2035.</p>`],
      ['re-pol', '4. Policy tools', 'Tests instead of buffers', T`
<table class="t"><thead><tr><th>Tool</th><th>Suitable?</th></tr></thead><tbody>
<tr><td>Capital buffer</td><td>helps against losses, not against outage; the countercyclical buffer addresses herding, not free riding</td></tr>
<tr><td>Minimum standards (DORA)</td><td>yes: ICT risk management, reporting, tests, provider register</td></tr>
<tr><td>Threat-led penetration tests (TIBER-EU)</td><td>yes: real attack scenarios on live systems</td></tr>
<tr><td>Supervision of critical providers</td><td>new: DORA gives European supervisors direct powers</td></tr>
<tr><td>Data vault (Sheltered Harbor)</td><td>protected copy in standard format, so that another bank can continue</td></tr>
<tr><td>Circuit breaker</td><td>temporary suspension to stop contagion; under discussion</td></tr>
<tr><td>System-wide exercises</td><td>coordination, communication</td></tr>
</tbody></table>
<p>Related chapters: <a href="#/frm2or/cyber">Cyber resilience</a>, <a href="#/frm2or/cybercase">Case study</a>, <a href="#/frm2or/thirdparty">Third parties</a>, <a href="#/caia2et/quantum">CAIA: quantum computing</a>.</p>`],
      ['re-prac', 'In practice', 'Exercise: Saturday, 3:40', T`
<ol class="steps">
<li><b>3:40</b><span class="who">monitoring</span><p>Unusual encryption on 60 servers.</p></li>
<li><b>4:15</b><span class="who">on-call manager</span><p>Network divided; payments stopped. May they decide this alone? Yes.</p></li>
<li><b>6:00</b><span class="who">crisis team</span><p>By telephone, since e-mail is down; paper list of numbers.</p></li>
<li><b>8:00</b><span class="who">compliance</span><p>First report to the supervisor: within four hours of classification.</p></li>
<li><b>11:00</b><span class="who">IT</span><p>Last clean backup: Thursday. Who enters Friday?</p></li>
<li><b>Sunday</b><span class="who">operations</span><p>Payments by a substitute system, priority for salaries.</p></li>
<li><b>Monday</b><span class="who">board</span><p>Customers informed; no ransom.</p></li>
<li><b>Afterwards</b><span class="who">risk</span><p>31 hours, tolerance 24: restore test now every quarter.</p></li>
</ol>`],
    ],
    deals: { dealRe: { w: 740, h: 180, aria: 'Migration to quantum-safe cryptography', nodes: { A: { x: 95, y: 80, label: 'Inventory', sub: 'where is encryption?', kind: 'me', w: 150 }, B: { x: 285, y: 80, label: 'Priorities', sub: 'lifetime of data', kind: 'me', w: 140 }, C: { x: 465, y: 80, label: 'Hybrid', sub: 'old and new', kind: 'bank', w: 130 }, D: { x: 650, y: 80, label: 'Agile', sub: 'exchangeable', kind: 'bank', w: 130 } }, edges: [{ from: 'A', to: 'B', label: '', color: 'c1' }, { from: 'B', to: 'C', label: '', color: 'c1' }, { from: 'C', to: 'D', label: '', color: 'c1' }], caption: 'The first step takes longest: hardly any bank knows in how many places it encrypts. Not merely an exchange of algorithms.' } },
    viz: { vizTyp, vizCon, vizTol, vizLoss, vizMos },
    qa: [
      ['How does operational resilience differ from operational risk?', 'Operational risk management measures probability and size of losses, mostly backwards and with capital as an answer. Resilience assumes that disruption occurs, starts from critical services and asks whether they can be maintained or restored within an impact tolerance.', ['view', 'services', 'tolerance']],
      ['Why does the countercyclical capital buffer not help against cyber risk?', 'It addresses credit cycles and herding by providing capital. Cyber shocks arise from free riding, common dependence and loss of function and confidence; capital neither restores systems nor removes underinvestment. Standards, tests, redundancy and coordination are needed.', ['purpose of the buffer', 'other externality']],
      ['Which externalities justify public intervention in cyber security?', 'Free riding (own benefit smaller than social), loss of confidence spreading to others, uncoordinated reactions that interrupt the system, and concentration with common providers which nobody takes into account individually.', ['four externalities']],
      ['Compare post-quantum cryptography and quantum key distribution.', 'PQC uses new mathematical problems, runs as software on existing devices and can be introduced now. QKD uses physical laws, needs special equipment and networks, has limited reach and needs separate authentication. PQC is therefore the main path, QKD at best a supplement.', ['basis', 'availability', 'role']],
      ['What is crypto-agility and why is it necessary?', 'The ability to replace cryptographic methods without rebuilding systems. The new algorithms are young, weaknesses may be found, and standards will change; migration would otherwise have to be repeated at the same expense.', ['definition', 'reason']],
    ],
    probs: [
      ['Common provider (3 points)', '20 banks, 2% outage a year. Probability that at least one is hit with independent providers? That all are hit with a common one? Average number?', [
        ['Independent', T`$$1 - 0.98^{20} = 33.2\%$$`],
        ['Common', T`$$2\%$$`],
        ['Average', T`$$0.4\ \text{in both cases}$$`]]],
      ['Mosca (2 points)', 'Data secret for 10 years, migration 7, quantum computer in 15. Result?', [
        ['Comparison', T`$$17 \gt 15$$`],
        ['Meaning', 'Two years too late: priority for this data now.']]],
      ['Average loss (3 points)', '1.5 events a year, lognormal, μ = 0, σ = 1.8 (million). Expected annual loss? Median of one event?', [
        ['Mean', T`$$1.5\,e^{1.62} = 7.6$$`],
        ['Median', T`$$1$$`],
        ['Lesson', 'The 99.9% quantile is about 45 times the mean.']]],
      ['Tolerance (2 points)', 'Detection 6, decision 8, restoration 30 hours; tolerance 24. Result? What if data are mirrored so that restoration takes 8?', [
        ['Now', T`$$44\ \text{h}: 20\ \text{too long}$$`],
        ['Then', T`$$22\ \text{h}: \text{within tolerance}$$`]]],
      ['Free riding (3 points)', 'Measure costs 3 million, lowers own expected damage by 2 and that of others by 4. Private decision? Social? Smallest subsidy or penalty that changes the decision?', [
        ['Private', T`$$2 - 3 = -1: \text{no}$$`],
        ['Social', T`$$6 - 3 = +3: \text{yes}$$`],
        ['Incentive', T`$$\text{at least } 1$$`]]],
    ],
    vignette: '<p><b>Case.</b> 14 of 18 banks in a country use payment software from the same firm “Curlew”. An unnoticed intruder has changed balances there for 19 days; backups of all banks contain the changes. The supervisor considers releasing the countercyclical buffer. Bank Dunlin has an impact tolerance of 12 hours for payments; its last complete restore test took 40 hours. It also archives mortgage files (30 years) encrypted with RSA; migration would take 6 years.</p>',
    mcq: [
      ['Case: which property is harmed above all?', ['Integrity', 'Confidentiality', 'Availability', 'None'], 0, 'Data have been altered; it is unclear since when they can be trusted.'],
      ['Case: releasing the countercyclical buffer would:', ['hardly help, since capital does not restore data', 'solve the problem', 'be prescribed by DORA', 'raise availability'], 0, 'The tool fits credit losses, not loss of function.'],
      ['Case: Dunlin’s impact tolerance:', ['is not realistic at present; restoration takes more than three times as long', 'has been proved', 'is irrelevant since it is only a target', 'should be raised to 40 hours without further examination'], 0, 'The test shows the gap; investment or a substitute procedure is needed.'],
      ['Case: with a quantum computer in 20 years the mortgage files are:', ['endangered already: 30 + 6 > 20', 'safe, since 20 > 6', 'safe, since they are archived', 'safe as RSA is a standard'], 0, 'Mosca’s inequality; intercepted files could be read while still sensitive.'],
      ['The dependence of 14 banks on Curlew is above all:', ['a systemic concentration no single bank takes into account', 'diversification', 'a cost advantage without risk', 'a credit risk'], 0, 'Individually the choice was sensible.'],
      ['Cyber shocks differ from technical failures by:', ['intention and adaptation of the attacker', 'always lower damage', 'announcement', 'affecting hardware only'], 0, 'Failures do not search for the weakest point.'],
      ['Threat-led penetration tests under TIBER-EU:', ['imitate real attackers on live systems', 'check documents only', 'measure capital', 'replace backups'], 0, 'They reveal weaknesses that checklists miss.'],
      ['DORA extends supervision to:', ['critical ICT service providers', 'households', 'only central banks', 'non-financial industry'], 0, 'This addresses concentration of cloud services.'],
      ['Sheltered Harbor is an example of:', ['a common protected data vault', 'an encryption algorithm', 'a cyber insurance', 'an attack group'], 0, 'Another institution can serve customers on its basis.'],
      ['“Harvest now, decrypt later” means:', ['encrypted data are collected today for future decryption', 'data are deleted after harvest', 'attack only after quantum computers exist', 'passwords are guessed'], 0, 'Therefore the danger begins before the computer exists.'],
      ['The first practical step of quantum preparation is:', ['an inventory of cryptography used', 'purchase of a quantum computer', 'switching off encryption', 'waiting for 2035'], 0, 'Without knowing where methods are used, one cannot plan.'],
      ['Which assumption of the usual loss distribution approach fails for cyber risk?', ['Independence of events and representativeness of the past', 'Losses are positive', 'A year has 365 days', 'Frequency is an integer'], 0, 'Common software and learning attackers contradict both.'],
    ],
    sum: {
      formulas: [['Mosca', T`$X+Y>Z$`, 'migrate now'], ['independent outages', T`$1-(1-p)^n$`, ''], ['expected loss', T`$\lambda e^{\mu+\sigma^2/2}$`, ''], ['recovery', T`$t_d+t_i+t_r\le T$`, 'impact tolerance']],
      mistakes: [['Build a higher wall.', 'Plan recovery.'], ['Backup exists.', 'Restore tested?'], ['Quantum: later.', 'Harvest now.'], ['More capital.', 'Function needed.']],
      terms: [['TIBER-EU', 'European framework for attack tests'], ['ransomware', 'encryption for blackmail'], ['public key', 'method with two keys'], ['hybrid', 'two methods at once'], ['free riding', 'relying on others’ effort']],
      goals: [['Dependence, externalities', '<a href="#re-dep">Part 1</a>, T3, P1, P5'], ['Outages, resilience', '<a href="#re-out">Part 2</a>, T1, P3, P4'], ['Quantum threat', '<a href="#re-qua">Part 3</a>, T4, T5, P2'], ['Policy tools', '<a href="#re-pol">Part 4</a>, T2']],
      note: 'New reading, not in the source books: written from public sources and general literature, so the official text may differ in emphasis. Previous: <a href="#/frm2ci/digital">Digital Assets and Tokenisation</a>. This is the last FRM chapter.',
    },
    defs: { X: ['Years for which data must remain secret', ''], Y: ['Years needed for migration', ''], Z: ['Years until a powerful quantum computer', ''], p: ['Probability of outage a year', ''], n: ['Number of providers', ''], l: ['Events a year', ''], m: ['Mean of the logarithm of severity', ''], s: ['Dispersion of the logarithm of severity', ''], t: ['Time for detection (d), isolation (i), restoration (r)', ''], T: ['Impact tolerance', ''] },
    symbols: [['\\lambda', 'l'], ['\\mu', 'm'], ['\\sigma', 's'], ['t_d', 't'], ['t_i', 't'], ['t_r', 't'], ['X', 'X'], ['Y', 'Y'], ['Z', 'Z'], ['T', 'T'], ['p', 'p'], ['n', 'n']],
    terms: [['ransom', 'Money demanded by blackmailers.'], ['externalities', 'Effects on others that the originator does not bear.'], ['cloud', 'Rented computing power at a provider.']],
  });
})();
