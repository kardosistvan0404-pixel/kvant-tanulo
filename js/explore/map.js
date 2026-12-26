/* Melyik fejezet melyik szakasza melyik téma melyik ágába kerül (js/explore/tree.js).
   Soronként: fejezet vagy elméleti modul | alaptéma | szakaszonként egy számjegy: az ág sorszáma (1..8) | kivételek: sorszám=témaÁg[+témaÁg].
   Fejezetnél a 0. szakasz az elmélet; modulnál (család:kulcs) a ## alcímek sorrendje számít, a „From the ground up” és „In detail” nélkül.
   Ellenőrzés és a szakaszcímek frissítése: node tools/explore-index.js */
KT.exploreMap(`
cfa1/tvm tvm 13344338 1=tvm3+bprice3 2=tvm3+ddm3 3=tvm4+ddm4 5=curve3 6=fxpar3 7=bino1
cfa1/statistics mstat 12242
cfa1/trees prob 13338 1=dist3
cfa1/portfolio multi 13325 1=mpt3+multi3 2=multi3 3=multi2 4=multi7
cfa1/simulation sim 12338 1=dist2 3=boot1
cfa1/estimation samp 124338 1=samp2 2=samp1 3=samp4 4=boot3
cfa1/hypothesis test 135326
cfa1/independence indep 13238
cfa1/regression reg 13546328 3=reg4 4=reg6 5=reg7 6=reg2
cfa1/bigdata ml 121578 1=text1 2=ml2 3=ml5 4=text7
cfa1econ/markets firms 1323348
cfa1econ/cycles cycle 123348
cfa1econ/fiscal fiscal 123568
cfa1econ/monetary monet 1232568 5=fiscal6+monet6
cfa1econ/geopolitics geo 12222578 5=geo5 6=geo7
cfa1econ/trade tradeint 135528 2=tradeint2 3=fxreg6 4=tradeint2
cfa1econ/fx fxq 1232568 2=fxq3 3=fxreg2 4=fxreg3 5=fxreg6 6=fxreg8
cfa1econ/rates fxq 13338 2=fxpar3 3=fxpar4
cfa1corp/forms forms 1211278
cfa1corp/governance corpgov 1225668 3=corpgov5 4=corpgov6 5=esg1
cfa1corp/working wc 133468 2=wc3 3=wc4
cfa1corp/capex capex 1233528 3=capex4 4=capex5 5=capex3
cfa1corp/structure capstr 132448 1=wacc3+capstr3 3=capstr3 4=capstr4
cfa1fsa/process fsa 122268
cfa1fsa/income income 1235348 1=income2 2=income2 3=income4 4=income3 5=income4
cfa1fsa/balance balance 122248 2=balance2+interco2
cfa1fsa/cashflow cash 1233378 1=cash2 4=cash3+fcf2 5=cash4
cfa1fsa/inventory inv 123478 1=inv2 3=inv5
cfa1fsa/longlived longl 123378 1=longl2 4=longl4
cfa1fsa/liabilities liab 1332278 1=liab3 2=liab2 3=benefit1 4=benefit2 5=liab7
cfa1fsa/taxes tax 123748 3=tax7 4=tax4
cfa1fsa/quality quality 125358 2=quality1 3=quality2 4=quality5
cfa1fsa/ratios ratio 1522378 1=ratio5 2=ratio2 3=ratio2 4=ratio3 5=ratio7
cfa1fsa/modeling fmodel 135738 2=fmodel5 3=fmodel7 4=fmodel3
cfa1eq/markets system 1213126 3=trade3 4=trade2 5=issue2+bmkt1 6=eff1
cfa1eq/indexes index 1332278 1=index3 3=index6 5=index2+gov7
cfa1eq/efficiency eff 125678 1=eff1 3=eff5 4=eff4+behav5
cfa1eq/securities common 1222458 2=common2+pe1 3=dr2 4=common4 5=common3
cfa1eq/company analysis 1222378 1=report2 3=analysis3 4=analysis3 5=analysis4
cfa1eq/industry industry 1323278 1=industry1 2=industry2 3=industry4 4=industry3 5=industry7
cfa1eq/forecast forecast 1233358 1=forecast2 5=forecast5
cfa1eq/valuation eqval 1123328 1=eqval1 2=payout2 3=ddm3+pref3 4=mult3 5=eqval3
cfa1fi/features anat 1126258 1=anat2 2=anat6 3=anat2+frn2 4=callput1+conv1 5=anat8
cfa1fi/markets bmkt 12222228 3=mm2 4=repo1 5=corpb2 6=gov2
cfa1fi/pricing bprice 134338 2=bprice4
cfa1fi/yields byield 1333228 1=byield3 2=byield2 3=spread2+byield4 4=frn3+frn4 5=mm3
cfa1fi/curves curve 133348
cfa1fi/duration dur 1333568 1=bprice4+dur1 5=dur7
cfa1fi/curverisk nonpar 123358 1=callput5+dur2 2=dur4 3=nonpar3 4=nonpar4
cfa1fi/credit crisk 123458 2=rating1 3=spread1 4=spread5+corpb5
cfa1fi/issuers borrower 122268 1=gov5+country1 2=borrower2 3=borrower3+corpb6 4=corpb6+distress2
cfa1fi/abs abs 126628 2=abs2 3=abs6
cfa1fi/mbs mbs 1522228 1=mbs5 4=cmo2 5=propfin2
cfa1der/markets dbasic 125228 2=dbasic5 4=dmkt1
cfa1der/instruments dbasic 122228 1=fwd1 2=irs1 3=opt1
cfa1der/uses dbasic 175778 2=dbasic5 3=dbasic7 4=dbasic7
cfa1der/carry carry 133338 4=fxpar3
cfa1der/forwards fwd 133338 1=fwd3+fwd4 2=ratefut3 3=ratefut3 4=fwd2+dmkt3
cfa1der/swaps irs 123348 4=eqswap2
cfa1der/options obound 144328 1=opt4+obound4 2=obound4 3=obound3 4=obound2
cfa1der/parity parity 132378 2=parity2 3=parity3 4=merton1+parity7
cfa1der/binomial bino 132138 2=bino6 3=bino3 4=bino5
cfa1alt/structures fund 122438 1=altb2 2=altb2 3=fund2 4=fund3
cfa1alt/performance altperf 135338 2=altperf5 3=altperf3 4=fund3
cfa1alt/private pe 1222278 1=buyout1 2=vc1 3=exit1 4=pcred1 5=pe7
cfa1alt/realassets prop 122248 2=prop2 3=infra1 4=infra2
cfa1alt/resources natural 122358 2=comm2 3=cfut3 4=comm5+natural5
cfa1alt/hedge hf 122248 2=hf2 3=hffund2 4=hf4
cfa1alt/digital chain 1222778 1=chain1 4=crypto2 5=crypto5
cfa1pm/risk1 mpt 1433328 1=mpt4 5=mpt7
cfa1pm/risk2 capm 1353748 1=capm2 2=capm5 3=capm3+factor1 4=capm3 5=perf2
cfa1pm/overview ips 11222228 2=ips3 3=inst2 4=pension2 5=funds1 6=funds2
cfa1pm/planning ips 12355738 1=ips2 3=ips5 4=ips6 5=ips7+alloc1 6=esg7
cfa1pm/biases behav 1222258
cfa1pm/riskmgmt rbasic 1123468 2=rgov2 3=rbasic2 5=rbasic6
cfa1eth/trust trust 1115238 3=trust5 4=trust2
cfa1eth/code code 122638 3=code3
cfa1eth/guide1 s1 122228 2=s22 3=s32 4=s33 5=s38
cfa1eth/guide2 s4 122228 2=s52 3=s62 4=s72
cfa1eth/gips gips 122368
cfa1eth/apply cases 134448
cfa1q27/returns ret 1332748 1=ret3 3=ret2 4=ret7 5=ret4
cfa1q27/types ret 122378 2=ret2+dr4 3=opt4 4=ret3
cfa1q27/benchmark index 143368 1=attrib2 2=index2
cfa1q27/tvm tvm 134338 4=tvm7+bino1
cfa1q27/stats mstat 122248
cfa1q27/distributions dist 1322238 1=dist3 5=prob3
cfa1q27/inference samp 1233528 1=samp2 3=test3 4=manytest3 5=test2
cfa1q27/portfolio mpt 133378
cfa1q27/simulation sim 122348 1=varcalc3 2=boot3
cfa1q27/regression reg 1343758 3=reg7+capm3 4=reg7 5=reg5
cfa1q27/datascience ml 122478 1=text1 4=text2
cfa1eq27/features common 122228 2=pref2+pref5 3=pref3+conv1 4=vc2
cfa1eq27/voting dr 122568 2=common2 3=corpgov5 4=common6
cfa1eq27/issuance issue 123328 3=trade2 4=trade4
cfa1eq27/sources common 143328 1=common4 2=payout2 3=common3 4=payout8
cfa1eq27/valintro eqval 142728 1=eqval1
cfa1eq27/dcf ddm 133338 3=fcf3 4=resid3
cfa1eq27/multiples mult 123358
cfa1eq27/forecasting forecast 134528 2=forecast4 4=forecast2
cfa1eq27/industry industry 133278 1=industry4
cfa1eq27/company analysis 124338
cfa1eq27/reports report 122258
cfa1eq27/factors capm 133328 2=capm3+reg7 3=wacc3 4=factor2
cfa1eth27/code code 115238 1=trust1 2=trust5 4=code3
cfa1eth27/s1 s1 122228
cfa1eth27/s2 s2 112228
cfa1eth27/s3 s3 122328
cfa1eth27/s4 s4 126228
cfa1eth27/s5 s5 122328
cfa1eth27/s6 s6 122258
cfa1eth27/s7 s7 12248
cfa2q/regression mreg 134678 1=mreg2 2=mreg4 4=mreg7
cfa2q/diagnostics diag 152528 1=diag5 2=diag2 3=diag5 4=super2+diag7
cfa2q/timeseries ts 123238 1=nonstat2 3=nonstat3 4=nonstat7+ts7
cfa2q/ml ml 152228 2=super2 3=super3 4=unsup2
cfa2q/neural neural 123228
cfa2q/bigdata text 122348 1=text3 3=text2 4=ml4
cfa2econ/fx fxmodel 133728 1=fxq3 2=fxpar3 3=fxmodel7 4=fxmodel2
cfa2econ/growth growth 172348 1=growth7
cfa2econ/regulation regul 122548
cfa2fsa/intercorporate interco 122248
cfa2fsa/benefits benefit 121348 1=benefit2 4=benefit7
cfa2fsa/multinational multinat 123478
cfa2fsa/banks fininst 122328
cfa2fsa/quality quality 123438
cfa2fsa/integration integ 122238
cfa2fsa/modeling fmodel 133738
cfa2corp/payout payout 132358 1=payout4 3=payout3 4=payout5
cfa2corp/esg esg 152738 1=corpgov2 2=corpgov4 3=esg2 4=esg4
cfa2corp/costcapital wacc 123338
cfa2corp/restructuring ma 123348
cfa2eq/process eqval 113238 4=eqval3
cfa2eq/ddm ddm 134238 2=ddm4 3=ddm2 4=ddm7
cfa2eq/fcf fcf 122338 4=fcf4
cfa2eq/multiples mult 123328
cfa2eq/residual resid 133578
cfa2eq/private privval 123368
cfa2fi/term curve 147238 2=bcurve7+curve7 3=byield4 4=shape2
cfa2fi/trees rtree 123328 4=rmodel2
cfa2fi/embedded callput 143528 1=callput3 2=callput4 3=callput5 4=conv3+frn3
cfa2fi/credit crisk 133348 2=score2+rating3 3=pd2 4=spread3
cfa2fi/cds cds 122378
cfa2der/commitments fwd 133338 2=ratefut3 3=irs3 4=cswap3+eqswap3
cfa2der/claims bsm 133268 1=bino3 3=rexot3 4=greeks2
cfa2alt/commodities cfut 122448 1=comm2 3=comm4 4=eqswap2
cfa2alt/realestate propval 123338 1=prop2 4=propfin4
cfa2alt/reits reit 123338
cfa2alt/retypes prop 122448 3=propval3 4=propidx2
cfa2alt/relisted reit 124438
cfa2alt/hedge hf 122278 1=hfeq2+hfevent2 2=hfrv2 3=hfmacro2 4=hf7
cfa2pm/etf etf 124578 1=etf1 2=etf4 3=etf3
cfa2pm/factors factor 132378 3=attrib3
cfa2pm/var var 133378 1=varcalc3 2=var2 3=stress2 4=var6
cfa2pm/backtest btest 135338 3=btest3+sim3 4=btest6
cfa2pm/macro macromkt 133338 2=macromkt3 3=spread1
cfa2pm/active active 142378
cfa2eth/apply cases 344448
cfa3aa/cme1 cme 153338 2=growth7 3=cycle7 4=shape7+cme2
cfa3aa/cme2 cme 133358 2=cme3 3=cme3+fxmodel7
cfa3aa/overview alloc 162278 1=inst6
cfa3aa/principles alloc 133328 1=optim2 2=riskbud1 3=ldi7+pension7
cfa3aa/constraints rebal 122658 1=alloc6 2=wtax7 3=rebal2 4=behav6
cfa3pc/equity eqport 142678
cfa3pc/fixed bport 124638 2=bport4 3=bport5 4=ldi2
cfa3pc/alts altalloc 172368
cfa3pc/wealth client 123538 1=client2 3=wplan5 4=client7
cfa3pc/institutional inst 122228 2=pension2 3=endow1 4=insur7+binv7
cfa3pc/trading tcost 123258 3=trade2+tcost2
cfa3pc/swf perisk 125768 1=perisk5 2=esg5 3=direct7 4=perisk6
cfa3perf/evaluation attrib 133248 3=attrib2 4=perf3
cfa3perf/manager manager 154368 1=manager5 4=fund3
cfa3perf/gips gips 123248
cfa3der/options ostrat 122278 3=ostrat5
cfa3der/swaps rhedge 172778 1=irs7 2=fxrisk7+eqswap7 3=volprod7 4=fhedge7
cfa3der/fx fxrisk 156728 1=fxrisk5 3=fxmodel7 4=fxrisk6
cfa3eth/apply cases 344448
cfa3eth/amc amc 122668
cfa3pm/index passive 122358
cfa3pm/active activeeq 122238 2=factor7
cfa3pm/construct eqcons 125678 1=eqcons2 2=eqcons4 4=eqcons7
cfa3pm/ldi ldi 132638 4=passive7+bport7
cfa3pm/curve bcurve 124778 4=bcurve7+fxrisk7
cfa3pm/credit bcred 122778 1=spread4 4=bcred5
cfa3pm/trade tcost 172348 2=tcost2
cfa3pm/case endow 126738
cfa3mp/structures pe 122478 1=pe2 2=fund2 3=altperf3 4=pe7
cfa3mp/gp fund 133238 1=fund1 3=ddproc3 4=exit2
cfa3mp/equity pe 122258 2=vc2 3=buyout3 4=pe5
cfa3mp/debt pcred 122258 3=mezz2+mezz5 4=pcred5
cfa3mp/special distress 122238
cfa3mp/realestate prop 123358 1=propdev1 2=prop3 3=propval6 4=natural5
cfa3mp/infra infra 122238 4=infra3
cfa3pw/industry client 122268
cfa3pw/wealthy family 122268 2=client7
cfa3pw/planning wplan 133328 3=wtax3 4=wplan6
cfa3pw/investment wplan 173348 1=wplan7 2=wtax7 3=wplan3
cfa3pw/preserving wrisk 136568 1=wrisk5
cfa3pw/advising conc 122228 1=wtax2 2=family5 3=conc7 4=conc2
cfa3pw/transfer transfer 122378
caia1eth/trust principles 122348 3=esg1
caia1eth/principles principles 122238
caia1in/what altb 122478 2=fund2
caia1in/environment system 122258 2=fund2 3=altb2 4=trade5
caia1in/quant altperf 133338 1=ret3 4=fund3
caia1in/stats mstat 122258 3=volest2 4=mstat6
caia1in/econ eff 122338 2=curve2 3=carry1+dur3 4=capm3
caia1in/derivatives dbasic 122238 1=fwd3 2=fwd2 3=opt2 4=bino3
caia1in/measures perf 122238 1=var2 2=varcalc3 3=perf3 4=perf4
caia1in/alpha active 123458 1=active2 2=reg7 3=manager5 4=test7
caia1ra/natural natural 122258 2=propdev2 4=smooth2
caia1ra/commodities comm 122478 2=cfut4 3=comm4
caia1ra/other ip 122238 1=comm2 2=infra2 4=ip4
caia1ra/mortgages prop 122228 2=mbs2 3=propfin2 4=reit2+mbs3
caia1ra/property propval 122338 1=propdev2 4=propidx2
caia1ra/infra infra 122358 3=infra3
caia1hf/industry hf 122248 2=fund3
caia1hf/macro hfmacro 122378 4=hfmacro7
caia1hf/event hfevent 122228 1=hfevent1
caia1hf/relval hfrv 122258 1=hfrv2+conv7 2=hfrv2+volprod7
caia1hf/equity hfeq 122328 1=hfeq4 2=hfeq2+eff4
caia1hf/funds hffund 123228
caia1pe/assets pe 122228 2=vc1 3=vc2 4=buyout1
caia1pe/funds pe 122228 2=fund2 4=direct2
caia1pe/venture vc 132248 1=vc3
caia1pe/buyout buyout 143248 3=buyout2 4=buyout4
caia1pe/exit exit 122228
caia1pd/credit pcred 122228 1=loan2 2=distress2 3=mezz2+mezz4 4=distress7
caia1pd/cash pcred 122458 2=pcred6
caia1pd/asset abl 132258 1=abl3 2=abl6
caia1sp/structuring abs 122328 2=cmo2 3=merton3 4=cdo2
caia1sp/credit crisk 132258 1=pd3 2=irs3 3=cds3 4=cds2
caia1sp/cdo cdo 122658
caia1sp/equitylinked struct 122238 2=barrier2+pathdep2
caia1da/ledger chain 122258
caia1da/crypto crypto 173265 4=crypto5 5=crypto8
caia2reg/amc amc 122668 1=amc1
caia2reg/regulation fundreg 122228 1=fundreg1
caia2reg/esgalts esg 122228 1=natural7+esg2 2=esg2 3=esg7 4=esg7
caia2reg/esg esg 122328 2=esg1
caia2reg/regulation27 fundreg 122228 3=esg2 4=chain8
caia2reg/sustain esg 153648 1=esg5
caia2reg/geopolitics geo 123478 1=geo2
caia2mod/rates rmodel 122248 4=rmodel1
caia2mod/credit crisk 133338 2=merton3 3=pd3 4=score3
caia2mod/multifactor factor 125728 1=factor2 4=factor3
caia2mod/mv optim 133568 1=mpt3 4=altalloc3
caia2mod/approaches alloc 122238 2=riskbud2 3=riskbud3 4=alloc7
caia2mod/tpa tpa 122368 4=tpa6
caia2mod/bl optim 133348 1=optim2 3=altalloc3
caia2in/ips inst 122568 2=alloc2 3=ips5 4=ips8
caia2in/endowment endow 134568
caia2in/pension pension 125778 3=ldi2 4=wrisk3
caia2in/swf swf 122568
caia2in/family family 122768 2=family5
caia2rm/tail disaster 122238 3=ddfraud2
caia2rm/benchmark attrib 122228 2=comm4 3=altperf4 4=propidx4
caia2rm/liquidity liqrisk 123558 1=dmkt5 2=var5 3=pacing5 4=smooth5
caia2rm/hedging altalloc 166668 1=active6+altalloc6 2=ostrat6 3=rebal4 4=rgov2
caia2rm/systems erm 132568 3=cyber2
caia2rm/pepf perisk 122348
caia2rm/perisk perisk 123338 1=perisk5
caia2rm/peliq pacing 122368
caia2rm/rebalance rebal 125458 2=rebal3
caia2rm/benchapp attrib 122258 3=altperf4
caia2rm/pacing pacing 134568
caia2me/trees bino 133338 3=conv3 4=callput3
caia2me/directional hfmacro 122238 3=eff4 4=factor7
caia2me/multivariate unsup 122478 1=unsup3 2=mreg7 3=mreg5+hfrep3 4=manager4
caia2me/relative hfrv 122238 1=hfrv3
caia2me/reval propval 122448 2=propval4 3=propidx3 4=propidx3
caia2ac/replication hfrep 123238 1=hfrep7
caia2ac/diversified hffund 123228 3=hffund4
caia2ac/recom propidx 122378 2=reit7 3=comm3 4=struct2
caia2ac/private fund 122548 3=liqprem5 4=direct2
caia2ac/listed altperf 143448 1=liqprem4 2=reit4 4=pe4
caia2ac/token defi 124538
caia2dd/active active 173568 1=rebal7 3=manager3 4=manager6
caia2dd/manager manager 124538 3=ddterms5
caia2dd/process ddproc 122358
caia2dd/operations ddops 122628
caia2dd/terms ddterms 122228
caia2dd/standards ddops 122348
caia2vc/factor volprod 123248 2=greeks4 3=volest3 4=vol2
caia2vc/products volprod 122278 1=ostrat3 4=multiopt7+volprod2
caia2vc/structured struct 154338 3=cmo5 4=abl2
caia2vc/insurance ils 122348 4=mezz2+mezz8
caia2vc/crossborder propidx 153658 2=fxpar1 3=multiopt3
caia2vc/crypto crypto 133758 2=defi4
caia2et/web3 defi 122258
caia2et/tarevisited pacing 133478 1=pacing3
caia2et/longterm perf 153448
caia2et/cashcalls pacing 122458 1=pacing5 2=pacing6
caia2et/direct direct 122448
caia2et/valuepe buyout 143348 1=buyout4 2=buyout4 3=buyout4
caia2et/continuation direct 125348 1=direct2
caia2et/size direct 122248
caia2et/nlp text 122378
caia2et/cio tpa 142678 1=tpa3
caia2et/liqpremium liqprem 134478
caia2et/quantum quantum 123758
frm1fd/blocks rbasic 122348
frm1fd/firms rgov 117658 1=rgov1 2=rgov1 3=rgov6 4=rgov5
frm1fd/governance rgov 152268 3=rgov2 4=rgov6
frm1fd/transfer ctrans 122258 2=cds2 3=abs2
frm1fd/mpt capm 123348 1=mpt3 4=perf3
frm1fd/apt factor 133268
frm1fd/data erm 122238
frm1fd/erm erm 122368
frm1fd/disasters disaster 122228
frm1fd/crisis gfc 123568 2=subprime2
frm1fd/ethics principles 122258
frm1qa/probability prob 123338
frm1qa/random dist 123448 3=mstat3
frm1qa/distributions dist 122228
frm1qa/multivariate multi 123338
frm1qa/moments samp 123334 4=mstat3 5=samp8
frm1qa/testing test 135338 3=samp3 4=manytest3
frm1qa/regression reg 135348
frm1qa/multiple mreg 144678 1=mreg2 4=factor3+mreg7
frm1qa/diagnostics diag 155568 4=modsel2
frm1qa/stationary ts 123378
frm1qa/nonstationary nonstat 122678 2=nonstat2
frm1qa/returns mstat 133548 1=ret3 2=volest3 4=indep4+corr3
frm1qa/simulation sim 136358 2=sim6 3=boot3
frm1qa/mlmethods ml 152238 2=unsup3 3=unsup2 4=neural3
frm1qa/mlprediction super 132248 1=modsel3 4=ml4
frm1fmp/banks bank 156628 1=bank5 2=bank6 3=deposit6 4=bank2
frm1fmp/insurance insur 132578 1=insur3 4=pension1
frm1fmp/funds funds 122248 2=etf2 3=hf1
frm1fmp/derivatives dbasic 122778 1=dmkt1 2=dbasic2 4=carry1
frm1fmp/otc dmkt 126258 1=cnet2 2=dmkt6 4=dmkt5
frm1fmp/clearing dmkt 126458 1=dmkt2 2=dmkt6
frm1fmp/futures dmkt 122288 1=fwd2 2=fwd2 3=trade2
frm1fmp/hedging fhedge 153778
frm1fmp/fx fxq 123338 2=fxrisk5 3=fxpar3 4=fxpar3
frm1fmp/forwards fwd 123478 1=trade3
frm1fmp/commodity cfut 133348
frm1fmp/optmarkets opt 122228 3=opt8 4=opt2
frm1fmp/optprops obound 123348 3=parity3 4=amer2
frm1fmp/strategies ostrat 122238 1=struct2+ostrat2
frm1fmp/exotics barrier 122268 2=pathdep2 3=volprod2 4=barrier6
frm1fmp/rates rate 122228 2=curve3 3=dur3 4=shape2
frm1fmp/corporate corpb 122258
frm1fmp/mbs mbs 132548 1=mbs3 4=mbs4
frm1fmp/ratefutures ratefut 122268 1=rate2
frm1fmp/swaps irs 122358 2=irs7+cswap3
frm1vrm/measures var 122348 1=mpt5
frm1vrm/var varcalc 133348 4=stress2
frm1vrm/volatility volest 123328 1=mstat5 4=vol1
frm1vrm/ratings rating 122338 2=pd3 3=crisk3 4=rating4
frm1vrm/country country 122348
frm1vrm/credit cport 133338 1=crisk3 4=vardec3
frm1vrm/operational op 123368 2=opcap3 3=opmeas3 4=opmit6
frm1vrm/stress stress 122368 2=var7+stress2
frm1vrm/discounting rate 133228 1=rate3 2=carry1+bprice3 3=gov2
frm1vrm/rates curve 133248 1=rate3 3=shape1 4=irs3
frm1vrm/yields byield 142348 1=bprice4 2=byield2 4=bport4
frm1vrm/duration dur 133378 1=dur3 4=bcurve2
frm1vrm/nonparallel nonpar 123368
frm1vrm/binomial bino 133238 3=amer3 4=bino2
frm1vrm/bsm bsm 133428 1=dist7+bsm2 3=vol3
frm1vrm/greeks greeks 122268
frm2mr/estimating varcalc 133348 3=var3 4=varcalc5
frm2mr/nonparametric nonparam 123348 1=boot7+nonparam3
frm2mr/evt evt 122438
frm2mr/backtesting backtest 134368
frm2mr/mapping mapping 123378
frm2mr/messages var 155558 1=volest5 2=liqrisk5 4=erm5
frm2mr/corrbasics corr 122258 2=multiopt2 3=volprod3
frm2mr/corrempirical corr 144448
frm2mr/copulas copula 123378
frm2mr/reghedge rhedge 123338
frm2mr/termscience rtree 123348
frm2mr/shortrate shape 122248
frm2mr/drift rmodel 122228
frm2mr/volmodels rmodel 122248
frm2mr/smile vol 144428 1=vol1 4=vol2
frm2mr/frtb frtb 122368 1=var7+frtb1
frm2mr/varvalidation backtest 123668
frm2mr/pit backtest 133338
frm2mr/reghedge4 rhedge 133358
frm2mr/arbtrees rtree 133378
frm2mr/shape shape 122248
frm2mr/gaussplus rmodel 122368
frm2mr/frtbfinal frtb 132638
frm2cr/decision crisk 122658 2=loan2 4=dealer5
frm2cr/analyst borrower 122338 1=borrower1 4=fininst2+borrower3
frm2cr/capital ecap 133338 1=crisk3 2=cport1
frm2cr/ratings rating 142338 3=score3 4=merton3
frm2cr/derivatives cport 133378 1=merton3 2=merton4+corpb3 4=cds2
frm2cr/spread spread 123358 2=pd3 3=pd3
frm2cr/portfolio cport 113358 1=cport2 4=cport5
frm2cr/structured cdo 122348
frm2cr/counterparty cexp 122668 1=cexp1 3=cnet1 4=cva1
frm2cr/netting cnet 122668
frm2cr/margin cnet 122668
frm2cr/exposure cexp 122668 1=cexp3
frm2cr/cva cva 132358
frm2cr/cpstress cexp 135558 2=cexp3 3=cva5
frm2cr/scoring score 123478
frm2cr/transfer ctrans 122278 1=ctrans5 2=cds7 3=cdo7 4=abs2
frm2cr/securitisation abs 126458 2=abs6 4=mbs5
frm2cr/subprime subprime 152228 1=subprime5
frm2cr/fundamentals crisk 121668 1=crisk1
frm2cr/governance loan 126628
frm2cr/management loan 152648
frm2cr/modelling crisk 122368 1=pd2 2=score2 3=pd1 4=model3
frm2cr/scoringrating rating 142348 1=rating4 3=score1 4=score4
frm2cr/countryrisk country 122458
frm2cr/defaultprob pd 133338 4=merton4
frm2cr/creditvar cport 133338 1=rating4
frm2cr/derivcredit cva 126258 3=copula7
frm2cr/creditderiv cds 132348 3=cdo3 4=cdo4
frm2cr/derivatives2 dmkt 122658 3=cnet6 4=dealer5
frm2cr/ccp dmkt 126658
frm2or/intro op 122468 4=op6
frm2or/governance op 122228 4=rgov2
frm2or/identification opmeas 122238
frm2or/measurement opmeas 132238 4=opcap3
frm2or/mitigation opmit 126628
frm2or/reporting opmit 122238
frm2or/integrated erm 122368 2=ecap2 3=stress7 4=op6
frm2or/cyber cyber 122668
frm2or/cybercase cyber 122258
frm2or/aml aml 123668
frm2or/fraudcase aml 162258
frm2or/outsourcing third 156668
frm2or/thirdparty third 122258
frm2or/investor conduct 122558 3=conduct5
frm2or/modelguidance model 153668
frm2or/modelcase model 125558 1=disaster2+model5
frm2or/bankstress capplan 123328
frm2or/raroc ecap 133328
frm2or/ecframeworks ecap 122358
frm2or/planning capplan 123668
frm2or/basel basel 122238 2=frtb2
frm2or/basel3 basel3 122228 1=frtb2 4=basel33
frm2or/reforms baselfin 122228 3=cva8+baselfin2
frm2or/sma opcap 133238
frm2lq/liquidity liqrisk 122358 3=basel32
frm2lq/leverage spiral 123558 1=liqrisk2 2=repo2
frm2lq/indicators ewi 122668
frm2lq/investment binv 122768
frm2lq/reserves liqman 133268
frm2lq/intraday intraday 123668
frm2lq/monitoring liqman 122338
frm2lq/dealer dealer 125568
frm2lq/stresstest lstress 122368
frm2lq/reporting ewi 122438 4=lstress4
frm2lq/cfp lstress 166668
frm2lq/deposits deposit 123368
frm2lq/nondeposit deposit 123358
frm2lq/repo repo 122658
frm2lq/ltp ltp 122338
frm2lq/dollar cip 123568 2=cswap7
frm2lq/cip cip 123258 1=cswap2 4=cip5
frm2lq/alm alm 133468
frm2lq/illiquid liqprem 125478 2=smooth5 4=altalloc7
frm2im/factortheory factor 113358 2=capm5
frm2im/factors factor 122228
frm2im/alpha active 133348 1=active1 4=eff4+factor5
frm2im/construction eqcons 133348 2=tcost5+eqcons6
frm2im/analytical vardec 133378
frm2im/budgeting riskbud 122368 2=hf5
frm2im/monitoring riskbud 122348 4=liqrisk3
frm2im/evaluation perf 123448 3=perf5 4=attrib3
frm2im/hedgefunds hf 125258
frm2im/duediligence ddproc 153238 3=ddops3 4=ddops8
frm2im/fraud ddfraud 134458
frm2im/hfstrategies hf 122228 1=hfeq2 2=hfevent2 3=hfrv2 4=hfmacro2
frm2im/hfrisk hf 152258 2=fundreg7
frm2im/privatecredit pcred 122558 3=nonbank5 4=nonbank6
frm2im/privatemarkets pe 123458 2=pacing3 3=altperf3
frm2im/distress distress 153368 1=distress1 2=score3
frm2im/madoff ddfraud 125368
frm2im/scenarios stress 134378
frm2im/fundliquidity liqfund 152668
frm2ci/ai ai 175568
frm2ci/nonbank nonbank 122568
frm2ci/geopolitical geo 145568 1=geo4 2=geo7
frm2ci/debt fiscal 133558 2=monet6
frm2ci/digital chain 122258 2=defi2 3=defi2 4=chain8
frm2ci/resilience cyber 155568
cfa1/rates ret 122335348888 1=rate2 5=ret5+altperf5
bnp/penz money 133327688 5=bank5 6=money4
bnp/makro macro 133346588 4=fxreg5 5=fxpar7 6=fxreg3
bnp/hozamok ret 1323333333888 4=rate3 5=tvm3 9=bprice2
bnp/hozamgorbe curve 12333244588 5=shape1 6=shape2 7=bcurve4 8=eff2
bnp/kotvenyek bprice 123333333588 3=carry3+bprice3 4=byield3 6=dur3 7=dur3 8=bport5 9=ldi3 10=bprice5 11=bprice8
bnp/capm capm 1233333888 1=mpt1 2=mpt3 7=capm1 9=capm8
bnp/faktor factor 132233627158 6=factor6 7=factor2 9=factor1 10=factor5 11=factor8
bnp/swap irs 1282733358 5=cswap3 9=irs8
bnp/kifizetes opt 122233458 1=fwd2 3=ostrat3 4=parity3 5=obound3 6=obound4 8=opt8
bnp/crr bino 133333458 5=amer3 6=bino4 8=bino8
bnp/bsm bsm 1233323458 5=vol3 6=fxrisk3+bsm2 9=bsm8
bnp/gorogok greeks 123663358 1=greeks2 2=greeks3 5=numer3 6=numer3 8=greeks8
pkk/t01 varcalc 123333358 1=rbasic2 2=stoch2 3=dist7 4=mstat5 5=sim3 8=varcalc8
pkk/t02 var 11233858
pkk/t03 varcalc 13333358 2=vardec3 3=mapping3 4=volest3 5=volest5
pkk/t04 mapping 12333333658 2=dur3 3=mapping3 5=nonpar2 6=nonpar3 7=mapping4 8=rhedge6
pkk/t05 varcalc 12333333758 1=bsm1 2=greeks5 3=mapping3 6=disaster2 7=bsm4 8=var7
pkk/t06 frtb 122233233358 1=basel1 2=basel8 5=frtb4 7=frtb1
pkk/t07 frtb 13233333333858 11=frtb8
pkk/t08 basel 1222333342858 6=cport3 8=loan3 9=basel32 10=basel8
pkk/t09 pd 123333338338858 1=crisk3 6=crisk3 7=cds2 8=cds3 9=pd3 10=pd4 11=cds7 12=cds8 13=pd5 14=pd8
pkk/t10 merton 12333333558 6=merton2 7=merton7
pkk/t11 cport 1333333324858 1=rating4 7=spread5 8=basel2
pkk/t12 cexp 122662355868658 1=cexp3 2=dmkt2 3=cnet4 4=dmkt6 5=cnet6 6=cva3 7=cva3 8=cva5 9=cva2 10=cva8 11=cnet6 12=dmkt8 13=cexp5 14=cexp8
pkk/t13 op 122333636858 2=opcap2 3=opcap8 4=opmeas3 5=opmeas3 6=opmit6 7=opcap3 8=opmit6 9=op8
pkk/t14 spiral 123233333658 8=basel38 9=spiral6 10=spiral5
pkk/t15 stress 1123323684858 7=stress6 8=capplan8 9=capplan3 10=stress8 11=stress5
pkk/t16 rgov 122263333858 2=erm2 3=erm2 4=rgov2 5=rgov3 6=sim3 7=rgov3 8=boot7 9=rgov8
pfm/diszkret stoch 1222333858 6=bino2
pfm/martingal stoch 1233333858 6=bino5
pfm/amerikai amer 123333858 4=amer2 5=stoch3
pfm/alaptetel carry 1223338858 3=stoch3 4=stoch2 5=stoch3 6=stoch3 7=carry6
pfm/crr bsm 13333858 1=bino3 2=parity3
pfm/wiener stoch 12333358
pfm/girszanov stoch 13333358 4=bsm3 5=multiopt3
pfm/numerikus numer 133333858 4=varcalc3
pfm/orok amer 13333758 3=pathdep3 4=optim3
kamat/alapok rmodel 12333858 1=curve3 3=irs3 4=rexot1 5=irs8
kamat/vasicek rmodel 12336858 3=rmodel6 4=rmodel3
kamat/cir rmodel 122333758 6=pd3
kamat/tobbfaktor rmodel 12233358 5=rexot3
kamat/fa rexot 12333458
kamat/kalibracio rmodel 1333858
aring/stabilis stable 12223332858
aring/evt evt 1223333758 7=ils3
aring/lasso modsel 133333358 5=passive3
aring/bootstrap boot 133533358
aring/kopula copula 122233258 5=cdo5+copula5
aring/randommatrix rmt 122233658 4=optim3
aring/varcvar var 123334358 4=var5 5=volest3 6=optim3
oko/kauzalitas causal 1255358 1=causal2 2=causal2 3=diag5 4=causal6 5=causal5
oko/kiserlet causal 1233355558
oko/panel panel 1533658
oko/phacking manytest 14535558 3=manytest6
oko/lasso modsel 123334358
oko/granger lead 12353358
oko/ic modsel 1222344758
oko/bootstrap boot 1233333458 5=lead3
oko/dy lead 12353358
frm/hedge fhedge 12153783888
alts:overview altb 2127128
alts:fees fund 334563
alts:perf altperf 2517443
alts:smooth smooth 1343443 5=smooth4
alts:bench attrib 1222258
alts:liquid liqprem 134766
alts:pacing pacing 1337648 4=pacing5
alts:risk altalloc 5365668 3=dmkt5 5=erm3
alts:dd ddproc 1255248 2=ddfraud5 3=ddfraud3 4=ddterms2
alts:access direct 244474
alts:tpa tpa 12738
alts:replic hfrep 322453 2=hffund2
alts:technical hfmacro 222243 2=hfmacro2
bonds:types anat 23262228 0=anat2+frn2 4=anat2+callput1+conv1
bonds:pricing bprice 343338
bonds:yields byield 23348 1=frn3 2=mm3
bonds:curve curve 3347118 4=shape1 5=shape2
bonds:duration dur 113253738 7=ldi3
bonds:embedded callput 1134553 5=conv1
bonds:mm mm 2338 2=repo2
bonds:markets bmkt 12222278 1=gov2 4=corpb2 5=gov2 6=index2
corp:forms forms 121253
corp:governance corpgov 112262518 7=esg1 8=corpgov5
corp:working wc 13243675
corp:capex capex 2333438 5=capex2
corp:structure capstr 3354438
corp:costcap wacc 133333358
corp:payout payout 1322653 5=payout6
corp:esg esg 1253248 0=corpgov2
corp:restructuring ma 21346238 5=buyout1
credit:basics crisk 1234363 3=spread1 4=pd2
credit:ratings rating 12342338 6=crisk3
credit:analysis borrower 13362248 2=corpb5 3=distress2 5=gov5 6=spread3
credit:corporate corpb 122245348
credit:scoring score 1233578
credit:merton merton 13433258
credit:intensity pd 1333428
credit:portfolio cport 113322533 5=copula2
credit:cds cds 13327758
credit:exposure cexp 233633 2=cnet2
credit:cva cva 3354238
credit:country country 12253478
credit:lending loan 122623738 5=loan6 7=borrower1
dd:process ddproc 122358
dd:invest ddproc 1335
dd:ops ddops 2235648
dd:terms ddterms 23526
dd:fraud ddfraud 2153656
dd:cases ddfraud 22222225 2=disaster2 3=disaster2+spiral5 6=dealer5+disaster2
dd:gp ddproc 453548 0=manager4+pe4
dd:standards ddops 1238674
dd:tail altalloc 5642666
derivs:types dbasic 112227788 1=fwd1 2=fwd2 3=irs1 4=opt1 5=cds1 7=dmkt2
derivs:carry carry 13333558 4=fxpar3
derivs:value fwd 4323338 3=ratefut3 4=ratefut3 5=ratefut3
derivs:swaps irs 12333337568 5=cswap3 6=eqswap3
derivs:futhedge fhedge 11533743 3=fhedge3
derivs:clearing dmkt 122652228 6=trade2
derivs:commodity cfut 1344758 3=comm4
derivs:fx fxq 1323358 2=fxpar1+fxq2 3=fxpar3 4=fxmodel2 5=fxrisk5
econ:markets firms 32345
econ:cycles cycle 13342254
econ:fiscal fiscal 223455
econ:monetary monet 122332565
econ:trade tradeint 12248
econ:fxregime fxreg 22337653 3=fxmodel2 4=fxmodel7
econ:growth growth 122348
econ:regulation regul 12252678
econ:geo geo 1225738
equity:markets system 12222268 2=trade2 3=trade3 4=trade3 5=trade2 7=trade8
equity:indexes index 23278
equity:efficiency eff 12245573 5=behav5+eff5 6=eff7 7=eff6
equity:shares common 1222538 1=pref2 2=pe1 3=dr2 6=ret3
equity:issuance issue 2222458 2=payout2 3=payout8 4=common4 5=trade5
equity:industry industry 1343237 5=industry7
equity:company analysis 1233443728 3=analysis4 6=analysis5 7=forecast3 8=report2
equity:approaches eqval 12333278
equity:ddm ddm 3423374
equity:fcf fcf 123338
equity:multiples mult 33333378
equity:residual resid 134378
equity:private privval 133368
ethics:trust trust 12215338
ethics:code code 1236248
ethics:s1 s1 222225
ethics:s2 s2 224
ethics:s3 s3 2222248
ethics:s45 s4 2228
ethics:s67 s5 222222224 3=s62 4=s62 5=s62 6=s72 7=s72
ethics:amc amc 212638 1=principles2
ethics:regulation fundreg 12222848 4=hffund8 5=fundreg7
ethics:esg esg 22251415744
fsa:process fsa 1232263
fsa:income income 224343
fsa:balance balance 223243
fsa:cashflow cash 33343
fsa:inventory inv 224378
fsa:longlived longl 23222374
fsa:leases liab 232223 2=benefit1 3=benefit2
fsa:taxes tax 134738 4=tax4
fsa:quality quality 11253363
fsa:ratios ratio 232758
fsa:model fmodel 13333568
fsa:intercorp interco 222478 3=interco2
fsa:pensions benefit 123738 4=benefit2
fsa:multinat multinat 1234578
fsa:banks fininst 1323 2=fininst2
fsa:integrate integ 233343578
hf:industry hf 12257575 2=hf2 3=hf4
hf:equity hfeq 1223258 1=eff4
hf:event hfevent 22223
hf:relval hfrv 22253 0=hfrv2+conv7 1=hfrv2+volprod7
hf:macro hfmacro 224458
hf:funds hffund 32356548 2=active6
liq:lever spiral 123566
liq:monitor liqman 23338
liq:stresst lstress 233536
liq:reports ewi 122338 5=ewi8
liq:dealerfail dealer 122568
liq:ewi ewi 12658
liq:reserve liqman 333326 4=liqman8 5=liqman6
liq:intraday intraday 122366
liq:cfp lstress 6666668
liq:repo repo 226257
liq:dollar cip 326155
liq:deposit deposit 13427
liq:invest binv 23765
liq:price ltp 133678
lq:banks bank 1256278
lq:insurance insur 22523 3=pension2
lq:liqrisk liqrisk 22523 2=spiral1
lq:manage liqman 1232533 4=ewi2
lq:stress lstress 22636 3=intraday1
lq:funding deposit 2323
lq:ltp ltp 13263
lq:alm alm 3373 2=binv1
lq:funds liqfund 136368
ml:basics ml 2654258
ml:supervised super 22222223 0=modsel3
ml:unsup unsup 22278
ml:neural neural 223228
ml:text text 12232578
mr:measures var 2225358
mr:methods varcalc 333458
mr:nonparam nonparam 23348
mr:evt evt 33358
mr:backtest backtest 35833368
mr:mapping mapping 1222357 6=mapping8
mr:decomp vardec 123778 3=riskbud2 4=riskbud6
mr:corr corr 12458 1=multiopt2
mr:copulas copula 1233558 5=gfc5+copula5
mr:frtb frtb 1123365
mr:stress stress 237868 3=capplan2
op:ident opmeas 12232
op:measure opmeas 222337
op:mitigate opmit 25266
op:report opmit 1233158 4=conduct1
op:resil op 12625
op:cyber cyber 226835
op:equifax cyber 25568
op:aml aml 12236
op:fraud aml 225668
op:third third 12258
op:invest conduct 2222256
op:valid model 336655
options:types opt 12222218 5=barrier1+pathdep1
options:payoff opt 3333144
options:bounds obound 233238 3=amer2 4=amer3
options:parity parity 2237
options:binomial bino 3333238 2=bino3
options:bsm bsm 111333333333552283
options:greeks greeks 2222235268
options:vol vol 1322475
options:exotics barrier 22222222223 3=pathdep2 4=pathdep2 5=pathdep2 6=multiopt2 7=pathdep2 8=volprod2 9=barrier3 10=barrier8+pathdep8
options:strategies ostrat 222738
orisk:basics rbasic 12132458
orisk:firm rgov 1132657 5=disaster5 6=rgov4
orisk:erm erm 122358
orisk:disasters disaster 222222255
orisk:oprisk op 2233682 3=opcap2 4=opmit2 5=opmit8 6=opmeas3
orisk:modelrisk model 13625358
orisk:outsourcing third 226653 2=cyber1 3=cyber6 4=spiral1 5=cyber3
orisk:fincrime aml 12265 3=conduct1
orisk:ecap ecap 133268 4=capplan1
orisk:basel basel 222225 2=basel31 3=baselfin1 4=opcap1 5=basel34
orisk:ai ai 1155 1=nonbank1 2=fiscal5 3=ai5
pe:basics pe 1223428 5=direct2
pe:venture vc 122345
pe:buyout buyout 1234523
pe:exit exit 262278
pe:credit pcred 22632658
pe:assetlend abl 126253
pe:distressed distress 1522734
pe:digital chain 1222758 3=crypto3 4=crypto7 5=crypto2 6=crypto5
pe:defi defi 22258 1=crypto7
pe:special ils 122728 1=volprod7 2=struct4 3=propidx5 4=quantum1 5=struct3
port:mpt mpt 1333358
port:capm capm 1237558
port:factors factor 232758
port:process ips 1252228 4=funds2 5=alloc1
port:behav behav 226258
port:cme cme 25323333338 2=cme2 8=cme3+fxmodel7
port:alloc alloc 123237678 6=rebal1 8=riskbud2
port:optim optim 56223333 2=riskbud2 3=riskbud2 4=ldi3 5=wplan7 6=altalloc3
port:constraints rebal 122223756 5=rebal2 0=alloc6 1=alloc6 2=alloc6 3=alloc6 4=wtax7 7=behav7 8=wtax3
port:active active 123253
port:passive passive 12325 3=etf1
port:activeeq activeeq 222222343
port:construct eqcons 12356728
port:fimanage bport 123724768 2=ldi2 3=passive2 6=bcurve2
port:trade tcost 12232268
port:perf perf 22238 0=ret4 1=attrib1 2=attrib3 4=attrib8
port:manager manager 15322638 4=ddterms2 5=ddterms3 7=ddterms8
port:gips gips 1232678 5=gips1
port:macro macromkt 22222278 3=spread1
port:backtest btest 235387
port:institutions inst 2222268 0=pension1 1=swf1 2=endow1 3=insur7 6=endow3
port:swf perisk 2523668 1=esg5
quant:returns ret 2322343 0=rate2 4=rate3
quant:tvm tvm 323358
quant:moments mstat 222248
quant:probability prob 12322358 3=dist1 4=dist3
quant:dists dist 2222278
quant:multi multi 1233738
quant:sampling samp 1223358 4=boot1
quant:testing test 15323258 4=test2 5=indep3 6=manytest1
quant:regression reg 12343278
quant:multireg mreg 4355555274 2=diag5 3=diag5 4=diag5 5=diag5 6=diag5 8=modsel1
quant:simul sim 3463258 4=boot1
real:property prop 2222765
real:value propval 3334338 4=propfin3 5=propdev3
real:reit reit 23348
real:develop propdev 133353
real:natural natural 222583
real:infra infra 12222358
real:ip ip 22223
reg:basel1 basel 222225 4=frtb2 5=basel5
reg:basel2 basel 233625 4=opcap2
reg:basel3 basel3 222325 3=cva8
reg:liqreg basel3 336
reg:reforms baselfin 22335 3=cva8
reg:sma opcap 122
reg:raroc ecap 333357
reg:capplan capplan 1232
reg:ecagg ecap 2555
secur:process abs 112262243 1=abs2 7=abs4
secur:mortgage mbs 1352338
secur:cmo cmo 222233 4=propfin2
secur:cdo cdo 2234553
secur:transfer ctrans 222678
secur:subprime subprime 1225568 4=subprime5
secur:eqlinked struct 122358
ts:stationary ts 122223258
ts:nonstat nonstat 1652338
ts:garch volest 1523325333
tsm:trees rtree 13334538
tsm:models rmodel 222123
tsm:shape shape 222434
tsm:hedge rhedge 2222473 5=bcurve2
wealth:client client 1225748
wealth:capital wplan 1352788
wealth:tax wtax 1232348 4=wplan3
wealth:risks wrisk 1223578
wealth:concentrated conc 1122228 5=wtax2
wealth:transfer transfer 122227
wealth:family family 12226225
`);
