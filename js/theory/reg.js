/* Tőkeszabályozás és gazdasági tőke részletesen: Basel I–III, záró reformok, likviditási mutatók, RAROC, tőketervezés, banki stresszteszt. */
KT.theory('reg', {
  sym: [
    ['RWA', 'Risk-weighted assets', 'Assets multiplied by weights that reflect their risk; the denominator of capital ratios.'],
    ['PD', 'Probability of default', 'Probability that a borrower defaults within one year.'],
    ['LGD', 'Loss given default', 'Share of the exposure lost in case of default.'],
    ['EAD', 'Exposure at default', 'Amount outstanding when the default happens.'],
    ['WCDR', 'Worst-case default rate', 'Default rate that is exceeded only once in a thousand years.'],
  ],
  mods: {
    basel1: {
      t: 'Basel I step by step', d: 'why an international rule, risk weights, credit equivalent amounts, netting, kinds of capital, market risk amendment',
      x: String.raw`
In June 1974 the German Herstatt Bank was closed in the afternoon, German time. Its partners had already paid it German marks, but the dollars they were owed in New York never came, because New York had only just opened. This single afternoon showed that a national supervisor could not deal with an international bank alone, and led to the founding of the **Basel Committee**. The Committee has no legal power. It agrees on standards, and each country turns them into law.

In the 1980s banks in some countries worked with very little capital and could therefore lend more cheaply than others. The 1988 accord (**Basel I**) had two aims: more capital, and the same rules for all.

## First rule: a simple limit on size
Total assets (including some items off the balance sheet) may be at most 20 times capital. This rule ignores risk altogether, and reappears in Basel III as the leverage ratio.

## Second rule: capital against weighted assets
The Committee sorted all assets into a few boxes. The idea is that a loan to a state needs no capital, while a loan to a company needs the full 8%.
| Weight | Assets |
|---|---|
| 0% | cash, gold, claims on OECD governments |
| 20% | claims on OECD banks, government agencies |
| 50% | residential mortgages |
| 100% | companies, consumers, other countries, buildings |

$$RWA=\sum_iw_iL_i+\sum_jw_jC_j$$
$L_i$ are balance sheet items, $C_j$ **credit equivalent amounts** of items off the balance sheet. A guarantee counts fully, because the bank has to pay when the customer does not; a documentary credit counts 20%; an undrawn long-term credit line 50%.

**Derivatives.** What could be lost if the other side fails? First, what the contract is worth today (if positive), second, what it might additionally be worth later. This second part, the **add-on**, is a percentage of the notional amount.
$$C=\max(V,0)+a\,L$$
| Remaining life | Interest rate | Currency | Equity |
|---|---|---|---|
| up to 1 year | 0% | 1% | 6% |
| 1 to 5 years | 0.5% | 5% | 8% |
| over 5 years | 1.5% | 7.5% | 10% |

!! Example
A bank has 100 million of corporate loans, 60 million of mortgages, 40 million of government bonds, and an interest rate swap with a company: notional 200 million, 3 years remaining, value +1.5 million.
1. Swap: $1.5+0.5\%\cdot200=2.5$ million. In Basel I derivative counterparties had a maximum weight of 50%: 1.25.
2. $RWA=100+0.5\cdot60+0+1.25=131.25$ million.
3. Capital of 8%: 10.5 million, of which at least half in the best form.
!!

## Netting
If two banks have a hundred contracts with one another, a bankrupt bank would like to demand payment for those in its favour and leave the others unpaid ("cherry picking"). A **netting agreement** treats all as a single contract. Then
$$C=\max\left(\sum V_i,0\right)+(0.4+0.6\,NRR)\sum a_iL_i,\qquad NRR=\frac{\max(\sum V_i,0)}{\sum\max(V_i,0)}$$
!! Example
Three contracts with values +40, −30 and +5; add-ons together 6. Net value 15, gross 45: $NRR=0.333$. $C=15+(0.4+0.2)\cdot6=18.6$, instead of $45+6=51$ without netting.
!!

## What counts as capital?
Tier 1 :: Shares, retained earnings, certain perpetual preference shares. It absorbs losses while the bank goes on working.
Tier 2 :: Subordinated long-term debt, general reserves. It protects depositors only when the bank fails.

## 1996: market risk is added
Shares and bonds held for trading fluctuate daily. Therefore a second requirement was added. Banks could use their own model: VaR for ten days at 99%, multiplied by at least three:
$$\text{capital}=\max\left(VaR_{t-1},\,m_c\cdot\overline{VaR}_{60}\right)+SRC$$
$SRC$ covers specific risk. Backtesting determined the multiplier between 3 and 4. For the first time a supervisor accepted a bank's own model, a decision with large consequences.

## What was wrong with it
All companies had the same weight. Whoever lent to a first-class company at a low margin needed as much capital as for a weak one at a high margin, so banks sold good loans and kept bad ones (**regulatory capital arbitrage**). Correlation and diversification did not count, and operational risk was missing.
` },
    basel2: {
      t: 'Basel II and the IRB formula', d: 'three pillars, standardised approach, derivation of the formula from one factor, correlation, maturity, mitigation, criticism',
      x: String.raw`
Basel II (published in 2004) tried to bring regulatory capital closer to actual risk. It rests on three pillars that support one another: **minimum capital** (a calculation), **supervisory review** (does the calculation fit this bank? what is missing, such as concentration or interest rate risk in the banking book?), and **market discipline** (publish enough that investors can judge for themselves).

## Three ways of measuring credit risk
**Standardised approach.** External ratings determine the weight. A company rated AA 20%, A 50%, BBB 100%, below BB 150%, unrated 100%. The last figure produces a strange incentive: a weak company is better off without a rating.
**Foundation IRB.** The bank estimates only the probability of default; the supervisor prescribes the rest (LGD 45% for senior, 75% for subordinated).
**Advanced IRB.** The bank also estimates LGD, EAD and maturity. Retail loans always use this version.

## Where does the formula come from?
Imagine very many small loans with the same probability of default. If their defaults were independent, the share of defaults in a year would always be exactly $PD$, and no capital would be necessary. In reality all depend on a common factor, the state of the economy $M$. Each borrower's "health" is
$$x_i=\sqrt R\,M+\sqrt{1-R}\,Z_i$$
It defaults if $x_i$ falls below $\Phi^{-1}(PD)$.
++ From the factor to the worst-case default rate
Hold $M$ fixed. Then borrower $i$ defaults if $Z_i<\frac{\Phi^{-1}(PD)-\sqrt R\,M}{\sqrt{1-R}}$, with probability $\Phi(\cdot)$ of this value. In a very large portfolio this is not only the probability but the actual *share* of defaults.
The worst year in a thousand is $M=-\Phi^{-1}(0.999)=-3.09$. Insert it:
$WCDR=\Phi\left(\frac{\Phi^{-1}(PD)+\sqrt R\,\Phi^{-1}(0.999)}{\sqrt{1-R}}\right)$.
++
$$WCDR=\Phi\left(\frac{\Phi^{-1}(PD)+\sqrt R\,\Phi^{-1}(0.999)}{\sqrt{1-R}}\right)$$
$$\text{capital}=EAD\cdot LGD\cdot(WCDR-PD)\cdot MA$$
The expected loss $EAD\cdot LGD\cdot PD$ is subtracted, since interest and provisions must cover it. Capital is there only for the surprise.

## The correlation
For companies the Committee prescribed
$$R=0.12\,(1+e^{-50\,PD})$$
(approximately): 0.24 for the best and 0.12 for the weakest. The reasoning: a weak company fails for its own reasons, a strong one mostly only if the whole economy is in trouble. Mortgages have a fixed 0.15, credit cards 0.04, other consumer loans 0.03 to 0.16.

**Maturity adjustment.** A loan of five years can lose value within a year without defaulting, because the rating is lowered. Hence
$$MA=\frac{1+(M-2.5)\,b}{1-1.5\,b},\qquad b=\left[0.11852-0.05478\ln(PD)\right]^2$$
For one year $MA=1$. Retail loans have none.

!! Example
Loan of 10 million, $PD=2\%$, $LGD=40\%$, maturity 3 years.
1. $R=0.12(1+e^{-1})=0.164$.
2. $WCDR=\Phi\left(\frac{-2.054+0.405\cdot3.090}{0.914}\right)=\Phi(-0.877)=19.0\%$.
3. $b=[0.11852+0.05478\cdot3.912]^2=0.1108$; $MA=\frac{1+0.5\cdot0.1108}{1-0.1662}=1.266$.
4. Capital $10\cdot0.40\cdot(0.190-0.02)\cdot1.266=0.862$ million; $RWA=12.5\cdot0.862=10.8$ million: weight 108%.
The same loan with $PD=0.5\%$ would need 0.536 million, less than two thirds. That is the difference from Basel I.
!!

## Collateral and guarantees
*Simple approach*: the weight of the collateral replaces that of the borrower (at least 20%). *Comprehensive approach*: raise the exposure by a safety margin, lower the collateral by another, and use the difference. Exposure 80 (+10%), collateral 70 (−15%): $88-59.5=28.5$ remain. For a guarantee by a better company its lower $PD$ is used (**substitution**).

## Operational risk
Basic indicator: 15% of the average gross income of three years. Standardised: 12, 15 or 18% by business line. Advanced: own model with a 99.9% quantile.

## What the crisis revealed
Banks' models are calibrated in good years; $PD$ rises in a recession and with it the capital needed, just when it is scarce (**procyclicality**). Liquidity was forgotten. Securities rated AAA required almost no capital. And for the same portfolio different banks calculated very different values.
` },
    basel3: {
      t: 'Basel III: more and better capital', d: 'definition of capital, deductions, buffers with worked example, leverage ratio, CVA, systemically important banks, TLAC, CoCos',
      x: String.raw`
In the autumn of 2008 banks failed that still fulfilled all capital requirements. Investigations found four reasons: much of the capital was not able to absorb losses; there was too little; the total of all assets had grown unnoticed; and liquidity had not been regulated at all. Basel III (2010) answers each one.

## Better: what counts as capital now
Common equity Tier 1 (CET1) :: Shares and retained earnings. Losses can be booked against it at once.
Additional Tier 1 (AT1) :: Perpetual instruments whose interest can be cancelled and which are converted or written down when a trigger is reached.
Tier 2 :: Subordinated debt with at least five years' original maturity. It pays only upon failure (*gone concern*).

From CET1 one must **deduct** what is worth nothing in an emergency: goodwill, deferred tax assets from past losses, shortfall of provisions, own shares, large holdings in other banks. So two banks with the same book equity can have very different CET1.

## More: minimum and buffers
| Level | CET1 | Tier 1 | Total |
|---|---|---|---|
| Minimum | 4.5% | 6.0% | 8.0% |
| With conservation buffer 2.5% | 7.0% | 8.5% | 10.5% |

**The buffer is meant to be used.** In good years it is filled, in bad ones losses are taken from it. But whoever falls into it may distribute less:
| CET1 ratio | Share of earnings that must be retained |
|---|---|
| 4.5 to 5.125% | 100% |
| 5.125 to 5.75% | 80% |
| 5.75 to 6.375% | 60% |
| 6.375 to 7.0% | 40% |
| above 7.0% | 0% |
**Countercyclical buffer** (0 to 2.5%): set by national authorities when credit grows too fast, released in a crisis. It widens the table proportionally.

!! Example
RWA 800. CET1: shares and reserves 62, minus goodwill 8, minus tax assets 2 = 52: ratio 6.5%. AT1 10, Tier 2 14: Tier 1 7.75%, total 9.5%.
All minima are met. But with 6.5% the bank stands in the last quarter of the buffer: 40% of the profit must be retained. If it earns 10, it can distribute no more than 6. To get out it needs $7\%\cdot800-52=4$ of new CET1.
!!

## A second, simple ruler: leverage ratio
$$\frac{\text{Tier 1 capital}}{\text{total exposure}}\ge3\%$$
Exposure includes balance sheet, derivatives, securities financing and off-balance-sheet items, *without risk weights*. It is a safety net against models that find everything harmless. In the example: $62/2{,}000=3.1\%$. The leverage ratio binds banks with many "safe" assets, the risk-based ratio the others. Global banks have a surcharge.

## Counterparty risk: CVA
Two thirds of the losses on derivatives in the crisis came not from actual defaults but from the *falling creditworthiness* of counterparties. This change in value (credit valuation adjustment) now also requires capital.

## Banks that are too large to fail
About thirty **globally systemically important banks (G-SIBs)** receive a surcharge of 1 to 3.5% CET1, by size, interconnection, complexity, cross-border activity, and substitutability.
**TLAC:** in addition they must have debt that can be converted into equity in an emergency: at least 18% of RWA and 6.75% of leverage exposure together with capital. The aim is that bondholders pay for the rescue (**bail-in**) and not taxpayers.
**Contingent convertibles (CoCos)** :: Bonds that turn into shares or are written off when CET1 falls below, for example, 7%, or the authority decides. Attractive for banks (interest is tax-deductible), risky for holders: in March 2023 AT1 bonds of Credit Suisse worth 16 billion francs were written off entirely, although shareholders still received something.

## Law beside Basel
The **Dodd–Frank Act** in the USA: Volcker rule (no proprietary trading by deposit banks), central clearing of standard swaps, yearly stress tests, living wills, protection of consumers. Similar ideas in Europe: recovery and resolution directive (BRRD), EMIR for derivatives.
` },
    liqreg: {
      t: 'LCR and NSFR calculated in detail', d: 'levels of liquid assets, haircuts and caps, run-off rates, inflow cap, available and required stable funding, full examples',
      x: String.raw`
Capital helps against losses. It does not help on the day on which nobody renews your loans. That is why Basel III contains two liquidity ratios with different horizons: the first asks whether the bank survives a month in a storm, the second whether its long-term assets are financed for the long term.

## LCR: thirty days in a storm
$$LCR=\frac{\text{stock of high-quality liquid assets (HQLA)}}{\text{outflows}-\min(\text{inflows},\,75\%\text{ of outflows})}\ge100\%$$

**The numerator.** Liquid is what can be turned into money quickly, also in a crisis, and is not pledged.
| Level | Examples | Counts with | Limit |
|---|---|---|---|
| 1 | cash, central bank reserves, first-class government bonds | 100% | none |
| 2A | other government bonds (20% weight), covered and corporate bonds AA− and better | 85% | level 2 together at most 40% |
| 2B | corporate bonds A+ to BBB−, shares in main indexes, RMBS | 50% (RMBS 75%) | at most 15% |

**The denominator.** Each item has a prescribed run-off rate:
| Funding | Leaves in 30 days |
|---|---|
| Stable retail deposits (insured, relationship) | 3 to 5% |
| Less stable retail deposits | 10% |
| Operational deposits of companies | 25% |
| Other companies | 20 to 40% |
| Financial institutions | 100% |
| Repo with level 1 collateral | 0% |
| Undrawn credit lines: consumers, companies | 5%, 10% |

!! Example
HQLA: reserves 60, government bonds 50, covered bonds 40 (2A), corporate bonds BBB 30 (2B).
1. After haircuts: level 1 = 110; 2A = 34; 2B = 15. Sum 159. Level 2 share $49/159=31\%$, below 40%; 2B 9.4%, below 15%: no cut.
2. Outflows: stable deposits 900 × 5% = 45; less stable 400 × 10% = 40; companies 200 × 40% = 80; banks 30 × 100% = 30; lines 100 × 10% = 10: together 205.
3. Inflows: loan repayments 70 × 50% = 35.
4. $LCR=\frac{159}{205-35}=93.5\%$. Eleven are missing.
What helps? Exchanging 20 of BBB bonds for government bonds: +10. Extending 30 of bank funding beyond 30 days: outflows −30, ratio 113.6%. The second measure is more effective.
!!

## NSFR: is the financing long enough?
$$NSFR=\frac{\text{available stable funding (ASF)}}{\text{required stable funding (RSF)}}\ge100\%$$
Each *liability* receives a factor for reliability, each *asset* one for the difficulty of turning it into money within a year.
| Liability | Factor | Asset | Factor |
|---|---|---|---|
| Equity, debt over 1 year | 100% | cash, reserves | 0% |
| Stable retail deposits | 95% | level 1 bonds | 5% |
| Less stable retail deposits | 90% | level 2A | 15% |
| Companies under 1 year | 50% | level 2B | 50% |
| Banks 6 to 12 months | 50% | mortgages (35% weight) | 65% |
| Banks under 6 months | 0% | other loans over 1 year | 85% |
| | | loans under 1 year to customers | 50% |
| | | buildings, other | 100% |

!! Example
Liabilities: equity 80, bonds 170, stable deposits 500, less stable 150, banks short-term 100: total 1,000. Assets: reserves 60, government bonds 140, mortgages 400, corporate loans over one year 300, loans under one year 60, buildings 40.
$ASF=80+170+475+135+0=860$.
$RSF=0+7+260+255+30+40=592$. $NSFR=145\%$.
A bank financing the same assets with 500 of wholesale money under six months instead of deposits would have only 385: 65%.
!!

## Consequences and criticism
Government bonds and retail deposits have become more valuable, overnight borrowing between banks has shrunk. The LCR is visible to the public: does a bank dare to use its reserves if the ratio then falls below 100%? In practice, no (**stigma of the buffer**). The rates are averages: at Silicon Valley Bank depositors tried to withdraw 25% on one day and announced a further 60% for the next. And 30 days is a long time in the age of banking apps.
**Further monitoring tools:** maturity mismatch by contract, concentration of funding, available unencumbered assets, LCR by important currency, market data.
` },
    reforms: {
      t: 'The final Basel III reforms', d: 'finer standardised weights, limits on models, input floors, CVA, output floor calculation, effects',
      x: String.raw`
When the Committee gave the same imaginary portfolio to thirty-two large banks, some calculated a capital ratio of 8%, others of 12%. Part of the difference was justified by experience, part by favourable assumptions. A ratio that nobody can compare is of little use. The reforms agreed in December 2017 therefore have one theme: **reduce unjustified variability**. This happens in three steps: improve the standard method, restrict the models, and set a floor between the two.

## 1. A standard method that distinguishes more
**Banks as borrowers:** by rating (AAA to AA− 20%, A 30%, BBB 50%, BB and B 100%, below 150%), or, where ratings are not allowed, grades A, B, C by capitalisation (40%, 75%, 150%).
**Companies:** 20%, 50%, **75%** for BBB, 100%, 150%; unrated medium-sized ones 85%; investment grade without rating (where ratings are not permitted) 65%.
**Mortgages**, now by loan-to-value (repayment not dependent on rent):
| LTV | up to 50% | 50 to 60 | 60 to 80 | 80 to 90 | 90 to 100 | above |
|---|---|---|---|---|---|---|
| Weight | 20% | 25% | 30% | 40% | 50% | 70% |
If repayment depends on rental income: 30 to 105%. **Retail:** 75%; credit card customers who pay in full every month 45%. **Subordinated debt** 150%, **shares** 250 to 400%. Undrawn lines that can be cancelled at any time count 10% instead of 0%.
**Due diligence:** the bank must check itself whether the rating is justified, and take a higher weight if not.
!! Example: a mortgage
Loan 210,000 on a house of 300,000: LTV 70%: weight 30%: RWA 63,000, capital at 10.5%: 6,615. In the former system 35%: 73,500. With LTV of 95% it would now be 50%. Risk and capital now move in the same direction.
!!

## 2. Models: where, and how far down?
Advanced IRB is no longer permitted for large companies (sales above 500 million) and banks: only $PD$ may be estimated. Shares: no models at all. The scaling factor of 1.06 is dropped.
**Input floors** prevent excessively optimistic estimates: $PD$ at least 0.05% (revolving 0.10%), $LGD$ unsecured companies 25%, mortgages 5%, EAD at least half of the standard additional amount.
In the case of companies without collateral the prescribed LGD falls from 45% to 40%.

## 3. The output floor
$$RWA=\max\left(RWA_{\text{models}},\ 72.5\%\cdot RWA_{\text{standard}}\right)$$
For the *whole* bank, all risk types together, phased in over several years from 50% upwards.
!! Example
| | Models | Standard |
|---|---|---|
| Credit | 380 | 620 |
| Market | 40 | 60 |
| Operational | 90 | 90 |
| **Sum** | **510** | **770** |
Floor $0.725\cdot770=558$: more than 510. The bank must calculate with 558. With CET1 of 66 its ratio falls from 12.9% to 11.8%, although nothing in its business has changed.
Which business is now more expensive? Not the average, but the *next* loan counts: as long as the floor binds, each additional loan costs 72.5% of its *standard* weight, regardless of the model. Loans to first-class companies without a rating (model 25%, standard 65 to 100%) become relatively dear, credit cards relatively cheap.
!!

## 4. CVA and others
Own models for CVA are abolished. Instead: *basic approach* (full with recognition of credit hedges, or reduced) or *standardised approach* (sensitivities, with the supervisor's consent). Small derivatives books may simply take 100% of the counterparty charge.
**Leverage ratio** for global banks: surcharge of half of their risk-based one. With 2% risk-based: 4% instead of 3%.

## How is it judged?
*For:* ratios become comparable, trust grows. *Against:* the floor weakens the incentive to improve models, treats truly low risks too severely, and pushes them to non-banks. Countries implement it at different speeds with different exceptions, which is exactly what the reform was meant to end.
` },
    sma: {
      t: 'Capital for operational risk: the standardised approach in detail', d: 'history of methods, business indicator, three components, marginal coefficients, internal loss multiplier, loss data, complete example',
      x: String.raw`
How much capital does a bank need against wrong transfers, fraud and lawsuits? The answer has changed twice.

## The three former methods, and why they were replaced
Basic indicator :: 15% of gross income. Simple, but a well-run bank pays as much as a badly run one, and a bank with a loss year pays less, although it is hardly safer.
Standardised :: 12% for private customers, asset management and brokerage; 15% for commercial banking and agency services; 18% for trading, corporate finance and payments.
Advanced (AMA) :: Own model with a 99.9% quantile. The results of similar banks differed by a factor of three, since the tail of the distribution can hardly be estimated from the few large losses available. The Committee gave up models here altogether.

## The new standard
Two ideas are combined. *Size*: a bank with more business has more operational risk, and disproportionately so. *History*: whoever has lost more in the past will probably lose more in future.
$$ORC=BIC\cdot ILM$$

**Step 1: the business indicator (BI)** from the profit and loss account, average of three years:
$$BI=ILDC+SC+FC$$
$$ILDC=\min\left(|\text{interest income}-\text{interest expense}|;\ 2.25\%\cdot\text{interest-earning assets}\right)+\text{dividends}$$
$$SC=\max(\text{other operating income; expense})+\max(\text{fee income; fee expense})$$
$$FC=|\text{result of trading book}|+|\text{result of banking book}|$$
Why absolute values? Because a loss of 200 in trading shows as much activity as a gain of 200. Why the larger of fee income and expense? Because a bank which pays many commissions also runs operational risks. The cap of 2.25% keeps banks with a high margin from being punished for it.

**Step 2: the component (BIC)** with rising marginal rates, like an income tax:
| BI in billions of euros | Marginal coefficient |
|---|---|
| up to 1 | 12% |
| 1 to 30 | 15% |
| above 30 | 18% |

**Step 3: the multiplier (ILM)**
$$ILM=\ln\left[e-1+\left(\frac{LC}{BIC}\right)^{0.8}\right],\qquad LC=15\cdot\text{average annual loss of 10 years}$$
++ Reading the formula
If $LC=BIC$, the bracket is $e-1+1=e$, and $\ln e=1$: average losses, no correction. Without any loss: $\ln(1.718)=0.541$: a discount of at most 46%. For very high losses the logarithm slows growth. The factor 15 turns average annual losses into an amount comparable with an extreme year.
++
Banks in the lowest class use $ILM=1$, unless the supervisor decides otherwise.

!! Example from beginning to end
Averages of three years in millions: interest income 2,400, expense 1,100, interest-earning assets 50,000, dividends 25; other operating income 60, expense 110; fee income 900, fee expense 250; trading −140, banking book +45.
1. $ILDC=\min(1{,}300;\,1{,}125)+25=1{,}150$. The cap binds.
2. $SC=110+900=1{,}010$.
3. $FC=140+45=185$.
4. $BI=2{,}345$ million.
5. $BIC=0.12\cdot1{,}000+0.15\cdot1{,}345=321.75$.
6. Average annual losses 30: $LC=450$. $ILM=\ln\left(1.718+1.399^{0.8}\right)=\ln3.026=1.107$.
7. $ORC=356$ million; as RWA: $12.5\cdot356=4{,}452$.
With losses of only 12 a year: $LC=180$: $ILM=\ln(1.718+0.628)=0.853$ and $ORC=274$. Good control is worth 82 million of capital.
!!

## Loss data
Ten years of good quality; every loss from 20,000 euros (the supervisor may set 100,000); gross amount, recoveries separately; date of occurrence, of discovery, and of booking; event category; description. Losses belonging together count as *one* event. Boundary: an operational loss connected with credit risk is excluded if it is already in credit RWA; losses in market risk count here. The supervisor may allow exclusion of losses from closed businesses.
**Criticism:** the past is not necessarily the future (a large fine burdens capital for ten years); no scenarios, no insurance. Therefore many countries fix $ILM=1$, making history irrelevant again.
` },
    raroc: {
      t: 'RAROC and risk-adjusted decisions', d: 'why return on equity is not enough, components in detail, hurdle rate, diversification, horizon, confidence level, adjusted RAROC, use in practice',
      x: String.raw`
Two departments each earn 10 million. The first grants mortgages, the second loans to start-ups. Which one is better? The question cannot be answered until one knows how much of the bank's capital each *endangers*. **Risk-adjusted return on capital (RAROC)** divides the expected profit, after deduction of expected losses, by the capital needed as protection against unexpected ones.
$$RAROC=\frac{\text{expected revenues}-\text{costs}-\text{expected losses}-\text{taxes}+\text{return on economic capital}\pm\text{transfers}}{\text{economic capital}}$$

## The parts, one after another
Expected revenues :: Interest and fees the business is expected to bring.
Costs :: Including financing at the internal transfer price and overheads.
Expected losses :: Average credit losses: a cost of the business, like raw material.
Return on economic capital :: The capital is not in the loan but invested in safe securities; their interest belongs to the business.
Transfers :: For services between departments, for example for a hedge from the treasury.
Economic capital :: Sum over credit, market, operational risk, for a year, at the confidence level chosen by the bank.

!! Example: two loans compared
| | Company A | Company B |
|---|---|---|
| Amount | 100 | 100 |
| Interest | 5.5 | 8.5 |
| Funding | 4.0 | 4.0 |
| Costs | 0.4 | 0.6 |
| Expected loss | 0.2 | 1.8 |
| Economic capital | 4 | 14 |
| Return on it (4%) | 0.16 | 0.56 |
| Before tax | 1.06 | 2.66 |
| After tax of 25% | 0.795 | 1.995 |
| **RAROC** | **19.9%** | **14.3%** |
B earns two and a half times as much money, yet uses three and a half times as much capital. If capital is scarce, A is the better use.
!!

## The hurdle rate
A business should earn at least what the providers of capital demand:
$$h_{AT}=\frac{CE\cdot r_{CE}+PE\cdot r_{PE}}{CE+PE}$$
with $CE$ and $PE$ the market values of common and preferred equity, $r_{CE}$ from CAPM. $CE=90$ at 11%, $PE=10$ at 6%: 10.5%. Above it: value is created. Below it: not necessarily to be rejected; perhaps the business brings customers for others, but then this should be stated openly.

## Three technical decisions
**Horizon.** Usually one year for all, although a trading position could be closed in ten days. Reason: bank plans, budgets and the time needed to raise capital are annual. Market risk is therefore scaled, with some assumption about reducing positions.
**Confidence level.** Higher level = more capital for businesses with fat tails: the *ranking* can change, not only the level.
**Default probability.** *Point in time* (this year's) for pricing and steering in the short run; *through the cycle* (average) for strategic capital: otherwise capital jumps with the economy.

## Diversification
Three units need separately 50, 40 and 30; together 95. Who receives the benefit of 25?
!! Example
Two activities X and Y: X alone 70, Y alone 60, both 100.
- *Stand-alone:* 70 and 60. Fair for judging managers, who cannot influence the others.
- *Marginal:* what is saved if a unit is closed? X: $100-60=40$; Y: $100-70=30$: together only 70, so 30 remain unassigned.
- *Fully diversified* (by contribution $\beta$): adds up exactly to 100, for example 54 and 46.
Decisions on buying or closing a business: marginal. Bonuses: stand-alone. Pricing: diversified.
!!

## Where RAROC misleads
One fixed hurdle for all treats a business with little market risk like one with much. Volatile activities with high beta look too good. Correction:
$$\text{adjusted RAROC}=RAROC-\beta_E\,(R_M-R_F)$$
Accept if it exceeds $R_F$. For B above: $\beta_E=1.8$, premium 5.5%: $14.3-9.9=4.4\%$: barely above 4%. For A: $\beta_E=0.9$: $19.9-4.95=14.9\%$. The gap between the two widens.

## Introducing it in a bank
Needs support from the top; a common language of data; participation of the business units (otherwise they will dispute the figures instead of the decisions); step by step: first inform, then allocate capital, then pay by it. Danger: people optimise the *measure*: shorten the horizon, move risks to where they are not measured.
` },
    capplan: {
      t: 'Capital planning and stress tests of banks', d: 'from SCAP to today, the seven principles explained, modelling of losses and revenue, balance sheet, capital policy, complete example',
      x: String.raw`
In spring 2009 nobody trusted American banks, and nobody knew which ones deserved it. The supervisors examined the nineteen largest with a uniform bad scenario (**SCAP**) and published the result: ten needed 75 billion dollars in total. Something surprising happened: bad news calmed the markets, because it had a *number*. Since then the stress test has been the core of capital planning.

## Then and now
| | Before 2009 | After |
|---|---|---|
| Scenario | single shocks, separate by risk | macroeconomic, everything at once |
| Horizon | immediate | nine quarters or three years |
| Subject | losses | losses, *revenue*, balance sheet, capital |
| Result | internal | published, with consequences for dividends |
| Severity | "plausible" | severe: unemployment +5 points, shares −50% |

**The question:** if this scenario occurs, does the bank still have enough capital *afterwards* to go on lending? It is not enough to survive on paper; other banks must also be willing to trade with it.

## Seven principles for large banks
1. **Foundation:** all risks recorded, also those that are hard to measure (reputation, pension fund).
2. **Losses:** methods for each portfolio that translate a scenario into losses.
3. **Resources:** realistic estimate of revenue and capital.
4. **Combination:** both together give the path of capital ratios; no double use of buffers.
5. **Capital policy:** written targets, triggers, order of measures: first stop buybacks, then dividends, then issue shares.
6. **Control:** independent validation, documentation, audit, change control.
7. **Governance:** board and management discuss weaknesses, not only the result.

## How does a scenario become a loss?
**Loans:** expected loss $=PD\cdot LGD\cdot EAD$ for each quarter, with $PD$ dependent on unemployment, house prices, rates. Methods: roll rates (from punctual to 30, 60, 90 days overdue), regressions by segment, rating migration; for large loans individually.
**Securities:** price loss (fair value) or default. **Trading:** an immediate shock on a given day, plus default of the largest counterparty. **Operational:** by regression or scenario, including legal costs.
**Revenue (PPNR, pre-provision net revenue):** net interest income + other income − costs. In stress volume and margins fall, funding becomes dearer. A frequent mistake: revenue is assumed to be good because the past was good.
**Provisions** rise before losses occur. **RWA** can rise, too, because ratings are lowered: numerator down, denominator up.

!! Example: nine quarters in one table
| | Start | Year 1 | Year 2 | Year 3 (one quarter) |
|---|---|---|---|---|
| PPNR | | 9 | 8 | 2.5 |
| Provisions | | −17 | −12 | −1.5 |
| Trading, counterparty | | −6 | 0 | 0 |
| Operational | | −2 | −1 | 0 |
| Pre-tax result | | −16 | −5 | +1.0 |
| Tax effect (20%) | | +3.2 | +1.0 | −0.2 |
| Dividends | | −1 | 0 | 0 |
| CET1 | 60 | 46.2 | 42.2 | 43.0 |
| RWA | 500 | 530 | 525 | 520 |
| **Ratio** | **12.0%** | **8.7%** | **8.0%** | **8.3%** |
Lowest value 8.0%. Decline of 4.0 points = the *stress capital buffer* demanded in future instead of the uniform 2.5%. Requirement: $4.5+4.0+1.0$ (surcharge for size) $=9.5\%$. With 12% there are 2.5 points of room for dividends.
!!

## Two philosophies
In the USA the supervisor calculates with its own models (equal treatment, but a "black box"); in Europe banks calculate with common rules, and the supervisor questions them (more knowledge of one's own portfolio, more room for embellishment). Disclosure creates discipline, but if the scenario and the models are known too precisely, banks optimise for the test and become similar to one another.

**Weak capital plans** can be recognised by: scenarios that miss one's own weak spot; blind faith in averages; management measures that everybody would take at the same time (selling subsidiaries in the crisis); missing uncertainty ranges; a board that takes note of the result.
` },
    ecagg: {
      t: 'Economic capital frameworks: measuring, adding, validating', d: 'risk measures compared, aggregation methods with example, validation techniques, credit dependence, counterparty, banking book interest rates',
      x: String.raw`
Regulatory capital is calculated by a formula which is the same for everybody. **Economic capital** is the bank's own answer to the question: *how much do we need, given what we actually do?* It is used for limits, prices, bonuses, takeovers and conversations with rating agencies. Because so much depends on it, the Basel Committee examined how good such calculations are. The result was sobering, and instructive.

## Which risk measure?
| Measure | Advantage | Weakness |
|---|---|---|
| Standard deviation | simple, adds up well | says little with skewed losses |
| **VaR** | understood by all, linked to a rating | not subadditive, blind beyond the quantile |
| **Expected shortfall** | looks into the tail, coherent | harder to explain, unstable with little data |
| Spectral, distorted | reflect risk aversion | hardly used |
There is no ideal one. Many banks use VaR for communicating the total and expected shortfall for *distributing* it, since contributions then are more stable.

## Putting different risks together
Market risk has daily data and nearly symmetrical distributions; credit risk yearly data and extremely skewed ones; operational risk a few gigantic events. How can these be added?
**Step one: a common unit:** same horizon (a year), same level, same notion of loss.
**Step two: a method:**
| Method | Idea | Assessment |
|---|---|---|
| Summation | everything at once | cautious, simple, ignores diversification |
| Fixed discount | sum minus 15% | arbitrary |
| Variance–covariance | correlation matrix | popular; right only for elliptical distributions |
| Copula | joins actual distributions | flexible, parameters unknown |
| Full simulation | common drivers for all | most convincing, laborious |

!! Example: how much does the correlation matter?
Market 40, credit 80, operational 30.
- All correlations 1: 150.
- All 0.5: the squares give $8{,}900$, the mixed terms $2\cdot0.5\cdot6{,}800=6{,}800$: together $\sqrt{15{,}700}=125$.
- All 0: $\sqrt{8{,}900}=94$.
Between the two extremes lie 56 units, and nobody can determine the correlation between operational and credit risk from data. So the result is mainly an *assumption*. An honest report shows the range.
!!
Is adding always cautious? Not even that: interactions can *increase* risk. A foreign currency loan contains currency risk for the borrower: if the currency rises, more borrowers default *and* owe more. Separately calculated market and credit risk miss this product.

## Can one validate a 99.97% quantile?
It is exceeded once in 3,333 years. A backtest is impossible. So a bundle of weaker proofs:
Use test :: Do managers actually decide by it?
Data checks :: Complete, representative?
Qualitative review :: Documentation, talks with developers.
Replication :: Does an independent calculation give the same?
Benchmarking :: Other model, other bank, external portfolio.
Backtesting at lower levels :: 90% can be tested.
Stress and sensitivity :: How does the result change with the inputs? Profit and loss attribution.
Each has weaknesses; together they show whether the model is *reasonable*, not whether it is *right*.

## Three special difficulties
**Dependence between defaults.** Estimated from share prices (indirect), ratings (few events) or default data (few bad years). Regulatory correlations of 12 to 24% are often higher than those estimated from defaults (5 to 10%) and lower than those from share prices. Low estimates look attractive because they save capital.
**Counterparty risk.** The exposure itself fluctuates; and it can rise exactly when the partner becomes weaker (**wrong-way risk**), for example an oil put bought from an oil company. Market, credit and operational questions (netting valid? collateral called?) meet here.
**Interest rate risk in the banking book.** Long horizon, options of customers (repay early, withdraw deposits), no market price. Value or income? Large banks usually hold capital for loss in economic value.

> The Committee's most important advice is not technical: the board must understand the *limits* of the figure before using it.
` },
  },
});
