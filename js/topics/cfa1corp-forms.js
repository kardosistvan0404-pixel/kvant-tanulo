/* CFA Level I · Corporate Issuers · Readings 20 and 26: Organizational Forms, Business Models
   Follows the objectives of the 2026 readings. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, P, p0, p1, n0, n1, n2, big, bigTex, C1, C2, C3, C4, C5, MUTED, an, linspace, bars, sp } = KT.tools;

  function vizTax(root) {
    const f = frame(root, 'The same profit, taxed twice', 'The company earns 1,000 before tax. What it pays out is taxed again as the income of the shareholder.');
    const c = slider(f.ctr, { label: 'Corporate tax', min: 0, max: 0.4, step: 0.01, value: 0.2, format: p0 }, upd);
    const d = slider(f.ctr, { label: 'Tax on dividends', min: 0, max: 0.4, step: 0.01, value: 0.15, format: p0 }, upd);
    const k = slider(f.ctr, { label: 'Share of profit paid out', min: 0, max: 1, step: 0.05, value: 1, format: p0 }, upd);
    function upd() {
      const t1 = 1000 * c.value, net = 1000 - t1, div = net * k.value, t2 = div * d.value, e = (t1 + t2) / 1000;
      f.plot.innerHTML = bars([{ label: 'Corporate tax', w: t1 / 10, color: C2, text: n0(t1) }, { label: 'Tax on dividends', off: t1 / 10, w: t2 / 10, color: C4, text: n0(t2) }, { label: 'Shareholder receives', off: (t1 + t2) / 10, w: (div - t2) / 10, color: C3, text: n0(div - t2) }, { label: 'Stays in the company', off: 100 - (net - div) / 10, w: (net - div) / 10, color: C1, text: n0(net - div) }]);
      f.out.innerHTML = `<span>Effective tax rate: <b>${p1(e)}</b></span>`;
      explain(f.calc, [
        ['The company pays first:', T`1000\cdot ${F(c.value)} = ${F(t1, 0)}`],
        ['Dividend from the rest:', T`(1000 - ${F(t1, 0)})\cdot ${F(k.value)} = ${F(div, 0)}`],
        ['The shareholder pays tax on it:', T`${F(div, 0)}\cdot ${F(d.value)} = ${F(t2, 0)}`],
        ['Together, in proportion to the profit:', T`\frac{${F(t1, 0)} + ${F(t2, 0)}}{1000} = ${P(e, 1)}`],
        [k.value < 1 ? 'The retained part is taxed only once for now. The second tax comes later, when the shareholder sells the more valuable share.' : 'The whole profit is paid out, so every euro is taxed twice.', null],
      ]);
    }
    upd();
  }

  function vizLiab(root) {
    const f = frame(root, 'The business fails. What does the owner lose?', 'The owner invested 50,000 and has another 200,000 of private wealth. Assets are sold, and creditors want their money.');
    const a = slider(f.ctr, { label: 'Value of the assets (thousand)', min: 0, max: 400, step: 10, value: 120, format: n0 }, upd);
    const d = slider(f.ctr, { label: 'Debts (thousand)', min: 0, max: 600, step: 10, value: 260, format: n0 }, upd);
    function upd() {
      const gap = Math.max(0, d.value - a.value), left = Math.max(0, a.value - d.value), lim = Math.max(0, 50 - left), un = Math.max(0, 50 - left) + Math.min(200, gap);
      f.plot.innerHTML = bars([{ label: 'Limited liability', w: lim / 2.5, color: C3, text: n0(lim) }, { label: 'Unlimited liability', w: un / 2.5, color: C2, text: n0(un) }, { label: 'Creditors lose (limited)', w: Math.min(100, gap / 6), color: MUTED, text: n0(gap) }]);
      f.out.innerHTML = `<span>Limited: <b>${n0(lim)} thousand</b></span><span>Unlimited: <b>${n0(un)} thousand</b></span>`;
      explain(f.calc, [
        ['What is missing after the assets are sold?', T`${gap > 0 ? `${d.value} - ${a.value} = ${gap}` : `${a.value} \\ge ${d.value}\\ \\Rightarrow\\ 0`}`],
        ['With limited liability at most the investment is lost:', T`${F(lim, 0)}`],
        ['With unlimited liability the missing amount is also taken from private wealth, up to 200:', T`${F(lim, 0)} + ${F(Math.min(200, gap), 0)} = ${F(un, 0)}`],
        [gap > 200 ? 'Even all the private wealth is not enough: personal bankruptcy follows, and the creditors lose the rest.' : gap > 0 ? 'What limited owners do not pay is lost by the creditors. This is why banks often ask the owner of a small company for a personal guarantee.' : 'The assets cover the debts, so the form does not matter.', null],
      ]);
    }
    upd();
  }

  function vizRazor(root) {
    const f = frame(root, 'Razors and blades', 'A printer is sold below cost, and the money comes from ink. When does it pay off?');
    const p = slider(f.ctr, { label: 'Loss on a printer', min: 0, max: 120, step: 5, value: 60, format: n0 }, upd);
    const m = slider(f.ctr, { label: 'Yearly margin on ink', min: 5, max: 80, step: 1, value: 32, format: n0 }, upd);
    const r = slider(f.ctr, { label: 'Customers who stay each year', min: 0.4, max: 0.98, step: 0.02, value: 0.8, format: p0 }, upd);
    function upd() {
      const v = [[0, -p.value]]; for (let t = 1; t <= 10; t++) v.push([t, v[t - 1][1] + m.value * r.value ** (t - 1)]);
      const be = v.find(q => q[1] >= 0 && q[0] > 0), tot = v[10][1], hi = Math.max(100, tot * 1.12);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 10], label: 'Years after the sale', format: n0, ticks: linspace(0, 10, 10) }, y: { domain: [-130, hi], label: 'Cumulative profit per customer', format: an }, series: [{ type: 'hline', value: 0 }, { type: 'line', data: v, color: tot >= 0 ? C3 : C2, width: 3 }, { type: 'points', data: v, color: tot >= 0 ? C3 : C2, r: 4 }] });
      f.out.innerHTML = `<span>Breaks even: <b>${be ? 'in year ' + be[0] : 'not within 10 years'}</b></span><span>Profit in 10 years: <b>${n0(tot)}</b></span>`;
      explain(f.calc, [
        ['Loss at the beginning:', T`-${p.value}`],
        ['Expected ink margin in the first three years (some customers leave):', T`${m.value},\quad ${m.value}\cdot ${F(r.value)} = ${F(m.value * r.value, 1)},\quad ${m.value}\cdot ${F(r.value)}^2 = ${F(m.value * r.value ** 2, 1)}`],
        ['The sum over ten years:', T`-${p.value} + ${m.value}\cdot\frac{1 - ${F(r.value)}^{10}}{1 - ${F(r.value)}} = ${F(tot, 0)}`],
        ['The model lives on loyalty. Cheap ink from another maker attacks exactly this point.', null],
      ]);
    }
    upd();
  }

  function vizDisc(root) {
    const f = frame(root, 'One price or two?', '100 business travellers would pay up to 300 for a flight, and 200 tourists up to the amount you set. The cost per passenger is 60.');
    const w = slider(f.ctr, { label: 'Tourists’ highest price', min: 60, max: 300, step: 10, value: 120, format: n0 }, upd);
    const l = slider(f.ctr, { label: 'Business travellers who find the cheap ticket', min: 0, max: 1, step: 0.05, value: 0.1, format: p0 }, upd);
    function upd() {
      const A = 100 * 240, B = 300 * (w.value - 60), one = Math.max(A, B), two = 100 * (1 - l.value) * 240 + 100 * l.value * (w.value - 60) + 200 * (w.value - 60);
      f.plot.innerHTML = bars([{ label: 'Everyone pays 300', w: A / 720, color: MUTED, text: big(A) }, { label: `Everyone pays ${w.value}`, w: B / 720, color: MUTED, text: big(B) }, { label: 'Two prices', w: two / 720, color: C3, text: big(two) }]);
      f.out.innerHTML = `<span>Gain from price discrimination: <b>${sp(big)(two - one)}</b></span>`;
      explain(f.calc, [
        ['High price only, tourists stay at home:', T`100\cdot(300 - 60) = 24{,}000`],
        ['Low price, everybody comes:', T`300\cdot(${w.value} - 60) = ${bigTex(B)}`],
        ['Two prices. Business travellers who do not find the cheap ticket pay 300:', T`${F(100 * (1 - l.value), 0)}\cdot 240 + ${F(200 + 100 * l.value, 0)}\cdot ${w.value - 60} = ${bigTex(two)}`],
        ['The key is separation: advance booking, a Saturday night stay, or a fixed return date keep the two groups apart.', null],
      ]);
    }
    upd();
  }

  function vizNet(root) {
    const f = frame(root, 'Network effect: the critical mass', 'Benefit of one user grows with the number of the others. It is worth joining if the benefit is greater than the monthly fee plus effort.');
    const b = slider(f.ctr, { label: 'Benefit per 1,000 other users', min: 0.1, max: 2, step: 0.1, value: 0.5, format: n1 }, upd);
    const c = slider(f.ctr, { label: 'Fee and effort per user', min: 1, max: 20, step: 0.5, value: 8, format: n1 }, upd);
    function upd() {
      const k = c.value / b.value, ok = k <= 50;
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 50], label: 'Users (thousand)', format: n0 }, y: { domain: [0, 40], label: 'Euros per user', format: an }, legend: [{ label: 'Benefit', color: C1 }, { label: 'Fee and effort', color: C2 }], series: [{ type: 'line', data: linspace(0, 50, 50).map(x => [x, b.value * x]).filter(q => q[1] <= 40), color: C1, width: 3 }, { type: 'hline', value: c.value, color: C2, width: 2.5 }, ...(ok ? [{ type: 'vline', value: k, color: C4 }, { type: 'points', data: [[k, c.value]], color: C4, r: 7 }] : [])] });
      f.out.innerHTML = `<span>Critical mass: <b>${big(k * 1000)} users</b></span>`;
      explain(f.calc, [
        ['The benefit equals the cost where:', T`${F(b.value, 1)}\cdot n = ${F(c.value, 1)}\ \Rightarrow\ n = \frac{${F(c.value, 1)}}{${F(b.value, 1)}} = ${F(k, 1)}\ \text{thousand}`],
        ['Below this people leave, and the network shrinks. Above it everyone who joins makes it more attractive, so it grows by itself.', null],
        ['A free start reduces the cost for users, so the critical mass is reached sooner. This is why networks often begin with penetration pricing.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1corp/forms',
    kicker: 'CFA Level I · Corporate Issuers · Readings 20 and 26',
    title: 'Organizational Forms and Business Models',
    lead: 'Two questions decide the fate of every enterprise. In what legal form does it work, that is, who bears the losses and who has a say? And what does it live on, that is, who pays, for what, and why exactly that much? The first is a question of law, the second of ideas, and an analyst needs both before opening the financial statements.',
    tex: T`\text{effective tax} = \htmlClass{c-beta}{t_{\text{corp}}} + \htmlClass{c-prem}{\text{payout}\cdot(1 - t_{\text{corp}})\cdot t_{\text{div}}}`,
    legend: [['c-beta', 'tax of the company'], ['c-prem', 'tax of the shareholder']],
    story: [
      ['of-form', '<circle cx="28" cy="20" r="8" fill="currentColor"/><path d="M28 30 V50" stroke="currentColor" stroke-width="5"/><rect x="62" y="12" width="42" height="42" fill="none" stroke="var(--hero-accent)" stroke-width="3.5"/><path d="M72 24 H94 M72 34 H94 M72 44 H94" stroke="var(--hero-accent)" stroke-width="2.5"/>', 'Forms', 'Who is liable, and for how much?'],
      ['of-pub', '<path d="M12 52 H108" stroke="currentColor" stroke-width="3"/><path d="M24 52 V34 H42 V52 M52 52 V22 H70 V52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M80 40 L96 14 M96 14 L86 18 M96 14 L99 25" stroke="var(--hero-accent)" stroke-width="4" fill="none"/>', 'Public or private', 'Three ways to the exchange'],
      ['of-model', '<circle cx="60" cy="32" r="9" fill="var(--hero-accent)"/><path d="M60 23 V8 M60 41 V56 M51 32 H22 M69 32 H98" stroke="currentColor" stroke-width="3"/>', 'Business model', 'Who, what, how, where, how much'],
      ['of-price', '<path d="M20 12 H58 L100 46 L82 60 L20 40 Z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="34" cy="24" r="5" fill="var(--hero-accent)"/>', 'Pricing', 'Free printer, expensive ink'],
    ],
    secs: [
      ['of-theory', 'Theory', 'Theory: what is a company really?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Legal entity</b><p>Something that the law treats as a person: it can own property, sign contracts, sue and be sued.</p></div>
<div><b>Limited liability</b><p>The owner can lose at most the amount invested.</p></div>
<div><b>Unlimited liability</b><p>Debts of the business can also be collected from the owner’s private wealth.</p></div>
<div><b>Share</b><p>A piece of ownership of a company, usually with a right to vote and to dividends.</p></div>
<div><b>Dividend</b><p>The part of the profit paid out to shareholders.</p></div>
<div><b>Board of directors</b><p>Elected by shareholders. It hires and supervises the managers.</p></div>
<div><b>Business model</b><p>The answer to how the firm creates value for customers, and how it makes money from it.</p></div>
<div><b>Margin</b><p>Price minus cost, or this in proportion to the price.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>The <b>Dutch East India Company</b> (1602) was the first to sell shares to the public that could then be traded on an exchange. General limited liability came with the British laws of <b>1855–56</b>. Until then investors in a failed enterprise could end up in debtors’ prison. The expression “razors and blades” refers to <b>King Gillette</b>, although historians say that at the beginning he sold his razors at a high price. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: a wall between the firm and the owner</h3>
<p>The corporation is an invention that separates two things. It separates <b>risk</b>: I can own a share of an oil company without losing my house after an oil spill. And it separates <b>ownership from work</b>: I can be an owner of a hospital without being a doctor. With this wall millions of strangers can put their money together. But its price is that the person who decides is not the one whose money is at stake. This problem is the subject of the next chapter.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The wall really holds.</b> Courts may break through it in case of fraud, and small companies often give personal guarantees. Then the protection exists only on paper.</p>
<p><b>2. Tax rules are as described.</b> Double taxation is different in every country. Some refund part of the corporate tax, others tax dividends less.</p>
<p><b>3. Customers behave as the model assumes.</b> The razor-and-blade model fails if they buy the blades elsewhere, and a subscription if they cancel.</p>
<p><b>4. Competitors do not copy it.</b> A good business model is lasting only if something protects it: a patent, a brand, a network or scale.</p>
</div>`],
      ['of-form', 'Organizational forms', 'Four organizational forms', T`
<table class="t"><tr><th></th><th>Sole proprietorship</th><th>General partnership</th><th>Limited partnership</th><th>Corporation</th></tr>
<tr><td><b>Separate legal entity?</b></td><td>no</td><td>no</td><td>no</td><td><b>yes</b></td></tr>
<tr><td><b>Who runs it?</b></td><td>the owner</td><td>the partners</td><td>the general partner (GP)</td><td>board and managers</td></tr>
<tr><td><b>Liability</b></td><td>unlimited</td><td>unlimited</td><td>GP unlimited, limited partners (LP) limited</td><td><b>limited for everyone</b></td></tr>
<tr><td><b>Taxation</b></td><td>personal income</td><td>personal income</td><td>personal income</td><td>corporate tax, then tax on dividends</td></tr>
<tr><td><b>Access to capital</b></td><td>own wealth and credit</td><td>wealth of the partners</td><td>better, through LPs</td><td><b>best</b></td></tr></table>
<viz liab>
<ul>
<li><b>General partnership:</b> partners share profit according to their agreement. The agreement may be written, spoken or even implied by their behaviour.</li>
<li><b>Limited partnership:</b> LPs invest money, but do not manage, and usually cannot remove the GP. The GP receives a larger share of profit for its work. Private equity and real estate funds take this form.</li>
<li><b>Limited liability partnership (LLP):</b> in some countries even general partners are protected from the consequences of each other’s mistakes. Typical of law and audit firms.</li>
<li><b>Private limited company:</b> limited number of owners, with restrictions on the transfer of shares.</li>
</ul>`],
      ['of-corp', 'Features of a corporation', 'The features of a corporation', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Legal identity</span><p>Comes into being with the registration of its <b>articles of incorporation</b>. It can hire people, borrow and make contracts in its own name.</p></div>
<div class="fcard"><span class="flabel">Separation of owner and manager</span><p>Shareholders elect the board, the board appoints the managers. Buying a share gives no say in daily operation.</p></div>
<div class="fcard"><span class="flabel">Limited liability</span><p>The value of the share may fall to zero, but not below.</p></div>
<div class="fcard"><span class="flabel">Access to capital</span><p>It can raise large amounts both as debt and as equity.</p></div>
</div>
<deal org>
<h3>Double taxation</h3>
$$t_{\text{eff}} = t_{\text{corp}} + \text{payout}\cdot(1-t_{\text{corp}})\cdot t_{\text{div}}$$
<viz tax>
<div class="box key"><p>The more profit a company retains and reinvests, the less the disadvantage of double taxation is felt. A debt investor does not suffer from it, because interest is a cost and reduces corporate tax.</p></div>`],
      ['of-pub', 'Public and private', 'Public and private companies', T`
<table class="t"><tr><th></th><th>Public (listed)</th><th>Private</th></tr>
<tr><td><b>Trading</b></td><td>on an exchange, price visible continuously</td><td>rare, by negotiation, value hard to see</td></tr>
<tr><td><b>Disclosure</b></td><td>regular reports, announcement of important changes</td><td>much less</td></tr>
<tr><td><b>Raising capital</b></td><td>from anyone</td><td><b>private placement</b>, for qualified investors</td></tr>
<tr><td><b>Exit</b></td><td>the share can be sold any day</td><td>only on a sale or a listing</td></tr>
<tr><td><b>Time horizon</b></td><td>under pressure of quarterly results</td><td>may be longer</td></tr></table>
<p><b>Free float:</b> the part of shares that is really traded, that is, not held by founders, insiders or strategic owners. If 30 million of 120 million shares are held by the founding family, the free float is 75%.</p>
<h3>Three ways to the stock exchange</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">IPO (initial public offering)</span><p>An investment bank organizes and <b>underwrites</b> the issue. The company can raise <b>new capital</b>. Slow and expensive.</p></div>
<div class="fcard"><span class="flabel">Direct listing</span><p>Only existing shares get listed. No new capital, no underwriter. <b>Faster and cheaper.</b></p></div>
<div class="fcard"><span class="flabel">SPAC</span><p>A “blank check” company collects money on the exchange first, and then buys a private company with it within a deadline. The target is not known at the IPO of the SPAC.</p></div>
</div>
<h3>And back: going private</h3>
<p>A buyer acquires all the shares of a public company, and it is delisted. Reasons: it can be reorganized away from the public eye, compliance costs disappear, and the buyer thinks that the market undervalues it. If the purchase is financed mostly by debt, it is a <b>leveraged buyout</b> (LBO).</p>`],
      ['of-model', 'Business model', 'What does a business model contain?', T`
<table class="t"><tr><th>Question</th><th>What does it cover?</th><th>Example: a coffee subscription</th></tr>
<tr><td><b>Who?</b></td><td>customer segments, cost of acquiring them, their satisfaction</td><td>home workers aged 25 to 45</td></tr>
<tr><td><b>What?</b></td><td>the product or service, and what makes it different</td><td>freshly roasted coffee, selected by taste profile</td></tr>
<tr><td><b>How?</b></td><td>key assets and suppliers</td><td>recommendation software, contracts with farms</td></tr>
<tr><td><b>Where?</b></td><td>the channel: online, in shops, through agents. Direct sales or intermediaries.</td><td>own website, home delivery</td></tr>
<tr><td><b>How much?</b></td><td>pricing, and why customers accept it</td><td>24 euros a month</td></tr></table>
<ul>
<li><b>B2B</b>: sells to businesses. <b>B2C</b>: sells to consumers.</li>
<li><b>Omnichannel</b>: digital and physical channels together, for example ordered online and collected in the shop.</li>
<li>A business model is <i>not</i> a financial plan. It does not contain detailed forecasts of revenue and costs.</li>
</ul>
<div class="compare">
<div><b>Value proposition</b><p><i>Why do they choose us?</i> The features of the product, as customers see them, compared with competitors and their prices.</p></div>
<div><b>Value chain</b><p><i>How do we carry it out?</i> Porter’s five primary activities: inbound logistics, operations, outbound logistics, marketing, sales and service.</p></div>
</div>
<h3>Types of business models</h3>
<div class="tiles">
<div class="tile"><b>Private label, contract manufacturing</b><p>Makes products that others sell under their own brand.</p></div>
<div class="tile"><b>Licensing</b><p>For a fee others may use the brand or the patent.</p></div>
<div class="tile"><b>Franchise</b><p>The franchisee works in its own area under a common brand, and pays a share of sales.</p></div>
<div class="tile"><b>Value-added reseller</b><p>Sells complex equipment together with installation, training and support.</p></div>
<div class="tile"><b>Platform, network</b><p>Connects groups of users: buyers and sellers, hosts and guests.</p></div>
<div class="tile"><b>Crowdsourcing</b><p>Users create the content: encyclopedias, traffic reports, open-source software.</p></div>
</div>
<viz net>`],
      ['of-price', 'Pricing strategies', 'Pricing strategies', T`
<p><b>Price taker</b>: its product is like everybody else’s (oil, grain, mortgage loans), so the market sets the price. <b>Pricing power</b>: a differentiated product or few competitors (patented medicine, luxury brands).</p>
<h3>Price discrimination: different prices for different customers</h3>
<table class="t"><tr><th>Type</th><th>Depends on what?</th><th>Example</th></tr>
<tr><td><b>Tiered</b></td><td>quantity bought</td><td>cheaper per unit above 100 pieces</td></tr>
<tr><td><b>Dynamic</b></td><td>time, demand</td><td>peak-time electricity, flights at dawn</td></tr>
<tr><td><b>Value-based</b></td><td>benefit for the customer</td><td>a more effective medicine</td></tr>
<tr><td><b>Auction</b></td><td>the bids</td><td>advertising space online</td></tr></table>
<viz disc>
<h3>Several products together</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Bundling</span><p>Complementary products together: holiday with flight and hotel.</p></div>
<div class="fcard"><span class="flabel">Razors and blades</span><p>Cheap equipment, high margin on the consumable: printer and ink, e-reader and e-books.</p></div>
<div class="fcard"><span class="flabel">Add-on pricing</span><p>After the main decision high-margin extras are offered: car accessories.</p></div>
</div>
<viz razor>
<h3>Growth and other revenue models</h3>
<div class="fgrid">
<div class="fcard"><span class="flabel">Penetration pricing</span><p>Low price, even at a loss, in order to gain market share and scale quickly.</p></div>
<div class="fcard"><span class="flabel">Freemium</span><p>The basic version is free, extra functions cost money.</p></div>
<div class="fcard"><span class="flabel">Hidden revenue</span><p>Free for the user, and someone else pays: advertisers or data buyers.</p></div>
<div class="fcard"><span class="flabel">Subscription</span><p>Access for a regular fee instead of ownership. Predictable income for the firm.</p></div>
</div>
<div class="box warn"><p><b>Penetration or freemium?</b> In the first the <i>whole</i> product is cheap <i>for a time</i>. In the second the <i>basic</i> product is free <i>permanently</i>.</p></div>`],
      ['of-prac', 'In practice', 'How does an analyst read a business model?', T`
<p>A company that rents electric scooters wants to go public. The analyst receives a prospectus of 200 pages. Where to start?</p>
<ol class="steps">
<li><b>What does one ride earn?</b><span class="who">analyst</span><p>Average ride 3.20 euros. Charging, maintenance and city fees 2.10, so the margin is 1.10.</p></li>
<li><b>When does a scooter pay for itself?</b><span class="who">analyst</span><p>Price 480 euros, 4 rides a day: 480 / 4.40 = 109 days. If its lifetime is 9 months, the model works. If only 3 months, every new scooter increases the loss.</p></li>
<li><b>What protects it?</b><span class="who">analyst</span><p>No network effect across cities, the vehicle can be bought by anyone. Only city permits are a barrier.</p></li>
<li><b>Which way to the exchange?</b><span class="who">analyst</span><p>A SPAC. It is worth asking why it did not choose an IPO, where underwriters examine it more strictly.</p></li>
<li><b>Who decides?</b><span class="who">portfolio manager</span><p>The founders keep shares with ten votes each. Economic share 15%, votes 64%.</p></li>
<li><b>Conclusion</b><span class="who">portfolio manager</span><p>Does not subscribe at the listing price, but sets a price at which the risk would be paid for.</p></li>
</ol>`],
    ],
    deals: {
      org: { w: 720, h: 175, aria: 'Owners, board, managers and company', nodes: { S: { x: 95, y: 80, label: 'Shareholders', sub: 'limited liability', kind: 'me', w: 150 }, B: { x: 360, y: 80, label: 'Board', sub: 'of directors', kind: 'bank', w: 130 }, M: { x: 620, y: 80, label: 'Managers', sub: 'daily operation', kind: 'mkt', w: 150 } },
        edges: [{ from: 'S', to: 'B', label: 'elect', color: 'c1', lane: 1 }, { from: 'B', to: 'S', label: 'reports, dividend', color: 'c3', lane: 1 }, { from: 'B', to: 'M', label: 'hires, supervises', color: 'c1', lane: 1 }, { from: 'M', to: 'B', label: 'account', color: 'c3', lane: 1 }],
        caption: 'The owners do not give orders to managers directly. Their power is indirect: they elect the board, which appoints and dismisses the managers.' },
    },
    viz: { liab: vizLiab, tax: vizTax, net: vizNet, disc: vizDisc, razor: vizRazor },
    qa: [
      ['Compare the four main organizational forms.', 'A <b>sole proprietorship</b> is not separate from its owner: the owner manages it, has unlimited liability, and pays personal income tax. A <b>general partnership</b> is similar with several owners. In a <b>limited partnership</b> the general partner manages and has unlimited liability, while the limited partners only invest and are liable up to that amount. A <b>corporation</b> is a separate legal entity: all shareholders have limited liability, and are separated from management by an elected board. It has the best access to capital, but its distributed profit may be taxed twice.', ['legal entity', 'liability', 'management', 'taxation', 'capital']],
      ['What is double taxation, and when is it less painful?', T`The company first pays corporate tax on its profit, and then the shareholder pays tax on the dividend. The effective rate is $t_{corp} + \text{payout}\cdot(1-t_{corp})\,t_{div}$. If the company pays out little and reinvests the rest, the second tax is postponed, so the effective rate is smaller. Partnerships do not have this disadvantage, since profit is taxed only at the owners.`, ['two levels', 'formula', 'retained earnings', 'partnership as comparison']],
      ['Compare the three ways of going public.', 'In an <b>IPO</b> the company issues shares through an investment bank that underwrites them. It raises new capital, but it is slow and expensive. In a <b>direct listing</b> existing shares are listed. It is faster and cheaper, without an underwriter, but no new money comes in. With a <b>SPAC</b> a shell company raises money on the exchange first, and later merges with a private company, which becomes public in this way. This may be quick and gives a negotiated price, but investors do not know the target when they buy.', ['new capital only in IPO', 'direct listing cheaper', 'SPAC: money first, target later']],
      ['What does a business model describe, and what does it not?', 'It describes who the customers are, what is offered to them, how it is produced (key assets and suppliers), where it is sold (channels) and how much it costs. From this follow the value proposition, that is, why customers choose the firm, and the value chain, how it carries this out. It does not contain a detailed financial forecast, that belongs in a financial plan. For an analyst it matters because it shows where the profit comes from and what could endanger it.', ['who, what, how, where, how much', 'value proposition', 'value chain', 'not a financial plan']],
      ['What is the network effect, and what pricing goes with it?', 'The value of the service grows with the number of its users: a messaging application without friends is worthless. Networks may be one-sided or multi-sided (buyers and sellers). Below a critical mass a network falls apart, above it it grows by itself, and the largest one may win the whole market. Therefore such firms often start with penetration pricing or even free of charge, and accept losses for years. The risk is that the critical mass is never reached or users move to a rival easily.', ['more users, more value', 'critical mass', 'penetration pricing', 'risk']],
    ],
    probs: [
      ['Effective tax rate', 'A company earns 4 million before tax. Corporate tax 24%, tax on dividends 18%. What is the effective rate if everything is paid out, and if only 30%?', [
        ['Corporate tax', T`$$4\cdot 0.24 = 0.96\ \text{million}$$`],
        ['All paid out', T`$$24\% + 1\cdot 0.76\cdot 18\% = 37.7\%$$`],
        ['30% paid out', T`$$24\% + 0.3\cdot 0.76\cdot 18\% = 28.1\%$$`],
        ['Interpretation', 'The difference of 9.6 points is not a gift but a postponement: the retained profit will be taxed later as a dividend or a capital gain.']]],
      ['Limited and unlimited', 'A limited partnership goes bankrupt with a shortfall of 2 million. The general partner invested 100,000, two limited partners 500,000 each. The general partner has private wealth of 900,000. Who loses how much?', [
        ['Limited partners', 'Each loses the 500,000 invested, and nothing more.'],
        ['General partner', T`$$100{,}000 + 900{,}000 = 1{,}000{,}000$$`],
        ['Creditors', T`$$2{,}000{,}000 - 900{,}000 = 1{,}100{,}000\ \text{remains unpaid}$$`],
        ['Interpretation', 'In practice the general partner of a fund is itself a limited company, exactly in order to avoid this.']]],
      ['Free float', 'A company has 80 million shares. The founder holds 22 million, a strategic partner 14 million, employees 4 million locked-in shares. The price is 12 euros. What are the free float and its value?', [
        ['Freely traded shares', T`$$80 - 22 - 14 - 4 = 40\ \text{million}$$`],
        ['Free float', T`$$\frac{40}{80} = 50\%$$`],
        ['Value', T`$$40\cdot 12 = 480\ \text{million euros}$$`],
        ['Why does it matter?', 'Many stock indices weight companies by free float, because an investor can buy only this part.']]],
      ['Unit economics', 'A meal kit subscription earns 9 euros of margin per month. Acquiring a customer costs 70 euros, and 15% of customers leave every month. Is it worth it?', [
        ['Average time as a customer', T`$$\frac{1}{0.15} = 6.7\ \text{months}$$`],
        ['Total margin of a customer', T`$$9\cdot 6.7 = 60\ \text{euros}$$`],
        ['Comparison', T`$$60 - 70 = -10\ \text{euros}$$`],
        ['Interpretation', 'Every new customer makes a loss, so growth makes it worse. If only 10% left each month, the margin would be 90 euros and the model would work.']]],
      ['Which pricing is it?', '(a) A coffee machine at cost price, with capsules from the maker only. (b) A game is free, extra levels cost money. (c) Cinema tickets are cheaper on Monday mornings. (d) A new streaming service costs 1 euro in its first year.', [
        ['(a)', 'Razors and blades.'], ['(b)', 'Freemium.'], ['(c)', 'Dynamic pricing, a kind of price discrimination.'], ['(d)', 'Penetration pricing.']]],
    ],
    mcq: [
      ['In which form do all owners have limited liability?', ['General partnership', 'Limited partnership', 'Corporation'], 2, 'In a limited partnership the general partner’s liability is unlimited.'],
      ['Corporate tax is 20%, tax on dividends 10%, and the whole profit is paid out. The effective tax rate is:', ['28%', '30%', '32%'], 0, T`$20\% + 0.8\cdot 10\% = 28\%$.`],
      ['The profit of a general partnership is taxed:', ['at the partnership and at the partners', 'only as personal income of the partners', 'only at the partnership'], 1, 'There is no double taxation.'],
      ['Limited partners typically:', ['manage the business', 'invest capital without managing', 'may dismiss the general partner at any time'], 1, 'Management is the task of the general partner.'],
      ['Compared with an IPO, a direct listing:', ['raises more capital', 'raises no new capital', 'needs more underwriters'], 1, 'Only existing shares are listed, faster and cheaper.'],
      ['A “blank check” company that has to buy a private company within a deadline is:', ['a SPAC', 'an LLP', 'a franchise'], 0, 'Special purpose acquisition company.'],
      ['Free float is best described as shares that:', ['have not been issued yet', 'are actively traded and not held by insiders or strategic owners', 'have no voting rights'], 1, 'Usually expressed as a percentage of all outstanding shares.'],
      ['Which is least likely to be part of a business model?', ['Customer segments', 'Sales channels', 'A detailed five-year forecast of revenues and expenses'], 2, 'That belongs in a financial plan.'],
      ['Orders placed online are collected in a shop. This is:', ['an omnichannel strategy', 'a value-added reseller', 'crowdsourcing'], 0, 'Digital and physical channels are combined.'],
      ['A cheap game console with games of high margin is an example of:', ['bundling', 'razors-and-blades pricing', 'freemium pricing'], 1, 'The equipment is cheap, the money comes from what is used with it.'],
      ['Electricity is more expensive in the evening peak. This is:', ['tiered pricing', 'dynamic pricing', 'penetration pricing'], 1, 'The price depends on time.'],
      ['The network effect means that:', ['the cost per unit falls as output grows', 'the service becomes more valuable to users as more people use it', 'the firm sells through several channels'], 1, 'The first would be economies of scale.'],
    ],
    sum: {
      formTitle: 'What do we have to calculate, and what to recognize?',
      formHead: ['The question mentions', 'Answer', 'Watch out for'],
      formulas: [
        ['effective tax rate', T`$t_c + \text{payout}\cdot(1-t_c)\,t_d$`, 'dividend tax only on the after-tax profit'],
        ['free float', T`$\dfrac{\text{freely traded shares}}{\text{all shares}}$`, 'without insiders and strategic owners'],
        ['new capital, underwriter', 'IPO', 'direct listing: neither'],
        ['money first, target later', 'SPAC', 'with a deadline'],
        ['all liability limited, separate entity', 'corporation', 'possible double taxation'],
      ],
      mistakes: [['Adding the two tax rates.', 'The second is applied only to what remained after the first.'], ['“A limited partnership means limited liability.”', 'Only for limited partners.'], ['“A direct listing raises money for the company.”', 'It only lists existing shares.'], ['Mixing up the value proposition and the value chain.', 'Why they choose us, and how we carry it out.'], ['Mixing up network effects and economies of scale.', 'The first is benefit for the user, the second is lower cost for the firm.']],
      terms: [['corporation', 'separate legal entity with limited liability owners'], ['general and limited partner', 'manages with unlimited, invests with limited liability'], ['free float', 'actively traded part of the shares'], ['private placement', 'sale of securities to qualified investors only'], ['underwriting', 'the bank organizes and guarantees the sale of the issue'], ['going private', 'buying up a public company and delisting it'], ['omnichannel', 'digital and physical sales together'], ['price discrimination', 'different prices for different customers'], ['network effect', 'more users make it more valuable']],
      goals: [['Compare the organizational forms of businesses', '<a href="#of-form">Part 1</a>, T1, P2'], ['Describe key features of corporate issuers', '<a href="#of-corp">Part 2</a>, T2, P1'], ['Compare publicly and privately owned companies', '<a href="#of-pub">Part 3</a>, T3, P3'], ['Describe key features of business models', '<a href="#of-model">Parts 4 and 5</a>, T4, P4, P5'], ['Describe various types of business models', '<a href="#of-model">Part 4</a>, T5']],
      note: '<b>Which year is your exam?</b> The Corporate Issuers readings are the same in 2026 and 2027. In the curriculum the two halves of this chapter are separate readings.',
    },
    defs: { tc: ['Corporate tax rate', ''], td: ['Tax rate on dividends', 'Paid by the shareholder.'], te: ['Effective tax rate', 'All taxes in proportion to the profit before tax.'] },
    symbols: [[T`t_{\text{corp}}`, 'tc'], ['t_{corp}', 'tc'], [T`t_{\text{div}}`, 'td'], ['t_{div}', 'td'], [T`t_{\text{eff}}`, 'te'], ['t_c', 'tc'], ['t_d', 'td']],
    terms: [['limited liability', 'The owner can lose at most the amount invested.'], ['unlimited liability', 'Business debts can also be collected from private wealth.'], ['underwrites', 'The bank organizes the issue and guarantees its sale.'], ['underwriter', 'The bank that organizes the issue and guarantees its sale.'], ['leveraged buyout', 'Purchase of a company mostly with borrowed money.'], ['strategic owners', 'Owners who hold shares for control or cooperation and not for trading.'], ['prospectus', 'The official document describing a company before its securities are sold.'], ['personal guarantee', 'The owner promises to pay with private wealth if the company does not.'], ['consumable', 'A product that is used up and has to be bought again.'], ['critical mass', 'The number of users above which a network grows by itself.'], ['economies of scale', 'The average cost falls as output grows.'], ['private equity', 'Investment in companies that are not listed.']],
  });
})();
