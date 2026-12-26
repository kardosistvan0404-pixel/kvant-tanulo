/* Vezetett leckék a kockázatkezelés alapjai és a működési kockázat köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('orisk', {
    basics: {
      before: R`- Nothing. This is where risk management begins.`,
      ask: R`A bank has lent **1 billion** on credit cards. Every year about **10 million** of it is not repaid. **Is this 10 million the risk?** No. **Then what is? And why does a bank that confuses the two get both its prices and its reserves wrong?**`,
      like: R`**Sour milk in the supermarket.** Every day a few litres of milk go sour. The manager does not lose any sleep over it: it is in the price of every litre. If the refrigeration fails for a night, all the milk of the day is sour. For that he has savings. And if the building burns down? No price and no savings are enough, there he needs a fire door and the fire brigade. **Three kinds of bad luck, three different pockets.** Whoever pays for the fire out of the milk money sells milk that nobody can afford.

<viz baMilk>`,
      steps: R`### Step 1. What is risk?
If you *know* that you will lose 10, it is a cost. Risk is **not the bad event, but not knowing**. The 10 million belong to the card business as sour milk belongs to a supermarket.

### Step 2. Three layers of loss
| Year | Share not repaid | Loss | Name |
|---|---|---|---|
| Normal | 1% | 10 million | **expected** |
| Bad | 3% | 30 million | **unexpected** |
| Once in a generation | 15% | 150 million | **extraordinary** |

%% Each layer has its own answer
10\text{ million} || Into the **price**: every customer pays for it, 1% on top.
30-10=20\text{ million} || Into **capital**: a cushion one hopes not to need.
150-30=120\text{ million} || Neither. The price would be absurd, the cushion too expensive. Here only *limiting*, *avoiding* and *emergency plans* help.
%%

<viz orLayers>

### Step 3. Turn it into a price
%% What must a card cost?
1.0\% || Expected losses.
20\text{ million}\cdot10\%=2\text{ million}=0.2\% || The owners want 10% on their cushion.
2.0\% || Staff, computers.
3.2\% || Below this the business loses money, *even if every normal year looks good*.
%%
A bank that forgets the second line will be delighted about its "profit" of 0.2% for years, until the bad year comes.

### Step 4. What can you do with a risk?
**Avoid, reduce, transfer, keep.** The question that decides: *are we better at bearing this than others, and are we paid for it?* An airline is good at flying, not at predicting oil prices. So it keeps the first risk and hands over the second.

Sometimes a risk even disappears. A farmer fears that grain will become cheap, a baker that it will become expensive. They agree on a price today. **Both sleep better, and nobody has paid for it.**

### Step 5. Which kinds are there?
| Kind | What fluctuates? | Try |
|---|---|---|
| Market | prices | [measures](@mr:measures) |
| Credit | whether others pay | [credit](@credit:basics) |
| Liquidity | whether money is there in time | [liquidity](@lq:liqrisk) |
| Operational | people, systems, law | [operational risk](@orisk:oprisk) |
| Business, strategy, reputation | whether customers stay | hardly measurable |

They do not come singly: a computer failure (operational) frightens customers (reputation), who withdraw money (liquidity).

### Step 6. Risk is not uncertainty
With **risk** you know the possibilities and their probabilities: dice, car accidents, cards. With **uncertainty** you do not: a new technology, a war. Most catastrophes arise because uncertainty is treated like dice, with four decimals.

### Step 7. Brakes
Zero risk means zero return. Brakes are not there so that a car goes slowly, but so that one can dare to drive *fast*. The process: **recognise → measure → decide → monitor → report**, and then from the beginning.`,
      map: R`| In the supermarket | Bank | Our number |
|---|---|---|
| Sour milk every day | expected loss | 10 million, in the price: 1% |
| Refrigeration fails | unexpected loss | another 20 million, in capital |
| Building on fire | extraordinary loss | another 120 million, limits and plans |
| Interest on the savings | cost of capital | $20\cdot10\%=2$ million, 0.2% |

**The toss of a coin and the invoice.** If I *know* that I have to pay 10, that is an invoice. If I pay either 0 or 20, the average is the same, and I sleep differently. The 10 are not the risk. The ± is the risk.

> Where the picture stops being true: milk goes sour evenly. Loans go sour together, in the same recession in which the refrigeration fails as well.`,
      check: R`?? A car insurer pays out about 200 million a year, 195 to 205. How much of it is risk?
- 200 million
+ About 5 million
= The rest is cost, and is in the premium.
??
?? Which layer belongs in the bank's capital?
- The expected one
+ The unexpected one
- The extraordinary one
= The first belongs in the price, the last in the emergency plan.
??
?? "The probability of a war between A and B is 3.72%." What is wrong?
+ The decimals: this is uncertainty, not dice
- Nothing
= Nobody has seen this war a thousand times.
??`,
      traps: R`Risk means that something bad will happen :: It means not knowing how it will turn out, upwards as well.
Good risk management means few losses :: It means no losses that surprise you.
A risk that has been transferred is gone :: Somebody else has it, and now you depend on them.`,
      try: R`Loans of 500 million. Normal loss 0.8%, bad year 2.8%. Owners require 12%. Costs 1.5%. (a) Expected and unexpected? (b) Minimum margin?
++ Solution
1. 4 million; 10 million.
2. $0.8+1.5+\frac{10\cdot0.12}{500}=0.8+1.5+0.24=2.54\%$.
++`,
      sum: R`1. Risk is uncertainty about the result, not the loss itself.
2. Expected loss belongs in the price, unexpected loss in capital, extraordinary loss in limits and emergency plans.
3. A risk can be avoided, reduced, transferred or kept, depending on who bears it best and who is paid.
4. With real uncertainty exact probabilities only pretend knowledge.
5. The aim is not zero risk but knowing and choosing one's risks.`,
      viz: { baMilk: root => Z.bars(root, { title: 'Which pocket pays?', note: 'One billion lent on credit cards. The price already contains 1%, that is 10 million a year.', max: 155, sliders: [['q', 'Not repaid this year', 0, 15, .1, 1, v => f(1)(v) + '%'], ['c', 'Cushion put aside, million', 0, 60, 1, 20, f(0)]],
        rows: v => { const L = v.q * 10, a = Math.min(L, 10), b = Math.min(L - a, v.c), c = L - a - b; return [['In the price: sour milk', a, f(0)(a), C.water], ['Out of the cushion: refrigeration', b, f(0)(b), C.hot], ['Not covered: the building is on fire', c, f(0)(c), C.bad]]; },
        out: v => { const L = v.q * 10; return `<span>Loss <b>${f(0)(L)} million</b>. ${L <= 10 ? 'A cost, not a risk.' : L <= 10 + v.c ? 'A bad year, but this is exactly what the cushion is for.' : 'Neither price nor cushion. Here only limits and emergency plans would have helped.'} The cushion costs ${f(2)(v.c * .1 / 10)}% on every card.</span>`; } }), orLayers: root => W(root, 'Three layers of the same loan book', '1 billion of card loans', [
        ['Every year', 'Boring and certain. Belongs in the price like electricity.', 'Expected', '10', 7],
        ['One bad year in ten', 'Unemployment has risen. The cushion absorbs it, the bank continues.', 'Up to', '30', 20],
        ['Once in a generation', 'No price and no cushion is sufficient. If you have limited the loan book beforehand, you survive.', 'Up to', '150', 100]]) }
    },
    firm: {
      before: R`- Three layers of loss: [foundations](@orisk:basics).
- Forwards and options: [kinds of derivatives](@derivs:types).`,
      ask: R`A gold mine produces **100,000 ounces** a year at a cost of **1,500** each. Next year gold will be at **1,300**, **2,000** or **2,700**, each equally likely. It can sell today at a fixed price of **2,000**. The average profit is the same with and without. **So is hedging pointless?**`,
      like: R`**The high-wire artist and the net.** He walks equally well with or without a net. On average, the net does not make him a single metre faster. So is it superfluous? Look at the one evening on which he slips. *Without* a net he does not only lose the evening but his leg, the season and the contract. **It is not the swaying of the rope that costs money, but the fall.** Whoever walks on a rope lying on the ground needs no net.

<viz fiNet>`,
      steps: R`### Step 1. Without and with hedging
| Gold price | Profit unhedged | Profit hedged |
|---|---|---|
| 1,300 | −20 million | +50 |
| 2,000 | +50 | +50 |
| 2,700 | +120 | +50 |
| **Average** | **+50** | **+50** |

The same. And the shareholders can reduce the fluctuation themselves by owning other shares. So in a perfect world hedging would create *nothing*.

### Step 2. Look at the line with −20
In that year the mine cannot pay its bank. Lawyers. The best engineers leave. A new shaft, already half dug, is abandoned. This costs another **30 million**.
%% Fluctuation in itself is not expensive. Its consequences are.
\frac{(-20-30)+50+120}{3}=40 || The average without hedging, in truth.
50-40=10\text{ million a year} || So much hedging is worth.
%%

### Step 3. And the tax
25% on profits, nothing back for losses.
%% On average more tax
\text{Hedged: }0.25\cdot50=12.5 ||
\text{Unhedged: }\frac{0+12.5+30}{3}=14.2 || Another 1.7 million a year for hedging.
%%
> Hedging creates value where it prevents these costs: distress, abandoned projects, tax. Not because it "reduces fluctuation".

### Step 4. The owners object
"We bought your share *because* we believe in gold!" Then an insurance instead of a fixed price: the right to sell at 1,600, for 100 an ounce (10 million).
%% Three years with insurance
1{,}300:\;(1{,}600-1{,}500)\cdot0.1-10=0 || No loss, no lawyers.
2{,}000:\;50-10=40\qquad2{,}700:\;120-10=110 || And the hope of gold remains.
\text{Average}=50 || As much as with the fixed price, and with the upside.
%%

<viz orMine>

### Step 5. How much risk do we want?
Not mathematics but a decision of the board: the **risk appetite**. Not "moderate", but: "*we want to survive any single year without cutting the dividend or stopping the shaft*". From this follows a limit for the year, from that a limit per department, from that what a trader may do today. Without this chain the trader decides on the appetite.

### Step 6. Three lines
1. The **business** takes the risk and is responsible for it. 2. The **risk department** measures, limits, contradicts. 3. **Internal audit** checks both. The usual failure: each of the three thinks another one is looking. And the chief risk officer must be able to get to the board without asking the chief executive.
Bonuses should be *deferred*: whoever is paid today for profits that turn into losses in three years will produce exactly such profits.

### Step 7. How hedging itself becomes dangerous
- **Too much**: the mine hedges 100,000 ounces, produces 70,000. Now it speculates on falling prices.
- **Cash today, gain later**: gold rises, the futures demand margin *immediately*, the gold will be sold only next year. See [Metallgesellschaft](@orisk:disasters).
- **Something similar, not the same**: kerosene hedged with crude oil.
- **Nobody on the board has understood it.**`,
      map: R`| On the rope | Hedging a firm | Our number |
|---|---|---|
| Swaying | gold price | −20, +50, +120 |
| Net | sold in advance | always +50 |
| Broken leg | costs of distress | 30 million |
| Average without a net | average after the consequences | 40 |
| Value of the net | value of hedging | 10 million a year |

**The tax office at the poker table.** If you win, it takes a quarter. If you lose, it looks away. Under such a rule you want to win a little every evening, rather than a lot today and nothing tomorrow. Smooth profits pay less tax, if losses are not refunded.

> Where the picture stops being true: a net is free of charge as soon as it hangs there. A hedge also takes the splendid evenings away, and it makes demands in cash when gold rises.`,
      check: R`?? A mine has no debt and a lot of cash. How valuable is hedging?
- Particularly
+ Hardly: distress is improbable
= Hedging prevents costs that do not threaten here.
??
?? The hedge has lost 70 million, for gold is at 2,700. Was it a mistake?
+ No: the gold itself brings 70 more
- Yes
= Never judge a hedge without what it hedges.
??
?? "Our risk appetite is balanced." What do you ask?
- Nothing
+ "How much may we lose in one year?"
= Only a number can be translated into limits.
??`,
      traps: R`Hedging increases profit :: On average it costs a little. It increases value if it prevents expensive consequences.
Hedge everything :: Only what you are not paid for, and only as much as you really have.
Risk management is the job of the risk department :: It is the job of whoever takes the risk.`,
      try: R`An airline: profit −40, 60 or 160 (million, equally likely). In a loss year extra costs of 45. A fixed fuel price would give 58 for certain. (a) Average unhedged? (b) Hedge?
++ Solution
1. $(-85+60+160)/3=45$.
2. Yes: 58 against 45, although without the extra costs it would be 58 against 60.
++`,
      sum: R`1. In a perfect world hedging creates no value because owners can do it themselves.
2. In reality it creates value by preventing distress, abandoned projects and additional tax.
3. Options hedge the downside and leave the upside, for a premium.
4. The board sets a risk appetite in numbers, and limits are derived from it.
5. Hedging becomes a risk itself if it is too large, demands cash, does not fit or is not understood.`,
      viz: { fiNet: root => (() => { const G = [1300, 2000, 2700], X = v => { const u = G.map(g => (g - 1500) / 10), w = u.map(p => { const q = v.h / 100 * 50 + (1 - v.h / 100) * p; return [q, q < 0 ? q - v.d : q]; }); return [w, w.reduce((a, x) => a + x[1], 0) / 3]; };
      Z.bars(root, { title: 'Three possible gold prices', note: 'Profit of the mine in millions. A loss brings lawyers, resignations, an abandoned shaft.', signed: true, max: 125, sliders: [['h', 'Sold in advance at 2,000', 0, 100, 5, 0, v => f(0)(v) + '%'], ['d', 'Cost of a fall', 0, 60, 5, 30, f(0)]],
        rows: v => { const [w, m] = X(v); return [...w.map((x, i) => [`Gold at ${['1,300', '2,000', '2,700'][i]}`, x[1], sg(0)(x[1]), x[1] < 0 ? C.bad : C.water]), ['On average', m, sg(1)(m), C.hot]]; },
        out: v => { const m = X(v)[1], need = Math.ceil(20 / 70 * 20) * 5; return `<span>The net is worth <b>${f(1)(50 - m)}</b> a year here. ${v.d === 0 ? 'If falling costs nothing, neither net nor hedge is worth anything.' : m > 49.9 && v.h < 100 ? 'A net under <i>part</i> of the rope is enough: the fall is avoided, and some of the good years remain.' : ''}</span>`; } }); })(), orMine: root => { const pr = x => (x - 1500) * .1; G(root, 'Profit of the mine', '100,000 ounces, million a year', { x: [1200, 2800, 'Gold price'], y: [-70, 130, 'Profit, millions'], vline: 1500 }, [
        ['Unhedged', pr, 'Everything open', 'A straight line. Below 1,500 a loss.'],
        ['With costs of distress', x => pr(x) < 0 ? pr(x) - 30 : pr(x), 'What the loss really costs', 'As soon as the bank does not get its money, another 30 million disappear.'],
        ['Fixed price', () => 50, 'Sold today', 'Whatever happens: 50. Peaceful, but nothing left of the hope of gold.'],
        ['Insurance at 1,600', x => pr(Math.max(x, 1600)) - 10, 'The right to sell', 'Never below zero, and upwards almost everything.']]); } }
    },
    erm: {
      before: R`- How firms manage risk: [appetite and hedging](@orisk:firm).
- Correlation: [diversification](@port:mpt) (helpful).`,
      ask: R`The bank wants to lose **no more than 80 million** in a crisis. The loan department reports: "At most **60** with property developers." Trading: "At most **40** with mortgage bonds." The pension fund: "At most **30** with office buildings." All three traffic lights are green. **How green is the bank?**`,
      like: R`**Seven people in the dark with an elephant.** One holds a leg: "A tree." One the trunk: "A snake." One the ear: "A fan." Each describes *correctly* what they hold. What nobody reports is that it is one single animal, and that **it is just about to sit down.** For that somebody has to switch on the light.

<viz erEle>`,
      steps: R`### Step 1. Three reports, one building
If the three risks had nothing to do with one another:
%% Independent risks hardly ever strike together
\sqrt{60^2+40^2+30^2}=78 || Below 80. **Green.**
%%
But all three depend on the same thing: **what are buildings worth?**
%% One cause
60+40+30=130 || Far above 80. **Dark red.** And no one has seen it, for each has reported correctly.
%%
This is **enterprise risk management**: seven blind people describe an elephant correctly (a tree, a snake, a fan). Someone has to see that it is an elephant, and that it is about to sit down.

<viz orSilo>

### Step 2. What else becomes visible
- **What cancels out.** The loan department needs 50 million dollars, purchasing has 45 too many. Each pays its bank 0.5% for hedging: 475,000. Together only 5 are left: 25,000.
- **What pulls something else with it.** Computer failure → customers cannot get at their money → rumours → deposits leave.

### Step 3. Five things that must fit together
| | Question |
|---|---|
| Goals and appetite | What do we want, and how much may it cost? |
| Governance | Who decides, who contradicts? |
| Methods | Do we measure in comparable units? |
| Data and systems | Do we know it *in time*? |
| **Culture** | Does anybody say it? |

A chain is as strong as its weakest link. It is nearly always the last one.

### Step 4. Culture can be observed
Culture is what people do when nobody is looking. Do not ask whether they agree with the values. Look:
- How long does bad news take to get to the top?
- Do people report their *own* mistakes?
- What became of the last person who said "stop"?
- Were bonuses reduced after a limit had been broken, *even though the deal had made money*?

### Step 5. Tell a story and calculate it
A **scenario**: "Property −30%, unemployment +4 points, two competitors in difficulties." Each department calculates the same story. Only in this way do 60, 40 and 30 become 130. A good scenario is unpleasant enough that someone objects: "That will never happen."

### Step 6. Do we know it in time?
On the weekend when Lehman failed, large banks needed *days* to find out how much Lehman owed them. The derivatives were in one system, loans in another, under three spellings of the name. Since then the rule (**BCBS 239**): complete, correct, up to date, *also in a crisis*. It sounds like bookkeeping. It is one of the most expensive and least completed projects in the industry.

### Step 7. Limits of the whole
An overall figure such as "our risk is 412 million" can lull one to sleep as well. It depends on correlations that jump to 1 in a crisis. Therefore always see *both*: the sum, and the three largest things it consists of.`,
      map: R`| In the dark | Enterprise risk management | Our number |
|---|---|---|
| Tree, snake, fan | reports of the departments | 60, 40, 30 |
| Seven different things | independent | $\sqrt{60^2+40^2+30^2}=78$ |
| One elephant | common cause | $60+40+30=130$ |
| How much weight the floor can bear | risk appetite | 80 |
| Switching on the light | question: what do all depend on? | building prices |

**A family with seven purses.** One changes euros into dollars at the counter, the other dollars into euros, both pay the fee, on the same day. Around one dinner table that would not have happened. Looking at everything together finds not only the elephant but also money.

> Where the picture stops being true: an elephant is an elephant every day. Risks grow together only in a crisis, and before that the light shows seven different animals.`,
      check: R`?? Three risks of 30 each. Independent, or from the same cause?
- 90 or 90
+ 52 or 90
= √(3 · 900) = 52. The difference is the reason for ERM.
??
?? Which sign points to a good risk culture?
- There were no reports of errors last year
+ An employee has reported their own error and was thanked
= No reports is rather a warning.
??
?? A trader breaks the limit and earns 5 million. What should happen?
+ The same as if they had lost 5 million
- A bonus
= Otherwise the limit is only a suggestion.
??`,
      traps: R`If every department is safe, so is the company :: Not if all have the same thing in their cellar.
ERM is a report :: It is a way of deciding. The report is a by-product.
Harmony is a good sign :: If nobody ever contradicts, somebody has stopped speaking.`,
      try: R`Losses in a crisis: A 50, B 50, C 20. A and B have the same cause, C is independent. Limit 100. (a) Overall? (b) Within the limit?
++ Solution
1. A and B together 100; with C: $\sqrt{100^2+20^2}=102$.
2. No, just above it. If all had been assumed independent: 73.
++`,
      sum: R`1. ERM looks at all risks together, because the same cause may be hidden in several departments.
2. Risks from one cause add up, independent ones largely compensate for each other.
3. Appetite, governance, methods, data and culture must fit together, and culture is usually the weakest link.
4. A common scenario makes departments comparable.
5. Without data that are quickly available even the best framework is blind in a crisis.`,
      viz: { erEle: root => (() => { const X = v => { const a = v.a, b = v.b, c = v.c, r = v.r; return Math.sqrt(a * a + b * b + c * c + 2 * r * (a * b + a * c + b * c)); }; Z.bars(root, { title: 'Three reports, one animal', note: 'At most 80 million may be lost altogether.', max: 180, sliders: [['a', 'Property developers', 0, 60, 5, 60, f(0)], ['b', 'Mortgage bonds', 0, 60, 5, 40, f(0)], ['c', 'Office buildings', 0, 60, 5, 30, f(0)], ['r', 'They belong to the same animal', 0, 1, .05, 0, v => f(0)(v * 100) + '%']], buttons: [['Switch on the light', (s, show, go) => go({ r: 1 }, 1200)]],
        rows: v => { const x = X(v); return [['What the bank could lose', x, f(0)(x), x > 80 ? C.bad : C.ok], ['What it may lose', 80, '80', C.soft]]; },
        out: v => { const x = X(v); return `<span>${x > 80 ? '<b>Dark red</b>, although each of the three reports is green.' : 'Green, <i>if</i> the three really have nothing to do with one another.'} Ask what all three depend on. Here: the price of buildings.</span>`; } }); })(), orSilo: root => W(root, 'Three green lights', 'Loss in a crisis, millions; limit 80', [
        ['Loan department', 'Property developers. Its own limit: 70. Green.', 'Loans', '60', 46],
        ['Trading', 'Mortgage bonds. Own limit 50. Green.', 'Trading', '40', 31],
        ['Pension fund', 'Office buildings. Nobody had thought of asking.', 'Pension', '30', 23],
        ['If they were independent', 'The formula everyone uses.', 'Calculated', '78', 60],
        ['Property falls', 'The same event hits all three on the same day.', 'In truth', '130', 100]]) }
    },
    disasters: {
      before: R`- Nothing necessary. Helpful: [foundations](@orisk:basics).`,
      ask: R`Barings had existed for **233 years**. It had financed wars and bought Louisiana for the USA. In February **1995** a **28-year-old** in Singapore brought it down within weeks. **How can one single person do that? And why do almost all financial disasters resemble each other?**`,
      like: R`**The hole in the garden.** Somebody drops their father's watch into a hole. Instead of saying so, they dig after it. The hole gets deeper, and now they have to explain the watch *and* the hole. So they dig faster. In 99.6% of cases they find the watch and fill in the hole, and nobody ever learns about it. **And precisely because it almost always goes well, they do it again next time.**

<viz diHole>`,
      steps: R`### Step 1. The most dangerous idea in the world
You have lost 1 million and must not say so. Double the stake: if you win, everything is good again. If not, double once more.
%% Doubling after each loss
1,2,4,8,16,32,64,128 || The stakes.
1+2+4+\dots+128=255 || After eight losses in a row.
\left(\tfrac12\right)^8=0.4\% || That this happens is unlikely! In 99.6% of cases you win: *1 million*.
%%
So it works. Almost always. But whoever does it again and again:
%% After 250 attempts
1-0.996^{250}\approx62\% || **More likely than not, it will have happened.**
%%
Nick Leeson hid his first losses in an account numbered 88888. He doubled. For three years it went well. Then the earth shook in Kobe. In the end: **827 million pounds**, more than the entire bank had.

<viz orDouble>

### Step 2. Which door was open?
Leeson traded *and* did the bookkeeping. One person, two tasks. Head office saw only wonderful profits, and sent more and more money. Internal auditors had warned six months earlier.

### Step 3. The seven doors
| Door | Example |
|---|---|
| **Short money, long assets** | Northern Rock, Lehman, Silicon Valley Bank |
| **A hedge that eats cash** | Metallgesellschaft |
| **A model nobody questioned** | LTCM; London Whale |
| **One person, two tasks** | Barings; Société Générale (4.9 billion euros) |
| **Not understood** | municipalities and companies with complicated swaps |
| **A boss nobody contradicted** | Enron, Wirecard |
| **Technology** | Knight Capital: 440 million dollars in 45 minutes, from old code on one of eight computers |

### Step 4. One door more closely: right, and bankrupt
Metallgesellschaft had promised oil at a fixed price for ten years and hedged with futures that ran for one month. Oil fell by 6 dollars a barrel, with about 160 million barrels.
%% Economically almost balanced
-6\cdot160\approx-1\text{ billion} || On the futures: *in cash, now*.
+6\cdot160\approx+1\text{ billion} || On the supply contracts: spread over *ten years*.
%%
**Profit is an opinion, cash is a fact.** The hedge was closed at the worst moment.

### Step 5. The pattern in five acts
1. It goes well for a **long** time.
2. The profits are **unusual**, and nobody asks why.
3. There are **warnings**. They are explained away.
4. Losses are **hidden**, then doubled.
5. In the end it is not the loss that kills, but the loss of **trust**, and with it the money.

### Step 6. The best question
> Do not only ask: "Why are we losing money there?" Ask: "**Why are we making so much money there?**"

Leeson's department brought in a fifth of the bank's profits, with a business that was supposed to have no risk. A profit without a risk is either a mistake or a secret.

### Step 7. Why does it repeat itself?
In aviation every accident is investigated and every lesson made compulsory. In finance each generation believes that *this time* it is different. The doors are known. They have to be *closed*: compulsory holidays, separate bookkeeping, limits on cash requirements, a second model, somebody who is allowed to say no.`,
      map: R`| In the garden | Barings | Our number |
|---|---|---|
| Lost watch | first loss | 1 million |
| Digging faster | doubling | 1, 2, 4, … 128 |
| Depth of the hole | sum | 255 |
| Watch not found | eight losses in a row | 0.4% |
| Digging every day | 250 attempts | 62% |
| Father is standing at the hole himself | trading and bookkeeping in one hand | nobody notices |

**The referee who also plays.** He scores the goals and blows the whistle. The results are fantastic. The club is so pleased that it buys him a larger pitch. Whoever sees astonishing results and *more* money being sent should ask first: who blows the whistle here?

> Where the picture stops being true: a hole is limited by the garden fence. With borrowed money one can dig under the neighbours' houses as well.`,
      check: R`?? A trader has made a small profit on 249 of 250 days. What do you think of?
- A genius
+ A strategy that rarely but terribly loses
= Doubling, or selling insurance, looks exactly like this.
??
?? Which single measure would have stopped Leeson earliest?
+ Separating trading and bookkeeping
- A better VaR model
= The model would have been fed with his false figures.
??
?? Metallgesellschaft's hedge was …
- pure speculation
+ economically reasonable, but not financed for a falling price
= Whoever hedges must also have the cash for the time in between.
??`,
      traps: R`Disasters are caused by criminals :: Most begin with an ordinary person and a small loss they are ashamed of.
Large institutions are too experienced for that :: They are experienced with the last crisis.
A model would have warned :: Often it was precisely the model that reassured.`,
      try: R`A strategy wins 1 in 98% of months and loses 60 in 2%. (a) Average per month? (b) Probability of a year without a loss? (c) What will its report say?
++ Solution
1. $0.98-1.2=-0.22$: it loses money.
2. $0.98^{12}=78\%$.
3. "Twelve profitable months in succession."
++`,
      sum: R`1. Doubling after losses nearly always works and in the end almost certainly ruins.
2. The same seven doors are behind most disasters.
3. A correct hedge can bankrupt a company if it demands cash before the gain arrives.
4. The pattern is success, unusual profit, warnings, concealment, loss of trust.
5. Unusual profits deserve more questions than losses.`,
      viz: { diHole: root => (() => { const X = v => { const p = .5 ** v.k; return [p, 1 - (1 - p) ** v.n]; }; Z.crowd(root, { title: 'A hundred people who dig', note: 'Each doubles the stake after every loss, starting at 1, until they win or their strength fails.', sliders: [['k', 'Doublings they can bear', 2, 14, 1, 8, f(0)], ['n', 'How often they do it', 1, 1000, 1, 250, f(0)]], groups: v => { const r = 100 * X(v)[1]; return [['Buried', r, C.bad], ['"It always works"', 100 - r, C.ok]]; },
        out: v => { const [p] = X(v); return `<span>A single time it goes wrong in ${f(p < .01 ? 1 : 0)(100 * p)}% of cases. Then <b>${f(0)(2 ** v.k - 1)}</b> is gone, for the hope of winning 1. More strength makes the burial rarer, but so much deeper that nothing has been gained.</span>`; } }); })(), orDouble: root => G(root, 'How long does doubling go well?', 'Each attempt fails with a probability of 1 in 256', { x: [0, 600, 'Number of attempts'], y: [0, 100, 'Per cent'], vline: 250 }, [
        ['Still alive', n => 100 * (255 / 256) ** n, 'It has gone well so far', 'After 20 attempts 92%. Everybody thinks you are a genius.'],
        ['Has lost 255', n => 100 * (1 - (255 / 256) ** n), 'It has happened', 'After 177 attempts it is 50%, after 600 it is 90%. The gain up to then: 1 million per attempt.']]) }
    },
    oprisk: {
      before: R`- Three layers of loss: [foundations](@orisk:basics).`,
      ask: R`In 2012 an employee of a German bank fell asleep for a moment with a finger on the **2** key. A transfer of 62.40 euros became **222,222,222.22**. A second employee approved it, *without looking*. **How much is a "second pair of eyes" worth, and how do you protect yourself against something that can be a typing mistake, a fire or a pandemic?**`,
      like: R`**Two people look for the glasses.** Each thinks the other has already looked in the bathroom. In the evening both say "we looked everywhere", and both mean it honestly. A second pair of eyes helps only if it really *looks*, not if it trusts in the first. **"Four eyes" on paper are often two eyes and one signature.**

<viz opGlass>`,
      steps: R`### Step 1. What is it?
**Operational risk**: losses from people, processes, systems and external events that go wrong. Three differences from other risks:
1. You do not take it on *in order to* earn anything. More of it does not bring more return.
2. It has no upper limit.
3. It likes to disguise itself: the loan was lost, but because nobody had registered the security. That is operational.

### Step 2. What is a second pair of eyes worth?
200,000 payments a year, one typing mistake in 1,000.
%% The control on paper and in reality
200{,}000\cdot\tfrac{1}{1{,}000}=200 || Mistakes a year.
200\cdot10\%=20 || Remain if the second person *looks* and finds 90%.
\tfrac12\cdot200+\tfrac12\cdot20=110 || Remain if they really look only half the time.
%%
**20 became 110, and in the handbook it still says "four eyes".** So controls must be *tested*, not described. And a machine does better here: "Amount is 3 million times as high as usual. Really?"

<viz orEyes>

### Step 3. Two quite different populations
| | Frequent and small | Rare and enormous |
|---|---|---|
| Example | wrong transfers, card fraud | a rogue trader, a billion fine |
| How many | hundreds a year | perhaps once in 20 years |
| What it is | almost a cost | the reason for capital |
| What helps | better processes | **imagination** |

Whoever looks only at their own loss database sees only the left-hand column.

### Step 4. Seven drawers
Internal fraud · external fraud · employment and safety · **clients, products, business practices** (the most expensive: fines, compensation) · physical damage · system failures · **execution and processing** (the most frequent). With the same drawers everywhere, banks can compare themselves and share data.

### Step 5. Four instruments, four times
| Instrument | Looks at | Weakness |
|---|---|---|
| Loss data | the past | what was rare is missing |
| Self-assessment (RCSA) | the present | people judge themselves |
| Indicators (KRI) | what is developing | which one really warns? |
| Scenarios | what is conceivable | depends on who is in the room |

The heart is the workshop with the people who *do* the work. An outside auditor finds missing signatures. The clerk knows that everybody uses the same password.

### Step 6. How much capital?
Draw the frequency, draw the size, a million times: [the loss distribution](@op:measure). Because the rare giants cannot really be estimated, the regulator today uses [a simple formula](@reg:sma).

### Step 7. Reduce, transfer, learn
Prevent, detect, limit. Insure what is rare and expensive (fire), not what is frequent and small, for there you would only pay the insurer's costs as well. And then the most important step: *change something*. A database from which nobody has ever learned is a graveyard.`,
      map: R`| Looking for the glasses | Operational risk | Our number |
|---|---|---|
| Lost things | mistakes a year | $200{,}000\cdot\frac{1}{1{,}000}=200$ |
| Both really look | control as described | 20 |
| One relies on the other | control as lived | 110 |
| Glasses on a string | technical control | does not get tired |

**The cook who burns himself.** A cook burns his fingers: that is part of the job, a plaster for each finger. And then there is the evening when the gas explodes. Nobody opens a restaurant *in order to* burn themselves. That distinguishes this risk from all others: **you get nothing for it.**

> Where the picture stops being true: glasses turn up again. 222 million do sometimes, too, but only if somebody notices within the hour.`,
      check: R`?? A borrower goes bankrupt; the bank had forgotten to register the mortgage. What kind of loss?
- Only credit
+ In the end operational: with the mortgage hardly anything would have been lost
= Otherwise one learns the wrong lesson.
??
?? Which loss should you insure?
- 300 wrong transfers of 500 each
+ A fire in the main building
= The first is a cost, the second could destroy you.
??
?? 100,000 payments, one mistake in 500, second pair finds 95% if they look, and they look 60% of the time. How many remain?
+ 86
- 10
= 200 · (0.4 + 0.6 · 0.05) = 86.
??`,
      traps: R`Operational risk is small change :: The largest losses in banking were often operational: fines, rogue traders.
A control in the handbook is a control :: Only one that works on a Friday at five.
More risk, more return :: Not here. This risk brings nothing.`,
      try: R`60,000 orders a year, one mistake in 300, 400 per mistake. A computer check finds 85% and costs 40,000. (a) Damage now? (b) Is it worth it?
++ Solution
1. $200\cdot400=80{,}000$.
2. It saves 68,000 for 40,000: yes.
++`,
      sum: R`1. Operational risk comes from people, processes, systems and external events, and brings no return.
2. A control is worth only as much as it is really carried out.
3. Frequent small losses are managed by processes, rare enormous ones by imagination and capital.
4. Loss data, self-assessment, indicators and scenarios each see something different.
5. The most expensive category is dealings with customers, the most frequent is execution.`,
      viz: { opGlass: root => Z.bars(root, { title: 'How many mistakes slip through?', note: '200,000 payments a year, one typing mistake in 1,000. Whoever really looks finds 90%.', max: 210, sliders: [['l', 'The second person really looks', 0, 100, 5, 50, v => f(0)(v) + '%'], ['m', 'A machine asks back: finds', 0, 95, 5, 0, v => f(0)(v) + '%']],
        rows: v => { const h = 200 * 10 / 100, r = 200 * (1 - .9 * v.l / 100) * (1 - v.m / 100); return [['Without any check', 200, '200', C.soft], ['According to the handbook', h, '20', C.ok], ['In reality', r, f(0)(r), r > 40 ? C.bad : C.water]]; },
        out: v => { const r = 200 * (1 - .9 * v.l / 100) * (1 - v.m / 100); return `<span>${f(1)(r / 20)} times as many as the handbook says. ${v.m ? 'The machine does not get tired on Friday afternoon.' : 'Now give the machine a chance: "3 million times as high as usual. Really?"'}</span>`; } }), orEyes: root => W(root, '200 typing mistakes a year', 'How many get through?', [
        ['Without control', 'One in a thousand payments.', 'Mistakes', '200', 100],
        ['In the handbook', 'The second pair of eyes finds nine of ten.', 'Four eyes', '20', 10],
        ['In reality', 'Friday afternoon, 80 forms, a trusted colleague. Half are signed unread.', 'Four eyes', '110', 55],
        ['And a computer', 'Compares with earlier payments and asks only if something is unusual. It finds nine of ten of the rest.', 'plus computer', '11', 6]]) }
    },
    modelrisk: {
      before: R`- VaR: [risk measures](@mr:measures).`,
      ask: R`In 2012 JPMorgan lost **more than 6 billion dollars** with a position whose risk model was new. It showed **half** the previous risk. In a spreadsheet a change had been divided by the *sum* of two values instead of their *average*. **How does such a small thing cause such a large one? And how does one find it in time?**`,
      like: R`**The kitchen scales that show half.** Somebody has knocked them, and since then they have been showing exactly half. Nobody notices, for *the recipe is still being kept to*: "500 g of flour" says the display. In the bowl there is a kilo. The cook has followed all the rules. **The limit has not been exceeded, it has been moved without anyone knowing.**

<viz mrScale>`,
      steps: R`### Step 1. The cell in the spreadsheet
An interest rate rises from 1.00 to 1.20. How large is the relative change?
%% Two formulas that look similar
\frac{0.20}{(1.00+1.20)/2}=18.2\% || Correct: divided by the average.
\frac{0.20}{1.00+1.20}=9.1\% || Divided by the sum. **Exactly half.**
%%
Every change was half as large. So volatility was half as large, so VaR was, and so the trader was allowed to hold *twice as much*. No alarm sounded, for everything was within the limits.

<viz orModel>

### Step 2. A map is not the landscape
A map omits trees and puddles. *That is why it is useful.* It becomes dangerous if someone drives into the river because the bridge no longer exists. **Model risk** is loss from a wrong map, or from a correct one read wrongly.

### Step 3. Four ways of going wrong
| Error | Example |
|---|---|
| Wrong **idea** | bell curve where there are giants |
| Wrongly **built** | sum instead of average |
| Wrong **data** | only good years |
| Right model, **wrong purpose** | mortgage formula for Ohio used in Florida |

The last is the most frequent and hardest to find: the calculation is flawless.

### Step 4. How do you find it?
**Validation**: someone who did *not* build it takes it apart. In our case three questions would have been enough:
1. Why does the new model show half of the old one, when the position has not changed?
2. Can you calculate one figure by hand?
3. Why are figures transferred between spreadsheets by copying?

And a **challenger model**: a second, simple one beside it. If the two diverge, something can be learned.

### Step 5. Put a price on uncertainty
Three reasonable models value the same complicated product at 4.45, 4.10 and 3.80. The bank reports 4.10.
%% Reserve
\frac{4.45-3.80}{2}=0.33 || Half the range is withheld: the profit is shown only when it is really there.
%%

### Step 6. Governance: who may say no?
The validator says "no" to a colleague who has worked on it for a year and is supported by the most profitable department. Independence is therefore a question of the *organisation*, not of mathematics. Plus a list of all models (large banks find thousands), limits of use in writing, regular review.

### Step 7. Machines that learn
A program recognised skin cancer brilliantly. It had learned: *if there is a ruler in the photograph, it is cancer*, since doctors measure what is suspicious. It was right, for the wrong reason. So: test on different data, explain individual decisions, watch it while it works. More in [validation](@op:valid) and [machine learning](@ml:basics).`,
      map: R`| In the kitchen | Model | Our number |
|---|---|---|
| Scales that show half | divided by the sum | 9.1% |
| Correct scales | divided by the average | 18.2% |
| Recipe: 500 g | limit | kept |
| A kilo in the bowl | real position | twice as much |
| Putting a known weight on them | validation, comparison with reality | once a month |

**The old town map.** It is beautiful, neatly drawn, and *was right*. Since then the bridge has been torn down. Whoever drives into the river has not misread the map. A model without a date is like that.

> Where the picture stops being true: scales are wrong by the same amount every day. Models are right as long as nothing happens, and wrong on the one day for which they were bought.`,
      check: R`?? A new model halves the calculated risk. First reaction?
- Pleasure: capital has been freed
+ Suspicion: where does the difference come from?
= A model whose result is welcome is examined less strictly. That is the trap.
??
?? A model for shares is used for shares that trade once a week. Which error?
- Wrong data
+ Wrong purpose
= It assumes prices that are always up to date.
??
?? Two models give 100 and 60. What have you learned?
+ How uncertain the price is
- That one is wrong, so take the average
= The distance itself is the information.
??`,
      traps: R`A model that has always been right is right :: Until now. The ruler was always in the picture too.
More complicated means better :: More complicated means more places for errors, and fewer people who find them.
The error is in the mathematics :: Mostly in data, spreadsheets and use.`,
      try: R`A rate rises from 2.0 to 2.5. (a) Change, correct and with the error? (b) VaR shown 45: what is the true one? (c) The limit is 60: is it kept?
++ Solution
1. $0.5/2.25=22.2\%$; $0.5/4.5=11.1\%$.
2. 90.
3. No, exceeded by half.
++`,
      sum: R`1. A small error in a spreadsheet halved the measured risk and thus allowed twice the position.
2. Models go wrong through idea, construction, data or purpose, most often through purpose.
3. Independent validation and a simple second model find most errors.
4. Differences between reasonable models show the uncertainty of a price, for which reserves are formed.
5. Learning machines may be right for the wrong reason, so they need additional tests.`,
      viz: { mrScale: root => Z.bars(root, { title: 'The limit is kept. Is it?', note: 'The trader may show 100 on the display.', max: 420, sliders: [['f', 'The scales show', 25, 150, 5, 50, v => f(0)(v) + '% of the truth']],
        rows: v => { const t = 100 / (v.f / 100); return [['On the display', 100, '100', C.ok], ['In the bowl', t, f(0)(t), t > 105 ? C.bad : C.water]]; },
        out: v => { const t = 100 / (v.f / 100); return `<span>${v.f < 98 ? `<b>${f(1)(t / 100)} times</b> the permitted risk, and not a single alarm.` : v.f > 102 ? 'Too cautious: also wrong, but nobody dies of it. Such errors are found quickly, because the trader complains.' : 'Correct.'}</span>`; } }), orModel: root => G(root, 'The same position, two formulas', 'VaR against size of position, in units of the limit', { x: [0, 3, 'Position (1 = allowed)'], y: [0, 3, 'VaR (limit = 1)'], vline: 2 }, [
        ['True risk', x => x, 'Correct', 'At position 1 the limit has been reached.'],
        ['Shown risk', x => x / 2, 'With the error', 'Only at position 2 does the light turn red.'],
        ['Limit', () => 1, 'The gap', 'At position 2 the true risk is twice the limit, and the report says: "within the limits".']]) }
    },
    outsourcing: {
      before: R`- Operational risk: [overview](@orisk:oprisk).`,
      ask: R`A hundred banks each run their own computers. Each has **three** failures a year. They all move to one cloud provider, which has only **one** failure a year. **Every single bank is better off. Why is the supervisor worried?**`,
      like: R`**A hundred candles and one power station.** Formerly every house had its candle. Every day one went out somewhere, and you went next door to get a light. Then came electricity: brighter, cheaper, and it almost never fails. **But when it does, it is dark everywhere**, and next door is no help.

<viz ouCandle>`,
      steps: R`### Step 1. Look at the whole country
| | Own computers | One cloud |
|---|---|---|
| Failures per bank and year | 3 | **1** |
| Days on which *some* bank fails | about every second day | 1 |
| Banks that fail **on the same day** | usually one, on the worst day of the year about four | **all 100** |

%% How likely was it before that half of all banks fail on one day?
\frac{3}{365}=0.8\%\text{ per bank and day}\;\Rightarrow\;50\text{ of }100:\text{ practically never} || Independent failures do not meet.
%%
Before: always one bank closed, you go to the one next door. Now: once a year **nobody** in the country can pay. This is **concentration risk**: *sensible for each, dangerous for all.*

<viz orCloud>

### Step 2. You can hand over a task, never the responsibility
You no longer bake your bread but buy it. If the bakery burns down, your guests complain to *you*. For your customers there is no provider. There is only the bank.

### Step 3. The life of a relationship
1. **Plan**: how critical is it? What if it fails? 2. **Select**: finances, security, references. 3. **Contract**: service levels, right to inspect, subcontractors, *exit*. 4. **Monitor**: measure, do not trust. 5. **End**: how do we get our data back?
The fifth is forgotten most often, and it should be agreed at the *first* meeting, when you have the most negotiating power. In detail: [third parties](@op:third).

### Step 4. Calculate with availability
%% What does 99.9% mean?
0.1\%\cdot8{,}760=8.8\text{ hours a year} || One system.
0.999^3=99.7\%\;\Rightarrow\;26\text{ hours} || Three **in a row**: all must work.
1-0.001^2=99.9999\%\;\Rightarrow\;32\text{ seconds} || Two **side by side**: one is enough …
%%
… but only if they fail *independently*. If there is a common cause in one failure out of ten (same software, same electricity), 53 minutes remain. A hundred times as much as calculated.

### Step 5. An opponent that thinks
Fire does not look for the gap in the fire wall. An attacker does. So data from the past help little, and prevention is not enough. Assume that somebody is already inside. Then the questions are: *how soon do we notice? how far do they get? how quickly are we back?* See [cyber risk](@op:cyber).

### Step 6. Turn the question round
Not: "how do we prevent every failure?" But: "*which services must never be interrupted for longer than X hours, and do we manage that even on the worst day?*" It sounds like a small change. It starts from the customer instead of the computer: [resilience](@op:resil).

### Step 7. Who looks after the whole?
No bank can solve the concentration alone. If it moves away, it pays more and the others stay. So supervisors now also look at the *providers* directly (in the EU through the DORA regulation, since 2025), demand joint exercises, and ask every bank: "what do you do if your provider is gone for a week?"`,
      map: R`| Light | Outsourcing | Our number |
|---|---|---|
| Candle in every house | own computers | 3 failures a year each |
| Power station | cloud provider | 1 failure a year |
| Next door there is light | another bank works | before: always |
| Dark everywhere | concentration risk | 100 of 100 |
| Candle in the drawer | emergency plan, second provider | |

**The bread on the restaurant table.** You no longer bake it, you buy it. If it is mouldy, the guest does not shout for the bakery. They shout for *you*.

> Where the picture stops being true: when the power fails, nobody takes their savings out of the neighbour's house. In a dark bank the queue forms.`,
      check: R`?? A service needs four systems, each available 99.5%. Availability?
- 99.5%
+ 98.0%
= 0.995⁴. That is seven days a year.
??
?? Two providers, but both rent the same data centre. What is it worth?
+ Little against a failure of the data centre
- Doubling the safety
= Ask for the common cause.
??
?? Why can no bank solve concentration risk alone?
- It has no experts
+ Its own choice is sensible; only the sum is dangerous
= A classic case for supervision.
??`,
      traps: R`The cloud is less safe :: For an individual bank usually safer. The danger lies in all being in the same one.
Two copies are always better :: Only if they do not share the same weakness.
Certificates replace monitoring :: They show yesterday, and only what was asked.`,
      try: R`A payment needs an app (99.8%), a network (99.9%), an account system (99.5%). (a) Availability? (b) Hours a year? (c) Which one do you improve?
++ Solution
1. 99.2%.
2. 70 hours.
3. The account system: it causes more than half.
++`,
      sum: R`1. Outsourcing often makes an individual bank safer and the system more vulnerable.
2. The task can be handed over, responsibility cannot.
3. Systems in a row multiply their failures, systems side by side reduce them, but only if they are independent.
4. In cyber risk the opponent thinks, so quick detection and recovery count as much as prevention.
5. Only supervision can look after concentration, because no one else sees the whole.`,
      viz: { ouCandle: root => (() => { const pk = (p, k) => { let s = 0, t = (1 - p) ** 100; for (let i = 0; i < k; i++) { s += t; t *= (100 - i) / (i + 1) * p / (1 - p); } return 1 - s; }; Z.crowd(root, { title: 'The worst day of the year', note: 'How many of 100 banks are dark at the same time?', sliders: [['c', 'Banks that have moved to the one cloud', 0, 100, 5, 100, f(0)], ['e', 'Failures of your own computers a year', 0, 12, 1, 3, f(0)]], groups: v => { const own = 100 - v.c, p = v.e / 365; let k = 0; for (let j = 1; j < 20; j++) if (365 * pk(p, j) >= 1) k = j; const d = Math.min(100, v.c + (v.c < 100 ? Math.round(k * own / 100) : 0)); return [['Dark', d, C.bad], ['Light', 100 - d, C.hot]]; },
        out: v => { const mean = (v.c * 1 + (100 - v.c) * v.e) / 100; return `<span>For a single bank: <b>${f(1)(mean)}</b> failures a year on average. ${v.c === 0 ? 'Worse for each, bearable for all.' : v.c === 100 ? 'Better for each, unbearable for all.' : 'Watch how the first number falls and the pink crowd grows.'}</span>`; } }); })(), orCloud: root => W(root, 'One worst day a year', 'Banks that fail at the same time, out of 100', [
        ['An ordinary day, before', 'One bank is out of action. Hardly anyone notices.', 'Own computers', '1', 2],
        ['The worst day, before', 'By chance four on the same day.', 'Own computers', '4', 4],
        ['An ordinary day, now', 'Everything works. Better than ever.', 'Cloud', '0', 0],
        ['The worst day, now', 'No card, no transfer, no cash machine, in the whole country.', 'Cloud', '100', 100]]) }
    },
    fincrime: {
      before: R`- Conditional probability: [probability](@quant:probability) (helpful).`,
      ask: R`A bank has **1 million** customers, of whom **1,000** launder money. Its computer is good: it recognises **90%** of them, and raises a false alarm for only **2%** of honest customers. Your screen shows an alarm. **How likely is it that this customer is a criminal?** Not 90%. Not 98%. About **4%**.`,
      like: R`**The metal detector on the beach.** It beeps for 90% of all gold rings. Excellent! But also for 2% of all bottle tops, and there are *a thousand bottle tops for every ring*. It beeps. You kneel down and dig. **A bottle top.** Another one. After 23 holes you find a ring. The device is not bad. The beach is full of bottle tops.

<viz fiBeach>`,
      steps: R`### Step 1. Count instead of guessing
%% Who raises an alarm?
1{,}000\cdot90\%=900 || Criminals.
999{,}000\cdot2\%=19{,}980 || Honest people. There are so *many* of them.
\frac{900}{900+19{,}980}=4.3\% || **Of 23 alarms, 22 are false.** Not because the computer is bad, but because crime is rare.
%%

<viz orAlarm>

### Step 2. What follows from this?
%% Halve the false alarms, or find more criminals?
2\%\to1\%:\;\frac{900}{900+9{,}990}=8.3\% || The hit rate almost doubles.
90\%\to99\%:\;\frac{990}{990+19{,}980}=4.7\% || Hardly anything changes.
%%
So better systems first learn **what is normal** *for this customer*. For a pensioner 9,000 in cash is odd, for a market trader it is Tuesday.

### Step 3. What is being looked for?
Whoever pays for a villa out of a suitcase is asked questions. The money needs a *story*. **Place** it (a restaurant with astonishing takings) → **disguise** it (through five countries) → **integrate** it (a hotel). In detail: [money laundering](@op:aml).
| | Origin | Purpose | How to recognise |
|---|---|---|---|
| Money laundering | dirty | clean | sums do not fit |
| **Terrorist financing** | mostly clean | dirty | tiny sums: names, patterns |
| **Sanctions** | irrelevant | irrelevant | who is it? 14 ways of spelling a name, shareholdings of 49% |

### Step 4. The duties of the watchman
1. Know who the customer is, and **which human being** is behind the company. 2. Know what is normal for them. 3. Watch. 4. Report a suspicion, *without telling the customer*. 5. Keep records. Effort **according to risk**.

### Step 5. Protect those who know less
The other half of this field: a bank could harm its *own* customers.
- Is the product **suitable** for this person?
- What does it cost in total, in *euros*?
- Who pays the seller?
- For whom was it made at all?
A warning in the small print is not enough. More in [investor protection](@op:invest).

### Step 6. An uncomfortable calculation
Estimates say that well under 1% of laundered money is confiscated. The banks' efforts cost several times what is seized. Does it deter, or does it mainly produce paper? This is an honest debate. In its favour: without the watchmen placement would be child's play. Against: 22 of 23 alarms concern honest people, sometimes with a blocked account.

### Step 7. What makes a system good?
Not the number of reports. But: how many were *useful* to the police? How long did it take? And is what lies *below* the threshold tested from time to time? A system that never makes a mistake in one direction makes them all in the other.`,
      map: R`| On the beach | Money laundering alarms | Our number |
|---|---|---|
| Rings | criminals | 1,000 of a million |
| Bottle tops | honest customers | 999,000 |
| Beeps for a ring | detection rate | 90% |
| Beeps for a bottle top | false alarm rate | 2% |
| Is it gold, *if it beeps*? | hit rate | $\frac{900}{900+19{,}980}=4.3\%$ |

**The neighbour's dog.** It barks at everybody. After a week nobody gets up any more. A dog that knows the postman, the children and the milk lorry and barks *only at strangers* is worth ten others. Better systems do not first learn what crime looks like, but what is normal *here*.

> Where the picture stops being true: rings do not hide. Criminals learn what bottle tops look like.`,
      check: R`?? Another bank: 1% of customers are criminals, otherwise the same. Hit rate?
- 4%
+ 31%
= 9,000 against 19,800. The rarer the crime, the more false alarms.
??
?? Which improvement helps most?
+ Fewer false alarms among honest customers
- Finding even more criminals
= Honest customers are a thousand times as many.
??
?? 300 euros a month to a person in a crisis region, from a normal salary. What is it?
- Money laundering
+ Usually help for a family; very rarely terrorist financing
= That is what makes it so difficult.
??`,
      traps: R`"90% reliable" means that an alarm is 90% right :: It says how many criminals are recognised, not how many alarms are right.
No reports, no problem :: Or nobody has looked.
Compliance is there to say no :: It is there to say under which conditions it would work.`,
      try: R`500,000 customers, 250 fraudsters, recognised 80%, false alarms 0.5%. (a) Alarms? (b) Hit rate? (c) With 0.1% false alarms?
++ Solution
1. $200+2{,}499=2{,}699$.
2. 7.4%.
3. $200/700=29\%$.
++`,
      sum: R`1. Because crime is rare, even with a good system most alarms are false.
2. Fewer false alarms help the hit rate more than an even better recognition of criminals.
3. Laundering disguises the origin of money, terrorist financing its purpose, and sanctions concern the person.
4. Banks must know the human being behind the customer, watch what is unusual and report it in silence.
5. Investor protection belongs to the same field: the weaker side must not be exploited.`,
      viz: { fiBeach: root => (() => { const X = v => { const a = v.r * v.t / 100, b = (1e6 - v.r) * v.f / 100; return [a, b, a / (a + b)]; }; Z.crowd(root, { title: 'A hundred beeps', note: 'One million things on the beach. How many beeps are gold?', sliders: [['r', 'Gold rings among them', 100, 20000, 100, 1000, f(0)], ['t', 'Ring makes it beep', 50, 100, 1, 90, v => f(0)(v) + '%'], ['f', 'Bottle top makes it beep', .1, 5, .1, 2, v => f(1)(v) + '%']],
        groups: v => { const p = 100 * X(v)[2]; return [['Gold', p, C.hot], ['Bottle tops', 100 - p, C.soft]]; }, out: v => { const x = X(v); return `<span>${f(0)(x[0])} real and ${f(0)(x[1])} false beeps: <b>${f(1)(1 / x[2])} holes per ring</b>. Now halve the last slider, and then instead raise the middle one to 99%.</span>`; } }); })(), orAlarm: root => G(root, 'How good is an alarm?', 'Hit rate if 90% of criminals are recognised', { x: [.05, 5, 'Share of criminals among customers, %'], y: [0, 100, 'Alarms that are right, %'], vline: .1 }, [
        ['False alarms 2%', x => 100 * .9 * x / (.9 * x + .02 * (100 - x)), 'Our bank', 'At 0.1% criminals only 4% of the alarms are right.'],
        ['False alarms 1%', x => 100 * .9 * x / (.9 * x + .01 * (100 - x)), 'Half as many false alarms', '8%.'],
        ['False alarms 0.1%', x => 100 * .9 * x / (.9 * x + .001 * (100 - x)), 'A twentieth', '47%: only now is every second alarm right.']]) }
    },
    ecap: {
      before: R`- Expected and unexpected loss: [foundations](@orisk:basics).
- Beta: [CAPM](@port:capm).`,
      ask: R`Mortgages earn **20 million** for the bank. Trading earns **3.5 million**. **Which of the two is the better business?** You cannot say. **What is the missing figure? And why does the answer turn round twice before the end of this lesson?**`,
      like: R`**Two taxis.** One earns 20 a day, the other 3.5. Which would you buy? You cannot say until you know what they cost: the first is a coach for 250, the second an old moped for 25. *Now* the moped is ahead. And then you look into the accident statistics: the moped crashes above all **on days on which everything else goes wrong for you too**. Now it is behind again.

<viz ecTaxi>`,
      steps: R`### Step 1. The missing figure
How much of the owners' money does the business tie up? **Economic capital**: as much as is needed to survive the worst year in a thousand.
| Millions | Mortgages | Trading |
|---|---|---|
| Income | 60 | 10 |
| Costs | 25 | 5.5 |
| Expected loss | 15 | 1 |
| **Profit** | **20** | **3.5** |
| **Economic capital** | **250** | **25** |

### Step 2. RAROC: profit per euro of risk
%% The capital itself also earns 3% (invested safely)
\text{RAROC}=\frac{\text{income}-\text{costs}-\text{expected loss}+\text{return on capital}}{\text{economic capital}} ||
\text{Mortgages: }\frac{20+7.5}{250}=11\% ||
\text{Trading: }\frac{3.5+0.75}{25}=17\% || **First turn: trading is better.**
%%

### Step 3. But not all risk is the same
Trading loses exactly when the whole economy loses (β = 2.5). Mortgages do so less (β = 0.6). The owners demand more for the first. Market premium 6%.
%% Adjusted RAROC: deduct what this risk costs
\text{Mortgages: }11\%-0.6\cdot6\%=7.4\%>3\% || Better than the safe rate: creates value.
\text{Trading: }17\%-2.5\cdot6\%=2\%<3\% || **Second turn: trading destroys value.**
%%
> With *one* hurdle rate for all, a bank gradually fills up with risky businesses, since these always clear it most easily.

<viz orRaroc>

### Step 4. Three kinds of capital
| | Question | Who says so |
|---|---|---|
| **Book** | how much do we *have*? | accountants |
| **Regulatory** | how much *must* we have? | the law, the same for all |
| **Economic** | how much would we *need*? | our own model |

If the last two diverge widely, it is interesting: either the rules overlook something, or we do.

### Step 5. Adding up
%% Correlation 0.3
\sqrt{250^2+25^2+2\cdot0.3\cdot250\cdot25}=259 || Not 275: both do not have their worst year at the same time.
259-250=9 || So trading adds only 9, not 25!
%%
Should trading then be charged 9 or 25? For *"shall we add it?"* 9 is right. For *"how good are the traders?"* 25 is fairer: they are not responsible for the mortgages. **Different questions, different capital.**

### Step 6. Look ahead: capital planning
Capital 240 on risk-weighted assets of 2,000: 12%. The limit is 8.5%. A recession comes:
%% Two hits at the same time
240-70=170 || Losses eat capital.
2{,}000\cdot1.15=2{,}300 || And the loans become riskier.
\frac{170}{2{,}300}=7.4\%<8.5\% || Not sufficient: 26 million are missing.
%%
So act *today*: retain dividends of 10 a year for three years. Today nobody asks why. In the recession everybody would.

### Step 7. Limits
The 250 are the 99.9% quantile of a model. Nobody has seen a thousand years. RAROC is therefore excellent for *comparing* and poor as an absolute truth. More: [RAROC](@reg:raroc), [capital planning](@reg:capplan).`,
      map: R`| Taxis | Economic capital | Our number |
|---|---|---|
| Earned a day | profit | 20 against 3.5 |
| Price of the vehicle | economic capital | 250 against 25 |
| Earned per price | $\text{RAROC}$ | 11% against 17% |
| Crashes on bad days | $\beta$ | 0.6 against 2.5 |
| After this has been deducted | adjusted RAROC | 7.4% against 2% |

**The room in the attic.** In a flat every room costs rent, even the one in which there is only a table-tennis table. Economic capital is rent for space in the bank: whoever takes up a lot must bring in a lot. If nobody charges for it, everyone wants the ballroom.

> Where the picture stops being true: you can look up the price of a coach. Economic capital has been calculated, and whoever calculates it often works for the one whose bonus depends on it.`,
      check: R`?? Business: profit 6, capital 40, safe rate 3%. RAROC?
- 15%
+ 18%
= (6 + 1.2)/40.
??
?? Its β is 1.8, premium 6%. Worth it?
+ Yes: 18 − 10.8 = 7.2% > 3%
- No
= It earns more than its risk costs.
??
?? Trading is charged only 9 instead of 25. What happens to its RAROC?
- It falls
+ It almost triples
= That is why departments fight so hard about the allocation method.
??`,
      traps: R`The business with the larger profit is better :: Ask how much capital it ties up.
Economic capital is what the bank has :: It is what it would need.
Add up the capital of the departments :: The whole needs less, because not everything goes wrong at the same time.`,
      try: R`Income 30, costs 12, expected loss 6, capital 80, safe rate 3%, β 1.2, premium 6%. (a) RAROC? (b) Adjusted? (c) Worth it?
++ Solution
1. $(12+2.4)/80=18\%$.
2. $18-7.2=10.8\%$.
3. Yes.
++`,
      sum: R`1. Economic capital is what a business would need to survive an extremely bad year.
2. RAROC divides risk-adjusted profit by this capital and makes different businesses comparable.
3. A single hurdle rate favours risky businesses, and the adjusted RAROC corrects this with beta.
4. Because of diversification the whole needs less than the sum, and how the saving is shared depends on the question.
5. Capital planning asks today whether capital will also be sufficient in a recession.`,
      viz: { ecTaxi: root => (() => { const X = v => [[(20 + 7.5) / 250 * 100, .6], [(v.p + .03 * v.c) / v.c * 100, v.b]]; Z.bars(root, { title: 'Turning round twice', note: 'Mortgages: profit 20, capital 250, β = 0.6. The second business can be adjusted. In %.', signed: true, max: 22, sliders: [['p', 'Profit of trading', 0, 5, .1, 3.5, f(1)], ['c', 'Its capital', 10, 100, 5, 25, f(0)], ['b', 'Suffers with the economy, β', 0, 3, .1, 2.5, f(1)]],
        rows: v => { const [m, t] = X(v), a = m[0] - m[1] * 6, b = t[0] - t[1] * 6; return [['Mortgages: RAROC', m[0], f(1)(m[0]), C.water], ['Trading: RAROC', t[0], f(1)(t[0]), C.water], ['Mortgages: after deduction for β', a, f(1)(a), a > 3 ? C.ok : C.bad], ['Trading: after deduction for β', b, f(1)(b), b > 3 ? C.ok : C.bad]]; },
        out: v => { const t = X(v)[1], b = t[0] - t[1] * 6; return `<span>The safe rate is 3%. Trading ${b > 3 ? '<b>creates</b>' : '<b>destroys</b>'} value.</span>`; } }); })(), orRaroc: root => W(root, 'Which business is better?', 'The answer turns round twice', [
        ['Profit: mortgages', '20 against 3.5.', 'Mortgages', '20 million', 100],
        ['Profit: trading', 'It looks small.', 'Trading', '3.5 million', 18],
        ['RAROC: mortgages', 'They tie up 250 million.', 'Mortgages', '11%', 65],
        ['RAROC: trading', 'Ties up only 25. Now it is ahead.', 'Trading', '17%', 100],
        ['Adjusted: mortgages', 'After deducting the price of their risk.', 'Mortgages', '7.4%', 44],
        ['Adjusted: trading', 'Its risk comes at the worst time. Below the safe rate of 3%.', 'Trading', '2%', 12]]) }
    },
    basel: {
      before: R`- Why capital: [foundations](@orisk:basics).`,
      ask: R`In 1988 all banks received the same simple rule: for every 100 lent to a company, **8 of your own money**. A bank has two customers: a global corporation (margin **0.5%**) and a kiosk (margin **4%**, of which 2% is lost). **To whom does it lend after this rule? And why has the rule book grown from 30 to thousands of pages since then?**`,
      like: R`**The entrance fee by the head.** At the fair, admission is 8 per head, for the toddler as well as for the wrestler who breaks the bumper cars. What does the owner of the bumper cars do? He would rather let in wrestlers, for they pay more per ride. The toddlers are sent away. *The rule that wanted to protect has filled the fair with wrestlers.* Then: admission by **weight**. Then the wrestlers bring their own scales. And so the rule book has been growing ever since.

<viz bsFair>`,
      steps: R`### Step 1. Why the state at all?
In 1974 a small bank in Cologne, **Herstatt**, was closed in the afternoon. Partners in New York had already paid in marks and were waiting for dollars. They never came. Since then central banks have met in Basel with one question: *how much of its own money must a bank have so that others do not have to pay for its mistakes?*
With a baker the creditors take care of that. A bank's depositors cannot (too small) and need not (insured). So the gains belong to the bank and the great losses to the public. The rule replaces the missing creditor.

### Step 2. Basel I (1988): simple, and what the bank does with it
%% Return on own money
\text{Corporation: }\frac{0.5}{8}=6\% ||
\text{Kiosk: }\frac{4-2}{8}=25\% || **The rule treats both the same, so the bank keeps the risky one** and passes the safe one on.
%%

### Step 3. Basel II (2004): finer
Weights according to rating: corporation 20%, kiosk 150%.
%% The same calculation
\text{Corporation: }\frac{0.5}{8\cdot20\%}=31\%\qquad\text{Kiosk: }\frac{2}{8\cdot150\%}=17\% || Now safe business is worthwhile again.
%%
Plus three **pillars**: the rule, the supervisor's judgement, publicity. And large banks may *calculate the weights themselves*. Guess in which direction the errors went.

### Step 4. 2008: the weights deceive
A bank with assets of 1,000, all "very safe" (weight 20%):
%% How much of its own money does it have?
1{,}000\cdot20\%\cdot8\%=16 || Fully within the rules.
\frac{16}{1{,}000}=1.6\% || If the assets lose 2%, it is bankrupt.
%%

### Step 5. Basel III (2010): more, better, and a brake
| Repair | Against what |
|---|---|
| Real equity instead of hybrids | "capital" that bore no losses |
| Buffers on top | no reserve in the crisis |
| **Leverage ratio**: at least 3% of *everything* | the weights: 30 instead of 16 |
| **Liquidity**: [LCR and NSFR](@reg:liqreg) | solvent, but without cash |

<viz orBasel>

### Step 6. The final reform (2017)
Own models may save at most 27.5% compared with the standard (**output floor**). For operational risk one formula for all.
%% The capital stack today
4.5+1.5+2=8\% || Equity, additional, supplementary capital.
8+2.5=10.5\% || Plus the conservation buffer. Large banks plus 1 to 3.5, and perhaps a countercyclical buffer.
%%

### Step 7. The pendulum
**Simple rules can be circumvented, exact ones manipulated.** Each version was an answer to the trick with which the last had been bypassed. Today's answer: *use both, and let the stricter count.* And some risk moves on to places where no rule applies: [non-banks](@orisk:ai). In detail: [Basel I](@reg:basel1), [II](@reg:basel2), [III](@reg:basel3), [final reforms](@reg:reforms).`,
      map: R`| At the fair | Basel | Our number |
|---|---|---|
| Admission per head | Basel I: 8 per 100 | 6% against 25% |
| Admission by weight | Basel II | 31% against 17% |
| Own scales | internal models | too light |
| "At least …" on the public scales | Basel III: floor, leverage ratio | |
| Who pays if the bumper cars are broken? | the public | hence the rule |

**The game with the hedge.** Every spring the gardener trims the hedge where it grew too far last year. The hedge grows where he did not cut. That is not stupidity on either side, that is the relationship between rules and those who live under them.

> Where the picture stops being true: a broken bumper car hurts one person. A broken bank also breaks those that never let a wrestler in.`,
      check: R`?? Loans of 500 with a weight of 50%. Capital at 8%?
- 40
+ 20
= 500 · 50% · 8%. With the leverage ratio of 3% it would be 15: here the weights are the stricter ones.
??
?? For which bank does the leverage ratio bite?
+ One with many "very safe" assets
- One with kiosks
= Weight below 37.5%: then 3% of everything is more than 8% of the weighted part.
??
?? Own model: 55, standard: 100. What counts?
- 55
+ 72.5
= The floor.
??`,
      traps: R`More rules mean more safety :: They also mean more places in which to hide something.
Capital lies in a safe :: It is the part of the *financing* that need not be repaid.
A bank with 12% can lose 12% of its assets :: Of its *weighted* assets. Unweighted it may be 4%.`,
      try: R`Assets 2,000 with an average weight of 30%. (a) Capital at 10.5%? (b) At a leverage ratio of 3%? (c) What counts, and how large a loss of assets does it survive?
++ Solution
1. 63.
2. 60.
3. 63: 3.15% of assets.
++`,
      sum: R`1. Capital rules replace the discipline that insured depositors do not exercise.
2. Basel I treated all companies the same and so made risky ones attractive.
3. Basel II weighted by risk and trusted the banks' own models too much.
4. Basel III demands more and better capital, a brake independent of weights, and liquidity.
5. Simple rules can be circumvented and exact ones manipulated, so today both apply side by side.`,
      viz: { bsFair: root => (() => { const X = v => [.5 / (8 * v.a / 100) * 100, 2 / (8 * v.k / 100) * 100]; Z.bars(root, { title: 'To whom does the bank lend?', note: 'Return on own money. Corporation: margin 0.5%. Kiosk: margin 4%, of which 2% is lost.', max: 45, sliders: [['a', 'Weight of the corporation', 15, 150, 5, 100, v => f(0)(v) + '%'], ['k', 'Weight of the kiosk', 50, 200, 5, 100, v => f(0)(v) + '%']], buttons: [['1988', (s, show, go) => go({ a: 100, k: 100 }, 700)], ['2004', (s, show, go) => go({ a: 20, k: 150 }, 700)]],
        rows: v => { const x = X(v); return [['Corporation', x[0], f(0)(x[0]) + '%', C.water], ['Kiosk', x[1], f(0)(x[1]) + '%', C.hot]]; },
        out: v => { const x = X(v); return `<span>The bank prefers the <b>${x[0] > x[1] ? 'corporation' : 'kiosk'}</b>. ${v.a === v.k ? 'The same fee per head drives the toddlers away.' : ''} Nobody has given an order. The weights have.</span>`; } }); })(), orBasel: root => G(root, 'Which rule bites?', 'Capital needed for assets of 1,000', { x: [0, 100, 'Average risk weight, %'], y: [0, 85, 'Capital'], vline: 37.5 }, [
        ['8% of weighted assets', w => 1000 * w / 100 * .08, 'The weighted rule', 'At a weight of 20% only 16.'],
        ['Leverage ratio 3%', () => 30, 'The simple brake', 'Always 30, whatever the weights say.'],
        ['The stricter one counts', w => Math.max(30, 1000 * w / 100 * .08), 'Both together', 'To the left of 37.5% the brake decides, to the right the weights.']]) }
    },
    ai: {
      before: R`- Concentration: [third parties](@orisk:outsourcing).
- Leverage and margin: [liquidity monitoring](@liq:lever) (helpful).`,
      ask: R`Ten banks each have their own model. Each is wrong on **one day in ten**. Now all buy the same better one, which is wrong only on **one day in twenty**. **Every bank has improved. How much has the danger that eight of ten make the same mistake on the same day grown?** By a factor of more than **100,000**.`,
      like: R`**Ten friends, one navigation device.** Formerly each of them found the way alone. Each got lost now and then, *each somewhere else*. Now all ten have the same device. It is better than each of them ever was. But on the day on which it sends people into the lake, there are **ten cars in the lake**. And before that they were stuck in the same traffic jam, because all had been recommended the same short cut.

<viz aiNav>`,
      steps: R`### Step 1. A herd without knowing it
%% Ten independent models
\binom{10}{8}\cdot0.1^8\cdot0.9^2\approx0.0000004 || Eight or more wrong on the same day: once in about 7,000 years.
5\% || One model for all: *whenever it is wrong, all ten are wrong*. Twelve times a year.
%%
All sell the same thing on the same day. The price falls. This confirms the model. This is **systemic risk**: something that is sensible for each becomes dangerous for all, and **you cannot recognise it by looking at individuals**.

<viz orHerd>

### Step 2. What is new about machines?
| Good | Dangerous |
|---|---|
| finds fraud faster | the same three providers for all |
| cheaper loans, better service | reacts in milliseconds: an error goes round the world before the first coffee |
| helps supervisors as well | cloned voices, perfect forgeries |
| | spreads a rumour more fluently than any human |

### Step 3. The second place: companies that are not called banks
Funds, insurers, private lenders, trading firms hold about **half** of the world's financial assets. Useful: competition, more sources of money. But some do what banks do, without deposit insurance and without a central bank behind them.

### Step 4. How a small change becomes a wave
A hedge fund has 1 billion of its own and buys government bonds on credit. The lender requires a **haircut** of 2%.
%% How much can it hold?
\frac{1}{2\%}=50\text{ billion} || With 1 billion of its own.
\frac{1}{4\%}=25\text{ billion} || The market becomes nervous, haircut 4%. *It has not lost a cent* and must **sell 25 billion**.
%%
All do so at the same time. Prices fall, haircuts rise, more has to be sold. In March 2020 even US government bonds, the safest security in the world, could hardly be sold. And the banks? They had *lent* the money.

### Step 5. The third place: the foundation itself
Government bonds are collateral, reserve and yardstick in one. If they waver, everything that stands on them does. Then the central bank buys as a last resort, and has to explain that it is saving the *market*, not financing the *state*. The more debt, the harder this is to distinguish.

### Step 6. What do supervisors do?
1. **Light**: who has how much leverage, with whom? 2. **Dampen**: minimum haircuts, margins that do not jump, cash buffers for funds. 3. **Prevent monoculture**: different models, different providers. 4. **Practise**: common stress tests, now with non-banks.

### Step 7. Take the pattern with you
All three themes have the same shape: *many do the same thing, financed by the same people, with the same exit.* Whenever you read "this time the risk is widely spread", ask: **who will want to sell on the same day, and to whom?**`,
      map: R`| On the way to the lake | Artificial intelligence | Our number |
|---|---|---|
| Getting lost alone | own model | 10% of days |
| Common device | the same model for all | 5% of days |
| Eight of ten lost independently | $\binom{10}{8}\cdot0.1^8\cdot0.9^2$ | once in 7,000 years |
| Ten in the lake | systemic risk | twelve times a year |
| Traffic jam on the short cut | all sell at the same time | the price confirms the error |

**The echo in the valley.** One person shouts "sell!" The echo comes back from ten walls. They hear ten voices and think: "Then it must be true." With machines the echo comes in milliseconds.

> Where the picture stops being true: friends would get out of the car if they saw the lake. A model does not see the lake. That is why somebody has to be sitting in the car who is allowed to brake.`,
      check: R`?? A better model for all. What becomes worse?
- The average quality of decisions
+ The probability that all make the same mistake
= Diversity is itself a kind of protection.
??
?? Own capital 2 billion, haircut from 5% to 8%. How much must be sold?
+ 15 billion
- Nothing, for nothing has been lost
= 40 becomes 25.
??
?? Why does it not help to check every fund individually?
- There are too many
+ Each may be sensible, only the simultaneity is dangerous
= That is exactly the definition of systemic.
??`,
      traps: R`Risk that leaves banks has left the system :: It has moved to a darker room, and the bank often finances the room.
AI makes markets more rational :: It may make them more uniform. That is something else.
Government bonds are always liquid :: Until March 2020 everybody thought so.`,
      try: R`Fund: 0.5 billion of own money, haircut 2.5%. Prices fall by 1%, haircut rises to 4%. (a) Position before? (b) Own money after? (c) Position possible, sale?
++ Solution
1. 20 billion.
2. $0.5-0.2=0.3$.
3. $0.3/0.04=7.5$; from 19.8 so about 12.3 billion must be sold.
++`,
      sum: R`1. Systemic risk arises when things that are sensible for each become dangerous together.
2. If all use the same model, single mistakes become common mistakes.
3. Non-banks hold about half of all financial assets and in part do what banks do, without their safety net.
4. A higher haircut forces sales even without any loss, and sales trigger more sales.
5. Supervisors answer with transparency, dampers, diversity and joint exercises.`,
      viz: { aiNav: root => (() => { const B = (n, k, p) => { let s = 0; for (let i = k; i <= n; i++) { let c = 1; for (let j = 0; j < i; j++) c = c * (n - j) / (j + 1); s += c * p ** i * (1 - p) ** (n - i); } return s; }; Z.base(root, { title: 'When do eight of ten end up in the lake?', note: 'Days per 10,000 on which at least eight are wrong. The scale is stretched: each step is ten times as much.', sliders: [['p', 'Own way: wrong on', 1, 30, 1, 10, v => f(0)(v) + '% of days'], ['q', 'Common device: wrong on', 1, 30, 1, 5, v => f(0)(v) + '% of days']],
        draw(v, W) { const a = 1e4 * B(10, 8, v.p / 100), b = 1e4 * v.q / 100, lx = z => Math.max(.004, Math.min(1, (Math.log10(z) + 7) / 11)) * (W - 16), show = z => z >= 10 ? f(0)(z) : z >= .01 ? f(2)(z) : 'under 0.01'; let q = '', y = 8; [['Everyone their own way', a, C.ok], ['All with the same device', b, C.bad]].forEach(r => { q += Z.T(8, y + 12, r[0], { a: 'start' }) + Z.T(W - 8, y + 12, show(r[1]), { a: 'end', b: 1, c: r[2] }) + Z.B(8, y + 19, W - 16, 14, C.card, .8, 4) + Z.B(8, y + 19, lx(r[1]), 14, r[2], .85, 4); y += 46; });
          return { svg: q, h: y + 2, out: `<span>Common accident <b>${b / a > 1e6 ? f(1)(b / a / 1e6) + ' million' : f(0)(b / a)} times</b> as frequent. For the individual: ${v.q < v.p ? 'the device is better.' : 'the device is worse.'}</span>` }; } }); })(), orHerd: root => W(root, 'A haircut doubles', 'Position with 1 billion of own money', [
        ['Calm', 'Haircut 2%: 98 of 100 are borrowed.', 'Haircut 2%', '50 billion', 100],
        ['A little nervous', 'Haircut 3%.', 'Haircut 3%', '33', 67],
        ['Nervous', 'Haircut 4%: half has to go, without any loss.', 'Haircut 4%', '25', 50],
        ['After the sales', 'Prices have fallen by 1% because of the sales. The fund has lost a quarter of its money, haircut 5%.', 'Haircut 5%', '15', 30]]) }
    },
  });
})();
