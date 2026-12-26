/* CFA Level I · Fixed Income · Reading 60: Credit Risk
   Follows the objectives of the 2026 reading. All explanations, examples and questions are original. */
(function () {
  const T = String.raw;
  const { draw, slider, frame, explain, F, FP, P, PP, p0, p1, p2, n0, n1, n2, sp, C1, C2, C3, C4, C5, MUTED, an, bars, table, linspace, root: solve } = KT.tools;
  const pv = (c, y, n, fv = 100) => { let s = fv / (1 + y) ** n; for (let t = 1; t <= n; t++) s += c / (1 + y) ** t; return s; };
  const irr = (p, c, n) => solve(y => pv(c, y, n) - p, -0.5, 2), bp = v => `${Math.round(v * 1e4)} bp`;

  function vizEl(root) {
    const f = frame(root, 'Expected loss and fair spread', 'A bond with an exposure of 10 million. Is its spread enough?');
    const p = slider(f.ctr, { label: 'Probability of default per year', min: 0, max: 0.12, step: 0.0025, value: 0.02, format: p2 }, upd);
    const r = slider(f.ctr, { label: 'Recovery rate', min: 0, max: 0.95, step: 0.05, value: 0.4, format: p0 }, upd);
    const c = slider(f.ctr, { label: 'Collateral (million)', min: 0, max: 9, step: 0.5, value: 0, format: n1 }, upd);
    const s = slider(f.ctr, { label: 'Actual spread of the bond', min: 0, max: 0.08, step: 0.001, value: 0.017, format: bp }, upd);
    function upd() {
      const E = 10 - c.value, L = E * (1 - r.value), l = L / 10, EL = p.value * L, fair = p.value * l, m = 84 / Math.max(fair, s.value, 0.001);
      f.plot.innerHTML = bars([{ label: 'Fair spread (POD · LGD%)', w: fair * m, color: C2, text: bp(fair) }, { label: 'Actual spread', w: s.value * m, color: C1, text: bp(s.value) }]) + bars([{ label: 'Covered by collateral', w: 9 * c.value, color: C5, text: n1(c.value) }, { label: 'Recovered from the rest', off: 9 * c.value, w: 9 * (E - L), color: C3, text: n2(E - L) }, { label: 'Loss given default', off: 90 - 9 * L, w: 9 * L, color: C2, text: n2(L) }]);
      f.out.innerHTML = `<span>Expected loss per year: <b>${n2(EL * 1000)} thousand</b></span><span>${s.value >= fair ? 'The spread is more than enough' : 'The spread is too small'}</span>`;
      explain(f.calc, [
        ['Exposure not covered by collateral:', T`10 - ${F(c.value, 1)} = ${F(E, 1)}`],
        ['Loss given default: what we do not recover from this.', T`${F(E, 1)}\cdot(1 - ${F(r.value)}) = ${F(L)}\ \text{million, that is } ${P(l, 1)}`],
        ['Expected loss per year:', T`${P(p.value, 2)}\cdot ${F(L)} = ${F(EL, 4)}\ \text{million}`],
        ['The spread that just compensates for this:', T`${P(p.value, 2)}\cdot ${P(l, 1)} = ${P(fair, 2)}`],
        [s.value >= fair ? 'The actual spread is higher. The rest pays for liquidity, taxes and risk aversion, or it is a bargain.' : 'The actual spread is lower: at this price we take on more risk than what we are paid for.', null],
      ]);
    }
    upd();
  }

  function vizCyc(root) {
    const f = frame(root, 'Credit spread curves over the business cycle', 'Spread by maturity. The shapes are illustrative.');
    const k = slider(f.ctr, { label: 'State of the economy', min: 0, max: 4, step: 1, value: 1, format: q => ['peak', 'expansion', 'average', 'slowdown', 'recession'][q] }, upd);
    function upd() {
      const q = k.value / 4, ig = t => 0.004 + 0.016 * q + (0.013 - 0.007 * q) * (1 - Math.exp(-t / 5)), hy = t => 0.018 + 0.092 * q ** 1.4 + (0.03 - 0.062 * q) * (1 - Math.exp(-t / 4)), X = linspace(0.5, 15, 60);
      draw(f.plot, { height: 300, autoFit: false, x: { domain: [0, 15], label: 'Maturity (years)', format: n0 }, y: { domain: [0, 0.12], label: 'Credit spread', format: p0 }, legend: [{ label: 'High yield', color: C2 }, { label: 'Investment grade', color: C1 }], series: [{ type: 'line', data: X.map(t => [t, hy(t)]), color: C2, width: 3 }, { type: 'line', data: X.map(t => [t, ig(t)]), color: C1, width: 3 }] });
      f.out.innerHTML = `<span>High yield, 1 and 10 years: <b>${bp(hy(1))}, ${bp(hy(10))}</b></span><span>Investment grade: <b>${bp(ig(1))}, ${bp(ig(10))}</b></span>`;
      explain(f.calc, [
        [['At the peak of the cycle spreads are at their lowest, and the curves are at their steepest: nobody is afraid of default in the near future.', 'In an expansion both curves sink and become steeper.', 'Average state: the longer the maturity, the larger the spread, since there is more time for trouble.', 'In a slowdown both rise, and become flatter.', 'In a recession the short-term danger is great. High-yield spreads jump up, and the curve may even invert: whoever survives the first two years will presumably stay alive.'][k.value], null],
        ['Slope for high yield (10 years minus 1 year):', T`${F(1e4 * hy(10), 0)} - ${F(1e4 * hy(1), 0)} = ${F(1e4 * (hy(10) - hy(1)), 0)}\ \text{bp}`],
      ]);
    }
    upd();
  }

  function vizLiq(root) {
    const f = frame(root, 'What is the spread made of?', 'An 8-year bond with a 4.5% annual coupon. The dealer quotes a bid and an offer price around the mid price.');
    const m = slider(f.ctr, { label: 'Mid price', min: 80, max: 108, step: 0.5, value: 99, format: n1 }, upd);
    const w = slider(f.ctr, { label: 'Offer minus bid', min: 0, max: 4, step: 0.1, value: 0.8, format: n1 }, upd);
    const g = slider(f.ctr, { label: 'Benchmark yield', min: 0.01, max: 0.034, step: 0.001, value: 0.032, format: p1 }, upd);
    function upd() {
      const b = m.value - w.value / 2, o = m.value + w.value / 2, y = irr(m.value, 4.5, 8), yb = irr(b, 4.5, 8), yo = irr(o, 4.5, 8), L = yb - yo, S = y - g.value, C = S - L, k = 88 / y;
      f.plot.innerHTML = bars([{ label: 'Benchmark', w: g.value * k, color: MUTED, text: p2(g.value) }, { label: '+ liquidity spread', off: g.value * k, w: L * k, color: C5, text: p2(L) }, { label: '+ credit spread', off: (g.value + L) * k, w: Math.max(0, C) * k, color: C2, text: p2(C) }, { label: '= yield of the bond', w: y * k, color: C1, text: p2(y) }]);
      f.out.innerHTML = `<span>Yield spread: <b>${bp(S)}</b></span><span>Of this liquidity: <b>${bp(L)}</b></span><span>Credit: <b>${bp(C)}</b></span>`;
      explain(f.calc, [
        ['Yield at the mid price and the total spread:', T`${P(y, 2)} - ${P(g.value, 1)} = ${P(S, 2)}`],
        ['Yield at the bid price (lower price, higher yield) and at the offer price:', T`y(${F(b, 1)}) = ${P(yb, 2)},\qquad y(${F(o, 1)}) = ${P(yo, 2)}`],
        ['Their difference is the liquidity spread:', T`${P(yb, 2)} - ${P(yo, 2)} = ${P(L, 2)}`],
        ['The rest is attributed to credit risk:', T`${P(S, 2)} - ${P(L, 2)} = ${P(C, 2)}`],
      ]);
    }
    upd();
  }

  function vizSpr(root) {
    const f = frame(root, 'If the spread widens', 'The benchmark does not change, only the spread. Duration and convexity tell how much the price falls.');
    const D = slider(f.ctr, { label: 'Modified duration', min: 0.5, max: 18, step: 0.5, value: 7, format: n1 }, upd);
    const C = slider(f.ctr, { label: 'Convexity', min: 0, max: 400, step: 10, value: 60, format: n0 }, upd);
    const s = slider(f.ctr, { label: 'Change of spread', min: -0.02, max: 0.05, step: 0.0025, value: 0.01, format: v => sp(n0)(v * 1e4) + ' bp' }, upd);
    function upd() {
      const X = linspace(-0.02, 0.05, 60), v = x => -D.value * x + C.value * x * x / 2, a = v(s.value);
      draw(f.plot, { height: 280, autoFit: false, x: { domain: [-0.02, 0.05], label: 'Change of spread', format: p0 }, y: { domain: [-0.6, 0.42], label: 'Change of price', format: p0 }, legend: [{ label: 'Your bond', color: C1 }, { label: 'Without convexity', color: MUTED }], series: [{ type: 'hline', value: 0, color: MUTED }, { type: 'line', data: X.map(x => [x, -D.value * x]).filter(q => q[1] > -0.6), color: MUTED, width: 2, dash: '6 4' }, { type: 'line', data: X.map(x => [x, v(x)]).filter(q => q[1] > -0.6), color: C1, width: 3 }, { type: 'points', data: [[s.value, Math.max(-0.6, a)]], color: C4, r: 8 }] });
      f.out.innerHTML = `<span>Estimated price change: <b>${p2(a)}</b></span>`;
      explain(f.calc, [
        ['Duration effect:', T`-${F(D.value, 1)}\cdot ${FP(s.value, 4)} = ${P(-D.value * s.value, 2)}`],
        ['Convexity effect:', T`\tfrac12\cdot ${C.value}\cdot ${FP(s.value, 4)}^2 = ${P(C.value * s.value ** 2 / 2, 2)}`],
        ['Together:', T`${P(a, 2)}`],
        ['The bond has not defaulted, and still we have lost, if the spread has widened. This is credit spread risk.', null],
      ]);
    }
    upd();
  }

  KT.chapter({
    id: 'cfa1fi/credit',
    kicker: 'CFA Level I · Fixed Income · Reading 60',
    title: 'Credit Risk',
    lead: 'What happens if the borrower does not pay? Two questions have to be asked: how likely is it, and how much do we lose then? The product of the two answers tells how much extra yield we should ask for. But there is another danger as well, which strikes much more often: the borrower still pays, but the market no longer believes in it.',
    tex: T`\text{expected loss} = \htmlClass{c-beta}{\text{POD}}\cdot\htmlClass{c-prem}{\text{LGD}}`,
    legend: [['c-beta', 'how likely is default?'], ['c-prem', 'how much do we lose then?']],
    story: [
      ['ck-comp', '<path d="M60 6 L104 54 H16 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M60 22 V38" stroke="var(--hero-accent)" stroke-width="5"/><circle cx="60" cy="46" r="3.5" fill="var(--hero-accent)"/>', 'Default', 'Probability and loss'],
      ['ck-rat', '<path d="M18 56 V12 H102 V56" fill="none" stroke="currentColor" stroke-width="3"/><path d="M30 48 H46 M30 36 H60 M30 24 H78" stroke="var(--hero-accent)" stroke-width="6"/>', 'Ratings', 'Useful, but late'],
      ['ck-spr', '<path d="M12 48 C36 46 50 44 62 26 S90 10 108 8" fill="none" stroke="var(--hero-accent)" stroke-width="4"/><path d="M12 54 H108" stroke="currentColor" stroke-width="3"/>', 'Spreads', 'What drives them?'],
      ['ck-price', '<path d="M14 14 L46 24 L70 40 L106 52" fill="none" stroke="currentColor" stroke-width="3"/><path d="M96 40 L106 52 L92 54" fill="none" stroke="var(--hero-accent)" stroke-width="3"/>', 'Price', 'The cost of a wider spread'],
    ],
    secs: [
      ['ck-theory', 'Theory', 'Theory: will they pay, and what if not?', T`
<h3>Basic concepts before we start</h3>
<div class="concepts">
<div><b>Default</b><p>The borrower does not pay interest or principal as promised.</p></div>
<div><b>Probability of default (POD)</b><p>Usually for one year.</p></div>
<div><b>Loss given default (LGD)</b><p>How much we lose if it happens; in money or in percent.</p></div>
<div><b>Recovery rate</b><p>The part of the claim that is recovered.</p></div>
<div><b>Loss severity</b><p>1 − recovery rate.</p></div>
<div><b>Credit rating</b><p>The opinion of an agency on creditworthiness, in letters.</p></div>
<div><b>Yield spread</b><p>Extra yield over the benchmark.</p></div>
<div><b>Bid-offer spread</b><p>Difference between the dealer’s buying and selling price. Something different!</p></div>
</div>
<h3>Where does the idea come from?</h3>
<p>In 1841 the New York merchant <b>Lewis Tappan</b> founded an agency which collected information on the reliability of shopkeepers, and sold it. In 1909 <b>John Moody</b> did the same with railway bonds, and gave them letters. In both cases the buyer of the information paid. Since the 1970s the <i>issuer</i> has paid for the rating, and this has been the subject of debate ever since. <span class="small">(Extra background, not exam material.)</span></p>
<h3>The key idea: expected loss has a price</h3>
<p>If out of a hundred similar companies two fail every year, and we lose 60% on those, we lose 1.2% on average every year. Whoever asks for a smaller spread than this makes a loss on average even without bad luck.</p>
$$\text{credit spread} \approx \text{POD}\cdot\text{LGD}\%$$
<h3>Assumptions, and why they matter</h3>
<div class="assume">
<p><b>1. The probabilities can be estimated.</b> From past data, ratios, or market prices. For a rare event all of these are uncertain.</p>
<p><b>2. Default and loss are independent.</b> In reality both are worse in a recession: more companies fail, and their assets sell for less.</p>
<p><b>3. We have many bonds.</b> Expected loss is an average. With a single bond we lose either nothing or a lot.</p>
<p><b>4. The spread is only for credit risk.</b> In reality it also contains liquidity, taxes and risk aversion.</p>
</div>`],
      ['ck-comp', 'Components', 'Components of credit risk', T`
<h3>The “C”s of credit analysis</h3>
<div class="compare">
<div><b>Bottom-up: about the borrower</b><p><b>Capacity:</b> can it pay on time? <br><b>Capital:</b> does it have other resources, so that it relies less on debt? <br><b>Collateral:</b> what can be sold? <br><b>Covenants:</b> what does the contract bind it to? <br><b>Character:</b> is the management honest, and does it want to pay?</p></div>
<div><b>Top-down: about its surroundings</b><p><b>Conditions:</b> state of the economy. <br><b>Country:</b> political and legal system. <br><b>Currency:</b> how do exchange rates affect repayment of foreign currency debt?</p></div>
</div>
<table class="t"><tr><th>Debt</th><th>Primary source of repayment</th><th>Secondary source</th><th>What can go wrong?</th></tr>
<tr><td><b>Secured corporate</b></td><td>operating cash flow, investments</td><td>collateral</td><td rowspan="2">weak economy, competition, low profit, too much debt</td></tr>
<tr><td><b>Unsecured corporate</b></td><td>operating cash flow, investments</td><td>selling assets or subsidiaries, new debt or shares</td></tr>
<tr><td><b>Sovereign</b></td><td>taxes, customs duties, fees</td><td>new debt, privatization</td><td>weak economy, political uncertainty, deficit, large debt</td></tr></table>
<div class="box warn"><p><b>Illiquid or insolvent?</b> Illiquid: it has the wealth, but no cash now. Insolvent: its assets are worth less than its debts. An illiquid company may also default, although it is not insolvent.</p></div>
<h3>Measuring it</h3>
<viz el>
<div class="fgrid">
<div class="fcard"><span class="flabel">Loss given default, in money</span>$$\small \text{exposure}\cdot(1 - \text{recovery rate})$$<p>Exposure: claim with accrued interest, minus the value of collateral.</p></div>
<div class="fcard"><span class="flabel">Expected loss</span>$$\text{POD}\cdot\text{LGD}$$</div>
<div class="fcard"><span class="flabel">Fair credit spread</span>$$\approx \text{POD}\cdot\text{LGD}\%$$<p>If the actual one is higher, we are more than compensated.</p></div>
</div>
<table class="t"><tr><th></th><th>POD</th><th>LGD</th></tr>
<tr><td>What does it depend on?</td><td>on the <b>issuer</b>: profit margin, interest coverage, leverage, cash flow to net debt</td><td>on the <b>issue</b>: secured or not, senior or junior</td></tr>
<tr><td>Investment grade</td><td>low; the danger is that it rises</td><td>often unsecured, so it may be larger</td></tr>
<tr><td>High yield</td><td>higher</td><td>often secured, so it may be smaller</td></tr></table>
<p><b>Cross-default</b> (default on one = default on all) and <b>pari passu</b> (equal rank) clauses ensure that nobody is paid at the others’ expense.</p>`],
      ['ck-rat', 'Ratings', 'Credit ratings: uses and limitations', T`
<table class="t"><tr><th>Group</th><th>S&amp;P, Fitch</th><th>Moody’s</th><th>Meaning</th></tr>
<tr><td rowspan="4"><b>Investment grade</b></td><td>AAA</td><td>Aaa</td><td>the best</td></tr>
<tr><td>AA+, AA, AA−</td><td>Aa1, Aa2, Aa3</td><td>very good</td></tr>
<tr><td>A+, A, A−</td><td>A1, A2, A3</td><td>good</td></tr>
<tr><td>BBB+, BBB, BBB−</td><td>Baa1, Baa2, Baa3</td><td>satisfactory. <b>This is the border</b></td></tr>
<tr><td rowspan="4"><b>High yield</b></td><td>BB+, BB, BB−</td><td>Ba1, Ba2, Ba3</td><td>speculative</td></tr>
<tr><td>B+, B, B−</td><td>B1, B2, B3</td><td>highly speculative</td></tr>
<tr><td>CCC to C</td><td>Caa1 to Ca</td><td>default is near or likely</td></tr>
<tr><td>D</td><td>C</td><td>in default</td></tr></table>
<div class="compare">
<div><b>What are they good for?</b><p>Issuers of different industries and types can be compared. <br>They show changes over time, and <b>migration risk</b>: a downgrade lowers the price and may trigger clauses. <br>Laws, regulations and contracts refer to them.</p></div>
<div><b>What should we be careful about?</b><p><b>They are late:</b> prices react earlier. Two bonds of the same rating may trade at different yields. <br><b>Some risks are hard to foresee:</b> lawsuits, natural disasters, acquisitions, share buybacks from debt. Hence <b>split ratings</b>, where agencies disagree. <br><b>They make mistakes:</b> before 2008 subprime mortgage securities had excellent ratings.</p></div>
</div>
<div class="box key"><p>Whoever trades <b>before</b> a downgrade gains. Whoever does so after it is late, since the price already contains it. Own analysis cannot be replaced.</p></div>`],
      ['ck-spr', 'What drives spreads?', 'What do the level and volatility of spreads depend on?', T`
<h3>1. Macroeconomic factors</h3>
<viz cyc>
<table class="t"><tr><th></th><th>Expansion</th><th>Recession</th></tr>
<tr><td>Level of spreads</td><td>low, narrowing</td><td>high, widening</td></tr>
<tr><td>Credit curve</td><td>steeper</td><td>flatter; for high yield it may invert</td></tr>
<tr><td>Bid-offer spread</td><td>narrow</td><td>wide, especially for high yield</td></tr></table>
<p>High-yield spreads are higher, more volatile, and differ more from issuer to issuer. Why does anyone buy them then? Higher yield; <b>diversification</b> (low correlation with investment grade); <b>gain in price</b> during a recovery; <b>equity-like returns</b> with less volatility.</p>
<h3>2. Market factors</h3>
<viz liq>
<p>A bond is more liquid if its issuer has a lot of debt outstanding and a good rating. Spreads also widen if: rules for dealers make it more expensive to hold bonds; funding is scarce, and risk aversion grows; too much new debt comes to the market at once.</p>
<h3>3. Issuer-specific factors</h3>
<p>We compare the spread with the average of bonds of the same rating. If it is significantly wider, the market sees trouble which the rating does not show yet.</p>`],
      ['ck-price', 'Effect on price', 'What does a wider spread cost?', T`
<viz spr>
$$\%\Delta V \approx -\text{ModDur}\cdot\Delta s + \tfrac12\,\text{Con}\cdot(\Delta s)^2$$
<div class="box key"><p><b>Credit spread risk</b> is the main concern for investment grade: these companies hardly ever fail overnight, but their spread may double within months. A long bond suffers more from the same widening, because its duration is larger.</p></div>`],
      ['ck-prac', 'In practice', 'How is it done in practice? Is 210 basis points enough?', T`
<p>An analyst examines a 7-year unsecured bond of a chemical company. Rating BB+, spread 210 basis points.</p>
<ol class="steps">
<li><b>Probability of default</b><span class="who">model</span><p>From interest coverage of 3.2, debt/EBITDA of 3.8 and past data: 1.9% a year.</p></li>
<li><b>Recovery</b><span class="who">analyst</span><p>Senior unsecured; bank loans come ahead of it. In the past about 40% was recovered in such cases, so the LGD is 60%.</p></li>
<li><b>Expected loss</b><p>1.9% · 60% = 1.14%, that is 114 basis points.</p></li>
<li><b>Liquidity</b><span class="who">trader</span><p>Bid 97.9, offer 98.7: about 14 basis points of yield.</p></li>
<li><b>What is left?</b><p>210 − 114 − 14 = 82 basis points for risk aversion. The average for BB+ is 60.</p></li>
<li><b>Why is it more generous?</b><span class="who">analyst</span><p>An environmental lawsuit is under way. In the worst case the company would pay 300 million, and debt/EBITDA would rise to 5.</p></li>
<li><b>Stress</b><p>In that case the spread would be 400: with a duration of 5.8 the price falls by about 10.3%. They buy a small position.</p></li>
</ol>`],
    ],
    deals: {},
    viz: { el: vizEl, cyc: vizCyc, liq: vizLiq, spr: vizSpr },
    qa: [
      ['What are the components of credit risk, and how do we get the expected loss from them?', 'One component is the probability of default, that is how likely it is that the borrower does not pay, usually within a year. The other is the loss given default: the exposure not covered by collateral times one minus the recovery rate. The product of the two is the expected loss. Expressed as a percentage it approximates the credit spread an investor should ask for. The first depends mostly on the issuer, the second on the issue, that is on collateral and seniority.', ['probability of default', 'loss given default', 'product', 'spread']],
      ['What is the difference between an illiquid and an insolvent borrower?', 'An illiquid borrower cannot raise cash in time to pay its debts, although its assets may be worth more than its debts. An insolvent one has assets worth less than its debts. An illiquid company may also default, for example if commercial paper cannot be rolled over. The distinction matters because the former can often be saved by a bridging loan and recovery is higher, while the latter needs restructuring or liquidation.', ['cash vs assets', 'default possible in both', 'rollover', 'recovery differs']],
      ['What are credit ratings used for, and what are their limitations?', 'They allow credit risk of different issuers to be compared, show migration over time, and serve regulatory and contractual requirements. Their limitations: they follow market prices with a delay; some risks, such as lawsuits, disasters or debt-financed acquisitions, are hard to foresee; and agencies can be wrong, as with subprime mortgage securities before 2008. So a rating is a good starting point, but it does not replace our own analysis.', ['comparison', 'lag', 'hard-to-model risks', 'errors']],
      ['How do credit spreads behave over the business cycle?', 'In an expansion default probabilities fall, spreads narrow and credit curves become steeper, because near-term default seems unlikely. In a recession spreads widen and curves flatten; for high yield the curve may even invert, because the danger is greatest in the near future. High-yield spreads move much more and differ more among issuers. In a crisis bid-offer spreads widen as well, so liquidity and credit problems reinforce each other.', ['narrow and steep', 'wide and flat', 'inversion for high yield', 'liquidity']],
      ['How can the yield spread be split into liquidity and credit components?', 'We calculate the yield of the bond at the dealer’s bid price and at the offer price. The difference between the two is the cost of trading expressed in yield, so this is regarded as the liquidity spread. The total spread is the yield at the mid price minus the benchmark yield. If we subtract the liquidity spread, the rest is the credit spread. This is an approximation, since taxes and risk aversion are also in it.', ['yield at bid and offer', 'liquidity spread', 'mid yield minus benchmark', 'remainder is credit']],
      ['Why would anyone invest in high-yield bonds?', 'Mainly because of the higher yield, which exceeds expected losses on average. In addition their correlation with investment-grade bonds is low, so they diversify a bond portfolio. During recoveries narrowing spreads bring large price gains. Their long-term return is similar to that of shares, while their volatility is lower. In exchange the investor must bear higher default risk, volatile spreads, and poor liquidity in crises.', ['higher yield', 'diversification', 'capital appreciation', 'risks']],
    ],
    probs: [
      ['Expected loss', 'A bond has a probability of default of 1.8% a year and a recovery rate of 45%. Its yield is 5.1%, the benchmark yields 3.6%. Is the investor adequately compensated?', [
        ['Loss given default', T`$$1 - 0.45 = 55\%$$`],
        ['Fair spread', T`$$1.8\%\cdot 55\% = 0.99\%$$`],
        ['Actual spread', T`$$5.1\% - 3.6\% = 1.5\%$$`],
        ['Conclusion', 'Yes, by 51 basis points more than the expected loss. Part of it is for liquidity.']]],
      ['With collateral', 'The claim is 8 million with interest, the collateral is worth 5 million. The recovery rate of the uncovered part is 30%, probability of default 4%. How much are LGD and expected loss?', [
        ['Exposure', T`$$8 - 5 = 3\ \text{million}$$`],
        ['LGD', T`$$3\cdot(1 - 0.30) = 2.1\ \text{million},\qquad \frac{2.1}{8} = 26.25\%$$`],
        ['Expected loss', T`$$4\%\cdot 2.1 = 0.084\ \text{million} = 84{,}000$$`],
        ['As a spread', T`$$4\%\cdot 26.25\% = 1.05\%$$`]]],
      ['Liquidity and credit spread', 'An 8-year 4.5% annual bond: bid 98.6, offer 99.4. The 8-year benchmark yields 3.2%. Split the spread.', [
        ['Yield at the mid price of 99.0', T`$$4.65\%,\qquad \text{spread: } 1.45\%$$`],
        ['At the bid and the offer', T`$$4.71\%\quad\text{and}\quad 4.59\%$$`],
        ['Liquidity spread', T`$$4.71\% - 4.59\% = 0.12\%$$`],
        ['Credit spread', T`$$1.45\% - 0.12\% = 1.33\%$$`]]],
      ['Widening of the spread', 'Modified duration 6.8, convexity 58. The spread widens by 85 basis points. By how much does the price change?', [
        ['Duration effect', T`$$-6.8\cdot 0.0085 = -5.78\%$$`],
        ['Convexity effect', T`$$\tfrac12\cdot 58\cdot 0.0085^2 = +0.21\%$$`],
        ['Together', T`$$-5.57\%$$`],
        ['Interpretation', 'About as much as three to four years of spread. A downgrade costs far more than the average expected loss of one year.']]],
    ],
    mcq: [
      ['Probability of default 3%, recovery rate 60%. Expected loss in percent:', ['1.2%', '1.8%', '3.0%'], 0, T`$3\%\cdot 40\%$.`],
      ['The loss severity is:', ['1 − recovery rate', 'the probability of default', 'exposure · recovery rate'], 0, 'The part not recovered.'],
      ['Which is a top-down factor of credit analysis?', ['Capacity', 'Collateral', 'Currency'], 2, 'It belongs to the surroundings.'],
      ['A company has assets of 500 and debts of 300, but cannot repay 40 due tomorrow. It is:', ['insolvent', 'illiquid', 'neither'], 1, 'It has wealth, but no cash.'],
      ['The lowest investment-grade rating of Moody’s is:', ['Baa3', 'Ba1', 'BBB−'], 0, 'BBB− is the same at S&P.'],
      ['Compared with market prices, ratings usually change:', ['earlier', 'at the same time', 'later'], 2, 'They lag.'],
      ['A split rating means that:', ['the issuer and the issue have different ratings', 'agencies give different ratings to the same issue', 'the rating is on the border'], 1, 'Agencies disagree on the risk.'],
      ['In a recession the credit curve of high-yield issuers may become:', ['steeper', 'inverted', 'horizontal at zero'], 1, 'Near-term default is the largest danger.'],
      ['The greatest worry of investors in unsecured investment-grade bonds is usually:', ['sudden default', 'widening of the spread', 'low recovery'], 1, 'Because of rising probability of default.'],
      ['Yield at the bid price 5.32%, at the offer price 5.18%. Liquidity spread:', ['7 bp', '14 bp', '28 bp'], 1, 'The difference.'],
      ['Which factor widens spreads?', ['Strong demand for new issues', 'Heavy issuance of new debt', 'Economic expansion'], 1, 'More supply, lower price, higher yield.'],
      ['Duration 5, spread narrows by 40 basis points. The price changes by about:', ['−2.0%', '+0.2%', '+2.0%'], 2, T`$-5\cdot(-0.4\%)$.`],
    ],
    sum: {
      formulas: [
        ['expected loss', T`$\text{POD}\cdot\text{LGD}$`, 'per year, if POD is annual'],
        ['loss given default', T`$\text{exposure}\cdot(1 - \text{recovery rate})$`, 'exposure without collateral'],
        ['fair credit spread', T`$\approx \text{POD}\cdot\text{LGD}\%$`, 'compare with the actual one'],
        ['liquidity spread', T`$y_{\text{bid}} - y_{\text{offer}}$`, 'bid yield is higher'],
        ['price effect of the spread', T`$-\text{ModDur}\cdot\Delta s + \tfrac12\text{Con}(\Delta s)^2$`, 'as a decimal'],
      ],
      mistakes: [['Multiplying POD by the recovery rate.', 'By one minus the recovery rate.'], ['Confusing yield spread and bid-offer spread.', 'The first is compensation for risk, the second a cost of trading.'], ['Thinking high yield always has a larger LGD.', 'If secured, it may be smaller.'], ['Taking the rating for a forecast of prices.', 'Prices usually move first.'], ['Calling every defaulter insolvent.', 'It may only be illiquid.']],
      terms: [['POD / LGD', 'probability / loss of default'], ['recovery rate', 'the part recovered'], ['migration risk', 'danger of a downgrade'], ['split rating', 'agencies disagree'], ['credit curve', 'spread by maturity'], ['credit spread risk', 'the spread widens, the price falls'], ['flight to quality', 'escape to safe bonds']],
      goals: [['Credit risk, probability of default and loss given default', '<a href="#ck-comp">Part 1</a>, T1, T2, P1, P2'], ['Uses and limitations of ratings', '<a href="#ck-rat">Part 2</a>, T3'], ['Macroeconomic, market and issuer-specific factors of spreads', '<a href="#ck-spr">Part 3</a>, <a href="#ck-price">Part 4</a>, T4, T5, P3, P4']],
      note: '<b>Which year is your exam?</b> The Fixed Income readings are the same in 2026 and 2027.',
    },
    defs: { POD: ['Probability of default', 'Usually for one year.'], LGD: ['Loss given default', 'In money, or with % as a rate.'], ds: ['Change of the credit spread', 'As a decimal.'], Mod: ['Modified duration', ''], Con: ['Convexity', ''], V: ['Price of the bond', ''], yb: ['Yield at the bid price', ''], yo: ['Yield at the offer price', ''] },
    symbols: [[T`\text{POD}`, 'POD'], [T`\text{LGD}`, 'LGD'], [T`\Delta s`, 'ds'], [T`\text{ModDur}`, 'Mod'], [T`\text{Con}`, 'Con'], [T`y_{\text{bid}}`, 'yb'], [T`y_{\text{offer}}`, 'yo'], ['V', 'V']],
    terms: [['subprime', 'Loans to borrowers of poor credit quality.'], ['privatization', 'Sale of state property.'], ['liquidation', 'Winding up a company and selling its assets.'], ['interest coverage', 'EBIT divided by interest expense.'], ['risk aversion', 'Investors ask for extra return beyond the expected loss.'], ['restructuring', 'New agreement with creditors on lower or later payments.'], ['correlation', 'How much two things move together, between −1 and 1.'], ['EBITDA', 'Earnings before interest, taxes, depreciation and amortization.']],
  });
})();
