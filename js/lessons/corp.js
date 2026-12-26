/* Vezetett leckék a vállalati pénzügyek moduljai köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('corp', {
    forms: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`Three friends open a restaurant, each with **50,000**. In the second year a guest falls seriously ill and wins **500,000** in court. The restaurant has 80,000. **What does each of them lose?** The answer depends on a form they filled in on the first day: either **50,000 or their house**.`,
      like: R`**The ship with or without a bulkhead.** A ship has two compartments: in front lies the business, behind sleep the owners with everything they possess. In a **partnership** there is no wall in between. If the front springs a leak, the water runs into the bedrooms. In a **corporation** a steel wall stands there: in front everything may drown, behind the wall nobody gets wet feet. What you had carried to the front (50,000) is lost. Nothing else.

Set how large the damage is and look behind the wall:

<viz coWall>`,
      steps: R`### Step 1. Whose debts are they?
%% The same accident, two forms
\frac{500{,}000-80{,}000}{3}=140{,}000 || **Partnership**: the restaurant *is* the three friends. After its 80,000 have gone, they pay the rest themselves. If one of them has nothing, the other two pay for that friend as well.
50{,}000 || **Corporation**: the restaurant is a legal person of its own. *It* owes the money, *it* goes bankrupt. Each loses what they put in.
%%
**Limited liability** sounds like a detail. But only because of it can a stranger who knows nothing about cooking put in money. Without it there would be no stock exchange.

### Step 2. Nothing is free
Who pays for this protection?
- **The guest**: gets 80,000 instead of 500,000. Therefore laws demand insurance, and creditors demand accounts and security.
- **The owners, through tax**: the state sees two persons.
%% Double taxation
100\cdot(1-0.25)=75 || The company pays 25% on its profit of 100.
75\cdot(1-0.25)=56.25 || The owner pays 25% again on the dividend.
100\cdot(1-0.25)=75 || In a partnership tax is paid only once.
%%
Many countries reduce the second tax, and there are mixed forms such as the limited partnership.

### Step 3. When strangers own it
With three friends everybody runs the place. With 100,000 shareholders nobody can. So others do the work: **ownership and control separate**. The problems that follow have a lesson of their own: [governance](@corp:governance).

| | Private company | Listed company |
|---|---|---|
| Selling a share | find a buyer yourself, others often have to agree | in seconds |
| Information | little | reports every quarter |
| New money | from a few people | from everyone |
| Pressure | patient or stubborn owners | the share price, every day |

### Step 4. Lenders and shareholders want different things
The restaurant wants to open a second branch: with 50% it becomes a success (+300), with 50% a failure (−200, that is, bankruptcy).
- *Shareholders*: gain without limit, loss limited. They like it.
- *Lenders*: receive their interest at best, and lose their money at worst. They hate it.
That is why loan contracts contain conditions (**covenants**).

<viz coLoss>

### Step 5. Why does anybody pay?
The form says who owns the firm. The **business model** says why it gets money. Complete one sentence:
> "*Customers* pay **this much** for **this**, because **otherwise** they would …, and it costs us **that much**."

"Office workers pay 12 for a hot lunch, because otherwise they would eat a sandwich for 6, and it costs us 8." The most important word is *otherwise*. It names the competition, and thus the limit of the price.

### Step 6. Does a single sale pay?
12 − 8 = 4 per meal. Rent and wages 1,600 a day. So one needs 400 meals a day. The restaurant has 60 seats and two hours at lunch. **It does not work.** Whoever does this calculation before renting saves 50,000.`,
      map: R`| On the ship | Legal form | Our number |
|---|---|---|
| No wall | partnership, unlimited liability | 140,000 each |
| Steel wall | corporation, limited liability | 50,000 each |
| Whoever swims outside | creditors, the injured guest | get 80,000 of 500,000 |
| Customs at the wall | double taxation | 100 → 75 → 56.25 |

**Customs at the door.** The wall has a door, and an official stands beside it. In front of it he takes a quarter of the profit, and when the money goes through the door to you, he takes a quarter of the rest again.

> Where the picture stops being true: banks look behind the wall. From a small company they demand that the owner sign personally, and then the wall has a hole.`,
      check: R`?? A sole trader's business fails with debts of 200,000. Who pays?
- Nobody
+ The trader, with all private belongings
- The bank
= There is no separate legal person. Business and person are the same.
??
?? Why do banks often ask the owner of a small limited company for a personal guarantee?
+ Because otherwise limited liability protects the owner against the bank
- Because the law demands it
= The guarantee lifts the protection for this one creditor. Many owners do not realise it.
??
?? A company goes from the stock exchange into the hands of a few owners. What does it gain?
- Cheaper capital
+ Peace from quarterly figures and more direct control
- More information for the public
= In return it loses the easy sale of shares and access to many investors.
??`,
      traps: R`Limited liability means that debts disappear :: Somebody bears the loss: whoever has lent, delivered or been harmed.
Private companies are small :: Some of the largest traders and food producers in the world are private.
A good product is a business model :: Only if the price is higher than all the costs, and if the customer has no equally good alternative.`,
      try: R`Company profit 200, company tax 20%, everything is distributed, tax on dividends 28%. (a) What reaches the owner? (b) Total tax in per cent? (c) Tax of a partnership with an income tax rate of 40%?
++ Solution
1. $200\cdot0.8\cdot0.72=115.2$.
2. $84.8/200=42.4\%$.
3. 40%. Almost the same: it always depends on the rates.
++`,
      sum: R`1. A corporation is a legal person, so its owners can lose only what they put in.
2. This protection costs double taxation, rules of disclosure and mistrust on the part of creditors.
3. With many owners, ownership and control separate.
4. Shareholders like risk more than lenders, because their loss is limited and their gain is not.
5. A business model explains why customers pay more than it costs, compared with what they would do otherwise.`,
      viz: { coWall: root => Z.bars(root, { title: 'What does each friend lose?', note: 'Three friends, 50,000 each. The restaurant has 80,000.', sliders: [['d', 'Damage awarded by the court, thousands', 0, 1000, 10, 500, f(0)], ['n', 'Friends who can really pay', 1, 3, 1, 3, f(0)]],
        rows: v => { const s = Math.max(0, v.d - 80) / v.n; return [['Partnership: from the bedroom', s, f(0)(s) + ' thousand', C.bad], ['Corporation: only what lay in front', v.d > 80 ? 50 : v.d / 3, f(0)(v.d > 80 ? 50 : v.d / 3) + ' thousand', C.ok]]; },
        out: v => `<span>Not paid with the wall: <b>${f(0)(Math.max(0, v.d - 80))} thousand</b>. The guest bears it. ${v.n < 3 ? 'Without the wall those who have something pay for those who have nothing.' : ''}</span>` }), coLoss: root => G(root, 'Who gets what?', 'A company with debts of 100', { x: [0, 250, 'Value of the company at the end'], y: [0, 160, 'Amount'], vline: 100 }, [
        ['Lenders', x => Math.min(x, 100), 'The lenders', 'They receive at most 100. Anything above does not interest them, anything below hurts.'],
        ['Shareholders', x => Math.max(0, x - 100), 'The shareholders', 'Below 100 it makes no difference to them how bad things are. Above 100 everything belongs to them. So they prefer large fluctuations.']]) }
    },
    governance: {
      before: R`- Why ownership and control separate: [legal forms](@corp:forms).`,
      ask: R`A chief executive owns **0.1%** of the company. For the office a new aeroplane is bought, costing **30 million**. **How much of it does the boss pay? And how can one arrange things so that the boss thinks like an owner, without checking every invoice?**`,
      like: R`**The rental car.** With a rental car one takes the kerb faster than with one's own. One is not a bad person because of it. One simply does not pay for the tyres. The boss of a large company drives a rental car worth billions, and owns *0.1%* of it.

You can sit next to the driver (**monitoring**), have him pay a deposit (**bonding**), or sell him part of the car. All three cost something, and a few scratches remain. Set how much of the car is his:

<viz coRental>`,
      steps: R`### Step 1. The arithmetic of temptation
%% Who bears the cost?
0.1\%\cdot30{,}000{,}000=30{,}000 || As a shareholder the boss pays this.
99.9\%\cdot30{,}000{,}000=29{,}970{,}000 || All the others pay this.
%%
For 30,000 one gets an aeroplane. This is not theft, it is a completely normal decision if one looks only at one's own bill.
> **Principal-agent problem**: one decides, the other pays, and the other cannot see everything.

### Step 2. What usually goes wrong
Rarely theft. More often something human:
- buying a competitor because the boss of a larger company earns more (**empire building**),
- avoiding a good risky project: shareholders own fifty shares, the boss has *one* job,
- continuing a failing project, since stopping means admitting an error,
- a quiet life.

### Step 3. Mistrust costs money too
Auditors, supervisory boards, reports (**monitoring**); assurances and guarantees (**bonding**); and something always slips through (**residual loss**). The sum is **agency cost**. The aim is not zero. A rule that costs 5 million to prevent a damage of 1 million is bad governance as well.

### Step 4. Pay the boss like an owner?
| Pay | Good | Side effect |
|---|---|---|
| Fixed salary | calm | no interest in the result |
| Bonus for profit | effort | profits are brought forward, research is cut |
| **Options** | thinks of the share price | loves fluctuation: gains without limit, no loss |
| **Shares**, to be held for years | gains *and* losses | may become too cautious |
| Clawback | mistakes are paid for later | hard to enforce |

**Every incentive has a side effect.** So do not ask "does it motivate?" but "to do what?".

<viz coPay>

### Step 5. It is not only the boss
| Who against whom? | How? |
|---|---|
| **Majority against minority** | a family with 30% of the money and 60% of the votes sells its own building to the company, too dearly (**tunnelling**) |
| **Shareholders against lenders** | once the loan has been paid out, choose riskier projects |
| **Managers against shareholders** | fight off a takeover that would be good for the owners |

### Step 6. Three lines of protection
1. **Inside**: a board with independent members, committees for audit and pay, internal control.
2. **Market**: takeover, activist funds, analysts, lenders, reputation.
3. **State**: law, supervision, courts.
If one line is thin, the others must be thicker. In countries with weak courts companies are often held by families: whoever cannot rely on the judge keeps control personally.

### Step 7. What to look at
Is the chair of the board also the boss? How long have the "independent" members been there? Which transactions with related parties are listed in the notes? Do votes and money match? Four questions, half an hour, and often more useful than the profit forecast.`,
      map: R`| Rental car | Governance | Our number |
|---|---|---|
| Your own share of the tyres | the boss's share of the company | 0.1%, so 30,000 |
| The rental company pays the rest | other shareholders | 29,970,000 |
| Sitting next to the driver | monitoring | supervisory board, audit |
| Deposit | bonding | guarantees, clawback |
| Scratches that remain | residual loss | never zero |

**The bet with somebody else's money.** With options the boss wins if it goes up and loses nothing if it goes down. Whoever plays like this likes wild horses. With real shares held for years they also fall off the horse themselves.

> Where the picture stops being true: you return the rental car after a week. A boss stays for years and may have a reputation to lose, and this is worth more than some contracts.`,
      check: R`?? A boss with many options just below the current share price. Which project will he like?
- A safe one with +5%
+ A risky one with +60% or −50%
= With the options he gains in the first case and loses nothing in the second.
??
?? What is the best protection for minority shareholders if a family has the majority of votes?
+ Rules under which the minority alone votes on transactions with the family
- A higher salary for the boss
- More meetings
= The majority may not judge in its own case.
??
?? A company spends 20 million a year on controls that prevent damage of 8 million. Verdict?
- Exemplary
+ Too much of a good thing
= Governance should lower the *sum* of damage and control costs.
??`,
      traps: R`Good governance means having many rules :: What counts is whether somebody asks uncomfortable questions and has the power to act.
Shareholders control the company :: With 0.001% it does not pay to read the report. Usually only a few large ones do it.
Independent directors are independent :: After fifteen years, a good salary and joint holidays, hardly.`,
      try: R`A manager holds 2% of the shares. An acquisition destroys 50 million of value, but raises his salary by 300,000 a year for five years. (a) His loss as a shareholder? (b) His gain (undiscounted)? (c) At what holding would he decide against it?
++ Solution
1. 1 million.
2. 1.5 million. He buys.
3. $1.5/50=3\%$.
++`,
      sum: R`1. Whoever decides without bearing the consequences decides differently, even if honest.
2. Agency costs consist of control, assurances and what slips through, and they should be kept small, not zero.
3. Every form of pay sets an incentive and has a side effect.
4. There are also conflicts between large and small shareholders and between owners and lenders.
5. Board, market and law are three lines of protection that must complement one another.`,
      viz: { coRental: root => Z.bars(root, { title: 'Who pays for the aeroplane?', note: 'Price 30 million. For the boss it is worth 2 million in comfort.', max: 30, sliders: [['s', 'Share owned by the boss', 0, 30, .1, .1, v => f(1)(v) + '%']],
        rows: v => { const p = .3 * v.s; return [['Paid by the boss', p, f(2)(p) + ' million', C.hot], ['Paid by all the others', 30 - p, f(2)(30 - p) + ' million', C.bad], ['Worth to the boss', 2, '2.00 million', C.ok]]; },
        out: v => `<span>${.3 * v.s < 2 ? 'The boss buys it: the comfort is worth more than their own share of the bill.' : '<b>The boss flies economy.</b> From about 6.7% the bill hurts them too.'}</span>` }), coPay: root => G(root, 'Three ways of paying the boss', 'Pay in millions, share price 100 today', { x: [40, 180, 'Share price in three years'], y: [0, 9, 'Pay, millions'], vline: 100 }, [
        ['Fixed salary', () => 2, 'Fixed', 'Whatever happens: 2. The share price does not matter.'],
        ['Salary and shares', p => 1 + p / 50, 'Shares', 'A sloping line in both directions. The boss gains and loses with the owners.'],
        ['Salary and options', p => 1 + Math.max(0, p - 100) / 10, 'Options', 'Flat on the left, steep on the right. A fall to 90 or to 40 is all the same. This invites risk.']]) }
    },
    working: {
      before: R`- Why profit and cash differ: [the cash flow statement](@fsa:cashflow).`,
      ask: R`A manufacturer of garden furniture pays its suppliers after **30 days**. The furniture stands in the warehouse for **45 days**. Customers pay after **40 days**. Costs amount to **100,000 a day**. The business is profitable. **How much money must the owner put in just so that everything keeps running, and what happens if sales double?**`,
      like: R`**The bakery that lends out its bread baskets.** Each loaf leaves in a basket. The basket stands for 45 days in the warehouse, then for 40 days at the customer's, and only then does it come back. For the first 30 days you use a basket borrowed from the supplier. So for **55 days your own basket is on the way**, and you need 55 baskets if you bake one loaf a day. If you bake two, you need 110. *Before* you have earned anything more.

> Growth does not need good ideas first. It needs baskets.

<viz coBask>`,
      steps: R`### Step 1. The round trip of a coin
%% Cash conversion cycle
45 || Days in the warehouse.
+40 || Days until the customer pays.
-30 || Days that the supplier waits.
=55\text{ days} || This is how long the owner's own money is on the way.
%%

<viz coCycle>

### Step 2. What this costs
%% Money that is tied up
55\cdot100{,}000=5{,}500{,}000 || Permanently. Not a cost, but money that cannot be used for anything else.
5{,}500{,}000\cdot8\%=440{,}000 || And with an interest rate of 8% this is what it costs each year.
%%

### Step 3. Success can kill
Sales double. Then **11 million** are on the way. 5.5 million more, *before* the first additional profit arrives. If the bank says no, a profitable company is bankrupt. This is called **overtrading**, and it hits young, fast-growing firms.

### Step 4. The cheapest loan is lying in the warehouse
If the time in the warehouse falls from 45 to 35 days, 1 million becomes free. *Once*, but it stays free. Before one asks the bank, one should ask:
- Which goods have been standing there for more than 90 days?
- Which customers pay late, and does anyone phone them?
- Do we pay suppliers earlier than necessary?

A supermarket is paid at once, sells its goods within 20 days and pays after 60: **−40 days**. Its suppliers finance its growth.

### Step 5. An offer that looks harmless
The supplier writes: "2% discount if you pay within 10 days, otherwise the full amount after 40." Should you use it?
%% What does it cost *not* to use it?
\frac{2}{98}=2.04\% || You pay 100 instead of 98, and get 30 more days for it.
\left(1+\frac{2}{98}\right)^{365/30}-1=27.9\% || Per year!
%%
Almost 28%. If you have a credit line at 9%, borrow there and take the discount. Companies that never do so are often those whose bank no longer gives them anything. That is a warning sign for their creditors.

### Step 6. How much reserve?
Too little endangers existence, too much earns nothing. Think in three layers:
| Layer | For what? | Cost |
|---|---|---|
| Account | daily business | no interest |
| Short papers | usual fluctuations | a little less interest |
| **Agreed credit line** | the exceptional case | a fee of, say, 0.3%, even if unused |

### Step 7. Where long money belongs
The 5.5 million are *permanently* needed. So finance them with long-term money. If you do it with a loan that must be renewed every three months, everything is fine until one day it is not renewed.`,
      map: R`| With the baskets | Working capital | Our number |
|---|---|---|
| Baskets on the shelf | days of inventory | 45 |
| Baskets at the customer's | days until payment | 40 |
| Baskets borrowed from the supplier | days payable | 30 |
| Own baskets on the way | cash conversion cycle | 55 days, 5.5 million |
| Twice as much bread | overtrading | 11 million |

**The 2% that cost 27%.** "Two per cent discount if you pay 30 days earlier." This sounds like little. But you pay 2 for *thirty days* of credit, and a year has twelve of these. It is like a taxi whose meter says "only 2", but per kilometre.

> Where the picture stops being true: baskets come back. Some customers do not pay at all, and this only becomes visible after 90 days.`,
      check: R`?? A company extends its payment period to suppliers from 30 to 60 days. What happens to its cycle?
+ Shorter by 30 days, money becomes free once
- Longer by 30 days
- Unchanged
= But the supplier now lacks the money. If it collapses, the saving was expensive.
??
?? Terms "1% within 10 days, otherwise 30 days". Roughly what yearly rate?
- 1%
- 12%
+ 20%
= (1 + 1/99)^(365/20) − 1 = 20%. Twenty days, not thirty.
??
?? A company has a current ratio of 3. Good?
- Certainly
+ Perhaps the warehouse is full of unsaleable goods
= Liquidity ratios count everything as money. Look at how quickly it moves.
??`,
      traps: R`Working capital is money in the bank :: It is money that is *not* in the bank, but in goods and unpaid bills.
A profitable company cannot go bankrupt :: Bankrupt means unable to pay. Profit does not pay salaries.
Trade credit is free :: With a discount on offer it is often the most expensive loan of all.`,
      try: R`Warehouse 60 days, customers 50, suppliers 40, costs 20,000 a day. (a) Cycle and tied-up money? (b) Customers pay after 35 days. How much becomes free?
++ Solution
1. 70 days, 1.4 million.
2. $15\cdot20{,}000=300{,}000$.
++`,
      sum: R`1. The cash conversion cycle is warehouse days plus customer days minus supplier days.
2. This number of days times the daily costs is permanently tied up.
3. Growth ties up more money before the profit arrives, and this can ruin healthy firms.
4. Not taking a discount is usually a very expensive loan.
5. Permanent needs require long-term money, exceptional ones an agreed credit line.`,
      viz: { coBask: root => Z.bars(root, { title: 'How many days is your money on the way?', note: 'Costs 100,000 a day.', signed: true, max: 110, sliders: [['w', 'In the warehouse', 0, 90, 1, 45, v => f(0)(v) + ' days'], ['c', 'Customers pay after', 0, 90, 1, 40, v => f(0)(v) + ' days'], ['s', 'Suppliers wait', 0, 90, 1, 30, v => f(0)(v) + ' days'], ['g', 'Sales', 50, 250, 10, 100, v => f(0)(v) + '%']],
        rows: v => [['Warehouse and customers', v.w + v.c, f(0)(v.w + v.c) + ' days', C.hot], ['Borrowed from suppliers', -v.s, '−' + f(0)(v.s) + ' days', C.ok], ['Your own money', v.w + v.c - v.s, sg(0)(v.w + v.c - v.s) + ' days', C.water]],
        out: v => { const m = (v.w + v.c - v.s) * v.g / 1000; return `<span>${m >= 0 ? `Tied up: <b>${f(1)(m)} million</b>.` : `Your suppliers lend you <b>${f(1)(-m)} million</b>, without interest. This is how a supermarket lives.`} ${v.g > 150 && m > 5 ? 'Who gives you this money <i>before</i> the first additional profit?' : ''}</span>`; } }), coCycle: root => W(root, 'The journey of the money', 'Days since the goods arrived', [
        ['Day 0', 'Wood and screws arrive. Nothing has been paid yet.', 'Goods arrive', 'day 0', 0],
        ['Day 30', 'The supplier wants money. From now on the owner’s own money is on the way.', 'Supplier is paid', 'day 30', 35],
        ['Day 45', 'The furniture is sold, on credit.', 'Sold', 'day 45', 53],
        ['Day 85', 'At last the customer pays. Between day 30 and day 85 lie 55 days.', 'Customer pays', 'day 85', 100]]) }
    },
    capex: {
      before: R`- Present value: [the time value of money](@quant:tvm).`,
      ask: R`A machine costs **100** and brings **30, 35, 40 and 30** in the next four years. Your money could earn **9%** elsewhere. **Buy?** Then a colleague offers something else: "Give me **10** and you get **15** back in a year. **50% return!** Your machine only has 13%." You can do only one of the two. **Which?**`,
      like: R`**The free lunch in ten years.** Somebody offers you 109 pieces of cake for your 100. But the pieces do not come today: they come in one, two, three and four years. A piece in four years is dry. So first you *shrink* each one to what it is worth to you today. Then you count. If the shrunken pieces still make more than you give, take the offer.

And if somebody shouts "50% return!", ask: **50% of what?** One can get fifty per cent more of a crumb.

<viz coCake>`,
      steps: R`### Step 1. Do not simply add up
$30+35+40+30=135$, so 35 of profit? No: 30 in four years are not 30 today.
%% Net present value
\frac{30}{1.09}+\frac{35}{1.09^2}+\frac{40}{1.09^3}+\frac{30}{1.09^4}=27.5+29.5+30.9+21.3=109.1 || What the receipts are worth today.
109.1-100=+9.1 || **NPV**. By this amount you are richer *today* because of the decision.
%%
> Positive NPV: more than you could have earned elsewhere at the same risk. Do it.

### Step 2. The more popular number
At which rate would the NPV be exactly zero? By trial: **13.0%**. This is the **internal rate of return** (IRR). 13 is more than 9: do it. For *one* ordinary project NPV and IRR always say the same.

### Step 3. Now you have to choose
| | Machine | Colleague |
|---|---|---|
| Investment | 100 | 10 |
| IRR | 13% | **50%** |
| NPV at 9% | **9.1** | 3.8 |

%% The colleague's offer
\frac{15}{1.09}-10=3.8 || A great return on a tiny amount.
%%
Take the **machine**. You cannot buy bread with percentages. When choosing, NPV counts. (If you could do both, of course both.)

<viz coNpv>

### Step 4. Which amounts count at all?
Ask of each: *does it change because of the decision?*
| Item | Counts? | Why? |
|---|---|---|
| Market study, 2 already spent | **no** | gone, whatever you do (**sunk cost**) |
| Own hall that could be let for 5 | **yes** | lost income (**opportunity cost**) |
| Old model loses 4 of sales | **yes** | **cannibalisation**, unless a competitor would have taken them |
| Interest on the loan | **no** | already in the 9%, otherwise counted twice |
| Additional stock | **yes** | and at the end it comes back |
| Tax saved by depreciation | **yes** | real money |

### Step 5. Waiting can be worth more
A mine costs 100. In a year you will know whether it is worth 150 or 70 (each 50%).
%% Now or later?
\frac{0.5\cdot150+0.5\cdot70}{1.09}-100=+0.9 || Decide now: just positive.
0.5\cdot\frac{150/1.09-100}{1.09}+0.5\cdot0=+17.3 || Wait a year and invest only in the good case.
%%
The right to wait, to expand, to give up is a **real option**. An NPV just above zero is therefore not yet a reason to start.

### Step 6. Where does a positive NPV come from?
In a competitive world every obvious opportunity has been taken. If a calculation shows an NPV of twice the investment, first look for the error, then for the reason: *what can we do that others cannot?*`,
      map: R`| With the cake | Investment decision | Our number |
|---|---|---|
| Fresh pieces in the future | cash flows | 30, 35, 40, 30 |
| Shrunk to today | present values | 27.5, 29.5, 30.9, 21.3 |
| What is left over | NPV | +9.1 |
| At what dryness is it no longer worth it? | IRR | 13.0% |
| Half as much again of a crumb | 50% on 10 | NPV only 3.8 |

**The cinema ticket in your pocket.** You have already paid 12, and the film is bad. The 12 are gone whether you stay or leave (*sunk cost*). But the evening is not gone: what else could you do with it (*opportunity cost*)? The first one does not count, the second one does, although only the first one has a receipt.

> Where the picture stops being true: the baker tells you the size of the pieces. With a project you estimate them yourself, and usually those who want the project do the estimating.`,
      check: R`?? A project pays −100, +230, −132. What strikes you about the IRR?
+ There are two: 10% and 20%.
- It is 15%.
- There is none.
= If the sign changes twice, there may be two solutions. NPV has no such problem.
??
?? You have spent 8 million of 10 on software. Finishing costs 2 more, and it will bring 1.5. Finish it?
- Yes, or 8 million are lost
+ No, 2 against 1.5
= The 8 are lost in any case. Only the 2 can still be saved.
??
?? NPV is calculated with the average cost of capital, although the project is much riskier than the company. The NPV is …
+ too high
- too low
- right
= The rate belongs to the project. See [cost of capital](@corp:costcap).
??`,
      traps: R`The project with the highest IRR is the best :: Not when choosing between projects of different size or duration.
Payback in two years, so it is good :: Payback ignores everything afterwards. It measures speed, not value.
We must continue because we have already invested so much :: That is precisely the sentence with which good money is thrown after bad.`,
      try: R`Investment 200, receipts 90 a year for three years, rate 10%. (a) NPV? (b) IRR above or below 15%? (c) The hall used could be let for 8 a year. New NPV?
++ Solution
1. $90\cdot2.4869-200=+23.8$.
2. At 15%: $90\cdot2.2832=205.5$, still above 200. So above 15% (exactly 16.6%).
3. $82\cdot2.4869-200=+3.9$.
++`,
      sum: R`1. The net present value is the amount by which owners become richer today through a decision.
2. The internal rate of return is the rate at which the net present value is zero.
3. When one has to choose, the net present value decides, not the percentage.
4. Only amounts that change because of the decision count.
5. The right to wait or to stop is valuable, and every large net present value needs a reason.`,
      viz: { coCake: root => (() => { const P = r => [30, 35, 40, 30].map((x, i) => x / (1 + r / 100) ** (i + 1)); Z.bars(root, { title: 'Machine against crumb', note: 'The machine costs 100 and brings 30, 35, 40, 30. The colleague wants 10 and gives back 15.', signed: true, max: 60, sliders: [['r', 'What your money earns elsewhere', 0, 60, .5, 9, v => f(1)(v) + '%']], buttons: [['IRR of the machine', (s, show, go) => go({ r: 13 })], ['IRR of the colleague', (s, show, go) => go({ r: 50 })]],
        rows: v => { const a = P(v.r).reduce((x, y) => x + y, 0) - 100, b = 15 / (1 + v.r / 100) - 10; return [['Machine: richer today by', a, sg(1)(a), a < 0 ? C.bad : C.ok], ['Colleague: richer today by', b, sg(1)(b), b < 0 ? C.bad : C.water]]; },
        out: v => `<span>The pieces today: ${P(v.r).map(x => f(1)(x)).join(' + ')} = <b>${f(1)(P(v.r).reduce((x, y) => x + y, 0))}</b>. ${Math.abs(v.r - 13) < .4 ? 'Here the machine brings exactly nothing: this rate is its IRR.' : ''}</span>` }); })(), coNpv: root => G(root, 'Two projects', 'Net present value for different required returns', { x: [0, 55, 'Required return, %'], y: [-12, 36, 'Net present value'], vline: 9 }, [
        ['Machine', r => { const q = 1 + r / 100; return -100 + 30 / q + 35 / q ** 2 + 40 / q ** 3 + 30 / q ** 4; }, 'The machine', 'At 9% it is worth 9.1. The curve crosses zero at 13%.'],
        ['Colleague', r => -10 + 15 / (1 + r / 100), 'The small one', 'It crosses zero only at 50%. But at 9% it lies below the machine. The curves cross at about 11%: whoever demands more than that takes the small one.']]) }
    },
    structure: {
      before: R`- What lenders and shareholders receive: [legal forms](@corp:forms).
- Perpetuity: 90 a year for ever at 9% are worth 1,000. See [the time value of money](@quant:tvm).`,
      ask: R`A company without debt earns **90 a year** and is worth **1,000**. Owners demand 9%. A consultant says: "Loans cost only **5%**. Replace half of your equity with debt, and your cost of capital falls to 7%!" **Why is this wrong? And why is it partly right after all?**`,
      like: R`**A pizza and an espresso.** *First*: a pizza does not get larger by being cut into eight slices instead of four. The machines earn 90, no matter who has lent the money. That is the whole theorem by Modigliani and Miller.

*Second*: why does the owner's return nevertheless climb from 9 to 13%? Imagine coffee. If you boil away the water, the same coffee is in a smaller cup: **stronger, not more**. Lenders take the calm water out, and what is left in the owner's cup is concentrated risk. Of course they demand more for it.

<viz coEsp>`,
      steps: R`### Step 1. The machines notice nothing
They earn 90, whoever financed them. Now 500 of debt at 5%.
%% What is left for the owners
90-25=65 || After interest.
\frac{65}{500}=13\% || On their remaining 500.
%%
13% instead of 9: wonderful? Look at a bad year in which the machines earn only 40:
| | Good year: 140 | Normal: 90 | Bad: 40 |
|---|---|---|---|
| Without debt | 14% | 9% | 4% |
| With 500 of debt | **23%** | **13%** | **3%** |

The return is higher *because the risk is higher*. Lenders take their fixed part first, so all of the fluctuation is concentrated on half as many owners. They demand 13% for it.
%% The average
0.5\cdot13\%+0.5\cdot5\%=9\% || Unchanged. The consultant had assumed that owners would go on being content with 9.
%%
> **Modigliani and Miller**: in a world without friction financing does not matter. A pizza does not grow by being cut into more slices.

### Step 2. Where is the friction? First: tax
Interest may be deducted. Tax rate 25%.
%% The state contributes
90\cdot0.75=67.5\;\Rightarrow\;\frac{67.5}{0.09}=750 || Value without debt, after tax.
25\%\cdot500=125 || Present value of all tax savings: tax rate times debt.
750+125=875 || Value with debt.
%%
The pizza has not become larger, but the tax office gets a smaller slice. The average cost falls from 9 to **7.7%**. This is the part that is right.

### Step 3. Second: the cost of distress
Then why not 100% debt? Long before bankruptcy it becomes expensive: customers buy elsewhere (who orders an aircraft from a manufacturer that may soon be gone?), the best people leave, suppliers want cash in advance.

<viz coTrade>

Somewhere in between lies the best point. Not exact, but the direction is clear.

### Step 4. Who can bear a lot?
| | Water company | Biotech firm |
|---|---|---|
| Profits that can save tax | yes, stable | none |
| Security | pipes | the heads of its people |
| Fluctuation | small | enormous |
| **Sensible debt** | much | **none** |

### Step 5. Third: what others read into it
Managers know more than investors. If they issue *new shares*, investors think: "they must be expensive now", and the price falls. A loan does not have this effect. So companies use, in this order: own profits, then debt, and only at the end new shares (**pecking order**).

### Step 6. Fourth: discipline
Interest *must* be paid. It leaves no room for prestige projects. But too much debt tempts to gamble: whoever is almost bankrupt has nothing left to lose.`,
      map: R`| In the pizzeria | Capital structure | Our number |
|---|---|---|
| Size of the pizza | value of the machines | 1,000 |
| Number of slices | debt and equity | does not matter |
| Espresso instead of coffee | owner's return with debt | 13% instead of 9% |
| The tax office eats a slice too | tax shield | $25\%\cdot500=125$ |
| Hot cup in a trembling hand | cost of distress | why not 100% debt |

**Where is the best place?** Tax pulls towards more debt, the trembling hand towards less. In between lies a wide, flat valley. Whoever has regular guests (electricity supplier) may drink strong coffee, whoever has wild days (biotech) should drink water.

> Where the picture stops being true: the pizza stays the same only if the cook works equally hard in either case. With a lot of debt he sometimes works better, and sometimes he already looks for another job.`,
      check: R`?? In a world without taxes and friction a company borrows to buy back shares. The required return on equity …
+ rises
- falls
- stays the same
= The remaining owners bear more risk per unit. That is why the average stays the same.
??
?? A company makes losses year after year. What is its tax advantage from debt?
- 25% of the debt
+ Hardly anything
= Without profit there is no tax to be saved.
??
?? A company announces a new issue of shares, and the price falls by 3%. A possible reason?
+ Investors suspect that insiders consider the shares too expensive.
- Because more shares automatically halve the value.
= The money comes in, so the value per share need not fall. It is the *message* that costs.
??`,
      traps: R`Debt is cheaper than equity :: The interest is lower, but it makes the equity more expensive. Without tax both cancel out exactly.
A higher return on equity through debt creates value :: It is the reward for more risk.
The best debt ratio can be calculated :: There is a range. Outside it things get expensive, inside it hardly matters.`,
      try: R`Operating profit 60, required return without debt 10%, no tax. New: debt of 240 at 5%. (a) Value? (b) Return on equity with debt? (c) Value with a tax rate of 20%?
++ Solution
1. 600, with or without debt.
2. $(60-12)/360=13.3\%$.
3. $48/0.10+0.2\cdot240=480+48=528$.
++`,
      sum: R`1. Without friction the value of a company does not depend on how it is financed.
2. Debt looks cheap, but it raises the risk and the required return of the owners.
3. Because interest is deductible, debt has a tax advantage of about tax rate times debt.
4. The costs of distress limit it, and stable companies with assets can bear more debt.
5. Financing also sends messages and creates discipline or temptation.`,
      viz: { coEsp: root => (() => { const E = (v, e) => 100 * (e - .05 * v.d) / (1000 - v.d); Z.bars(root, { title: 'The same coffee, a smaller cup', note: 'Machines worth 1,000 earn 90 in a normal year. Debt costs 5%. No tax.', signed: true, max: 38, sliders: [['d', 'Debt', 0, 800, 50, 0, f(0)]],
        rows: v => [['Good year (140)', E(v, 140), f(0)(E(v, 140)) + '%', C.ok], ['Normal year (90)', E(v, 90), f(0)(E(v, 90)) + '%', C.water], ['Bad year (40)', E(v, 40), f(0)(E(v, 40)) + '%', E(v, 40) < 0 ? C.bad : C.hot]],
        out: v => { const w = v.d / 1000; return `<span>Average cost: ${f(2)(1 - w)} · ${f(0)(E(v, 90))}% + ${f(2)(w)} · 5% = <b>9%</b>, whatever you set.</span>`; } }); })(), coTrade: root => { const ch = d => 60 * Math.max(0, d - .3) ** 2 * 6.5; G(root, 'How much debt?', 'Schematic: value of the company, 750 without debt', { x: [0, 1, 'Debt as a share of value'], y: [600, 1000, 'Value'], zero: false }, [
        ['Without friction', () => 750, 'Modigliani and Miller', 'A horizontal line. It does not matter.'],
        ['With tax', d => 750 / (1 - .25 * d), 'Only tax', 'The more debt, the better. According to this, everyone would have 100% debt.'],
        ['And with costs of distress', d => 750 / (1 - .25 * d) - ch(d) * 1.4, 'Reality', 'The curve reaches its highest point somewhere in the middle and then falls. Near the top it is flat: 35 or 50% hardly matters.']]); } }
    },
    costcap: {
      before: R`- Beta and required return: [CAPM](@port:capm).
- Why debt raises the risk of owners: [capital structure](@corp:structure).`,
      ask: R`A **private** company wants to build a new factory and needs a discount rate. It has no share price and so no beta. A listed competitor has a **beta of 1.3** and debt of **0.5** per unit of equity. Our company has **1.0** of debt per unit of equity. Interest 6%, tax 25%, riskless rate 3%, equity premium 5%. **What does its capital cost?**`,
      like: R`**What does the parking space in your own courtyard cost?** "Nothing, it is mine." But the neighbour would pay you 50 a month for it. So your own car costs you 50 each month, only that nobody sends a bill. Equity is this parking space. Its price is not on an invoice, but **in what you turn down**.

And how do you find out the price if nobody has ever asked? You look at what a *similar* parking space costs and convert: theirs has a roof (little debt), yours has none.

<viz coPark>`,
      steps: R`### Step 1. An invisible cost
If you put 100,000 into a friend's café, no bill arrives. And yet it costs something: elsewhere you could have earned 8%. **The cost of capital is the return on the best alternative with the same risk.** It is never paid, only forgone. That is why it is so often forgotten.

### Step 2. Debt: ask what it would cost *today*
Not the 4% on the old loan. A new long loan would cost 6%. Interest saves tax.
%% Cost of debt
6\%\cdot(1-0.25)=4.5\% || After tax.
%%

### Step 3. Equity: borrow a beta from a neighbour
The competitor's 1.3 contains two things: the risk of the *business* and the risk from its *debts*. We need the first with *our* debts.
%% Take out its debts, put in ours
\beta_a=\frac{1.3}{1+0.75\cdot0.5}=0.945 || Beta of the business alone (**unlevered**).
\beta_e=0.945\cdot(1+0.75\cdot1.0)=1.65 || With our debts (**relevered**).
3\%+1.65\cdot5\%=11.3\% || Required return on our equity.
%%
This is called the **pure-play** method.

### Step 4. Ask a second and a third witness
| Way | Calculation | Result |
|---|---|---|
| From risk (CAPM) | as above | 11.3% |
| From price (listed companies only) | dividend yield + growth | – |
| From debt | own interest 6% + 3 to 5 points | 9 to 11% |

They do not agree exactly. 11 is reasonable. If one said 6 and another 14, you would have to look for the error.

### Step 5. Put it together
%% WACC
0.5\cdot11.3\%+0.5\cdot4.5\%=7.9\% || Half equity, half debt, at *market values*, not book values.
%%

<viz coWacc>

### Step 6. The most expensive mistake
The company has supermarkets (calm) and an online laboratory (wild). It calculates 7.9% for both. What happens over the years? The laboratory gets money although it brings only 9% with a risk for which 14% would be appropriate. The supermarkets do not get any, although 7% would be plenty for them. Without anyone having decided so, the company becomes riskier and riskier.
> **The rate belongs to the project, not to the company.** "But the bank lends to us at 6%": because of the supermarkets. They guarantee for the laboratory.

### Step 7. How precise is that?
±1 to 2 points. The equity premium alone is estimated at 3 to 7%. So never decide with 7.89%. Calculate with 7 and with 9. If the answer changes, it is not a clear case.`,
      map: R`| In the courtyard | Cost of capital | Our number |
|---|---|---|
| What the neighbour would pay you | return on the best alternative | 11.3% |
| A similar parking space | pure-play company | beta 1.3 |
| Take off their roof | unlevered beta | 0.945 |
| Put on yours | relevered beta | 1.65 |
| Average of the whole courtyard | WACC | 7.9% |

**One pair of shoes for the whole family.** Whoever uses the average rate for every project gives the same shoe size to father and daughter. For the calm project it is too large (good things are rejected), for the wild one too small (bad things are accepted).

> Where the picture stops being true: for parking spaces there is a price list. For equity there are three estimates that differ by two points, and one has to live with it.`,
      check: R`?? The old bond of a company has a coupon of 3% and now yields 6.5%. Cost of debt before tax?
- 3%
- 4.75%
+ 6.5%
= New money costs what the market demands today.
??
?? Which weights belong in the WACC?
- Book values
+ Market values (or the target structure)
= Investors demand their return on what their shares are worth today, not on what was paid in decades ago.
??
?? A European firm invests in a politically unstable country. How do you treat this?
- The same rate as at home
+ A higher rate or lower expected cash flows, but not both for the same danger
= Otherwise one counts it twice. More precise is usually to put the events into the cash flows.
??`,
      traps: R`Equity costs nothing since no interest is paid :: It is the most expensive money of all, because owners come last.
The WACC of the company applies to each of its projects :: Only to those with average risk.
More decimals make the rate more credible :: 7.89% with an uncertainty of ±1.5 is 8%.`,
      try: R`Competitor: beta 1.1, debt/equity 0.4. Ours 0.8. Tax 30%, riskless 2%, premium 6%, interest 5%. (a) Beta? (b) Cost of equity? (c) WACC (debt share 0.8/1.8)?
++ Solution
1. $1.1/(1+0.28)=0.859$; $0.859\cdot(1+0.56)=1.34$.
2. $2+1.34\cdot6=10.0\%$.
3. $\frac{1}{1.8}\cdot10.0+\frac{0.8}{1.8}\cdot3.5=5.6+1.6=7.1\%$.
++`,
      sum: R`1. The cost of capital is the return forgone on the best alternative with the same risk.
2. For debt, today's market rate after tax counts, not the old coupon.
3. The beta of a company without a share price is borrowed from similar companies and adjusted for debt.
4. The WACC weights both at market values and applies only to projects of average risk.
5. The result is accurate to one or two points, so test decisions with several rates.`,
      viz: { coPark: root => (() => { const B = v => { const a = v.b / (1 + .75 * v.n), e = a * (1 + .75 * v.o), re = 3 + 5 * e, w = v.o / (1 + v.o); return [a, e, re, (1 - w) * re + w * 4.5]; }; Z.bars(root, { title: 'A beta borrowed from the neighbour', note: 'Riskless rate 3%, equity premium 5%, debt 6% before and 4.5% after tax (25%).', max: 2.6, sliders: [['b', 'Neighbour’s beta', .5, 2, .05, 1.3, f(2)], ['n', 'Neighbour’s debt per unit of equity', 0, 2, .1, .5, f(1)], ['o', 'Our debt per unit of equity', 0, 2, .1, 1, f(1)]],
        rows: v => { const r = B(v); return [['Neighbour, as observed', v.b, f(2)(v.b), C.soft], ['Business alone, debts removed', r[0], f(2)(r[0]), C.water], ['With our debts', r[1], f(2)(r[1]), C.hot]]; },
        out: v => { const r = B(v); return `<span>Equity costs <b>${f(1)(r[2])}%</b>, on average the capital costs <b>${f(1)(r[3])}%</b>.</span>`; } }); })(), coWacc: root => G(root, 'One rate for all?', 'What the market demands for projects of different risk', { x: [0, 2, 'Beta of the project'], y: [0, 16, 'Required return, %'], vline: .945 }, [
        ['Right rate', b => 3 + 5 * b, 'What should be demanded', 'The more risk, the more return.'],
        ['One rate for all: 7.9%', () => 7.9, 'What the company does', 'To the left of the crossing it rejects good calm projects. To the right it accepts bad risky ones. So it drifts to the right without noticing.']]) }
    },
    payout: {
      before: R`- Value of a share and ex-dividend day: [how shares are issued and returned](@equity:issuance).`,
      ask: R`A company with **100 shares at 10** has **100 in cash** that it does not need. It earns **80 a year**. Three proposals: **a dividend of 1 per share**, **buying back 10 shares**, or **keeping the money**. An analyst: "The buyback is best: earnings per share rise from 0.80 to 0.89!" **Is the analyst right?**`,
      like: R`**From the left pocket into the right.** In your left pocket (the company) there are 10. If it pays you 1, you have 9 on the left and 1 on the right. You are not richer by this. If you *do not want* the money, you put it back. If the company pays nothing and you need some, take a tenth out yourself.

It only becomes interesting if the company buys *its own shares* at the wrong price. Then somebody really wins, and somebody else pays for it:

<viz coPocket>`,
      steps: R`### Step 1. Follow one shareholder with one share
%% Three ways to the same place
\text{dividend}:\; 1+\frac{1{,}000-100}{100}=1+9=10 || 1 in cash, and a share worth 9.
\text{buyback}:\; \frac{1{,}000-100}{90}=10 || Whoever does not sell has a share worth 10. Whoever sells has 10 in cash.
\text{keep}:\; \frac{1{,}000}{100}=10 || The money lies in the company.
%%
**Always 10.** Money is moved from one pocket to the other. Whoever wants cash without a dividend sells a tenth of a share (**homemade dividend**).

### Step 2. And the rising earnings per share?
$80/90=0.89$: correct. But the 100 are gone, the company is smaller. A larger slice of a smaller cake. It is not a gain, and yet bonuses often depend on this number.

### Step 3. So when does it matter?
If the share is *not* worth 10.
| The company buys for 100 | True value per share afterwards | Who wins? |
|---|---|---|
| at 8 (too cheap): 12.5 shares | $900/87.5=10.29$ | those who stay |
| at 10 (fair): 10 shares | 10.00 | nobody |
| at 12.5 (too dear): 8 shares | $900/92=9.78$ | those who sell |

> A buyback is a purchase like any other: good if cheap, bad if dear. Unfortunately companies buy most in good times, at high prices, because that is when they have money.

<viz coBuy>

### Step 4. Taxes
A dividend is taxed at once, for everyone. With a buyback everyone decides for themselves when to sell. For many investors this is a real advantage.

### Step 5. A dividend speaks
Anyone can write "we are optimistic". But whoever raises the dividend from 1.00 to 1.20 has to pay it *every year*. Only a management that is convinced dares to do so. That is why prices rise. And a cut is an admission, which is why managers wait for as long as possible. So dividends climb slowly behind profits. Buybacks speak more softly: nobody complains if there are fewer next year.

### Step 6. Money that is there gets spent
In an old industry with few ideas 100 in the bank tempt one to buy a competitor. Whoever has to pay it out cannot waste it. For such companies a high payout is the best [governance](@corp:governance).

### Step 7. Can it be sustained?
%% Two checks
\frac{\text{dividend}}{\text{profit}}=\frac{60}{80}=75\% || **Payout ratio**.
\frac{\text{free cash flow}}{\text{dividend + buyback}}=\frac{70}{100}=0.7 || Below 1: the rest is borrowed or comes from the reserve. This cannot last.
%%`,
      map: R`| Pockets | Payout | Our number |
|---|---|---|
| Left pocket | share | 10, afterwards 9 |
| Right pocket | dividend | 1 |
| Taking it out yourself | homemade dividend | selling a tenth |
| Larger slice of a smaller cake | earnings per share after a buyback | 0.80 → 0.89 |

**The ring.** Anybody can say "I love you". Whoever buys an expensive ring shows it, because the ring hurts if it is not true. A higher dividend is such a ring: whoever cannot keep it up is embarrassed two years later. That is why the market believes the ring more than the letter.

> Where the picture stops being true: at the door between the pockets stands the tax office. A dividend goes past it at once, a price gain only when you sell.`,
      check: R`?? A share yields 9% in dividends, similar ones 3%. What do you suspect?
- A generous company
+ The price has fallen because the market expects a cut
= The yield divides last year's dividend by today's price. Often the denominator has already understood something.
??
?? A company borrows money to buy back shares at the all-time high. Who benefits certainly?
- All shareholders
+ Whoever sells, and managers whose bonus depends on earnings per share
= The remaining shareholders have bought dearly and owe more.
??
?? New projects bring 15%, owners demand 9%. What should be done with the profit?
+ Reinvest
- Distribute as much as possible
= Every unit kept is worth more than a unit in the hand.
??`,
      traps: R`Dividends are additional income :: On the ex-dividend day the price falls by about the same amount.
A buyback raises the price because there are fewer shares :: The company also has less money. At a fair price both cancel out.
A company that pays nothing is stingy :: It may simply have better ideas for the money than you.`,
      try: R`200 shares at 20, cash 400 to be distributed. Profit 300. (a) Price after a dividend? (b) Shares and price after a buyback at 20? (c) Earnings per share before and after the buyback?
++ Solution
1. $(4{,}000-400)/200=18$, plus 2 in cash.
2. 180 shares, $3{,}600/180=20$.
3. 1.50 and 1.67.
++`,
      sum: R`1. Dividends and buybacks at a fair price move money from one pocket to the other.
2. Rising earnings per share after a buyback are arithmetic, not a gain.
3. Buying back creates value for those who stay only if the shares are too cheap.
4. A higher dividend is a credible message, because it must be repeated each year.
5. In mature companies a high payout prevents waste, in good growing ones it would be a pity.`,
      viz: { coPocket: root => (() => { const V = v => 900 / (100 - 100 / v.p); Z.bars(root, { title: 'Buying back at the right and at the wrong price', note: '100 shares, truly worth 10 each. 100 of cash are used.', max: 14, sliders: [['p', 'Price paid per share', 6, 16, .25, 10, f(2)]],
        rows: v => [['Those who sell get', v.p, f(2)(v.p), C.hot], ['Those who stay then have', V(v), f(2)(V(v)), C.water], ['True value before', 10, '10.00', C.soft]],
        out: v => `<span>Shares bought: ${f(1)(100 / v.p)}. Earnings per share: 0.80 → <b>${f(2)(80 / (100 - 100 / v.p))}</b>, in every case more. ${Math.abs(v.p - 10) < .13 ? 'And yet nobody has gained.' : v.p < 10 ? 'Those who stay have gained at the expense of the sellers.' : 'Those who stay have paid too much.'}</span>` }); })(), coBuy: root => G(root, 'Who wins from a buyback?', 'The company spends 100; true value of a share 10', { x: [6, 16, 'Price at which the company buys'], y: [9, 11.2, 'True value per share afterwards'], zero: false, vline: 10 }, [
        ['Without buyback', () => 10, 'The yardstick', 'The true value per share is 10.'],
        ['After the buyback', p => 900 / (100 - 100 / p), 'Those who stay', 'To the left of 10 they win, to the right they lose. Exactly this amount is lost or gained by those who sell.']]) }
    },
    esg: {
      before: R`- Free cash flow and its discount rate: [free cash flow valuation](@equity:fcf).`,
      ask: R`A cement works earns **40 a year** and is valued at **500**, that is 40 divided by 8%. It emits **0.5 million tonnes** of CO₂ a year. A tonne costs it **20**, and this is contained in the 40. In five years the price could be **80**. **What is the works worth then? And is this a moral or a financial question?**`,
      like: R`**The house on the cliff.** It is beautiful, it is well built, and the rent comes in on time. In the papers there is nothing unusual. Only the sea takes away one metre a year, and there are five left. Is it immoral to talk about it? Is it "political"? It is above all *a question of the price*.

> Material is whatever will one day be in the figures and is not yet there.

<viz coCliff>`,
      steps: R`### Step 1. Turn it into numbers
%% A higher price for CO₂
0.5\cdot(80-20)=30 || Additional costs a year, in millions, if nothing can be passed on.
40-30=10 || What is left of the 40.
%%
%% Value today
\frac{40}{1.08}+\dots+\frac{40}{1.08^5}=160 || Five more good years.
\frac{10}{0.08}\cdot\frac{1}{1.08^5}=85 || And afterwards 10 a year.
160+85=245 || Instead of 500. **Half.**
%%
No rule of accounting has been broken, and in the annual report there is nothing. This is what the analysis of such topics is for: **what is not yet in the figures but will be.**

### Step 2. Do not stop there
Can the works pass on the costs? If all competitors have to pay, perhaps 60%. Then only 12 a year are missing instead of 30. Can it change its technology? Then an investment has to be compared: [NPV](@corp:capex). And how likely is 80 at all?
| Scenario | Probability | Value |
|---|---|---|
| Price stays at 20 | 30% | 500 |
| 80, of which 60% passed on | 50% | 398 |
| 80, nothing passed on | 20% | 245 |
| **Expected** | | **398** |

%% The middle case
160+\frac{28}{0.08}\cdot\frac{1}{1.08^5}=160+238=398 || 12 fewer a year from year six on.
%%

<viz coEsg>

### Step 3. Three meanings that are always confused
| Meaning | Question | Whose task? |
|---|---|---|
| **Financial materiality** | does it change the value of the company? | every analyst's |
| **Impact** | does the company change the world? | politics, ethics, special funds |
| **Preference** | I do not want to own this | every client's own decision |

All three are legitimate. But whoever mixes them argues at cross purposes. The calculation above belongs to the first line and also interests somebody who does not care about the climate.

### Step 4. What matters depends on the industry
For a bank its own electricity is irrelevant; *to whom it lends* is not. For a mine: water, accidents, neighbours. For a software firm: data protection and keeping its people. A list of a hundred indicators for everyone gives an average of trivialities. Two or three questions that decide about *this* company are worth more.

### Step 5. Two kinds of climate risk
**Physical**: flood, heat, drought. **Transition**: prices, bans, new technology, different customers. They are connected: the less transition, the more physical damage. A power station that still works but that nobody needs any more is called a **stranded asset**.

### Step 6. Where does it go in the valuation?
Into sales, costs, investment, lifetime of assets, or into the discount rate? Best into the *cash flows*, since there one has to say what one means. An increase of the rate by "1% for ESG" conceals everything.

### Step 7. Does it bring higher returns?
Studies contradict one another, partly because everyone measures something different. Ratings from different agencies agree much less with each other than credit ratings do. In theory: if many people avoid something, it becomes cheaper and brings *more* afterwards. Whoever excludes should do so because they do not want to own it, not because of a promise of returns.`,
      map: R`| On the cliff | ESG analysis | Our number |
|---|---|---|
| The rent is still coming in | profit today | 40 |
| Metres until the edge | years until the rule | 5 |
| What the house is worth if you know | value in the scenario | 245 |
| Perhaps a sea wall will be built | costs are passed on | 398 |

**Three people in front of the house.** The *buyer* asks: "How long will it stand?" (material). The *neighbour* asks: "Does your terrace damage the cliff?" (impact). The *third* says: "I would not live there, even as a gift" (preference). They argue for hours, because each believes that they are talking about the same thing.

> Where the picture stops being true: one can measure the sea. How high a CO₂ price will be is decided by governments that change.`,
      check: R`?? A food company uses a lot of water in a region with falling groundwater. For a financial analyst this is …
- a purely ethical question
+ a possible interruption of production, thus part of the valuation
- irrelevant as long as it is legal
= Licences can be withdrawn and wells can run dry. Both can be expressed in cash flows.
??
?? A fund excludes tobacco. Tobacco shares then bring 2% more a year than the market. Has the fund made a mistake?
- Yes
+ Not necessarily: its clients did not want to own them and accept the price for this
= A preference may cost something. It should only have been said beforehand.
??
?? Two agencies rate the same company "very good" and "poor". What do you do?
- Take the average
+ Look at what each measures, and form your own opinion on the two or three material points
= One measures intentions, another results. The average has no meaning.
??`,
      traps: R`What is not in the balance sheet has no value :: Often it is a value or a cost with a delay.
Ownership questions are only a formality :: Unequal votes and family control belong to the most material topics of all. See [governance](@corp:governance).
A high score is protection :: Companies with excellent ratings have caused scandals too. A score mainly measures what is reported.`,
      try: R`A coal power station earns 25 a year and could run for 20 more years. A law closes it in eight years. Rate 7%. (a) Value without the law? (b) With it?
++ Solution
1. $25\cdot10.594=264.9$.
2. $25\cdot5.971=149.3$. 44% less, although today nothing has changed.
++`,
      sum: R`1. Such topics concern what is not yet in the figures but will be.
2. Turn them into cash flows and scenarios instead of a general surcharge.
3. Separate financial materiality, impact on the world, and personal preference.
4. For each industry only a few questions are really decisive.
5. Physical and transition risks are connected, and assets can lose their use before they stop working.`,
      viz: { coCliff: root => (() => { const V = v => 159.7 + (40 - .5 * (v.p - 20) * (1 - v.s / 100)) / .08 / 1.08 ** 5; Z.bars(root, { title: 'What is the cement works worth?', note: 'Today it earns 40 and is valued at 500. The new CO₂ price applies from year six.', max: 520, sliders: [['p', 'Price of a tonne in five years', 0, 120, 5, 80, f(0)], ['s', 'Passed on to customers', 0, 100, 5, 0, v => f(0)(v) + '%']],
        rows: v => [['Valued at today', 500, '500', C.soft], ['Worth in this future', Math.max(0, V(v)), f(0)(Math.max(0, V(v))), C.hot]],
        out: v => `<span>Earnings from year six: <b>${f(0)(40 - .5 * (v.p - 20) * (1 - v.s / 100))}</b> instead of 40. ${v.s > 50 ? 'Much depends on whether the competitors have to pay as well.' : ''}</span>` }); })(), coEsg: root => G(root, 'What is the cement works worth?', 'Value for different CO₂ prices from year six on', { x: [20, 120, 'Price per tonne of CO₂'], y: [0, 550, 'Value'], vline: 80 }, [
        ['Nothing passed on', c => 159.7 + Math.max(0, 40 - .5 * (c - 20)) / .08 * .68058, 'Hard competition', 'From a price of 100 the works earns nothing any more. What remains are the first five years.'],
        ['60% passed on', c => 159.7 + Math.max(0, 40 - .2 * (c - 20)) / .08 * .68058, 'If all have to pay', 'Customers bear more than half. The value falls much more slowly.'],
        ['100% passed on', () => 500, 'Full pricing power', 'Only the customers pay. Pricing power is thus the most important climate question for this company.']]) }
    },
    restructuring: {
      before: R`- Net present value: [investment decisions](@corp:capex).`,
      ask: R`**A** is worth **500**, **B** **200**. Together, says the board of A, they would save so much that there would be **60** more. A offers **260 in cash** for B. On the television: "A great day for both!" **How great is the day for A?** Exactly: **zero**.`,
      like: R`**Two neighbours take down their fence.** Each has a lawnmower, a ladder, a garden house. Together they need one of each: this saves 60. "Then sell me your garden," says A, "I will pay you 260 for what is worth 200." B is happy at once. And A? He has **already paid the entire 60** before he has sold the first lawnmower. All the work is his, and the saving belongs to B.

Set how much is really saved and how much is paid above the value:

<viz coFence>`,
      steps: R`### Step 1. Where do the 60 come from?
Ask for department, amount and year. *Costs*: one head office instead of two, larger purchases. Credible. *Sales*: "we sell our products to their customers." Achieved in fewer than half of all cases. If nobody can say who saves what and when, there are no synergies, only hopes.

### Step 2. Who gets them?
%% Three lines
500+200+60=760 || Value of both together, including the savings.
260-200=60 || **Premium** for the owners of B.
760-260=500 || What is left for the owners of A. Exactly as much as before.
%%
> **The buyer wins only if synergies are higher than the premium.** Everything the seller gets above the market price is a part of the synergies paid in advance, and in cash.

B's owners get their 60 with certainty. A's owners get the *hope* of 60, after a year of chaos. On average over many studies: sellers +25%, buyers about zero.

<viz coDeal>

### Step 3. Why do people do it all the same?
- "We can do it better" (**overconfidence**).
- In an auction the one who overestimates most wins (**winner's curse**).
- The adviser is paid only if it goes through.
- The boss of a larger company earns more.

### Step 4. Pay with shares instead of cash?
A has 50 shares at 10. For B it needs new ones worth 260. If the price of 10 is right, 26 new shares.
%% Who bears the risk now?
\frac{26}{76}\cdot760=260 || If the 60 come true, B's owners get their 260, as with cash.
\frac{26}{76}\cdot700=239 || If they do *not* come, B's owners share the disappointment.
%%
So shares divide the risk. And they send a message: whoever pays with shares may think that they are dear.

### Step 5. A trick with earnings per share
A has a P/E of 20, B of 10. If A pays with its own shares, its earnings per share rise *automatically* (**accretive**), even if nothing is saved. Its expensive shares buy cheap profits. That says nothing about value.

### Step 6. Buying with other people's money: LBO
A fund buys a company for 100: 40 of its own, 60 borrowed. The company earns 12.5 a year. After five years it earns 17, and half of the debt has been repaid *from its own earnings*.
%% Three sources of return
8\cdot17-30=106 || Sold at the same multiple of 8, minus the remaining debts of 30.
\left(\frac{106}{40}\right)^{1/5}-1=21.5\% || Return per year.
%%
Growth, repayment and leverage. If the profits fall instead, the same leverage works downwards. More: [buyouts](@pe:buyout).

### Step 7. Dividing can create value too
A group consists of a calm division and a wild one. Investors do not understand it, the calm one subsidises the wild one, and the boss pays attention to neither. Separate them (**spin-off**), and both get their own management and their own price. Often the parts are worth more than the whole.`,
      map: R`| At the fence | Takeover | Our number |
|---|---|---|
| One lawnmower instead of two | synergies | 60 |
| Paid more than the garden is worth | premium | 60 |
| B's joy, today | gain of the sellers | certain |
| A's joy, later perhaps | gain of the buyers | 760 − 260 − 500 = 0 |
| "We share garden and risk" | payment in shares | 260 or 239 |

**The auction of the jar.** A jar full of coins is auctioned. Everybody estimates how much is in it. On average they estimate correctly. But who wins? *The one who has overestimated most.* Whoever wins an auction should be frightened first.

> Where the picture stops being true: lawnmowers do not have a corporate culture. People who used to be competitors do.`,
      check: R`?? Synergies 80 (present value), premium 100, both in cash. Value for the buyer?
- +80
+ −20
- +180
= The buyer has paid 20 more than there is.
??
?? The buyer's share falls by 6% on the day of the announcement. What does the market say?
+ That the premium is higher than the synergies it believes in
- That the target is bad
= The target can be excellent and nevertheless too expensive.
??
?? Which synergy do you consider the most credible?
- "Cross-selling will raise sales by 15%"
+ "We will close the second data centre in Lyon in March, saving 7 million a year"
- "Two strong cultures inspire one another"
= Place, date and amount. This can be checked.
??`,
      traps: R`If earnings per share rise, the deal is good :: They rise whenever a company with a high P/E pays for one with a low P/E. That is arithmetic.
A larger company is stronger :: Often merely larger. Diversification can be had more cheaply by shareholders themselves.
The work ends with the signature :: It begins there. Most synergies are lost during integration.`,
      try: R`Buyer 800, target 300, synergies 90, price 350 in cash. (a) Premium in per cent? (b) Gain for both? (c) Up to what price does it pay for the buyer?
++ Solution
1. $50/300=16.7\%$.
2. Seller +50, buyer $90-50=+40$.
3. Up to 390.
++`,
      sum: R`1. A takeover creates value only if there are synergies that can be named with place, date and amount.
2. The premium hands a part of them to the seller in advance, and often more than all of them.
3. Payment in shares divides the risk between buyer and seller.
4. Higher earnings per share after a deal are no proof of value.
5. Leverage multiplies the result of a buyout in both directions, and separating parts can create value too.`,
      viz: { coFence: root => Z.bars(root, { title: 'Who gets the savings?', note: 'A is worth 500, B 200.', signed: true, max: 130, sliders: [['s', 'Savings that really come', 0, 120, 5, 60, f(0)], ['p', 'Premium above the value of B', 0, 120, 5, 60, f(0)]],
        rows: v => [['Together', v.s, sg(0)(v.s), C.soft], ['Owners of B, for certain', v.p, sg(0)(v.p), C.ok], ['Owners of A, perhaps', v.s - v.p, sg(0)(v.s - v.p), v.s < v.p ? C.bad : C.water]],
        out: v => `<span>${v.s === v.p ? 'A has worked for a year for nothing.' : v.s < v.p ? 'A has paid for savings that do not exist.' : 'A keeps something. This happens if one can also say no.'}</span>` }), coDeal: root => W(root, 'Who gets the 60?', 'For different prices of B', [
        ['Price 200', 'Nobody sells at this price.', 'Price 200: gain of A / of B', '60 / 0', 0],
        ['Price 230', 'A fair division.', 'Price 230: gain of A / of B', '30 / 30', 50],
        ['Price 260', 'The offer. The usual premium of 30%.', 'Price 260: gain of A / of B', '0 / 60', 100],
        ['Price 290', 'A competitor joined in, and nobody wanted to lose.', 'Price 290: gain of A / of B', '−30 / 90', 100],
        ['And if the 60 do not come', 'At 260, half of the synergies are not realised.', 'Price 260, synergies of 30: A / B', '−30 / 60', 100]]) }
    },
  });
})();
