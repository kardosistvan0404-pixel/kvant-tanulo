/* Vezetett leckék az etika, a szabályozás és a fenntartható befektetés köré (mezők leírása: js/theory.js eleje). */
(() => {
  const R = String.raw, W = (...a) => KT.tools.walk(...a), G = (...a) => KT.tools.curves(...a);
  const Z = KT.scenes, C = Z.C, f = Z.f, sg = Z.sg; // mozgatható hasonlatok (js/scenes.js)
  KT.lessons('ethics', {
    trust: {
      before: R`- Nothing. This is a starting point.`,
      ask: R`An adviser sells a **68-year-old** widow a product for 90,000 with **8% commission**. The commission is stated, correctly, on page 41. She signed. **Everything is legal. Is it right? And why would you, a decent person, perhaps have done the same in the adviser's place?**`,
      like: R`**The butcher's thumb.** While weighing, the butcher lays his thumb lightly on the scales. 50 grams. The customer does not see it. The *law* only says that the scales must be calibrated, and they are. "I'm not doing anything forbidden." Correct. And yet everybody knows exactly what that is. **The question "may I?" is about the scales. The question "should I?" is about the thumb.**

What does a small thumb do in the course of the years?

<viz trThumb>`,
      steps: R`### Step 1. Why does finance of all things need trust?
%% What does she pay?
90{,}000\cdot8\%=7{,}200 || On the first day. She will not notice until years later, if at all.
%%
With bread you taste whether it is good. Here **one side knows more, and the truth comes late**. If trust is lost, people keep their money under the mattress and companies receive none. Ethics is therefore not decoration but infrastructure, like electricity.

### Step 2. Two questions, not one
**May I?** and **should I?**
| | Right | Wrong |
|---|---|---|
| **Legal** | most things | *our case* |
| **Illegal** | in rare cases: breaking secrecy to uncover a fraud | fraud |

The law always comes *after* the event: it forbids what has already done damage. It is a minimum, not an aim.

### Step 3. Three ways of thinking, one case
- **Consequences**: she loses 7,200, he earns 7,200, and trust falls. *Rather not.*
- **Duty**: could I want *everyone* to advise in this way? *No.*
- **Character**: would a person I admire do this? *No.*
Usually the three agree. If they do not, it is worth thinking for longer.

### Step 4. How does a decent person get into this?
Not in one leap. In steps.
1. "In exceptional cases I recommend it." 2. The boss praises him. 3. Everyone in the team does it. 4. "Page 41 does say so." 5. The end of the quarter is approaching.
**No single step is large.** Each looks reasonable compared with the previous one.

<viz etSteps>

### Step 5. What pushes us?
Authority ("the boss wants it") · the group ("all of them do it") · haste · money · distance (the victim is a number) · small steps. And the most dangerous: nearly everyone considers themselves **more honest than average**. Whoever believes they are immune does not look.

### Step 6. A framework, for when something feels wrong
1. **See**: facts, those affected, my duties, conflicts. 2. **Consider**: what is influencing me? What alternatives are there? *Whom outside can I ask?* 3. **Decide and act.** 4. **Look back**: what would I do differently?
Use it slowly and in writing. Courage in the decisive moment often fails us. *Preparation* does not.

### Step 7. Three quick tests
- Would I be happy to explain this to my **mother**?
- Would I be happy to read it in the **newspaper**?
- Would I be happy if somebody did it to **me**?
In our case: three times no. What would have been right? Tell her in one sentence, *before* anything else: "I earn 7,200 from this. There is a similar product from which I earn 900."`,
      map: R`| At the butcher's | Finance | Our number |
|---|---|---|
| Thumb | commission | $90{,}000\cdot8\%=7{,}200$ |
| Calibrated scales | law kept | page 41 |
| Customer does not see it | one side knows more | |
| "What if everybody did that?" | duty | then nobody buys meat |
| "Would I tell my daughter?" | character | |
| Shop next door with a glass counter | trust as an advantage | |

**The slippery slope in the kitchen.** Nobody decides one morning to become a thumb butcher. On Monday the meat was a little fatty, "that evens out". On Tuesday the rent was due. *Good people in a bad system* become a little worse every day, and always find a reason. That is why it is worth looking at who gets which bonus for what.

> Where the picture stops being true: after three meals the customer notices that something is missing. Mrs K notices nothing for eight years, and then thinks that it was the market.`,
      check: R`?? Something is legal and customary in the industry. Is it therefore ethically right?
- Yes
+ Not necessarily
= Both only say that others have thought of it before.
??
?? What protects best against your own mistakes?
- A good character
+ Preparation: rules, somebody to ask, time
= Situations are stronger than most characters.
??
?? You notice: "I hope nobody asks about it." What is this?
+ The answer
- Normal nervousness
= Whatever must not be said aloud should not be done.
??`,
      traps: R`Bad people cause scandals :: Mostly ordinary people in bad situations.
Disclosure makes everything right :: On page 41 it informs nobody.
Ethics costs profit :: This quarter, yes. A lost reputation costs all the others.`,
      try: R`Friday, 5 p.m. A colleague asks you to change the date on a form so that the client gets the old price. "It harms nobody." Work through the framework in four sentences.
++ Solution
See: a false document; the counterparty pays the difference. Influences: friendship, haste, "nobody is harmed". Alternative: apply openly for the old price with a reason. Decision: no, and ring compliance; look back on Monday at why it was possible at all.
++`,
      sum: R`1. Finance depends on trust because clients can judge quality only late or not at all.
2. The law is a minimum, so always ask two questions: may I, and should I?
3. Consequences, duty and character are three views of the same case.
4. Ordinary people do wrong in small steps, under pressure from authority, group, haste and money.
5. A written framework and simple tests help more than courage in the decisive moment.`,
      viz: { trThumb: root => Z.bars(root, { title: 'A thumb of eight per cent', note: 'Mrs K invests 90,000 at 5% a year. Thousands.', max: 260, sliders: [['c', 'Commission on the first day', 0, 12, .5, 8, v => f(1)(v) + '%'], ['y', 'Years', 0, 20, 1, 10, f(0)], ['a', 'And every year', 0, 3, .1, 0, v => f(1)(v) + '%']],
        rows: v => { const g = 90 * 1.05 ** v.y, n = 90 * (1 - v.c / 100) * (1.05 - v.a / 100) ** v.y; return [['Without a thumb', g, f(1)(g), C.ok], ['With one', n, f(1)(n), C.hot], ['Weight of the thumb', g - n, f(1)(g - n), C.bad]]; },
        out: v => `<span>On the first day ${f(1)(.9 * v.c)} thousand. She will notice when? ${v.a ? 'A small amount every year weighs more in the end than a large one at the beginning.' : 'Page 41.'}</span>` }), etSteps: root => W(root, 'Five small steps', 'How far from the starting point?', [
        ['"In exceptional cases"', 'A wealthy client, who really understands it.', 'Step 1', 'harmless', 8],
        ['Praise', 'The boss mentions you at the meeting.', 'Step 2', 'pleasant', 22],
        ['Everybody does it', 'Whoever does not is the strange one.', 'Step 3', 'usual', 42],
        ['Page 41', 'You no longer point it out. It is in writing, after all.', 'Step 4', 'convenient', 68],
        ['End of the quarter', 'Mrs K, 68, widow. On the first day you would have been horrified.', 'Step 5', 'wrong', 100]]) }
    },
    code: {
      before: R`- Why ethics: [trust](@ethics:trust).`,
      ask: R`You live in country A (no rules on gifts), work in country B (gifts up to **200** allowed), and are a CFA charterholder. A company you analyse offers you a weekend trip worth **180**. **Permitted by both countries. May you go?**`,
      like: R`**Three speed limits on one road.** Your car can do 200. The state says: 100. Your grandmother in the back seat says: 80. And it is foggy. How fast do you drive? You do not look for the kindest rule. **You look at all of them and take the strictest.** So there is no road in the world on which nothing applies: if the state has set up no sign, grandmother is still sitting in the back.

<viz coRoad>`,
      steps: R`### Step 1. Three rules, one answer
| | Trip worth 180? |
|---|---|
| Country A | allowed |
| Country B | allowed, below 200 |
| **Standards** | **not allowed**: could influence your judgement |

> The **strictest** rule always applies.

And the other way round: if country B demanded *more* than the Standards, B's law would apply. So there is no place in the world where nothing applies.

<viz etStrict>

### Step 2. Two storeys
The **Code**: six sentences about character (integrity, clients first, care, independent judgement, support markets, remain competent). The **Standards**: 23 concrete duties in seven groups. Why both? "Be honest!" helps nobody on Monday morning. And a rule book without a spirit becomes a list of loopholes. *If in doubt, the Code says how the letter of the Standards is to be read.*

### Step 3. Seven circles around one person
| | Protects | In one question |
|---|---|---|
| I Professionalism | everyone | Do I respect law, independence, truth, my limits? |
| II Markets | other investors | Do I know something they may not? Am I pretending? |
| III Clients | clients | Would I treat my mother's money like this? |
| IV Employer | the firm | Do I harm those who pay me? |
| V Work | readers | Do I know what I am talking about? |
| VI Conflicts | everyone | What influences me, and do they *know*? |
| VII Title | the profession | Do I deserve it? |

### Step 4. If two circles collide
> Law and market → clients → employer → oneself.
The boss wants you to recommend the bad fund: client before employer. A client wants to trade on inside information: market before client. With this one line you can solve many cases.

### Step 5. How to read a case
1. Is the person a member or candidate at all? 2. What did they **do** (not think)? 3. Which duty, to whom? 4. Was it disclosed, permitted, documented? 5. What would have been right?
And beware: *the sympathetic person* in the case is often the one who has violated the rule. "Recommended procedures" are recommendations: whoever omits them has not yet violated anything.

### Step 6. And if somebody does violate it?
Report (anybody can; members themselves, every year) → examination → nothing, a warning, or a sanction, up to **loss of the title**. No fine, no prison. Whoever does not cooperate can be suspended for that alone.
*The only thing taken away is a reputation.* That it works all the same shows how much one is worth.

### Step 7. What is new?
Since January 2024: a duty of **competence** (I(E)); conflicts must be **avoided or disclosed** (not merely disclosed); clearer rules on costs and referral fees; more responsibility for superiors.`,
      map: R`| On the road | Code and Standards | In the case |
|---|---|---|
| Car can do 200 | country A | no rule |
| Sign: 100 | country B | up to 200 |
| Grandmother: 80 | Standards | could influence judgement: no |
| The strictest applies | the rule | the trip is declined |
| "Drive so that everyone arrives" | the Code | six sentences |
| 23 signs along the road | the Standards | concrete duties |

**The recipe and the reason.** "Fry for three minutes on each side" is a standard. "So that it is done inside and nobody falls ill" is the code. Whoever knows only the first fries a five-centimetre steak for three minutes and says: "I kept to it."

> Where the picture stops being true: speed can be measured. Whether a trip influences you cannot, and you yourself are the last to notice. That is why the limit lies so low.`,
      check: R`?? Local law requires records to be kept for ten years, the Standards recommend seven. What applies?
+ Ten
- Seven
= The stricter rule.
??
?? A client demands something that harms the market. Whom do you follow?
- The client
+ The market
= The order: market, client, employer, oneself.
??
?? A firm lacks a recommended procedure. Has it violated a Standard?
+ Not by this alone
- Yes
= Only the duties are binding.
??`,
      traps: R`What is legal is allowed :: The Standards may be stricter.
Clients come first, always :: After law and market.
Only the title-holder's intentions count :: Actions count. Not knowing is an excuse only if one could not have known.`,
      try: R`A member works in a country where trading on inside information is not forbidden. A friend tells her about a merger. (a) May she buy? (b) Which group? (c) What does she do?
++ Solution
1. No: the Standards are stricter.
2. II: markets.
3. Not trade, not pass it on except to compliance, encourage publication.
++`,
      sum: R`1. The strictest of local law, place of work and Standards applies.
2. The Code describes the spirit, the Standards 23 duties in seven groups.
3. When duties collide the order is law and market, clients, employer, oneself.
4. In cases look at actions, duties and disclosure, not at who is sympathetic.
5. Sanctions affect only reputation and title, and that is enough.`,
      viz: { coRoad: root => Z.bars(root, { title: 'What may the gift be worth?', note: 'Limits in euros. A gift that could influence judgement is never allowed: here the Standards are shown as the amount up to which it certainly does not.', max: 520, sliders: [['a', 'Country in which you live', 0, 500, 10, 500, v => v >= 500 ? 'no limit' : f(0)(v)], ['b', 'Country in which you work', 0, 500, 10, 200, v => v >= 500 ? 'no limit' : f(0)(v)], ['c', 'Standards: a token', 0, 200, 10, 50, f(0)], ['g', 'The offer', 0, 500, 10, 180, f(0)]],
        rows: v => { const m = Math.min(v.a, v.b, v.c); return [['Where you live', v.a, v.a >= 500 ? 'none' : f(0)(v.a), C.soft], ['Where you work', v.b, v.b >= 500 ? 'none' : f(0)(v.b), C.soft], ['Standards', v.c, f(0)(v.c), C.water], ['The trip', v.g, f(0)(v.g), v.g > m ? C.bad : C.ok]]; },
        out: v => { const m = Math.min(v.a, v.b, v.c); return `<span>The strictest: <b>${f(0)(m)}</b>, set by ${m === v.c ? 'the Standards' : m === v.b ? 'the country in which you work' : 'the country in which you live'}. ${v.g > m ? '<b>Declined, with thanks.</b>' : 'Allowed.'}</span>`; } }), etStrict: root => W(root, 'How much may the gift be worth?', 'From the issuer, in euros', [
        ['Country A', 'No rule. A holiday home would be possible.', 'Country A', 'unlimited', 100],
        ['Country B', 'The trip for 180 is just within the limit.', 'Country B', '200', 45],
        ['The Standards', 'Nothing that could influence your judgement. A pen, a normal lunch.', 'Standards', 'a token', 6],
        ['What applies?', 'The shortest bar. Wherever you are.', 'For you', 'a token', 6]]) }
    },
    s1: {
      before: R`- The seven groups: [Code and Standards](@ethics:code).`,
      ask: R`A brochure says: "**One of our accounts gained 14% last year.**" True. "**Past performance is no guarantee.**" True. The 40 accounts together gained **6%**. **Every sentence is true. Why is it a lie all the same? And how does a flight influence your judgement without your noticing?**`,
      like: R`**The holiday photo.** In the brochure: a white beach, one palm tree, blue sea. The photo is genuine. Not one pixel has been altered. What the photographer did not say: *behind him* is a power station. **Every sentence true, the picture false.** What counts is not what was photographed but what somebody believes who sees the photo.

Move the camera:

<viz s1Photo>`,
      steps: R`### Step 1. I(C) Misrepresentation: the false picture
Not the sentence counts but **the impression a reasonable reader receives**. He now believes: here one earns 14%.
Also misrepresentation: omitting what matters · somebody else's chart without a source (**plagiarism**, also from colleagues or a machine) · an external model presented as one's own · "guaranteed" for something that nobody can guarantee.
Correct: "All 40 accounts together: 6%. Best 14%, worst −3%."

<viz etPicture>

### Step 2. I(B) Independence: kindness works
Nobody hands over envelopes of money. It is the flight in the company aircraft, "since there is no other connection". The opera. The boss who mentions that the company is an important client. Studies: even small gifts change our judgement, *and we do not notice it*. Everybody considers only the others susceptible.
| From whom? | What is allowed? |
|---|---|
| **Issuer**, broker | a token, a normal meal. Pay for travel yourself |
| **Client** | allowed, but tell the employer. If it is a reward for *future* results: consent beforehand |

The question to ask: *could an outsider think that it influences me?*
Exception: a mine in the desert to which there really is no scheduled flight. Modest accommodation: allowed. Two days of golf afterwards: no.

### Step 3. I(A) Knowledge of the law: do not take part
You discover that a prospectus conceals a lawsuit. Boss: "The lawyers know."
1. Ask, in writing. 2. If the answer is evasive: remove your name, ask for another task. 3. If that is not enough: leave.
**Staying silent and carrying on means taking part.** Reporting to the authorities is compulsory only where the law says so.

### Step 4. I(D) Misconduct: how private is private?
| | Affected? |
|---|---|
| Parking ticket | no |
| Arrest at a peaceful demonstration | no |
| Fraud with one's own tax return | **yes** |
| Drunk at lunch, then trading | **yes** |

The criterion: *does it cast doubt on honesty or ability?*

### Step 5. I(E) Competence: know your limits
On Monday a bond manager takes over a crypto portfolio. She says so, learns, calls in somebody who knows about it: allowed. She tells clients that she has experience: not allowed, and I(C) as well.
A mistake is no violation. Not knowing the basics is.

### Step 6. The common thread
Law, independence, truth, conduct, competence. All five answer *one* question of the public: **can I rely on what this person says?**

### Step 7. A paid report
A small company pays you to write about it. Forbidden? No. Allowed, if: **fixed fee**, agreed beforehand, *independent of the verdict*, and on the first page. Forbidden: a bonus if the price rises.`,
      map: R`| Photo | Brochure | Our number |
|---|---|---|
| Palm tree | best account | 14% |
| Power station behind the camera | all 40 accounts | 6% |
| "Not altered" | "every sentence is true" | does not help |
| Somebody else's photo without a name | plagiarism | |
| Photo from last summer | old figures without a date | |

**The magnet next to the compass.** You are a good hiker with a good compass. In your rucksack somebody has put a small magnet, as a present. The compass does not say "I am being influenced". It simply points *somewhere else*, just as calmly as before. Gifts work like this. That is why one does not test one's own steadfastness but leaves the magnet at home.

> Where the picture stops being true: after a day in the wrong direction you are standing in front of a lake and notice it. With judgements there is often no lake.`,
      check: R`?? You use a chart from a colleague in your firm without mentioning it. What is wrong?
- Nothing at all is ever wrong
+ You must not claim to have done the original work yourself
= The firm owns it and may use it. The authorship must not be faked.
??
?? A client gives you theatre tickets for last year's results. What do you do?
+ Tell the employer
- Refuse in any case
= Reward for the past, from a client: allowed with disclosure.
??
?? "This government-insured deposit guarantees 2%." Allowed?
+ Yes, that is true
- No, guarantees are forbidden
= Forbidden is guaranteeing what is not guaranteed.
??`,
      traps: R`I cannot be influenced :: That is exactly what everybody says who has been influenced.
If each sentence is true, it is not a lie :: The picture counts.
Saying nothing is neutral :: Whoever knows and carries on is taking part.`,
      try: R`An analyst flies to a factory visit in the company's jet, although there is a scheduled flight, stays in a normal hotel at his own expense, and writes a "buy" which he honestly believes in. Violation?
++ Solution
Yes, I(B): the flight was not necessary. That his opinion is honest does not matter: an outsider may doubt it. Right: scheduled flight, paid for by the employer.
++`,
      sum: R`1. Standard I asks whether the public can rely on a professional.
2. A false impression is a misrepresentation even if every single sentence is true.
3. Influence comes kindly and unnoticed, so the outsider's view is the yardstick.
4. Whoever knows of a violation and carries on is taking part, so withdraw step by step.
5. Private conduct counts when it casts doubt on honesty or ability, and competence is a duty of its own.`,
      viz: { s1Photo: root => (() => { const r = KTPlot.rng(8), P = Array.from({ length: 40 }, (_, i) => KTPlot.normInv((i + .5) / 40)).map(z => 6 + 3.6 * z).map(z => Math.max(-3, Math.min(14, z))); P[39] = 14; P[0] = -3; Z.base(root, { title: 'What does the brochure show?', note: 'Forty accounts, one bar each. Bright ones are in the picture.', sliders: [['n', 'Accounts in the picture', 1, 40, 1, 1, f(0)]], buttons: [['Step back', (s, show, go) => go({ n: 40 }, 1600)]],
        draw(v, W) { const S = [...P].sort((a, b) => b - a), n = Math.round(v.n), h = 210, bw = (W - 24) / 40, y = z => 24 + 130 * (14 - z) / 17, all = S.reduce((a, b) => a + b, 0) / 40, m = S.slice(0, n).reduce((a, b) => a + b, 0) / n; let q = ''; S.forEach((z, i) => { const a = Math.min(y(z), y(0)), b = Math.max(y(z), y(0)); q += Z.B(12 + i * bw + 1, a, Math.max(2, bw - 2), Math.max(1.5, b - a), i < n ? C.hot : C.soft, i < n ? .95 : .28, 1); });
          q += Z.L(12, y(0), W - 12, y(0), C.soft, 1.5) + Z.L(12, y(all), W - 12, y(all), C.water, 1.5, '6 5') + Z.T(W - 12, y(all) - 7, 'all together', { a: 'end', c: C.water, s: 12 });
          return { svg: q + Z.T(W / 2, 202, 'the forty accounts, best first', { c: C.soft, s: 12 }), h, out: `<span>The reader believes: <b>${f(0)(m)}%</b>. All accounts together: ${f(0)(all)}%. ${n < 40 ? 'Nothing here is invented. It is a misrepresentation nevertheless.' : '<b>Now the picture is true.</b> "All 40: 6%. Best 14, worst −3."'}</span>` }; } }); })(), etPicture: root => W(root, 'Three true sentences about the same year', 'Return, %', [
        ['The brochure', '"One of our accounts gained 14%." True.', 'Best account', '14', 100],
        ['The other end', 'Not mentioned. That is what makes it a lie.', 'Worst account', '−3', 21],
        ['The honest figure', 'All 40, including those that have been closed.', 'All together', '6', 43],
        ['And after costs', 'What has reached the clients.', 'All, net', '4.8', 34]]) }
    },
    s2: {
      before: R`- The seven groups: [Code and Standards](@ethics:code).`,
      ask: R`Anna counts lorries at the factory gate for three weeks, talks to forty dealers, reads customs data, and discovers that sales are **12% too low**. She sells and gains a fortune. Ben hears **the same thing** from the finance director's brother-in-law. He sells too. **Anna is a hero, Ben goes to prison. The information is the same. What is the difference?**`,
      like: R`**The detective and the keyhole.** Two people know that the neighbour is moving out. One has noticed that the curtains are gone, that boxes have been standing in front of the door, and that the milk is no longer delivered. The other has read the letter from the landlord *that was not addressed to them*. **Both know the same thing. One has looked, the other has opened somebody else's post.** Good detectives are celebrated.

How large may each single piece be?

<viz s2Puz>`,
      steps: R`### Step 1. The card game
If somebody can see your cards, you will play once and never again. The capital market is the largest card game in the world. Whoever lets it be known that insiders are playing along drives everyone else away: market makers widen their spreads, *and everybody pays*.

### Step 2. When is information forbidden? Two conditions together
- **Material**: would a sensible investor want to know it before deciding? Would the price move?
- **Non-public**: has it not yet reached the market in general? (A call with twenty analysts is *not* public.)
Both yes → do not trade, do not get others to trade. **No matter how you came by it**: in the lift, from your brother-in-law, by a misdirected email.

### Step 3. Why may Anna?
| Anna's pieces | Public? | Material? |
|---|---|---|
| Lorries at the gate | yes | |
| Customs data | yes | |
| "Business is a bit quiet" (a dealer) | no | **no**, one of forty |
| **Her conclusion** | no | **yes!** |

Every single piece is allowed. The picture is *her own work*: **mosaic theory**. The line runs between **thinking** (allowed) and **being told** (not).

<viz etMosaic>

### Step 4. The poisoned stone
Two days before she is finished, a manager tells Anna in the canteen: "It is a weak quarter, you know." *Material and non-public.* Now the mosaic is contaminated. Even if she knew everything already! Safe path: compliance, and proof that the analysis was complete **before** the remark.
That is why analysts keep dated notes.

### Step 5. You have heard something. What now?
1. Do not trade. 2. Tell nobody, except compliance. 3. Encourage the company to publish. The firm puts the share on a restricted list. (If this list is visible to everybody, it is itself a piece of information.) In banks an **information barrier** separates those who advise companies from those who trade.

### Step 6. II(B) Manipulation: lying with prices
| | How? |
|---|---|
| With words | spread rumours, talk up and sell (**pump and dump**) |
| With orders | sell to oneself; large orders one does not mean (**spoofing**); buying in the last minute of the day |

%% Spoofing in figures
\text{orders to buy: }100\to10{,}000 || Suddenly everyone sees demand. The price rises from 50.00 to 50.20.
\text{sells }20{,}000\cdot0.20=4{,}000 || And cancels the 9,900 that were never meant.
%%

### Step 7. Intention decides
A pension fund sells 5 million shares and the price falls by 4%. Manipulation? **No.** It really wanted to sell. The same order given *in order to* make others believe something: yes.
And if an exchange pays members for volume in a new product: disclosed in advance: allowed. Kept secret: manipulation, for the volume pretends that there is interest.`,
      map: R`| With the neighbour | Standard II(A) | In the case |
|---|---|---|
| Curtains, boxes, milk | public pieces | lorries, customs data |
| "He sounded tired on the stairs" | non-public but immaterial | one dealer of forty |
| Putting them together | mosaic theory | sales 12% too low |
| Letter not addressed to you | material **and** non-public | brother-in-law |
| It was lying open in the stairwell | how you came by it does not matter | do not trade |

**The card game with a mirror.** Someone is sitting with their back to a mirror, and you can see their cards. You have not hung it up. You may win *this* evening. But soon no one plays with you any more, nor with anybody else in this café. The market pays for every mirror by everyone placing smaller bets.

> Where the picture stops being true: whether curtains are "material" everyone knows. Where exactly a piece of information becomes material is something lawyers argue about for years. If you are asking yourself the question, the answer is usually yes.`,
      check: R`?? A taxi driver tells you what he overheard two directors say about a takeover. May you buy?
- Yes, I had no duty to anybody
+ No: material and non-public
= By the Standards the path does not matter.
??
?? You bought satellite images of car parks which anyone can buy. Allowed?
+ Yes
- No, the others do not have them
= Available to everybody who pays. Work and expense are not forbidden.
??
?? An expert from a paid network tells you his employer's order figures. What is this?
- Research
+ A breach of duty: do not use, report
= Paid or not does not matter.
??`,
      traps: R`I did not trade, I only told my brother :: Passing it on is just as forbidden.
It was a mistake by the company, so it is public :: A misdirected email reaches you, not the market.
Whoever moves the price manipulates :: Whoever *pretends* does.`,
      try: R`Carl infers from a banker's sudden silence about company X that a takeover is being prepared, and buys. Allowed?
++ Solution
No. The silence came from an insider and conveys something material and non-public. It is not a public piece of the mosaic. Inform compliance.
++`,
      sum: R`1. Markets work only if investors believe that nobody can see hidden cards.
2. Information that is both material and non-public must not be used or passed on, however it was obtained.
3. Conclusions from public and immaterial pieces are allowed, even if the conclusion is very valuable.
4. One material non-public remark contaminates the mosaic, so notes should be dated.
5. Manipulation is intention to deceive by words or orders, not merely a large effect on the price.`,
      viz: { s2Puz: root => (() => { Z.base(root, { title: 'The mosaic', note: 'Each tile is a piece of information. Public ones may be large. A non-public one only if it would not matter on its own.', sliders: [['p', 'Public tiles', 0, 20, 1, 16, f(0)], ['s', 'Small non-public tiles', 0, 16, 1, 8, f(0)], ['b', 'Tile from the finance director\'s family', 0, 1, 1, 0, v => v > .5 ? 'yes' : 'no']],
        draw(v, W) { const per = 12, d = Math.min(38, (W - 24) / per), x0 = (W - per * d) / 2, N = [Math.round(v.p), Math.round(v.s), v.b > .5 ? 1 : 0]; let i = 0, q = ''; const put = (c, o) => { const x = x0 + (i % per) * d, y = 8 + Math.floor(i / per) * d; q += Z.B(x + 2, y + 2, d - 4, d - 4, c, o, 4); i++; };
          for (let k = 0; k < N[0]; k++) put(C.water, .8); for (let k = 0; k < N[1]; k++) put(C.ok, .8); if (N[2]) put(C.bad, 1); for (; i < 36;) put(C.card, .7);
          const y = 8 + 3 * d + 20, L = [['public: lorries, customs data', C.water], ['small and non-public: "a bit quiet"', C.ok], ['material and non-public', C.bad]]; L.forEach((l, k) => { q += Z.B(x0 + 2, y - 10 + k * 21, 12, 12, l[1], 1, 3) + Z.T(x0 + 22, y + k * 21, l[0], { a: 'start' }); });
          const c = Math.min(100, 4 * N[0] + 3 * N[1] + (N[2] ? 60 : 0)); return { svg: q, h: y + 56, out: `<span>${N[2] ? '<b>Do not trade.</b> One such tile spoils the whole picture, even if all the others were yours.' : c > 70 ? '<b>Your own picture.</b> You may trade, although nobody else sees it yet. Keep your notes.' : 'Allowed, but one can hardly recognise anything yet.'}</span>` }; } }); })(), etMosaic: root => W(root, 'Two paths to the same knowledge', 'How many pieces?', [
        ['Anna: lorries', 'Public. Anybody could stand there.', 'Anna', '1 piece', 20],
        ['Anna: customs data', 'Public, but tedious.', 'Anna', '2 pieces', 40],
        ['Anna: forty dealers', 'Not public, but each on its own unimportant.', 'Anna', '42 pieces', 75],
        ['Anna: the conclusion', 'Sales −12%. Nobody told her. She worked it out.', 'Anna may', '✓', 100],
        ['Ben: one telephone call', 'One piece, and it is the whole picture.', 'Ben may not', '✗', 100]]) }
    },
    s3: {
      before: R`- The seven groups: [Code and Standards](@ethics:code).
- Diversification: [portfolio theory](@port:mpt) (for step 5).`,
      ask: R`An oversubscribed new issue. Your clients want **60,000** shares, you get **42,000**. The largest client threatens to leave. Another account pays you a **performance fee**. And your sister also has an account with you. **Who gets how many?**`,
      like: R`**The cake at the children's birthday party.** Ten children, seven pieces, all have been promised one. The loudest child is shouting. The rich aunt's child has brought the largest present. And your own child is sitting there as well. There is only one solution without tears that you can explain to *everybody*: **everyone gets seven tenths of a piece.** And you cut it *before* you know which piece has the cherry on it. You yourself eat what is left over.

<viz s3Cake>`,
      steps: R`### Step 1. The answer is boring, and that is good
%% The same for everybody
\frac{42{,}000}{60{,}000}=70\% || Every account receives 70% of its order, at the **same average price**.
%%
The largest: 70%. The performance fee account: 70%. Your sister, if she is a normal paying client: 70% too, *not less*. You yourself: **nothing**, as long as clients have not received everything.
And: distributed *before* you know how the price develops. Whoever decides in the evening always finds a reason.

<viz etAlloc>

### Step 2. III(B) Fair does not mean equal
You may offer better service for more money, if *everyone knows about it* and nobody is harmed. But if you change your recommendation, all should be able to act on it. Not: the largest an hour earlier by telephone.

### Step 3. III(A) Who is your client?
A pension fund hires you. The finance director signs, he takes you out to dinner, and he would like you to vote for his salary increase at the general meeting. **He is not your client.** The *pensioners* are.
- **Votes** have a value and belong to the clients.
- **Soft dollars**: discounts that brokers give for the clients' commissions belong to the clients. Research for their benefit: yes. Your office chair: no.

### Step 4. III(C) Suitable: for whom?
First *ask*: aims, experience, ability to bear losses, in writing, every year. Then the decisive point: not the security but **the whole portfolio** must be suitable.

### Step 5. A risky thing for a cautious client?
%% Portfolio with 8% fluctuation; add 5% of something with 30%, correlation −0.2
\sqrt{(0.95\cdot8)^2+(0.05\cdot30)^2-2\cdot0.2\cdot7.6\cdot1.5}=7.4\% || The whole has become **calmer**.
%%
On its own unsuitable, in the portfolio suitable. And the other way round.

"I want it anyway!" Small part of the assets: talk, have it confirmed, carry it out, document. Large part: change the plan, or a separate account, or part ways.
If you manage a fund according to a mandate ("small companies"), the mandate counts, not the individual investor.

### Step 6. III(D) Performance
Fair, accurate, complete: *all* similar accounts, including those that left. Say whether before or after fees. Mark simulated results as such. The best way is [GIPS](@alts:perf).

### Step 7. III(E) Secrets
Of present, **former** and possible clients. Exceptions: crime, legal obligation, consent. A client mentions an undeclared account: *not* to the police yourself, but to compliance and the lawyers. The law prescribes the path.
> The question behind everything: would I manage my mother's money like this?`,
      map: R`| At the birthday party | Allocation | Our number |
|---|---|---|
| Pieces per child | shares per order | $\frac{42{,}000}{60{,}000}=70\%$ |
| The loudest child | largest client | 70% |
| Rich aunt | account with a performance fee | 70% |
| Your own child | sister as a client | 70%, neither more nor *less* |
| You yourself | own account | 0 |
| Cutting before you know where the cherry is | allocation before the price is known | in writing |

**The bus driver and the one who pays.** The school pays the bus driver. The headteacher takes him out for a meal and would like the bus to stop in front of his house. *The passengers are the children.* Whoever pays, signs and invites is not automatically the one for whom you are driving.

> Where the picture stops being true: a cake is eaten within five minutes. New issues come every month, and an unfairness that nobody notices becomes a habit.`,
      check: R`?? Three clients order 6,000, 3,000 and 1,000. You get 4,000. Distribution?
+ 2,400, 1,200, 400
- 4,000 for the first, for he came first
= 40% each.
??
?? Your sister's account pays normal fees. Should she go without in favour of others?
- Yes, to avoid any appearance
+ No, she is a client
= Fair means not disadvantaged either.
??
?? An unsuitable purchase which the client insists on, 1% of the assets. What do you do?
- Refuse in any case
+ Explain, have it confirmed, carry it out, document
= Small effect on the whole.
??`,
      traps: R`Whoever signs the contract is the client :: Whoever owns the money is.
Safe products are always suitable :: A thirty-year-old with everything in a savings account is badly advised too.
Former clients are no longer protected :: Confidentiality has no expiry date.`,
      try: R`A takeover bid 30% above the market price. You manage the pension plan of the target company; its board asks you to refuse. What counts?
++ Solution
Only the pensioners: is 30% more than the long-term value for them? Record the reasons. The board's wish is not a reason.
++`,
      sum: R`1. The client is whoever owns the money, not whoever signs the contract.
2. Scarce shares are distributed in proportion, at the same price and by a rule laid down beforehand.
3. Different service is allowed if it is disclosed and harms nobody.
4. Suitability is judged for the whole portfolio, and for a mandate by the mandate.
5. Performance must be shown completely, and secrets of former clients remain secret too.`,
      viz: { s3Cake: root => Z.bars(root, { title: 'Who gets how many shares?', note: 'Ordered altogether: 60,000. Thousands.', max: 31, sliders: [['s', 'Received', 6, 60, 1, 42, f(0)], ['f', 'Extra for the loudest one', 0, 9, 1, 0, f(0)]],
        rows: v => { const O = [['The largest, who is threatening', 30], ['Account with a performance fee', 18], ['The nurse', 9], ['Your sister, a normal client', 3]], g = v.s / 60, x = Math.min(v.f, 30 * (1 - g)), rest = (v.s - 30 * g - x) / 30; return O.map((o, i) => { const q = i ? o[1] * rest : 30 * g + x; return [`${o[0]} (${o[1]})`, q, `${f(1)(q)}, ${f(0)(100 * q / o[1])}%`, i ? C.water : v.f ? C.bad : C.water]; }); },
        out: v => { const g = v.s / 60, x = Math.min(v.f, 30 * (1 - g)); return `<span>${x > .05 ? `<b>${f(1)(x)} thousand taken from three others</b> because somebody shouted. Try to explain that to the nurse.` : `Everyone receives <b>${f(0)(100 * g)}%</b> of the order. You yourself: nothing.`}</span>`; } }), etAlloc: root => W(root, '42,000 shares for 60,000 wanted', 'Shares received, thousands', [
        ['The largest client', 'Ordered 30. Threatens to leave.', 'Client A', '21', 100],
        ['The performance fee account', 'Ordered 15. You would earn from it.', 'Client B', '10.5', 50],
        ['A small client', 'Ordered 10. Would never notice.', 'Client C', '7', 33],
        ['Your sister', 'Ordered 5. A normal paying client.', 'Client D', '3.5', 17],
        ['You', 'Would have liked 5 as well.', 'You', '0', 0]]) }
    },
    s45: {
      before: R`- The seven groups: [Code and Standards](@ethics:code).`,
      ask: R`**Friday is your last day.** On Monday you start at a competitor. On your laptop: the client list, and a model *which you wrote yourself, at weekends*. In your head: forty names. In your diary: lunch with your best client, on **Thursday**. **What may you take, and what may you say at lunch?**`,
      like: R`**Moving out of a shared kitchen.** You have cooked there for ten years. You may take with you: that you *can* cook. All the recipes in your head. Your palate. You may not take: the pots, the knives, and *the recipe book*, even if every page is in your handwriting, **because you were paid for writing it**. And at the last meal together you do not say: "By the way, from Monday on it will taste better at my place."

<viz s45Box>`,
      steps: R`### Step 1. The date decides
| | Before the last day | Afterwards |
|---|---|---|
| Rent an office, register a company (in your free time) | ✓ | ✓ |
| "Will you come with me?" to clients or colleagues | **✗** | ✓, unless a contract forbids it |
| Client list, files, presentations | ✗ | **✗** |
| The model you wrote | ✗ belongs to the firm | ✗, but you may *build a new one* |
| Knowledge, experience, names in your head | ✓ | ✓ |

At lunch: talk about the client's portfolio, as always. *Not a word about Monday*, beyond the fact that you are leaving, if the firm agrees. On Monday you may look him up in the telephone book.

<viz etLeave>

### Step 2. Why does the model belong to the firm?
You were paid to think about such things. What you *know* can be taken away from no one. What you have *produced* stays. If you rebuild it, from memory and new sources, it is yours, or rather that of the new firm.

### Step 3. IV(A) Loyalty has a limit
The employer ranks before you, but **after client and market**. If your firm cheats clients, you do not owe it silence. **Whistleblowing**: first the internal route; and the motive must be protection, not revenge or a reward.
A second job in the same field: only with written consent from *both* sides.

### Step 4. IV(B) The holiday home
A client: "If you achieve more than 15%, my villa is yours for two weeks." Nice. But now you have *two* employers. You might favour this account, or take more risk with it. So: **written consent from everyone involved, beforehand.**
The difference from [Standard I](@ethics:s1): a thank-you for the *past* you only have to disclose. A promise for the *future* needs consent.

### Step 5. IV(C) Whoever leads is also liable
Not for every act. But for there being a **system** that prevents and detects violations: rules that people understand, training, checks, consequences.

### Step 6. The question that was not asked
The head of trading notices: a trader has a profit at the end of *every* month. He asks. Answer: "Lucky." He leaves it at that. A year later it turns out that prices were manipulated.
**The head has violated IV(C).** Not because he did not know, but because he had a sign and did not pursue it. What would have been right? Limit activity *at once*, examine thoroughly, supervise more closely. "It won't happen again" is not a measure.

### Step 7. You are offered a team without rules
Do not hope. **Refuse responsibility, in writing, until a reasonable system exists.** It is one of the few places where the Standards say so clearly what is to be done.
And look at the bonuses: whoever pays only for volume must not be surprised at what is being sold.`,
      map: R`| In the kitchen | Standard IV(A) | In the case |
|---|---|---|
| Being able to cook | knowledge, experience | may go |
| Recipe book, in your handwriting | model written for the firm | stays |
| Cooking the dish again from memory | rebuilding with new sources | allowed |
| Pots | client list | stays |
| Farewell dinner | lunch on Thursday | no soliciting |
| New kitchen, new guests | after the last day | allowed, unless a contract forbids it |

**The keys of the flat.** On the day you move out you hand in *all* the keys, including the one that somebody forgot to put on the list. Not because someone would notice, but because from then on everything that goes missing in the flat is no longer your concern.

> Where the picture stops being true: a recipe fits in the head. A client list with forty names does too, and then the judge asks how you remembered all the telephone numbers.`,
      check: R`?? You wrote a presentation at the weekend on your own computer, for your firm. Whose is it?
- Mine
+ The firm's
= What counts is what it was made for.
??
?? May you found a company while you are still employed?
+ Yes, in your own time, without soliciting clients or colleagues
- No
= Preparation is allowed.
??
?? An employee broke a limit twice and promises to do better. Enough?
- Yes, everyone makes mistakes
+ No: limit activity, examine, supervise
= A promise is not a control.
??`,
      traps: R`I collected the clients, so they are mine :: You collected them for the firm. They themselves decide, after your last day.
I did not know :: Protects only somebody who had a reasonable system and used it.
Whoever reports misconduct is disloyal :: Client and market rank higher.`,
      try: R`Anna leaves. On the last day she sends her private address to 200 clients "to stay in touch", deletes her model from the firm's computer and takes a copy. How many violations?
++ Solution
Three: the message is solicitation; deleting harms the firm; the copy belongs to it. All under IV(A).
++`,
      sum: R`1. Before the last day you may prepare but not solicit; afterwards you may compete without the firm's files.
2. What you have produced belongs to the firm, what you know belongs to you.
3. Loyalty to the employer ends where clients or markets are harmed.
4. Additional pay for future results needs the written consent of all parties beforehand.
5. Supervisors must have a working system, follow up warning signs, and refuse responsibility if the system is missing.`,
      viz: { s45Box: root => (() => { const I = [['Knowledge, experience', 'head', 1, 1], ['Names in your head', 'head', 1, 1], ['Rent an office in your free time', 'free time', 1, 1], ['"Will you come with me?"', 'words', 0, 1], ['Client list', 'laptop', 0, 0], ['The model you wrote', 'laptop', 0, 0]]; Z.base(root, { title: 'What may go into the removal box?', note: 'Move the calendar past the last day.', sliders: [['d', 'Day', 0, 1, 1, 0, v => v > .5 ? 'Monday, new job' : 'Thursday, lunch']],
        draw(v, W) { const k = v.d > .5 ? 3 : 2; let q = ''; I.forEach((r, i) => { const ok = r[k], y = 6 + i * 33, c = ok ? C.ok : C.bad; q += Z.B(8, y, W - 16, 26, c, .16, 6, c) + Z.T(18, y + 18, r[0], { a: 'start' }) + Z.T(W - 18, y + 18, ok ? 'yes' : 'no', { a: 'end', b: 1, c }); });
          return { svg: q, h: 208, out: `<span>${v.d > .5 ? 'Only one line has changed: now you may ask, unless a contract forbids it. You may look his number up in the telephone book.' : 'Talk about the client\'s portfolio, as always. Not a word about Monday.'}</span>` }; } }); })(), etLeave: root => W(root, 'What goes with you on Friday?', 'Permitted or not', [
        ['Experience', 'Ten years of it. Nobody can take it away.', 'In your head', '✓', 100],
        ['Forty names', 'As far as you remember them. On Monday you may ring them up.', 'In your head', '✓', 100],
        ['The model', 'Written by you, paid for by the firm. Rebuild it.', 'On the laptop', '✗', 100],
        ['The client list', 'Neither on paper nor on a private phone.', 'On the laptop', '✗', 100],
        ['The question at lunch', 'On Thursday: a violation. On Monday: a normal business conversation.', 'Four days later', '✓', 100]]) }
    },
    s67: {
      before: R`- The seven groups: [Code and Standards](@ethics:code).`,
      ask: R`A client wants to buy **500,000** shares. Shortly before, the manager quickly buys **5,000** for himself at 20.00, then the client's order drives the price up to 20.20, and he sells. "**It costs the client one cent per share. Nobody notices.**" **How much does he earn, how much does the client lose? And what does this have to do with the letters CFA after a name?**`,
      like: R`**The queue at the baker's.** The baker knows that somebody is about to order five hundred rolls. He quickly takes the last cheap flour for himself and sells it on afterwards at a higher price. "It costs the customer *one cent per roll*. He won't notice." Correct. **He does not notice. That is the point.** And what the baker earns is much less than what the customer loses: stealing with a large hammer.

<viz s67Bun>`,
      steps: R`### Step 1. One cent
%% Who gains, who loses?
5{,}000\cdot0.20=1{,}000 || He earns this.
500{,}000\cdot0.01=5{,}000 || The client loses this. Five times as much!
%%
**Front running.** VI(B): first **clients**, then the **employer**, then **oneself**. Private trading is not forbidden. But with prior approval, with blocked periods, and no shares in hot new issues.

<viz etFront>

### Step 2. VI(A) Conflicts are normal, hidden ones are not
The analyst owns shares in the company. The bank earns from its new issue. The adviser receives a commission. *Best: avoid. Otherwise: disclose*, clearly, at the front, in plain language, **before** the decision.
"The author owns shares worth 40,000 in the company." One sentence. The reader can then judge for himself how much he believes.

### Step 3. VI(C) Referral fees
The lawyer to whom you send a client pays you 1%. Allowed, if the client knows **beforehand**: that, how much, in what form. Afterwards is too late, since by then he has believed you.

### Step 4. V(A) A promise about effort
Nobody can promise that a share will rise. But that you have *looked closely*. The IPO is tomorrow, you have three hours, the bank wants "buy". If three hours are not enough, the answer is not "a cautious buy" but: **no recommendation**.
An external report, a computer model? You must know how it works. "The computer said so" is no reason.
Your team has a different opinion from yours? Your name may stay on it, *if the process was reasonable*.

### Step 5. V(B) Fact or opinion
| Wrong | Right |
|---|---|
| "Sales **will** rise by 8%." | "We **expect** 8%, assuming …" |
| "Our model **proves**" | "Our model **suggests**" |
| "We guarantee 6%" | "We aim for 6%; losses are possible" |

And state the main risks and limits, not only the chances.

### Step 6. V(C) Keep it
In five years somebody asks: "Why did you recommend this?" Without records you have only your memory. At least **seven years**, unless a law requires more. They belong to the firm: at the new one you start again.

### Step 7. VII The title
| ✓ | ✗ |
|---|---|
| Jane Doe, CFA | "a CFA" |
| "passed Level II" | "CFA Level II" |
| "The programme is demanding" | "CFAs earn more for you" |

It says: this person has passed three examinations, has experience, keeps to rules. *It says nothing about returns.*
And exam questions are not passed on. Not even "there was a lot about swaps". It cheats those who learned everything.
> Basis, other interests, title: three pieces of information the client needs in order to decide **how much to believe you**.`,
      map: R`| At the baker's | Front running | Our number |
|---|---|---|
| Order for five hundred rolls | client's order | 500,000 |
| Flour quickly bought beforehand | own purchase | 5,000 |
| What he earns | $5{,}000\cdot0.20$ | 1,000 |
| One cent per roll | $500{,}000\cdot0.01$ | 5,000 |
| Order of serving | client, employer, oneself | VI(B) |

**"My brother-in-law makes this wine."** The waiter recommends a wine. It may be the best one. But if you learn *afterwards* that it is his brother-in-law's, it suddenly tastes different, although nothing in the glass has changed. Said beforehand, the sentence costs nothing and even makes people trust him. A conflict of interest is no disgrace. A hidden one is.

> Where the picture stops being true: rolls are counted, and flour has a price tag. In the market only a computer finds the cent that is missing, and only if somebody has it look.`,
      check: R`?? A client's order: 200,000 shares. Your own of 100 beforehand. Allowed, since it is so small?
- Yes
+ No
= It is about the order, not the amount.
??
?? The analyst's wife owns shares worth 300,000 in the company. What to do?
+ Disclose, or let somebody else write
- Nothing, they are not his
= Would an outsider want to know? Certainly.
??
?? A colleague asks after the exam: "Was there much about options?" What do you say?
+ "I may not talk about it."
- "Only a little"
= Even topics count.
??`,
      traps: R`Disclosed, so everything is all right :: In small print on the last page nobody has been informed.
A wrong forecast is a violation :: Not if the work was thorough. A correct one without a basis is.
My private transactions are my own affair :: As long as they do not come before those of clients.`,
      try: R`An adviser's website: "Max Muster, CFA® Level III candidate. My model proves that this portfolio will earn 9%." Four errors?
++ Solution
Max may say "candidate" only if he is registered; "CFA Level III" is no partial title; "proves" and "will" present opinion as fact; the main risks and assumptions are missing.
++`,
      sum: R`1. In trading, clients come first, then the employer, then oneself, however small the amount.
2. Conflicts are avoided or disclosed clearly before the decision, referral fees included.
3. A recommendation promises careful work and not success, and without a sufficient basis there is none.
4. Fact and opinion are separated, risks named and records kept for at least seven years.
5. The title describes examinations and rules, never better returns.`,
      viz: { s67Bun: root => Z.bars(root, { title: 'Who gains, who loses?', note: 'The client buys 500,000 shares. The manager buys beforehand and sells afterwards.', max: 21000, sliders: [['o', 'Bought beforehand', 0, 20000, 500, 5000, f(0)], ['c', 'This makes it dearer for the client, cents a share', 0, 4, .1, 1, f(1)], ['g', 'Gain per share', 0, .5, .01, .2, f(2)]],
        rows: v => [['The manager earns', v.o * v.g, f(0)(v.o * v.g), C.hot], ['The client loses', 5000 * v.c, f(0)(5000 * v.c), C.bad]],
        out: v => { const a = v.o * v.g, b = 5000 * v.c; return `<span>${a ? `For each euro he earns the client loses <b>${f(1)(b / a)}</b>.` : ''} With 200 such orders a year: ${f(1)(b * 200 / 1e6)} million. "Nobody notices" is not a justification but a description of the crime.</span>`; } }), etFront: root => W(root, 'One cent per share', 'Euros', [
        ['His gain', '5,000 shares, bought at 20.00, sold at 20.20.', 'Manager', '+1,000', 20],
        ['The client\'s loss', '500,000 shares, each one cent dearer.', 'Client', '−5,000', 100],
        ['Once a week', 'The client thinks: bad luck with the market.', 'Client, per year', '−260,000', 100],
        ['And when it comes out', 'All clients leave, the title is gone.', 'Manager', 'everything', 100]]) }
    },
    amc: {
      before: R`- Rules for individuals: [Code and Standards](@ethics:code).`,
      ask: R`A fund values its bonds itself. In the last week of the quarter the manager says: "Leave the prices **as they were**." Two brokers quote **4% lower**. The fund holds **200 million**. A young analyst has to decide. Her bonus depends on the manager. **What is it about, in euros? And who has made the mistake here, she or the firm?**`,
      like: R`**The referee whose salary the captain pays.** A young referee blows the whistle, and the captain says: "Think of your contract." If she blows it all the same, she is a heroine. But a league that *needs heroines* is badly organised. In a good one the referee is paid by the association, the ball crosses a line that everybody can see, and the captain does not even ask. **You do not solve this with courage but with a line on the grass.**

What is it about?

<viz amLine>`,
      steps: R`### Step 1. What is it about?
%% 4% of 200 million
200\cdot4\%=8\text{ million too much} || In the books.
8\text{ million}\cdot1.5\%=120{,}000 || Fees on money that does not exist, every year.
%%
Whoever *sells* receives 4% too much, paid by those who stay. Whoever *buys* pays 4% too much.
"As they were" sounds harmless. It takes money from one group and gives it to another.

### Step 2. Why this is no question of courage
In a badly run firm she needs to be a **heroine**. In a well-run one, nobody has to:
| Rule | Effect |
|---|---|
| Valuation reports to the finance director | the manager has nothing to say to her |
| "Median of the brokers", in writing | no discussion |
| Deviation only by committee, with reasons | leaves a trace |

> Individuals can behave only as well as their firm allows. **The mistake lies with the organisation.**

<viz etFirm>

### Step 3. The Asset Manager Code: for the firm
Six areas: **loyalty** to clients · **investment process** · **trading** · **risk and compliance** · **performance and valuation** · **disclosure**.
What only an organisation can do: a compliance officer *with direct access to the board*. An emergency plan. Independent valuation. Risk control *outside* trading.
It is voluntary, but **all or nothing**: "we comply except for …" does not exist. And: "CFA Institute has not verified this claim."

### Step 4. The GARP Code: for those who say no
Risk managers are paid by those whom they have to contradict. A loss limit is exceeded by 3%. Head of trading: "With a window of 250 days instead of 500 it fits."
**Changing the method *because* of the result is deception.** Right: report the breach, state both figures, propose the change by the normal route.
Core: integrity, conflicts of interest, confidentiality; and **making uncertainty clear**, not hiding behind models. In the worst case the title (FRM) is lost.

### Step 5. Three codes
| | Binds | Focus |
|---|---|---|
| CFA Standards | individuals | clients, markets |
| GARP Code | individuals | honest information on risk |
| Asset Manager Code | **firms** | processes |

### Step 6. Paper and reality
Wells Fargo, until 2016: target of **eight products per customer**. Millions of accounts nobody had ordered. More than 5,000 employees dismissed. *The target had come from above.* And there was a code of conduct.

### Step 7. How to recognise the real code
Do not read it. Ask three questions:
1. What does the boss do when **money and rule** collide?
2. What happened to the **last person** who reported something?
3. **What are people promoted for?**
One visible decision ("we gave up this client") has more effect than twenty training courses. And one star who is allowed to ignore the rules teaches everybody the true code.`,
      map: R`| On the pitch | Asset manager | Our number |
|---|---|---|
| Referee paid by the captain | analyst whose bonus depends on the manager | |
| "Leave it as it was" | outdated prices | 4% too high |
| What it is about | $200\cdot4\%$ | 8 million |
| Every year | fee on air | 120,000 |
| Line on the grass | "median of the brokers", in writing | no discussion |
| Referee paid by the association | valuation reports to the finance director | |

**The biscuit tin.** You can explain to the child every day how important self-control is. Or put the tin on the top shelf. The second is not a sign of mistrust. It relieves the child of a decision that it would have had to make forty times a day.

> Where the picture stops being true: a line on the grass is visible to everyone. In a firm somebody has to walk along the line regularly and look whether it is still there.`,
      check: R`?? A firm fulfils five of six areas of the Asset Manager Code. May it claim compliance?
- Yes, for the five
+ No
= All or nothing.
??
?? A limit has been exceeded. The model change that would remove the breach is technically sensible. What now?
+ Report the breach first, and propose the change separately
- Change it, since it is sensible
= The order makes the difference between improvement and concealment.
??
?? What is the best sign of a good culture?
- A long code of conduct
+ Somebody contradicted and was promoted afterwards
= People learn from what they see.
??`,
      traps: R`Good people make a good firm :: The other way round too: a bad firm makes good people do bad things.
Compliance is responsible for ethics :: Whoever sets the targets is.
A signed code protects the firm :: Wells Fargo had one.`,
      try: R`A fund of 500 million. Prices 2% too high for half a year, fee 1.2% a year. 10% of the investors leave in this period. (a) Fees too much? (b) How much do the leavers take from the others?
++ Solution
1. $10\cdot1.2\%/2=60{,}000$.
2. 10% of 10 million: 1 million.
++`,
      sum: R`1. Individuals can act only as well as their organisation allows, so there are codes for firms too.
2. Wrong prices shift money between investors and raise fees, even if nobody steals anything.
3. The Asset Manager Code must be fulfilled completely and is not checked by CFA Institute.
4. Risk managers must report breaches and uncertainty and never adapt a method to the desired result.
5. The real code is seen in promotions, consequences and in what the boss does.`,
      viz: { amLine: root => Z.bars(root, { title: '"Leave the prices as they were"', note: 'Fund of 200 million. Part of the investors leave at the false price. Thousands.', signed: true, max: 1650, sliders: [['e', 'Too high by', 0, 10, .5, 4, v => f(1)(v) + '%'], ['w', 'Leave at this price', 0, 60, 1, 10, v => f(0)(v) + '%'], ['f', 'Fee', 0, 3, .1, 1.5, v => f(1)(v) + '%']],
        rows: v => { const x = 200000 * v.e / 100, fee = x * v.f / 100, g = x * v.w / 100, y = z => Math.min(1650, z); return [['The manager: fee on air', y(fee), '+' + f(0)(fee), C.hot], ['Those who leave get too much', y(g), '+' + f(0)(g), C.ok], ['Those who stay pay for it', -y(g + fee), f(0)(-(g + fee)), C.bad]]; },
        out: v => { const x = 200000 * v.e / 100, g = x * v.w / 100; return `<span>In the books ${f(0)(x / 1000)} million too much. ${v.w ? `The others lose <b>${f(2)(100 * (g / (200000 * (1 - v.w / 100))))}%</b> of their money to people who have already left.` : ''} "As they were" sounds harmless.</span>`; } }), etFirm: root => W(root, 'How much courage does she need?', 'The same request, two firms', [
        ['Bad firm', 'Bonus from the manager, no rule, nobody to ask.', 'Bad firm', 'a heroine', 100],
        ['A written rule', '"Median of the brokers." She can point to it.', '+ rule', 'courage', 65],
        ['Another superior', 'The manager can no longer reward or punish her.', '+ reporting line', 'a little', 30],
        ['A committee for exceptions', 'She says: "Gladly, please send a request to the committee." The manager never does.', '+ committee', 'none', 5]]) }
    },
    regulation: {
      before: R`- What funds are: [alternatives](@alts:overview).`,
      ask: R`The same manager offers the same strategy in **two funds**. A nurse with **5,000** may buy one of them, but it may borrow only 10% and put only 10% into one company. The other may do almost anything, but only **professionals** may buy it. **Why two? And how do you read a rule without getting lost in its paragraphs?**`,
      like: R`**The swimming pool with two basins.** In the shallow one there are lifeguards, railings, water up to your hips, and diving is forbidden. Anyone may go in. In the deep one there is a ten-metre tower, no railing, and at the entrance somebody asks: "**Can you swim?**" The water is the same. The rules do not say that diving is bad. They say *who has to look out for themselves*.

<viz rgPool>`,
      steps: R`### Step 1. A jar with a lid
A fund is a jar into which strangers throw their money. One person has the lid. What can go wrong?
| Fear | Answer in the law |
|---|---|
| Runs away with the jar | assets are kept by an independent **depositary** |
| Lies about the contents | prospectus, accounts, audit |
| Puts in odd things | spreading of risk, limits on borrowing |
| Takes too much | disclosure of fees, independent directors |
| Some get out before the others | daily valuation, fair redemption |

**Nearly every paragraph is an answer to one of these five fears.** If you know the fear, you can guess the rule.

### Step 2. Why two worlds?
Protection costs something. The nurse cannot examine the jar: the state must have looked. A pension fund with twenty lawyers can look itself, and wants strategies that are too risky or too illiquid for her.

### Step 3. The strict shell: UCITS (Europe, everybody)
Regulates the **product**. Best-known rule: 5/10/40.
%% Weights: 9, 8, 7, 6, 6, the rest 4 each
\max=9\%\le10\% || No issuer above 10. ✓
9+8+7+6+6=36\%\le40\% || Those above 5% together no more than 40. ✓
\text{one of }4\%\text{ rises to }5.5\%:\;36+5.5=41.5\%>40\% || ✗ Has to be reduced, although nobody bought anything.
%%
In addition: borrow at most 10%, redemption at least twice a month, at most 10% in unlisted things.

<viz etUcits>

### Step 4. The loose shell
**AIFMD** (Europe): does not regulate the fund but the **manager**: licence, risk control separate from portfolio management, depositary, reports.
**USA**: funds under the Investment Company Act of 1940 for everybody; private ones by exemption: at most 100 owners (3(c)(1)), or only very wealthy ones with investments of 5 million (3(c)(7)). The bargain: *no advertising to the public, no small investors, in return freedom.*

### Step 5. After 2008: a sixth fear
What if the jar falls over and hits *others*? So private funds now also report leverage and creditors to supervisors (**Form PF**, AIFMD reports). Not because the rich need protection. Because of the neighbours.

### Step 6. How to read a rule
1. **Who** is affected: manager, fund, seller? 2. From what **size**? 3. **What** do they have to do: register, report, limit, refrain? 4. **Since when**, what exceptions? 5. And most useful: **what does it want to prevent?**
And always look at the date. Rules change, are proposed, annulled in court.

### Step 7. The other side
Every rule costs, and the costs are borne by investors. Large firms bear them more easily than small ones, so rules may reduce competition. Business moves to where rules are lighter (**regulatory arbitrage**). And a stamp makes people careless: *"it is regulated" means that somebody has checked the form, not that it is a good investment.*`,
      map: R`| At the pool | Regulation | Our number |
|---|---|---|
| Shallow basin | fund for everybody (UCITS) | from small amounts on |
| Railing, water up to the hips | rules for the *product* | 5/10/40, borrowing 10% |
| Deep basin | alternative funds | almost anything |
| "Can you swim?" | professional investors only | rules for the *manager* |
| Lifeguard on the tower | depositary, supervisor | in both |
| Why is there a railing here? | find the fear behind the rule | five fears |

**The jar and the hand on the lid.** Whenever you do not understand a paragraph, imagine a jar full of other people's money and *one* person with their hand on the lid. What would you be afraid of? Read the paragraph once more. It usually says exactly that, only longer.

> Where the picture stops being true: whoever can swim is easy to recognise. "Professional" is often measured by wealth, and there are rich people who go under.`,
      check: R`?? Weights 10, 9, 9, 8, the rest below 5. UCITS?
+ Allowed: 36%, none above 10
- Forbidden
= Both conditions fulfilled.
??
?? A fund with 40% in property that takes months to sell. Which shell?
- UCITS
+ An AIF
= Redemption twice a month does not fit.
??
?? What fear is behind "risk control separate from portfolio management"?
+ That somebody examines himself
- Too little return
= The same idea everywhere: four eyes.
??`,
      traps: R`Regulated means safe :: It means disclosed, kept separately, spread. It may still fall by half.
Private funds are unregulated :: Their managers, their distribution and their reports are.
Rules are neutral :: They always decide who may do something and who pays for it.`,
      try: R`Weights: 9.5, 9, 8, 7, 5.5, others 4.5. (a) 5/10/40? (b) What happens if one of the 4.5% positions rises to 5.2%?
++ Solution
1. Sum 39 ≤ 40: allowed.
2. 44.2: too much, reduce as a priority, in the interest of investors.
++`,
      sum: R`1. Fund rules answer five fears: theft, lies, unsuitable contents, excessive fees, unequal exit.
2. Protection costs something, so there are strict funds for everyone and freer ones for professionals.
3. UCITS regulates the product, the AIFMD the manager, and American private funds live from exemptions.
4. Since 2008 rules also protect the system from the failure of large funds.
5. Read a rule by who, from what size, what, since when, and above all what it wants to prevent.`,
      viz: { rgPool: root => (() => { const X = v => { const big = v.a > 5 ? v.a + (v.b > 5 ? v.b : 0) + (v.c > 5 ? v.c : 0) : (v.b > 5 ? v.b : 0) + (v.c > 5 ? v.c : 0); return [Math.max(v.a, v.b, v.c), big]; }; Z.bars(root, { title: 'May it go into the shallow basin?', note: 'The UCITS rule 5/10/40 for everyone. Three positions can be set, all the others are 4% or less.', max: 62, sliders: [['a', 'Largest position', 1, 20, .5, 9, v => f(1)(v) + '%'], ['b', 'Second', 1, 20, .5, 8, v => f(1)(v) + '%'], ['c', 'Third', 1, 20, .5, 7, v => f(1)(v) + '%'], ['k', 'Borrowed', 0, 60, 1, 0, v => f(0)(v) + '%']],
        rows: v => { const [m, s] = X(v); return [['Largest one (at most 10)', m, f(1)(m) + '%', m > 10 ? C.bad : C.ok], ['All above 5, together (at most 40)', s, f(1)(s) + '%', s > 40 ? C.bad : C.ok], ['Borrowed (at most 10)', v.k, f(0)(v.k) + '%', v.k > 10 ? C.bad : C.ok]]; },
        out: v => { const [m, s] = X(v), ok = m <= 10 && s <= 40 && v.k <= 10; return `<span>${ok ? '<b>Shallow basin:</b> the nurse may buy it.' : '<b>Deep basin:</b> only for professionals.'} In an emergency: at most 10% in one company means that one bankruptcy costs at most a tenth.</span>`; } }); })(), etUcits: root => W(root, 'Is 5/10/40 kept?', 'Sum of all positions above 5%', [
        ['The first three', '9 + 8 + 7.', 'Sum', '24', 58],
        ['And two more', '+ 6 + 6. The 4% positions do not count.', 'Sum', '36', 87],
        ['The limit', 'Four percentage points of space.', 'Limit', '40', 96],
        ['One share rises', 'From 4% to 5.5%. Now it counts, and in full.', 'Sum', '41.5', 100]]) }
    },
    esg: {
      before: R`- What a share is worth: [dividends and discounting](@equity:ddm).`,
      ask: R`A fund sells its shares in a power company. Its "carbon footprint" falls by **46%**. **How many tonnes less does the world emit?** Zero. An electric car maker receives **71** points from one agency, "leader", from another **37**, "laggard". **Is it all nonsense? No. But you have to ask three questions.**`,
      sym: R`w | Weight | Share of the portfolio.`,
      like: R`**The rubbish bag at the neighbour's.** Your flat smells of rubbish. You carry the bag over to the neighbour's door. Your flat: 46% better! *The street*: exactly the same as before. Did you want a clean flat? Achieved. Did you want a clean street? Then you should have taken it to the recycling centre, or spoken to the one who produces so much of it. **First say which of the two you wanted, then measure.**

<viz esBag>`,
      steps: R`### Step 1. What do you want at all?
| Aim | "…" | What do you do with the oil company? |
|---|---|---|
| **Return** | "Climate risks are not in the price" | buy or sell, according to the price |
| **Values** | "I do not want to earn from it" | sell |
| **Effect** | "I want the world to change" | perhaps **buy**, and vote |

Three aims, three different portfolios. Most disputes arise because one speaks of the first and the other of the third.

### Step 2. The 46%
%% Tonnes per million of sales, weights 50, 30, 20%
0.5\cdot40+0.3\cdot350+0.2\cdot900=305 || With the power company (900).
0.6\cdot40+0.4\cdot350=164 || Without it: −46%.
%%
The power company emits exactly as much as yesterday. The share now belongs to somebody else, who perhaps cares less. If *values* were your aim: achieved. If *effect*: not.

<viz etCarbon>

### Step 3. 71 or 37?
| | Agency A | Agency B |
|---|---|---|
| Environment | 95 (the *car*) | 45 (the *factory*) |
| Social | 40 | 35 |
| Governance | 30 | 30 |
| Weights | 60, 20, 20 | equal |
| **Points** | **71** | **37** |

Neither is wrong. A asks: does the product help? B asks: does the firm behave well? Credit ratings of different agencies agree almost completely, ESG ratings only by about half. *So look at the raw data, not at the letter.*

### Step 4. Does it cost return?
%% A share pays 5 a year, for ever
\frac{5}{8\%}=62.5 || Everybody demands 8%.
\frac{5}{7.5\%}=66.7 || Many want green shares and are satisfied with 7.5%.
%%
During the change of taste: **+6.7%**, wonderful. Afterwards: 7.5% a year, *less* than before. Whoever says "it has earned more recently" is describing the first and promising the second. Studies on average: roughly neutral. **More return and a clear conscience: not as a law of nature.**

### Step 5. Which tool for which aim?
- **Exclusion**: clear, simple. For values. Hardly any effect with listed shares.
- **Integration**: ESG as a factor in valuation. For return.
- **Best in class**: the least bad in each industry.
- **Engagement**: talk, vote, propose. Laborious, and according to research the most effective with listed shares.
- **Impact**: finance something that otherwise *would not exist*. The hard test is **additionality**: buying a solar share on the exchange gives the company not a cent.

### Step 6. What does the company have to disclose?
What affects *it* (single materiality) or also what it does to the *world* (double, Europe)? Emissions: own (**scope 1**), purchased energy (**scope 2**), everything before and after (**scope 3**, often over 80%). An oil company with clean refineries looks good in the first two.
Best supported by evidence is the oldest letter, the **G**: independent board, sensible pay, minority rights.

### Step 7. Unmask greenwashing with three questions
1. **Which share did you *not* buy because of it?** 2. **How did you vote?** 3. **Which number measures the effect, and compared with what?**
Whoever does it can answer in one minute. Whoever only writes it will send a brochure.
And if you manage other people's money: what is financially relevant you may and must take into account. Pure values only if the *beneficiaries* wish it.`,
      map: R`| In the block of flats | ESG | Our number |
|---|---|---|
| Smell in the flat | footprint of the portfolio | 305 |
| Bag carried next door | share sold | 164, that is −46% |
| Smell in the street | emissions of the world | unchanged |
| Not wanting to live with rubbish | values | aim achieved |
| Fewer bags in the world | effect | not achieved |
| "The bag will soon cost money" | return | is that already in the price? |

**Two teachers mark the same essay.** One gives 71 and has looked at the *idea*. The other gives 37 and has counted the *spelling mistakes*. The essay is the same. Nobody is wrong. But whoever reads only the mark learns more about the teacher than about the essay.

> Where the picture stops being true: if *very* many people no longer want to have the bag at their door, it does become expensive to produce rubbish. A single sale changes nothing, a great many perhaps something. How much is disputed.`,
      check: R`?? You want to cause less CO₂. What is the most effective with a listed company?
- Sell the share
+ Keep it and exert influence
= Selling changes the owner, not the chimney.
??
?? A company has two very different ESG ratings. What does it tell you?
+ The agencies measure different things
- One of them is corrupt
= Ask what is being measured.
??
?? Green shares have risen strongly for five years. What do you expect?
- The same again
+ Rather a somewhat lower return
= The price already contains the preference.
??`,
      traps: R`A low carbon footprint in the portfolio lowers emissions :: It lowers *your* number.
ESG is a characteristic of a company, like its size :: It is an opinion with weights.
Doing good always pays off :: Sometimes. If it always did, nobody would need a conscience.`,
      try: R`Weights 40, 40, 20%, intensity 60, 200, 1,000. (a) Portfolio? (b) After selling the third, distributed evenly? (c) A share pays 4, required return falls from 8 to 7%: price before and after?
++ Solution
1. $24+80+200=304$.
2. $0.5\cdot60+0.5\cdot200=130$.
3. 50; 57.1: +14%, afterwards 7% a year.
++`,
      sum: R`1. Return, values and effect are three different aims that lead to different portfolios.
2. Selling a dirty share improves the portfolio's number but not the world.
3. ESG ratings differ because agencies measure and weight different things.
4. Popularity raises prices once and lowers later returns, so on average ESG is about neutral.
5. Greenwashing is exposed by asking what was not bought, how votes were cast, and which number measures the effect.`,
      viz: { esBag: root => (() => { const X = v => { const sold = 20 * v.s / 100; return ((50 + sold / 2) * 40 + (30 + sold / 2) * 350 + (20 - sold) * 900 * (1 - v.r / 100)) / 100; }; Z.bars(root, { title: 'My flat and the street', note: 'Software 50%, cement 30%, power company 20%. Tonnes per million of sales: 40, 350, 900.', max: 320, sliders: [['s', 'Power shares sold', 0, 100, 5, 0, v => f(0)(v) + '%'], ['r', 'The company really cuts its emissions', 0, 100, 5, 0, v => f(0)(v) + '%']], buttons: [['Carry the bag to the neighbour\'s', (s, show, go) => go({ s: 100, r: 0 }, 1000)], ['Stay and vote', (s, show, go) => go({ s: 0, r: 40 }, 1000)]],
        rows: v => { const x = X(v), y = 3 * (100 - v.r); return [['My flat: footprint of the portfolio', x, f(0)(x), C.water], ['The street: emissions of the power company', y, f(0)(100 - v.r) + '%', y > 299 ? C.bad : C.ok]]; },
        out: v => { const x = X(v); return `<span>My flat: ${sg(0)(100 * (x / 305 - 1))}%. The street: ${v.r ? `−${f(0)(v.r)}%` : '<b>0%</b>'}. ${v.s > 50 && !v.r ? 'The bag is standing somewhere else now.' : v.r && v.s > 80 ? 'It has improved, but you no longer had any say in it.' : v.r ? 'This time the air really is better.' : ''}</span>`; } }); })(), etCarbon: root => W(root, 'What has changed?', 'After the sale of the power company', [
        ['Portfolio before', 'Tonnes per million of sales.', 'Your number', '305', 100],
        ['Portfolio afterwards', '−46%. The brochure is already being printed.', 'Your number', '164', 54],
        ['The world before', 'The power company\'s emissions.', 'Chimney', '100%', 100],
        ['The world afterwards', 'The same chimney, another shareholder.', 'Chimney', '100%', 100]]) }
    },
  });
})();
