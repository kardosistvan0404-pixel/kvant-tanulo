/* CFA Level I 2027 · Quantitative Methods · Module 2: Types of Financial Returns
   Follows the published 2027 learning outcomes. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, bars, table, F, FP, P, PP, p0, p1, p2, n0, n1, n2, C1, C2, C3, C4, C5, MUTED, linspace } = KT.tools;

  function vizFx(root) {
    const f = frame(root, 'Foreign share: two investments in one', 'An investor from the euro area buys an American share. The result depends on the share and on the dollar.');
    const a = slider(f.ctr, { label: 'Share, in dollars', min: -0.3, max: 0.4, step: 0.01, value: 0.12, format: p0 }, upd);
    const x = slider(f.ctr, { label: 'Dollar against the euro', min: -0.3, max: 0.3, step: 0.01, value: -0.06, format: p0 }, upd);
    function upd() {
      const c = a.value * x.value, R = a.value + x.value + c, H = z => (1 + a.value) * (1 + z) - 1;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-0.3, 0.3], label: 'Change of the dollar', format: p0 }, y: { domain: [-0.55, 0.85], label: 'Return in euros', format: p0 }, legend: [{ label: 'exact', color: C1 }, { label: 'simple addition', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'vline', value: 0, color: MUTED }, { type: 'line', data: linspace(-0.3, 0.3, 40).map(z => [z, a.value + z]), color: MUTED, width: 2, dash: '5 4' }, { type: 'line', data: linspace(-0.3, 0.3, 40).map(z => [z, H(z)]), color: C1, width: 3 }, { type: 'points', data: [[x.value, R]], color: C2, r: 7 }] });
      f.out.innerHTML = `<span>Return in euros: <b>${p2(R)}</b></span><span>Simple addition: ${p1(a.value + x.value)}</span><span>Cross term: <b>${p2(c)}</b></span><span>Dollar at which we break even: <b>${p1(1 / (1 + a.value) - 1)}</b></span>`;
      explain(f.calc, [
        ['Both factors multiply:', T`(1 ${a.value < 0 ? '-' : '+'} ${F(Math.abs(a.value))})(1 ${x.value < 0 ? '-' : '+'} ${F(Math.abs(x.value))}) - 1 = ${P(R, 2)}`],
        ['The same in three parts:', T`${P(a.value, 0)} + ${PP(x.value, 0)} + ${FP(a.value)}\cdot ${FP(x.value)} = ${P(R, 2)}`],
        ['The third part is the cross term: the profit made in dollars is also revalued.', null],
        ['We break even if the dollar changes by this much:', T`\frac{1}{${F(1 + a.value)}} - 1 = ${P(1 / (1 + a.value) - 1, 1)}`],
      ]);
    }
    upd();
  }

  function vizOpt(root) {
    const f = frame(root, 'Return of a share and of a call option on it', 'The share costs 100. The option gives the right to buy it at the strike price. Both are held until expiry.');
    const S = slider(f.ctr, { label: 'Share price at expiry', min: 70, max: 140, step: 1, value: 112, format: n0 }, upd);
    const K = slider(f.ctr, { label: 'Strike price', min: 80, max: 120, step: 5, value: 100, format: n0 }, upd);
    const c = slider(f.ctr, { label: 'Price of the option', min: 1, max: 25, step: 0.5, value: 5, format: n1 }, upd);
    function upd() {
      const O = s => Math.max(s - K.value, 0) / c.value - 1, r = S.value / 100 - 1, o = O(S.value), be = K.value + c.value, hi = 4;
      draw(f.plot, { height: 290, autoFit: false, x: { domain: [70, 140], label: 'Share price at expiry', format: n0 }, y: { domain: [-1.3, hi], label: 'Return', format: p0 }, legend: [{ label: 'share', color: C3 }, { label: 'call option', color: C1 }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: [[70, -0.3], [140, 0.4]], color: C3, width: 3 }, { type: 'line', data: linspace(70, 140, 280).map(s => [s, O(s)]).filter(p => p[1] <= hi), color: C1, width: 3 }, ...(be <= 140 ? [{ type: 'vline', value: be, color: C4 }] : []), { type: 'points', data: [[S.value, r]], color: C3, r: 6 }, ...(o <= hi ? [{ type: 'points', data: [[S.value, o]], color: C1, r: 6 }] : [])] });
      f.out.innerHTML = `<span>Share: <b>${p0(r)}</b></span><span>Option: <b>${p0(o)}</b></span><span>Break-even price of the option: <b>${n1(be)}</b></span>`;
      explain(f.calc, [
        ['Return of the share:', T`\frac{${S.value}}{100} - 1 = ${P(r, 0)}`],
        ['What the option pays at expiry:', T`\max(${S.value} - ${K.value},\ 0) = ${F(Math.max(S.value - K.value, 0), 0)}`],
        ['Its return, compared with the price paid:', T`\frac{${F(Math.max(S.value - K.value, 0), 0)} - ${F(c.value, 1)}}{${F(c.value, 1)}} = ${P(o, 0)}`],
        [r > 0 && o < 0 ? 'The share has risen, yet the option has lost: it did not rise enough to earn back the price of the option.' : 'The option can lose at most 100%, but there is no upper limit to its gain.', null],
      ]);
    }
    upd();
  }

  function vizPort(root) {
    const f = frame(root, 'Where does the return of the portfolio come from?', 'Shares: 7% price gain and 2% dividend. Bonds: 1% and 4%. Treasury bills: 3% and 0%.');
    const a = slider(f.ctr, { label: 'Shares', min: 0, max: 1, step: 0.05, value: 0.6, format: p0 }, upd);
    const b = slider(f.ctr, { label: 'Bonds in the rest', min: 0, max: 1, step: 0.05, value: 0.75, format: p0 }, upd);
    function upd() {
      const w = [a.value, (1 - a.value) * b.value, (1 - a.value) * (1 - b.value)], pr = [0.07, 0.01, 0.03], inc = [0.02, 0.04, 0], N = ['Shares', 'Bonds', 'Treasury bills'], P1 = w.reduce((s, z, i) => s + z * pr[i], 0), I1 = w.reduce((s, z, i) => s + z * inc[i], 0);
      f.plot.innerHTML = table(['Asset', 'Weight', 'From price', 'From income', 'Together'], N.map((n, i) => [n, p0(w[i]), p2(w[i] * pr[i]), p2(w[i] * inc[i]), p2(w[i] * (pr[i] + inc[i]))]).concat([['<b>Portfolio</b>', '100%', p2(P1), p2(I1), `<b>${p2(P1 + I1)}</b>`]]), [3]) + bars([{ label: 'From price', w: P1 * 1100, color: C1, text: p1(P1) }, { label: 'From income', off: P1 * 1100, w: I1 * 1100, color: C3, text: p1(I1) }]);
      f.out.innerHTML = `<span>Total: <b>${p2(P1 + I1)}</b></span><span>Income on a portfolio of 500 thousand: <b>${n1(500 * I1)}</b> thousand a year</span>`;
      explain(f.calc, [
        ['From price:', T`${F(w[0])}\cdot 7\% + ${F(w[1], 3)}\cdot 1\% + ${F(w[2], 3)}\cdot 3\% = ${P(P1, 2)}`],
        ['From income:', T`${F(w[0])}\cdot 2\% + ${F(w[1], 3)}\cdot 4\% + ${F(w[2], 3)}\cdot 0\% = ${P(I1, 2)}`],
        ['Together:', T`${P(P1, 2)} + ${P(I1, 2)} = ${P(P1 + I1, 2)}`],
        ['The same total return may be good for one client and bad for another: a pensioner lives on the income, a young saver would rather have it all in the price.', null],
      ]);
    }
    upd();
  }

  function vizRel(root) {
    const f = frame(root, 'How much faster does one asset grow than the other?', 'Two assets, 100 invested in each. The ratio of the two also grows at a steady rate.');
    const a = slider(f.ctr, { label: 'Shares per year', min: 0, max: 0.15, step: 0.005, value: 0.1, format: p1 }, upd);
    const b = slider(f.ctr, { label: 'Bonds per year', min: 0, max: 0.12, step: 0.005, value: 0.06, format: p1 }, upd);
    const n = slider(f.ctr, { label: 'Years', min: 5, max: 40, step: 1, value: 25, format: n0 }, upd);
    function upd() {
      const X = linspace(0, n.value, 60), r = (1 + a.value) / (1 + b.value) - 1, A = 100 * (1 + a.value) ** n.value, B = 100 * (1 + b.value) ** n.value;
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [0, n.value], label: 'Years', format: n0 }, y: { domain: [0, Math.max(A, B) * 1.08], label: 'Value', format: n0 }, legend: [{ label: 'shares', color: C1 }, { label: 'bonds', color: C4 }], series: [{ type: 'line', data: X.map(t => [t, 100 * (1 + a.value) ** t]), color: C1, width: 3 }, { type: 'line', data: X.map(t => [t, 100 * (1 + b.value) ** t]), color: C4, width: 3 }] });
      f.out.innerHTML = `<span>Relative growth: <b>${p2(r)}</b> a year</span><span>At the end shares are worth <b>${n2(A / B)}</b> times as much</span>`;
      explain(f.calc, [
        ['Relative rate per year, by division:', T`\frac{${F(1 + a.value, 3)}}{${F(1 + b.value, 3)}} - 1 = ${P(r, 2)}`],
        ['Ratio of the two after all the years:', T`${F(1 + r, 4)}^{${n.value}} = ${F(A / B)}`],
        ['With simple subtraction we would get:', T`(1 ${a.value >= b.value ? '+' : '-'} ${F(Math.abs(a.value - b.value), 3)})^{${n.value}} = ${F((1 + a.value - b.value) ** n.value)}`],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1q27/types',
    kicker: 'CFA Level I 2027 · Quantitative Methods · Module 2',
    title: 'Types of Financial Returns',
    lead: 'A bond pays regularly, a share grows, an option may bring 140% or nothing, and an index cannot even be bought. All of them have a “return”, but it comes from different places. Whoever knows the source of a return also knows what it depends on, and what may go wrong with it.',
    tex: T`1 + \htmlClass{c-beta}{R_d} = (1 + \htmlClass{c-prem}{R_f})(1 + R_{FX})`,
    legend: [['c-beta', 'return in own currency'], ['c-prem', 'return in foreign currency']],
    story: [
      ['ty-src', '<circle cx="34" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M34 32 L34 12 A20 20 0 0 1 52 40 Z" fill="var(--hero-accent)"/><circle cx="88" cy="32" r="20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M88 32 L88 12 A20 20 0 1 1 70 41 Z" fill="var(--hero-accent)"/>', 'Two sources', 'Price and income'],
      ['ty-fx', '<path d="M18 22 H88 M78 12 L90 22 L78 32" fill="none" stroke="currentColor" stroke-width="4"/><path d="M102 44 H32 M42 34 L30 44 L42 54" fill="none" stroke="var(--hero-accent)" stroke-width="4"/>', 'Abroad', 'Share times currency'],
      ['ty-opt', '<path d="M10 48 H60 L104 8" fill="none" stroke="var(--hero-accent)" stroke-width="5"/><path d="M10 44 L108 26" stroke="currentColor" stroke-width="3"/>', 'Option', 'Small price, large swing'],
      ['ty-port', '<rect x="10" y="26" width="58" height="16" fill="none" stroke="currentColor" stroke-width="3"/><rect x="68" y="26" width="40" height="16" fill="var(--hero-accent)"/>', 'Portfolio', 'Split into parts'],
    ],
    secs: [
      ['ty-theory', 'Theory', 'Theory: what produces the return?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Financial asset</b><p>A claim that promises money: share, bond, deposit.</p></div>
<div><b>Financial instrument</b><p>Contract whose value depends on something else: option, futures.</p></div>
<div><b>Indicator</b><p>A number that cannot be bought directly, but moves other returns: index, interest rate, exchange rate.</p></div>
<div><b>Income return</b><p>Money received compared with the opening price.</p></div>
<div><b>Price return</b><p>Change of value compared with the opening price.</p></div>
<div><b>Systematic risk</b><p>Affects everything: interest rates, inflation, growth.</p></div>
<div><b>Idiosyncratic risk</b><p>Affects one company or industry.</p></div>
<div><b>Cross term</b><p>The product of two returns, which is easily forgotten.</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In the 1600s the shareholders of the Dutch East India Company often received their dividend in <b>pepper and nutmeg</b>. The question arose at once: what is the return, if I sell the pepper cheaply, but the share has gone up? The traders of Amsterdam learned to calculate the two parts separately, and soon there were also options on the shares. A book about this market was published as early as 1688, by Joseph de la Vega, under the title <i>Confusion of Confusions</i>. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: every return has a driver</h3>
<p>It is not enough to know that an asset earned 6%. The question is what the 6% came from. Interest according to the contract is much more certain than a price rise that depends on the mood of the market.</p>
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The currency position is unhedged.</b> Whoever hedges with a forward gets the forward premium or discount in place of the currency’s real movement.</p>
<p><b>2. Weights are measured at the start of the period.</b> If we rebalance during the year, each sub-period has to be calculated separately.</p>
<p><b>3. Past premiums say something about the future.</b> This is only true if the structure of the economy has not changed fundamentally.</p>
<p><b>4. Income is measured at the time we get it.</b> If the coupon is reinvested, it already belongs to the next period’s return.</p>
</div>`],
      ['ty-src', 'Two sources', 'Which asset earns from what?', T`
<table class="t"><tr><th>Asset or instrument</th><th>Income</th><th>What moves its price?</th></tr>
<tr><td>Treasury bill</td><td>none</td><td>approaching the face value</td></tr>
<tr><td>Fixed-rate bond</td><td>coupon according to the contract</td><td>interest rates, credit quality, time</td></tr>
<tr><td>Floating-rate note</td><td>changes with the reference rate</td><td>mainly the credit spread</td></tr>
<tr><td>Preference share</td><td>fixed dividend</td><td>interest rates and credit quality</td></tr>
<tr><td>Convertible bond</td><td>lower coupon</td><td>the share price as well</td></tr>
<tr><td>Common share</td><td>dividend, at the discretion of the board</td><td>expected profit, required return</td></tr>
<tr><td>Option, futures</td><td>none</td><td>the underlying (for options its volatility too)</td></tr>
<tr><td>Index, interest rate, exchange rate</td><td>pays nothing itself</td><td>drives the return of others</td></tr></table>
<div class="box key"><p>For bonds a larger part of the return is contractual income, for shares it is price. The price of a share reflects profits of the distant future, which is why it fluctuates more.</p></div>
<h3>What happens on the ex-dividend day?</h3>
<p>The dividend does not create value: the money moves from the company to the shareholder. The price falls by approximately the dividend, and the total return does not change. Buying a share “for the dividend” the day before is therefore not a free gift.</p>
<h3>Range of returns and risk</h3>
<p>A quick, but rough measure of risk: the <b>range</b>, the difference between the best and the worst return. For shares it is typically many times larger than for bonds. The market pays a premium for <b>systematic</b> risk, because it cannot be diversified away. It does not pay for the individual risk of one company, because that disappears in a large portfolio for free.</p>`],
      ['ty-fx', 'Abroad', 'Foreign investment: asset and currency', T`
<deal fx>
<div class="fgrid">
<div class="fcard"><span class="flabel">Return in own currency</span>$$\footnotesize R_d = \frac{S_1P_1}{S_0P_0} - 1$$</div>
<div class="fcard"><span class="flabel">In three parts</span>$$\footnotesize R_d = R_f + R_{FX} + R_f R_{FX}$$</div>
</div>
<p>$S$ is the price of one unit of foreign currency in our own, $P$ is the price of the asset in the foreign currency.</p>
<viz fx>
<div class="box warn"><p>Always ask: <b>which currency has strengthened?</b> If one euro bought 1.10 dollars, and now buys 1.17, then the <i>euro</i> has strengthened. The dollar’s return for a euro investor is $1.10/1.17 - 1 = -6.0\%$.</p></div>`],
      ['ty-opt', 'Option', 'Return of an option: leverage without a loan', T`
<div class="fgrid"><div class="fcard"><span class="flabel">Return of a call held until expiry</span>$$R = \frac{\max(S_T - K,\,0) - c}{c}$$</div></div>
<viz opt>
<p>$K$ is the strike price, $c$ is the price of the option. A small price moves the whole share: this is where the leverage comes from. The smallest return is −100%, and upwards there is no limit. The probability of losing the entire investment is, however, considerable.</p>`],
      ['ty-port', 'Portfolio', 'Return of a portfolio, and comparing growth rates', T`
<div class="fgrid">
<div class="fcard"><span class="flabel">Portfolio</span>$$R_P = \sum w_i R_i$$</div>
<div class="fcard"><span class="flabel">Relative growth</span>$$\frac{1 + r_A}{1 + r_B} - 1$$</div>
</div>
<p>The price and the income part can be weighted separately in the same way. This is important in practice, because the tax on the two may differ, and because clients’ needs differ.</p>
<viz port>
<viz rel>`],
      ['ty-prac', 'In practice', 'How is it done in practice? A family foundation asks', T`
<p>A foundation in Vienna supports a music school with 60 thousand euros a year. It has 2 million euros. Adviser Tomas Reiter examines where the money should come from.</p>
<ol class="steps">
<li><b>The need</b><p>60 thousand out of 2 million: 3% a year in cash, growing with inflation.</p></li>
<li><b>Present portfolio</b><span class="who">adviser</span><p>80% growth shares: 9% expected return, but only 0.8% dividend. Income: about 13 thousand. The rest has to be sold every year, even in a bad year.</p></li>
<li><b>Proposal</b><p>50% shares (7% + 2%), 40% bonds (1% + 4%), 10% treasury bills (3% + 0%).</p></li>
<li><b>Calculation</b><p>Income: $0.5\cdot 2 + 0.4\cdot 4 = 2.6\%$, that is 52 thousand. Price: $3.5 + 0.4 + 0.3 = 4.2\%$. Total: 6.8%.</p></li>
<li><b>Currency</b><p>A third of the shares is in dollars. A 10% weaker dollar would cost about 1.7% of the portfolio. They hedge half of it.</p></li>
<li><b>Decision</b><p>Lower total return, but the scholarship does not depend on what price shares can be sold at in March.</p></li>
</ol>`],
    ],
    deals: {
      fx: { w: 760, h: 240, aria: 'Two steps of a foreign investment there and back', nodes: { E0: { x: 110, y: 50, label: '10,000 euros', sub: 'today', kind: 'me', w: 150 }, D0: { x: 400, y: 50, label: '11,000 dollars', sub: 'at 1.10', kind: 'bank', w: 150 }, D1: { x: 400, y: 180, label: '12,320 dollars', sub: 'share +12%', kind: 'bank', w: 150 }, E1: { x: 110, y: 180, label: '10,530 euros', sub: 'a year later, at 1.17', kind: 'me', w: 170 } }, edges: [{ from: 'E0', to: 'D0', label: 'exchange', color: 'c1' }, { from: 'D0', to: 'D1', label: 'investment', color: 'c3' }, { from: 'D1', to: 'E1', label: 'exchange back', color: 'c4' }], caption: 'The share earned 12%, the investor only 5.3%, because the dollar weakened from 1.10 to 1.17 per euro.' },
    },
    viz: { fx: vizFx, opt: vizOpt, port: vizPort, rel: vizRel },
    qa: [
      ['Compare the sources of return of bonds and shares.', 'The return of a bond comes mainly from contractual interest; its price changes with interest rates and credit quality, and approaches face value as maturity comes closer. The return of a share comes mainly from the change in price, which reflects expected profits and the required return; the dividend depends on the decision of the board. The share therefore promises a higher return, with a higher fluctuation.', ['contractual income', 'price-driven', 'dividend at discretion', 'higher risk']],
      ['Why is it wrong simply to add up the local return and the currency return?', 'Because the two multiply. The profit made in foreign currency is also revalued at the new exchange rate, which adds a cross term: the product of the two returns. For small numbers it is negligible, for large ones it is not. For example +30% and −20% do not give +10%, but 1.3·0.8 − 1 = +4%.', ['multiplication', 'cross term', 'numerical example']],
      ['Why does the market pay a premium for systematic, but not for idiosyncratic risk?', 'Idiosyncratic risk can be eliminated practically for free by holding many independent assets. If it carried a premium, diversified investors would buy such securities until the extra return disappeared. Systematic risk is present in every asset, somebody has to bear it, and they do so only for a higher expected return.', ['diversification', 'competition', 'somebody has to bear it']],
      ['What is special about the return of an option?', 'It pays no income, its return comes only from the change in its value. Since its price is small compared with the underlying, its percentage return is many times larger in both directions: leverage. The most it can lose is 100%, which occurs whenever it expires out of the money. The share price may rise while the option still loses, if the rise does not cover the price of the option.', ['no income', 'leverage', 'at most −100%', 'break-even']],
      ['What is the use of splitting a portfolio’s return into price and income?', 'Clients have different needs: a pensioner or a foundation needs regular income, a young saver growth. The two parts may be taxed differently, and their reliability also differs. The split also shows whether the return came from contractual payments or from a revaluation that may be reversed.', ['client needs', 'tax', 'reliability']],
    ],
    probs: [
      ['Bond', 'You bought a bond at 97. A year later it is worth 99, and it has paid 4. Split its return.', [
        ['Price', T`$$\frac{99 - 97}{97} = 2.06\%$$`],
        ['Income', T`$$\frac{4}{97} = 4.12\%$$`],
        ['Total', T`$$2.06\% + 4.12\% = 6.19\%$$ (from the unrounded figures)`]]],
      ['Currency', 'A Swiss investor buys a Japanese share. It falls by 3% in yen, while the yen strengthens by 5.1% against the franc. What is the return in francs?', [
        ['Calculation', T`$$0.97\cdot 1.051 - 1 = 1.95\%$$`],
        ['Meaning', 'The share lost, the investor gained. The currency saved the investment.']]],
      ['Option or share?', 'Share price 100, strike 100, option price 5. Returns if the share ends at 112, 103 and 95?', [
        ['112', T`$$+12\%\quad\text{and}\quad \frac{12 - 5}{5} = +140\%$$`],
        ['103', T`$$+3\%\quad\text{and}\quad \frac{3 - 5}{5} = -40\%$$`],
        ['95', T`$$-5\%\quad\text{and}\quad -100\%$$`]]],
      ['Treasury bill', 'A 90-day bill with a face value of 10,000 costs 9,800. What is its return for the period, and annualized (365 days)?', [
        ['For the period', T`$$\frac{10{,}000}{9{,}800} - 1 = 2.04\%$$`],
        ['Annualized', T`$$1.02041^{365/90} - 1 = 8.54\%$$`],
        ['Source', 'All of it is price return.']]],
      ['Portfolio', '60% shares (7% price, 2% income), 30% bonds (1%, 4%), 10% bills (3%, 0%). Total and its parts?', [
        ['Price', T`$$0.6\cdot 7 + 0.3\cdot 1 + 0.1\cdot 3 = 4.8\%$$`],
        ['Income', T`$$0.6\cdot 2 + 0.3\cdot 4 = 2.4\%$$`],
        ['Total', T`$$7.2\%$$`]]],
    ],
    mcq: [
      ['Local return 10%, the foreign currency weakens by 10%. The return in own currency:', ['1%', '−1%', '0%'], 1, '1.1·0.9 − 1 = −1%.'],
      ['Which one has no income return?', ['Preference share', 'Option', 'Bond'], 1, 'Only its value changes.'],
      ['The price of an option was 4, and it is worth 3 at expiry. Its return:', ['−25%', '−75%', '+3%'], 0, '(3 − 4)/4.'],
      ['The price of a floating-rate note depends mainly on:', ['the credit spread', 'the level of interest rates', 'inflation'], 0, 'The coupon follows the interest rate.'],
      ['What happens to the total return on the ex-dividend day?', ['It rises by the dividend', 'It practically does not change', 'It falls by the dividend'], 1, 'The price falls approximately by the dividend.'],
      ['An exchange rate is:', ['a financial asset', 'an indicator that drives other returns', 'an instrument that pays income'], 1, 'It does not pay in itself.'],
      ['The euro strengthens from 1.10 to 1.17 dollars. For a euro investor the dollar has:', ['gained about 6%', 'lost about 6%', 'not changed'], 1, '1.10/1.17 − 1 = −6.0%.'],
      ['For which risk does the market pay a premium?', ['Fire in a factory', 'Rise in the general level of interest rates', 'Resignation of a CEO'], 1, 'Systematic risk cannot be diversified.'],
      ['Shares grow by 10% a year, bonds by 6%. Relative growth:', ['4.00%', '3.77%', '16.6%'], 1, '1.10/1.06 − 1.'],
      ['The largest possible loss of the buyer of a call option:', ['unlimited', 'the price of the option', 'the strike price'], 1, 'Return of −100%.'],
      ['A portfolio’s return is calculated from:', ['simple returns weighted by value at the start', 'log returns weighted by value', 'the simple average of returns'], 0, 'Weights at the start of the period.'],
      ['In a preference share the dividend is typically:', ['fixed', 'proportional to profit', 'zero'], 0, 'This makes it similar to a bond.'],
    ],
    sum: {
      formulas: [['foreign asset, own currency', T`$(1 + R_f)(1 + R_{FX}) - 1$`, 'which currency strengthened?'], ['option until expiry', T`$\dfrac{\max(S_T - K, 0) - c}{c}$`, 'divide by the price of the option'], ['weights and returns', T`$\sum w_i R_i$`, 'weights at the start'], ['how much faster?', T`$\dfrac{1 + r_A}{1 + r_B} - 1$`, 'not subtraction']],
      mistakes: [['Leaving out the cross term.', 'Multiply instead of adding.'], ['Confusing which currency strengthened.', 'Take the reciprocal if necessary.'], ['Believing that a dividend creates value.', 'The price falls by about the same.'], ['Dividing the option’s profit by the share price.', 'The money invested is the price of the option.']],
      terms: [['income return', 'interest or dividend over opening price'], ['price return', 'change in price over opening price'], ['cross term', 'product of two returns'], ['systematic risk', 'cannot be diversified'], ['idiosyncratic risk', 'risk of a single company'], ['strike price', 'at which the option may be exercised']],
      goals: [['Calculate, compare and interpret returns of assets, instruments and indicators', '<a href="#ty-src">Part 1</a>, <a href="#ty-fx">Part 2</a>, <a href="#ty-opt">Part 3</a>, <a href="#ty-port">Part 4</a>, P1–P5']],
      note: '<b>Which year is your exam?</b> This is a new module from <b>2027</b>. In 2026 its content is spread over several readings, for example <a href="#/cfa1/rates">Rates and Returns</a>. The chapter follows the published learning outcomes; the explanations are our own.',
    },
    defs: { d: ['Return in own currency', ''], f: ['Return in foreign currency', ''], x: ['Currency return', 'How much the foreign currency has strengthened.'], S: ['Exchange rate', 'Price of one unit of foreign currency in own currency.'], ST: ['Share price at expiry', ''], P: ['Price of the asset in foreign currency', ''], K: ['Strike price', ''], c: ['Price of the option', ''], w: ['Weight', 'Share of the value at the start.'], Rp: ['Return of the portfolio', ''] },
    symbols: [[/R_d/, 'd'], [/R_\{FX\}/, 'x'], [/R_f/, 'f'], [/(?<![A-Za-z\\])S_[01]/, 'S'], [/S_T/, 'ST'], [/(?<![A-Za-z\\])P_[01]/, 'P'], [/R_P/, 'Rp'], [/w_i/, 'w'], ['K', 'K'], ['c', 'c']],
    terms: [['Floating-rate note', 'Bond whose interest follows a reference rate.'], ['Convertible bond', 'Bond that may be exchanged for shares.'], ['out of the money', 'Exercising the option would not be worth it.'], ['credit spread', 'Extra interest compared with a risk-free bond.'], ['ex-dividend day', 'From this day the buyer no longer gets the next dividend.'], ['hedge', 'Reduce the risk with an opposite position.']],
  });
})();
