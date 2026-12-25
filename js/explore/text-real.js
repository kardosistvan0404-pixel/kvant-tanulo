/* Összefoglalók: @@ téma, alatta a bevezető, majd áganként „sorszám :: szöveg”. */
KT.exploreText(String.raw`
@@ prop
Property is the largest asset class in the world, and for most people the most important. It's half bond (rent) and half share (value and growth), tied to one place, and no two pieces are identical.
1 :: Four ways in: direct ownership or shares ([[reit|REITs]]), property loans or mortgage bonds: equity or debt, private or public. Features: large amounts, low liquidity, high costs, management effort, tax advantages.
2 :: Offices (long leases, economy), retail (sales, online competition), logistics, housing (short leases, stable), hotels (daily "lease"), data centres, health. Leases: gross, net, triple net (tenant pays taxes, insurance, upkeep). Styles: core, value-added, opportunistic.
3 :: Value ≈ net operating income ÷ cap rate: see [[propval]]. Price formation is slow, individual and by appraisal.
4 :: Return = rent after costs + change in value + advantages from debt and depreciation. Income makes up the greater part for core properties.
5 :: Cycle: demand rises → rents rise → building starts → completions come years later, when demand is already falling → vacancies. Added to this: interest, location, tenants, environment, leverage.
6 :: Spread by region, type, tenant and lease expiry; limit debt; pre-let before building; insure.
7 :: Moderate correlation with shares, partial protection against inflation (short leases adjust quickest). Be careful: reported figures are [[smooth|smoothed]].
8 :: Due diligence: leases, title, structure, environment, permits, neighbourhood, comparison rents. Visit the building, not only the spreadsheet.
@@ propval
Three questions give three values: What does it earn? What would it cost to rebuild? What did the neighbour pay? For income property the first dominates, for special buildings the second, for homes the third.
1 :: Net operating income = potential rent + other − vacancies − operating costs; *without* interest, depreciation, income tax. This is the foundation of all income methods.
2 :: Direct capitalisation (one year), discounted cash flow (all years), gross income multiplier; cost approach (land + new building − depreciation: physical, functional, external); sales comparison with adjustments.
3 :: $V=\frac{NOI_1}{\text{cap rate}}$, and cap rate = required return − growth. NOI 500,000 at 6.25%: 8 million. DCF: $V=\sum\frac{NOI_t}{(1+r)^t}+\frac{NOI_{n+1}/\text{exit cap}}{(1+r)^n}$.
4 :: If the cap rate rises from 5 to 6%, the value falls by 17% with the same rent: interest is the most important influence on prices. Taxes: depreciation saves tax now, part is taxed on sale.
6 :: Leases below market rate: value term and reversion separately, or as layers. Always check the exit cap rate: it shouldn't be lower than the initial one without a reason.
8 :: Automated valuation models calculate homes in seconds, with errors of 5 to 10%. If the three methods differ greatly, search for the reason instead of the average.
@@ propfin
Few buy property without debt. The lender looks at two figures: how much is the loan compared with value, and how many times does income cover the instalment?
2 :: Fixed or floating, interest-only, balloon at the end, recourse or not, construction loan, mezzanine. CMBS: commercial loans as a security with tranches; protection against prepayment by lockout, defeasance, penalties.
3 :: $LTV=\frac{\text{loan}}{\text{value}}$, $DSCR=\frac{NOI}{\text{debt service}}$. Value 10 million, NOI 600,000, LTV ≤ 65%, DSCR ≥ 1.25 with interest-only at 6%: 6.5 against 8.0 million; the smaller one counts: 6.5.
4 :: Return on equity rises only if the property earns more than the loan costs. 6% property, 60% debt at 5%: 7.5%. If the loan costs 7%: 4.5%.
@@ reit
A REIT is a company that owns property and passes nearly all profit on to shareholders. You buy a fraction of hundreds of buildings with a click, but receive also the mood of the stock market.
1 :: Requirement: mainly property, pays out at least 90% of taxable profit; in return no corporate tax. Consequence: little retained, growth needs new shares or debt.
2 :: Equity REIT (buildings), mortgage REIT (loans), hybrid. Diversified or specialised. Relatives: operating companies (REOC, retain profits), private REITs, ETFs on REITs.
3 :: Net asset value: NOI ÷ cap rate + other assets − debt, per share. NOI 90 million at 6% = 1,500, minus debt 600 = 900 on 50 million shares: 18. Besides: price ÷ FFO, dividend discount.
4 :: FFO = profit + depreciation − gains on sales, since buildings hardly lose value like machines. AFFO also deducts maintenance and straight-line rent: closest to distributable cash.
5 :: Short term they fluctuate like small companies' shares, over years like property. Interest rate rises hit twice: financing and valuation. Mortgage REITs: strong leverage with short-term funding.
6 :: Look at debt ratio, maturities, fixed share, lease expiries, largest tenants. Discount or premium to NAV can be used for buying decisions.
7 :: Liquid access to property with high income; in the short term less diversification than private property promises, but more honest prices.
8 :: Compare FFO multiples only within one property type and use the company's own definition with care: AFFO isn't standardised.
@@ propdev
An empty plot in a good location brings nothing and is nevertheless valuable. It contains an option: to build when it's worth it. Development means exercising this option step by step.
1 :: Value of land = highest and best use − costs. Development passes phases: land, permit, building, letting; with each the risk falls and the value rises.
2 :: Raw land, zoned land, lots, building project; housing, office, conversion. Return expected: well above that of finished buildings.
3 :: As an option: underlying = finished building, strike = cost of construction. Building worth 110 or 80 in a year, cost 90, today's value 90, interest 5%: $p=\frac{94.5-80}{30}=0.483$, land $=\frac{0.483\cdot20}{1.05}=9.2$, although building today brings 0.
5 :: Overruns of cost and time, permits, letting risk, interest, and no income in the meantime. High option value also explains why cities have empty plots: waiting pays when uncertainty is high.
@@ propidx
How did the property market develop? For shares a glance at the exchange is enough. Buildings are sold every ten years and are all different, so each index needs a trick, and each trick leaves traces.
1 :: Appraisal index (surveyors' estimates), transaction index (repeat sales or hedonic), index of listed companies. They measure the same thing with different delay.
2 :: Access: open- and closed-end funds, separate accounts, joint ventures, listed funds, derivatives on indexes. Exchange-traded funds on REITs for small amounts.
3 :: Repeat sales: only buildings sold twice. Hedonic: price explained by features, the time coefficient is the index. Unsmoothing: $r_t=\frac{r^*_t-(1-\alpha)r^*_{t-1}}{\alpha}$.
4 :: Transaction indexes lead appraisal ones by about a year and fluctuate more. Listed ones react the fastest and exaggerate. Sales are also not random: in bad times only the good ones are sold.
5 :: Abroad additionally: currency, law, taxes, transparency, local partners, political limits on foreign ownership. Hedging long illiquid investments with short forwards creates cash flow problems.
8 :: Never compare a smoothed Sharpe ratio with one from market prices. Withholding tax and structures (SPV, treaty) determine the net return abroad.
@@ comm
Raw materials pay neither interest nor dividend. They earn only if the price rises, or through the shape of the futures curve. Their attraction is different: they often rise when inflation surprises and everything else falls.
1 :: Consumption goods, not investment goods: price = supply (slow) against demand. Theories: storage, hedging pressure, supercycles over decades.
2 :: Physical (gold), [[cfut|futures]], ETFs and ETNs, shares of producers, specialised funds, swaps. Sectors: energy, industrial and precious metals, grains, softs, livestock.
3 :: No present value of payments: forward price = spot + costs of holding − benefit. Fundamental models watch inventories, production costs and harvest.
4 :: Return = spot + roll + interest on collateral + rebalancing. Oil in contango of 1% a month costs 12% a year, even when the oil price remains the same.
5 :: Jumps through weather, politics and technology; high volatility per commodity, much lower for a broad basket. Changing correlation: financial investors have made commodities more similar to shares.
7 :: Benefit: protection against *unexpected* inflation, low correlation with bonds. Share usually small (3 to 10%). Weighting: production-based indexes are energy-heavy; equal-weighted are more balanced.
8 :: Compare indexes by weighting, choice of contract and roll rule: long-term results of two "commodity indexes" can differ by several points a year.
@@ natural
Trees grow whatever the exchange does, and the soil gives a harvest each year. Timber and farmland have a biological return that comes on top of price changes.
1 :: Growing assets: natural growth is the main source of timber return, followed by timber price and land value. With farmland: rent or harvest, and value of land.
2 :: Timber funds (TIMOs), listed timber companies, farmland (leased or self-managed, annual or permanent crops), mineral rights, oil and gas wells, water rights, carbon credits.
3 :: Timber: by discounted harvests; with small trees gaining as they move into a higher class (pulpwood → sawlog). Farmland: rent ÷ cap rate, $\frac{300}{4\%}=7{,}500$ per hectare. Mines: as an option on the raw material.
5 :: Fire, storm, pests, weather, politics on land and export, few buyers, single location. Reported fluctuation is low because appraised.
7 :: Hedge against inflation, low correlation with shares, long horizon. Flexibility of the harvest: in case of low prices leave the trees standing, they continue to grow.
8 :: Sustainable certification, water supply, local law and social responsibility are part of the inspection, not decoration.
@@ infra
Roads, power grids, water, ports, data cables: things without which nothing works. They cost a lot at the start and then bring steady income for decades, often protected by contracts or regulation.
1 :: Features: essential, high entry barriers, long life, predictable income often linked to inflation. New building (greenfield) or existing (brownfield).
2 :: Economic (transport, energy, communication) and social (schools, hospitals). Income: availability payment (state pays, no traffic risk) or usage-dependent (tolls). Access: funds, listed companies, project bonds, direct.
3 :: Discount the cash flow to equity over the concession life; no eternal terminal value if the road goes back to the state. Regulated: value ≈ regulated asset base × permitted return.
4 :: Core brownfield: income like a bond with 7 to 9%. Greenfield: 12 to 15% and more with building risk. Much of the return is payout, not sale.
5 :: Regulation and politics, traffic forecasts (mostly too optimistic), interest, leverage of 60 to 80%, construction, technology.
6 :: Project finance: own company, loan only against project cash flow, risks to whoever can best bear them (building firm, operator, state), reserves, DSCR covenants.
7 :: Pension funds and insurers like it: long, inflation-linked income matches long obligations. Large amounts per project hinder diversification.
8 :: Public–private partnerships: who bears what risk, what happens in case of bankruptcy, who may raise tolls? The contract is the asset.
@@ ip
A film, a song, a patent, a painting: value without a body. Some bring royalties and can be valued like a company; others bring only pleasure and the hope that somebody else pays more.
1 :: Two groups: with cash flow (patents, music, films, brands), without (art, wine, collectibles). First: valued by income, second: only by comparison.
2 :: Film financing (slates), music catalogues, patent portfolios (licence, lawsuit), software; shares in producers as a detour. R&D investments with options character.
3 :: Expected royalties × decline × probability, discounted: a growing perpetuity with negative growth: $V=\frac{CF_1}{r-g}$ with $g=-5\%$ and $r=10\%$: 6.7 times the first year. Hits distribute extremely unevenly.
4 :: Art: in the long run about 2 to 5% real before costs of 10 to 25% per purchase and sale. Indexes overstate since only successful works are resold.
8 :: Points to check: ownership and authenticity, remaining life of the right, dependence on platforms, insurance and storage, taxes.
`);
