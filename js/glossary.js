/* Definíciók, amelyek egérrel rámutatva (mobilon koppintva) megjelennek.
   1) Képletváltozók: a KaTeX renderelés előtt a preprocess() a felismert szimbólumokat
      \htmlData{g=kulcs}{...} csomagolásba teszi, a kulcsból a define() állítja elő a magyarázatot.
   2) Fogalmak a szövegben: a TERMS lista szavait a decorateTerms() jelöli meg. */
(function () {
  const SUB = {
    M: 'a piaci portfólióé', i: 'az i. értékpapíré', j: 'a j. értékpapíré', P: 'a portfólióé',
    D: 'a kötvényalapé (D)', E: 'a részvényalapé (E)', C: 'a teljes portfólióé (kockázatos rész + kockázatmentes)',
    L: 'tőkeáttétellel (adóssággal) együtt', U: 'tőkeáttétel nélkül (adósságmentes cégé)',
    iM: 'az i. értékpapír és a piac között', DE: 'a kötvény- és a részvényalap között', T: 'T időtávra',
  };
  const BASE = {
    beta: ['Béta (β)', 'A piaci kockázatra való érzékenység: Cov(rᵢ, r_M) / σ_M². Ha a piac 1%-kal nő, az eszköz várhatóan β%-kal.'],
    betahat: ['Becsült béta (β̂)', 'A regresszióból, múltbeli adatokból kapott béta. Mintavételi hibája van.'],
    sigma: ['Szórás (σ)', 'A hozam ingadozásának mértéke, a variancia gyöke. A teljes kockázatot méri.'],
    sigmae: ['Egyedi kockázat σ(e)', 'A regresszió reziduumának szórása: a vállalatspecifikus, diverzifikálható kockázat.'],
    rho: ['Korreláció (ρ)', 'Két hozam együttmozgásának erőssége −1 és +1 között. Cov / (σ₁σ₂).'],
    alpha: ['Alfa (α)', 'A CAPM által indokolt hozam feletti többlethozam. α > 0: alulárazott, α < 0: túlárazott.'],
    alphahat: ['Becsült alfa (α̂)', 'A regressziós egyenes tengelymetszete: a többlethozam, ha a piaci többlethozam nulla.'],
    Er: ['Várható hozam E(r)', 'A hozam várható értéke: amit átlagosan elvárunk egy periódus alatt.'],
    r: ['Hozam (r)', 'Egy periódus alatti százalékos értékváltozás, osztalékkal együtt.'],
    R: ['Többlethozam (R)', 'A kockázatmentes hozam feletti hozam: R = r − r_f.'],
    Rbar: ['Átlagos többlethozam', 'A mintabeli többlethozamok számtani átlaga.'],
    w: ['Súly (w)', 'A vagyon mekkora hányada van az adott eszközben. A súlyok összege 1; negatív súly = short pozíció.'],
    cov: ['Kovariancia', 'Két hozam együttmozgása: E[(r₁ − E r₁)(r₂ − E r₂)]. Pozitív, ha jellemzően együtt nőnek.'],
    corr: ['Korreláció', 'A standardizált kovariancia, −1 és +1 között.'],
    r2: ['R² (determinációs együttható)', 'A részvény varianciájának az a hányada, amit a piac mozgása magyaráz: β²σ_M² / σᵢ².'],
    S: ['Sharpe-mutató', 'Egységnyi teljes kockázatra jutó kockázati prémium: (E(r) − r_f) / σ.'],
    N: ['N', 'A portfólióban lévő részvények száma.'],
    A: ['Kockázatkerülési együttható (A)', 'Mennyire nem szereti a befektető a kockázatot. Nagyobb A = kevesebb kockázatos eszköz.'],
    y: ['Kockázatos arány (y)', 'A vagyon kockázatos portfólióba fektetett hányada, a többi kockázatmentes.'],
    T: ['Társasági adókulcs (T)', 'A nyereséget terhelő adó aránya; az adósság kamata adópajzsot ad.'],
    DE: ['D/E (tőkeáttétel)', 'Az adósság és a saját tőke piaci értékének aránya.'],
  };
  const SPECIAL = {
    'r-f': ['Kockázatmentes hozam (r_f)', 'A biztos befektetés hozama, pl. rövid lejáratú állampapír. Béta = 0.'],
    'Er-M': ['Piaci várható hozam E(r_M)', 'A piaci portfólió várható hozama. E(r_M) − r_f a piaci kockázati prémium.'],
    'beta-M': ['Piaci béta', 'A piaci portfólió bétája definíció szerint 1.'],
  };
  // Ugyanez angolul, az egyetemi fejezetek angol változataihoz (glossary: { lang: 'en', common: true, ... })
  const EN = {
    SUB: {
      M: 'of the market portfolio', i: 'of security i', j: 'of security j', P: 'of the portfolio',
      D: 'of the bond fund (D)', E: 'of the equity fund (E)', C: 'of the complete portfolio (risky part + risk-free)',
      L: 'levered (with debt)', U: 'unlevered (of the debt-free company)',
      iM: 'between security i and the market', DE: 'between the bond and the equity fund', T: 'for the horizon T',
    },
    BASE: {
      beta: ['Beta (β)', 'The sensitivity to market risk: Cov(rᵢ, r_M) / σ_M². If the market rises by 1%, the asset is expected to rise by β%.'],
      betahat: ['Estimated beta (β̂)', 'The beta obtained from a regression on past data. It has a sampling error.'],
      sigma: ['Standard deviation (σ)', 'The measure of the fluctuation of the return, the square root of the variance. It measures total risk.'],
      sigmae: ['Idiosyncratic risk σ(e)', 'The standard deviation of the regression residual: the firm-specific, diversifiable risk.'],
      rho: ['Correlation (ρ)', 'The strength of the joint movement of two returns, between −1 and +1. Cov / (σ₁σ₂).'],
      alpha: ['Alpha (α)', 'The return in excess of what the CAPM justifies. α > 0: underpriced, α < 0: overpriced.'],
      alphahat: ['Estimated alpha (α̂)', 'The intercept of the regression line: the excess return when the excess return of the market is zero.'],
      Er: ['Expected return E(r)', 'The expected value of the return: what we expect on average over one period.'],
      r: ['Return (r)', 'The percentage change in value over one period, including dividends.'],
      R: ['Excess return (R)', 'The return above the risk-free rate: R = r − r_f.'],
      Rbar: ['Average excess return', 'The arithmetic mean of the excess returns in the sample.'],
      w: ['Weight (w)', 'The proportion of wealth held in the given asset. The weights add up to 1; a negative weight is a short position.'],
      cov: ['Covariance', 'The joint movement of two returns: E[(r₁ − E r₁)(r₂ − E r₂)]. Positive if they typically rise together.'],
      corr: ['Correlation', 'The standardised covariance, between −1 and +1.'],
      r2: ['R² (coefficient of determination)', 'The proportion of the variance of the share explained by the movement of the market: β²σ_M² / σᵢ².'],
      S: ['Sharpe ratio', 'Risk premium per unit of total risk: (E(r) − r_f) / σ.'],
      N: ['N', 'The number of shares in the portfolio.'],
      A: ['Risk aversion coefficient (A)', 'How much the investor dislikes risk. A larger A means less of the risky asset.'],
      y: ['Risky proportion (y)', 'The proportion of wealth invested in the risky portfolio; the rest is risk-free.'],
      T: ['Corporate tax rate (T)', 'The rate of tax on profit; the interest on debt gives a tax shield.'],
      DE: ['D/E (leverage)', 'The ratio of the market values of debt and equity.'],
    },
    SPECIAL: {
      'r-f': ['Risk-free rate (r_f)', 'The return of a safe investment, for example a short-term government security. Its beta is 0.'],
      'Er-M': ['Expected market return E(r_M)', 'The expected return of the market portfolio. E(r_M) − r_f is the market risk premium.'],
      'beta-M': ['Market beta', 'The beta of the market portfolio is 1 by definition.'],
    },
    TERMS: [
      ['systematic risk', 'Systematic (market) risk', 'Risk that affects the whole economy (interest rates, inflation, the business cycle). It cannot be removed by diversification, so it earns a risk premium.'],
      ['idiosyncratic risk', 'Idiosyncratic (firm-specific) risk', 'Risk that comes from the affairs of a single company. With many shares it averages out, so it earns no premium.'],
      ['firm-specific risk', 'Firm-specific (idiosyncratic) risk', 'Risk that comes from the affairs of a single company. With many shares it averages out, so it earns no premium.'],
      ['diversification', 'Diversification', 'Spreading wealth over many assets that do not move together perfectly, which reduces the risk of the portfolio.'],
      ['risk premium', 'Risk premium', 'The expected return in excess of the risk-free rate that investors require for taking risk.'],
      ['excess return', 'Excess return', 'The return above the risk-free rate: r − r_f.'],
      ['market portfolio', 'Market portfolio (M)', 'The portfolio containing every risky asset in proportion to its market value. In practice a broad index approximates it.'],
      ['efficient frontier', 'Efficient frontier', 'The portfolios for which no higher expected return can be reached at the given risk.'],
      ['Sharpe ratio', 'Sharpe ratio', 'Risk premium per unit of total risk: (E(r) − r_f) / σ. The slope of the capital allocation line.'],
      ['SML', 'SML (Security Market Line)', 'Expected return as a function of beta. It holds for every asset.'],
      ['CML', 'CML (Capital Market Line)', 'Expected return as a function of standard deviation, for efficient portfolios only.'],
      ['SCL', 'SCL (Security Characteristic Line)', 'The regression line of the excess return of a share on that of the market; its slope is beta, its intercept alpha.'],
      ['capital allocation line', 'Capital allocation line (CAL)', 'The mixtures of the risk-free asset and a risky portfolio in the plane of standard deviation and return.'],
      ['covariance', 'Covariance', 'The measure of the joint movement of two returns. The numerator of beta.'],
      ['correlation', 'Correlation', 'The covariance divided by the product of the two standard deviations; a number between −1 and +1.'],
      ['underpriced', 'Underpriced', 'Its price is too low for its risk, so its expected return is above the SML (α > 0).'],
      ['overpriced', 'Overpriced', 'Its price is too high for its risk, so its expected return is below the SML (α < 0).'],
      ['index model', 'Index model', 'The single-factor model of Sharpe: Rᵢ = αᵢ + βᵢR_M + eᵢ. Shares are correlated only through the market.'],
      ['adjusted beta', 'Adjusted beta', 'The estimated beta pulled towards 1: ⅔β̂ + ⅓. Betas tend towards 1 over time.'],
      ['leverage', 'Leverage', 'Using debt for financing. It increases the risk and the beta of the shares.'],
      ['separation theorem', 'Separation theorem', 'The choice of the optimal risky portfolio does not depend on the risk tolerance of the investor, which decides only the mixing proportion.'],
      ['standard error', 'Standard error', 'The sampling standard deviation of an estimate: how much it would vary from sample to sample.'],
    ],
  };
  // Témánkénti kiegészítés: egy téma saját jelöléseit (pl. G, P, y) és fogalmait itt adja meg.
  // KT.glossary.setLocal({ defs: { kulcs: [cím, magyarázat] }, symbols: [[regex-szöveg, kulcs]], terms: [[szótő, cím, magyarázat]] })
  // lang: 'en' esetén csak a téma saját (angol) meghatározásai élnek, a közös lista csak common: true mellett (EN).
  let LOCAL = { defs: {}, rules: [], terms: [], kc: {}, pre: '' };
  function setLocal(o) {
    o = o || {};
    const en = !!o.lang && o.lang !== 'hu';
    LOCAL = { en, own: en && !o.common, defs: o.defs || {}, terms: o.terms || [], strict: !!o.strict, pre: o.pre || '', kc: {},
      rules: (o.symbols || []).map(([re, key]) => [new RegExp(re, 'g'), () => key]) };
  }
  // a fejezet további jelei a js/syms táblázataiból; a fejezet saját meghatározásai elsőbbséget élveznek.
  // a *-gal végződő azonosító (pl. frm1*) minden így kezdődő fejezetre érvényes, a legáltalánosabb utolsóként
  function extend(id, impl) {
    const g = impl && impl.glossary, T = KT.symTable || {}, L = (T[id] || []).concat(...Object.keys(T).filter(k => k.endsWith('*') && id.startsWith(k.slice(0, -1))).sort((a, b) => b.length - a.length).map(k => T[k])); if (!L.length || !g || g.more) return; g.more = true; g.defs = g.defs || {}; const S = g.symbols = (g.symbols || []).slice();
    L.forEach(([t, name, text], i) => { const k = 'm.' + i; g.defs[k] = [name, text]; S.push(KT.symRule([t[0] === '/' ? new RegExp(t.slice(1, -1)) : t, k])); });
  }
  // Hatókörök: ha egy oldalon több fejezet szakaszai állnak (js/explore.js), minden blokk a saját magyarázatait mutatja.
  // scope(név, készlet) eltárolja a készletet; a [data-gscope=név] elemben az érvényes, a vezérlők mozgatásakor is.
  const SCOPES = {};
  const scope = (name, o) => { if (!SCOPES[name]) { const prev = LOCAL; setLocal(o); SCOPES[name] = LOCAL; LOCAL = prev; } return name; };
  function useScope(el) { const s = el && el.closest && el.closest('[data-gscope]'); if (s && SCOPES[s.dataset.gscope]) LOCAL = SCOPES[s.dataset.gscope]; }
  ['pointerdown', 'mouseover', 'focusin', 'input', 'click', 'keydown'].forEach(e => document.addEventListener(e, ev => useScope(ev.target), true));
  // összetett kulcsok a közös szótárhoz: n.név, u.műveleti jel, x.általános jel, i.index, l.felső határ, d./h./b./w. + egy saját jel kulcsa
  function common(key) {
    const c = key[0], r = key.slice(2), D = KT.dict;
    if (c === 'p') return KT.pictures && KT.pictures.d[r]; if (c === 'n') return D.names[r]; if (c === 'u') return D.syms[r].slice(1); if (c === 'x') return D.soft[r];
    if (c === 'i') return r === 't' || r === 's' ? [`Index ${r}: time`, `The small ${r} shows the date or the period to which the value belongs.`] : [`Index ${r}`, `The small ${r} is a running number: it shows which element of the list is meant.`];
    if (c === 'c') return [`Case ${r}`, `One of the alternatives which the text compares, called ${r}.`]; if (c === 's') return [`Label: ${D.labels[r] || r}`, 'This is not a quantity but a word: it shows which value is meant.'];
    if (c === 'l') return [`Upper limit ${r}`, `The last value of the running number: the adding (or multiplying) ends at ${r}.`];
    const d = define(r); if (!d) return null; const T = d[0];
    return c === 'd' ? [`Tiny change of: ${T}`, 'The letter d in front means a very small change. ' + d[1]] : c === 'h' ? [`Estimate of: ${T}`, 'The hat means that the value is estimated from data, so it has an error. ' + d[1]] : c === 'b' ? [`Average of: ${T}`, 'The bar means an average. ' + d[1]] : [`Modified: ${T}`, 'The wave marks a modified version, see the text next to the formula. ' + d[1]];
  }
  function define(key) {
    if (LOCAL.defs[key]) return LOCAL.defs[key];
    if (key[1] === '.') return KT.dict ? common(key) : null;
    if (LOCAL.own) return null;
    const D = LOCAL.en ? EN : { SPECIAL, BASE, SUB };
    if (D.SPECIAL[key]) return D.SPECIAL[key];
    const [base, sub] = key.split('-');
    const b = D.BASE[base]; if (!b) return null;
    const s = sub && D.SUB[sub];
    return [b[0] + (s ? ' · ' + s : ''), b[1]];
  }

  // A felismert szimbólumok mintái (a sorrend számít: a hosszabbak előbb).
  const SUBRE = String.raw`(?:_\{([A-Za-z]{1,2})\}|_([A-Za-z]))?`;
  const RULES = [
    [new RegExp(String.raw`\\sigma(?:\^2)?\(e(?:_i)?\)`, 'g'), () => 'sigmae'],
    [new RegExp(String.raw`\\hat\\beta`, 'g'), () => 'betahat'],
    [new RegExp(String.raw`\\hat\\alpha`, 'g'), () => 'alphahat'],
    [new RegExp(String.raw`\\(beta|sigma|rho|alpha)(?![A-Za-z])` + SUBRE, 'g'), (m, b, s1, s2) => b + ((s1 || s2) ? '-' + (s1 || s2) : '')],
    [new RegExp(String.raw`E\(r_(?:\{([A-Za-z])\}|([A-Za-z]))\)`, 'g'), (m, s1, s2) => 'Er-' + (s1 || s2)],
    [new RegExp(String.raw`\\bar R_([A-Za-z])`, 'g'), (m, s) => 'Rbar-' + s],
    [new RegExp(String.raw`(?<![A-Za-z\\{])([rRw])_(?:\{([A-Za-z])\}|([A-Za-z]))`, 'g'), (m, b, s1, s2) => b + '-' + (s1 || s2)],
    [new RegExp(String.raw`\\operatorname\{(Cov|Corr)\}`, 'g'), (m, n) => n.toLowerCase()],
    [new RegExp(String.raw`(?<![A-Za-z\\])R\^2`, 'g'), () => 'r2'],
    [new RegExp(String.raw`(?<![A-Za-z\\])S_P`, 'g'), () => 'S-P'],
  ];
  // Kézzel jelölt képlettag: @{kulcs|tex}; a magyarázata a defs-ben LOCAL.pre + kulcs alatt van. Egymásba ágyazható.
  function preprocess(tex) {
    const at = tex.indexOf('@{'); if (at < 0) return auto(tex);
    const bar = tex.indexOf('|', at), k = close(tex, at + 1);
    const key = LOCAL.pre + tex.slice(at + 2, bar), body = preprocess(tex.slice(bar + 1, k));
    return auto(tex.slice(0, at)) + (define(key) ? `{\\htmlData{g=${key}}{${body}}}` : body) + preprocess(tex.slice(k + 1));
  }
  // a tex[i] nyitó kapcsos zárójel párja
  function close(tex, i) { let d = 0, k = i; for (; k < tex.length; k++) { if (tex[k] === '\\') k++; else if (tex[k] === '{') d++; else if (tex[k] === '}' && !--d) break; } return k; }
  // a függvénynevek és összegjelek operátorok maradnak, hogy a térközük és a határaik a helyükön legyenek
  const OP1 = /^\\(ln|log|exp|Pr|sin|cos|tan|arcsin|arctan|sinh|cosh|tanh|arg|int)$/, OP2 = /^\\(max|min|sup|inf|lim|det|sum|prod)$/;
  const wrap = (k, tok) => OP1.test(tok) ? `\\mathop{\\htmlData{g=${k}}{${tok}}}\\nolimits ` : OP2.test(tok) ? `\\operatorname*{\\htmlData{g=${k}}{${tok}}}` : `{\\htmlData{g=${k}}{${tok}}}`;
  // szövegként vagy névként álló részek, amelyekben nem keresünk jelet
  const KEEP = /\\\\\s*\[[^\]]*\]|\\begin\s*\{(?:array|alignedat|subarray)\}\s*\{[^{}]*\}|\\(?:text\w*|operatorname\*?|mathrm|mathcal|mathbb|htmlClass|htmlData|begin|end|class|color)\s*\{[^{}]*\}|\\(?:hspace|vspace|kern)\s*\{?[-\d.a-z]+\}?/g;
  // --- közös szótár (js/terms.js) az angol oldalakon
  const DICT = () => (LOCAL.en && KT.dict) || null;
  let SYMS = null;
  const syms = () => SYMS || (SYMS = KT.dict.syms.map(([t], i) => [new RegExp(t.replace(/\\/g, '\\\\') + '(?![A-Za-z])', 'g'), () => 'u.' + i]));
  // egy betű vagy \parancs helyi meghatározásának kulcsa
  function keyOf(t) {
    if (LOCAL.kc[t] !== undefined) return LOCAL.kc[t]; let k = null;
    for (const [re, key] of LOCAL.own ? LOCAL.rules : LOCAL.rules.concat(RULES)) { re.lastIndex = 0; const m = re.exec(t); if (m && m.index === 0 && m[0] === t) { const q = key(...m); if (define(q)) { k = q; break; } } }
    return (LOCAL.kc[t] = k);
  }
  // Összeírt betűk (rT, NPV): saját név, szótári név, vagy külön jelek, ha mindegyiknek van jelentése
  function word(w, nx) {
    const D = DICT(), k = keyOf(w); if (k) return `{\\htmlData{g=${k}}{${w}}}`;
    if (D && Object.prototype.hasOwnProperty.call(D.names, w)) return `{\\htmlData{g=n.${w}}{${w}}}`;
    if (w.length === 2 && w[0] === 'd' && keyOf(w[1]) && !keyOf('d')) return `{\\htmlData{g=d.${keyOf(w[1])}}{${w}}}`;
    // leghosszabb ismert kezdőszelet, majd a maradék
    const cut = (r, n) => { if (!r) return []; for (let l = r.length; l; l--) { const q = keyOf(r.slice(0, l)) || (r === 'e' && nx === '^' && 'x.e'); if (q) { const t = cut(r.slice(l), 0); if (t) return [[r.slice(0, l), q], ...t]; } } return null; };
    const c = /^[A-Z]{3,}$/.test(w) ? null : cut(w, 0);
    return c ? c.map(([t, q]) => `{\\htmlData{g=${q}}{${t}}}`).join('') : w;
  }
  const IDX = { t: 1, s: 1, i: 1, j: 1, k: 1, l: 1, m: 1, n: 1, h: 1 };
  // ctx: 'sub' = alsó index, 'lim' = összegjel felső határa
  function auto(tex, ctx) {
    tex = tex.replace(/\\([dt]?frac)\s+([A-Za-z])\s*([A-Za-z\d])/g, '\\$1{$2}{$3}').replace(/([_^][A-Za-z])(?=[A-Za-z])/g, '$1 ');  // w_iw_j: az index egyetlen betű, utána új jel kezdődik
    const keep = [...tex.matchAll(KEEP)].map(m => [m.index, m.index + m[0].length]), inKeep = i => keep.some(([a, b]) => i > a && i < b), en = !!DICT();
    // egymás mellé írt betűk, amelyek nem parancsnevek
    const words = en ? [...tex.matchAll(/(?<!\\[A-Za-z]*)[A-Za-z]{2,}/g)].filter(m => !inKeep(m.index)).map(m => [m.index, m.index + m[0].length, m[0]]) : [];
    const rules = (LOCAL.own ? LOCAL.rules : LOCAL.rules.concat(RULES)).concat(en ? syms() : []);
    // egyetlen menetben: minden pozíción a legkorábbi találatot csomagoljuk
    let out = '', i = 0, big = false;
    while (i < tex.length) {
      let best = null;
      for (const [re, key] of rules) {
        re.lastIndex = i; let m = re.exec(tex);
        // szó belsejében kezdődő vagy a szót félbevágó találat nem számít (NPV-ben az N), kivéve az összetett jelet (KN(d_1))
        while (m && m[0] && (inKeep(m.index) || (en && words.some(([a, b]) => m.index >= a && m.index < b && !(m.index === a && m.index + m[0].length >= b) && !/[^A-Za-z]/.test(m[0]))))) m = re.exec(tex);
        if (m && (!best || m.index < best.m.index || (m.index === best.m.index && m[0].length > best.m[0].length))) best = { m, key };
      }
      const at = best ? best.m.index : tex.length;
      if (en) {
        // alsó index és ékezetes jel saját magyarázattal
        const plain = plainStep(tex, i, at, keep, words, ctx, big);
        if (plain) { out += plain.out; i = plain.i; big = false; continue; }
      }
      if (!best) { out += tex.slice(i); break; }
      const k = best.key(...best.m);
      let tok = best.m[0];
      const pw = tex.slice(best.m.index + tok.length).match(/^\^(?:\{[\d*']*\}|[0-9*])/);  // a négyzetet is a szimbólumhoz vesszük; a betűs kitevő külön kap magyarázatot
      if (pw && !OP2.test(tok)) tok += pw[0];
      out += tex.slice(i, best.m.index) + (define(k) ? wrap(k, tok) : tok);
      i = best.m.index + tok.length; big = /^\\(sum|prod|int)$/.test(tok);
    }
    return out;
  }
  // A következő saját szabály (at) előtti első olyan rész, amelyet az általános szótár old fel
  function plainStep(tex, i, at, keep, words, ctx, big) {
    const re = /\\(hat|widehat|bar|overline|tilde|widetilde)\s*(?:\{(\\?[A-Za-z]+)\}|(\\[A-Za-z]+|[A-Za-z]))|\\(?:text|mathrm|mathbb|mathcal|operatorname)\s*\{([A-Za-z]+)\}|\\[A-Za-z]+|[_^](\{)?|[A-Za-z]+/g;
    re.lastIndex = i; let m;
    while ((m = re.exec(tex)) && m.index <= at) {
      const a = m.index, t = m[0], pre = tex.slice(i, a), kp = keep.find(([x, y]) => a >= x && a < y);
      if (kp && !m[4]) { re.lastIndex = kp[1]; continue; }
      if (m[1]) {
        const b = m[2] || m[3], k = a < at ? keyOf(b) : null; if (!k) { if (a >= at) return null; re.lastIndex = a + 1 + m[1].length; continue; }
        return { out: `${pre}{\\htmlData{g=${/hat/.test(m[1]) ? 'h' : /tilde/.test(m[1]) ? 'w' : 'b'}.${k}}{${t}}}`, i: a + t.length };
      }
      if (m[4]) { const q = a < at && keyOf(m[4]); if (q) return { out: `${pre}{\\htmlData{g=${q}}{${t}}}`, i: a + t.length }; if (a < at && Object.prototype.hasOwnProperty.call(KT.dict.names, m[4])) return { out: `${pre}{\\htmlData{g=n.${m[4]}}{${t}}}`, i: a + t.length }; if (a >= at) return null; continue; }
      if (t[0] === '_' || t[0] === '^') {
        if (a >= at) return null;
        if (m[5] && close(tex, a + 1) >= tex.length) { re.lastIndex = a + 2; continue; }  // a zárójel a kézzel jelölt tag (@{…}) után zárul
        const e = m[5] ? close(tex, a + 1) + 1 : tex[a + 1] === '\\' ? a + 1 + tex.slice(a + 1).match(/^\\(?:[A-Za-z]+|.)/)[0].length : a + 2, g = tex.slice(m[5] ? a + 2 : a + 1, m[5] ? e - 1 : e);
        if (/^\\(text|mathrm|operatorname|frac|sqrt)/.test(g) && !m[5]) return null;
        // az összegjel mindkét határa ugyanahhoz a jelhez tartozik
        const inner = auto(g, t[0] === '_' ? 'sub' : big ? 'lim' : ctx === 'sub' ? 'sub' : /[)\d]\s*$/.test(tex.slice(0, a)) ? 'pow' : undefined), rest = big && /^\s*[_^]/.test(tex.slice(e));
        if (rest) { const n = plainStep(tex, e, tex.length, keep, words, ctx, true); if (n) return { out: `${pre}${t[0]}{${inner}}${n.out}`, i: n.i }; }
        return { out: `${pre}${t[0]}{${inner}}`, i: e };
      }
      if (a >= at) return null;
      if (t[0] === '\\') { if (t === '\\Delta' && KT.dict.soft.Delta) return { out: `${pre}{\\htmlData{g=x.Delta}{\\Delta}}`, i: a + 6 }; if (t === '\\pi') return { out: `${pre}{\\htmlData{g=x.pi}{\\pi}}`, i: a + 3 }; continue; }
      if (t.length > 1) { if (ctx === 'sub' && /^[a-z]{3,}$/.test(t) && !keyOf(t)) return { out: `${pre}{\\htmlData{g=s.${t}}{${t}}}`, i: a + t.length }; const w = word(t, tex[a + t.length]); if (w !== t) return { out: pre + w, i: a + t.length }; if (Object.prototype.hasOwnProperty.call(KT.dict.labels, t)) return { out: `${pre}{\\htmlData{g=s.${t}}{${t}}}`, i: a + t.length }; if (ctx !== 'sub' || ![...t].every(c => IDX[c])) continue; return { out: pre + [...t].map(c => `{\\htmlData{g=i.${c}}{${c}}}`).join(''), i: a + t.length }; }
      // szokásos helyzetek, amelyekben a betű jelentése egyértelmű
      const nx = tex.slice(a + 1, a + 12), pv = tex.slice(Math.max(0, a - 8), a), P = !ctx || ctx === 'pow', soft = !P ? '' : /^\s*(\\ )?:/.test(nx) && /^[A-Z]$/.test(t) ? 'c.' + t
        : t === 'N' && /^\s*(\\!)?\s*(\\[bB]igg?l?)?\s*\(\s*(\{\\color|-?[\d.]|-?\{?d_)/.test(nx) ? 'x.N' : t === 'E' && /^\s*(\\[bB]igg?l?|\\left)?\s*[([]/.test(nx) ? 'x.E' : /^[ri]$/.test(t) && /1\s*\+\s*$/.test(pv) ? 'x.r' : t === 'n' && /\\sqrt\s*\{?$/.test(pv) ? 'x.n' : ctx === 'pow' && /^[tnTN]$/.test(t) ? 'x.per' : '';
      if (soft) return { out: `${pre}{\\htmlData{g=${soft}}{${t}}}`, i: a + 1 };
      if (t === 'e' && tex[a + 1] === '^') return { out: `${pre}{\\htmlData{g=x.e}{e}}`, i: a + 1 };
      if (ctx === 'sub' && IDX[t] || ctx === 'lim') return { out: `${pre}{\\htmlData{g=${ctx === 'lim' ? 'l' : 'i'}.${t}}{${t}}}`, i: a + 1 };
    }
    return null;
  }

  // Fogalmak a szövegben. A minta a szótőre illeszkedik, a toldalékot is a jelölésbe vesszük.
  const TERMS = [
    ['szisztematikus kockázat', 'Szisztematikus (piaci) kockázat', 'Az egész gazdaságot érintő kockázat (kamat, infláció, konjunktúra). Diverzifikációval nem tüntethető el, ezért jár kockázati prémium.'],
    ['egyedi kockázat', 'Egyedi (vállalatspecifikus) kockázat', 'Egy cég saját ügyeiből eredő kockázat. Sok részvény esetén kiátlagolódik, ezért nem jár érte prémium.'],
    ['diverzifikáció', 'Diverzifikáció', 'A vagyon sok, nem tökéletesen együtt mozgó eszközre osztása, ami csökkenti a portfólió kockázatát.'],
    ['kockázati prémium', 'Kockázati prémium', 'A kockázatmentes hozam feletti várható többlethozam, amit a befektető a kockázat vállalásáért vár.'],
    ['többlethozam', 'Többlethozam', 'A kockázatmentes hozam feletti hozam: r − r_f.'],
    ['piaci portfólió', 'Piaci portfólió (M)', 'Minden kockázatos eszközt piaci értéke arányában tartalmazó portfólió. A gyakorlatban egy széles index közelíti.'],
    ['hatékony front', 'Hatékony front', 'Azok a portfóliók, amelyeknél adott kockázat mellett nem érhető el nagyobb várható hozam.'],
    ['Sharpe-mutató', 'Sharpe-mutató', 'Egységnyi teljes kockázatra jutó kockázati prémium: (E(r) − r_f) / σ. A tőkeallokációs egyenes meredeksége.'],
    ['SML', 'SML (Security Market Line)', 'Értékpapír-piaci egyenes: a várható hozam a béta függvényében. Minden eszközre érvényes.'],
    ['CML', 'CML (Capital Market Line)', 'Tőkepiaci egyenes: a várható hozam a szórás függvényében, csak hatékony portfóliókra.'],
    ['SCL', 'SCL (Security Characteristic Line)', 'A részvény többlethozamának regressziós egyenese a piaci többlethozamra; meredeksége a béta, tengelymetszete az alfa.'],
    ['tőkeallokációs egyenes', 'Tőkeallokációs egyenes (CAL)', 'A kockázatmentes eszköz és egy kockázatos portfólió keverékei a szórás–hozam síkon.'],
    ['kovariancia', 'Kovariancia', 'Két hozam együttmozgásának mértéke. A béta számlálója.'],
    ['korreláció', 'Korreláció', 'A kovariancia a két szórás szorzatával osztva; −1 és +1 közötti szám.'],
    ['alulárazott', 'Alulárazott', 'Az ára a kockázatához képest túl alacsony, ezért a várható hozama az SML felett van (α > 0).'],
    ['túlárazott', 'Túlárazott', 'Az ára a kockázatához képest túl magas, a várható hozama az SML alatt van (α < 0).'],
    ['indexmodell', 'Indexmodell', 'Sharpe egyfaktoros modellje: Rᵢ = αᵢ + βᵢR_M + eᵢ. A részvények csak a piacon keresztül korrelálnak.'],
    ['korrigált béta', 'Korrigált béta', 'A becsült béta 1 felé húzott változata: ⅔β̂ + ⅓. A béták idővel 1 felé tartanak.'],
    ['tőkeáttétel', 'Tőkeáttétel', 'Adósság használata a finanszírozásban. Növeli a részvény kockázatát és bétáját.'],
    ['szeparációs tétel', 'Szeparációs tétel', 'Az optimális kockázatos portfólió kiválasztása független a befektető kockázattűrésétől; az csak a keverési arányt dönti el.'],
    ['standard hiba', 'Standard hiba', 'A becslés mintavételi szórása: mennyire ingadozna a becslés más minta esetén.'],
  ];
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function decorateTerms(root) {
    const ALL = LOCAL.own ? LOCAL.terms : LOCAL.terms.concat(LOCAL.en ? EN.TERMS : TERMS);
    decorate(root, ALL, LOCAL.strict);
    // a közös szótár szavai, ahol a fejezet maga nem ad jelentést
    if (LOCAL.en && KT.dict) { const own = new Set(ALL.map(t => t[0].toLowerCase())); decorate(root, KT.dict.terms.filter(t => !own.has(t[0].toLowerCase())), true); }
  }
  function decorate(root, ALL, strict) {
    if (!ALL.length) return;
    // angolul csak szó elején kezdődhet a találat (autocorrelation ≠ correlation)
    const termRe = new RegExp((LOCAL.en ? '(?<![A-Za-z])(' : '(') + ALL.map(t => esc(t[0])).join('|') + ')' + (strict ? '(?:s|es|’s)?(?![A-Za-z])' : '[a-záéíóöőúüű]*'), 'gi');
    root.querySelectorAll('p, li, td, dd, .tile, .fcard p, .ls-what').forEach(el => {
      if (el.closest('.viz, .quiz summary, h1, h2, h3, .chips, .glossary')) return;
      const seen = new Set();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: n => n.parentElement.closest('.katex, .term, a') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
      });
      const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(n => {
        if (n.parentElement.closest('.katex, .term, a')) return;
        const txt = n.nodeValue; termRe.lastIndex = 0;
        if (!termRe.test(txt)) return;
        const frag = document.createDocumentFragment(); let last = 0; termRe.lastIndex = 0; let m;
        while ((m = termRe.exec(txt))) {
          const t = ALL.find(t => t[0].toLowerCase() === m[1].toLowerCase());
          if (!t || seen.has(t[0])) continue;
          seen.add(t[0]);
          frag.append(txt.slice(last, m.index));
          const s = document.createElement('span'); s.className = 'term'; s.tabIndex = 0;
          s.dataset.title = t[1]; s.dataset.def = t[2]; s.textContent = m[0]; frag.append(s);
          last = m.index + m[0].length;
        }
        if (!last) return;
        frag.append(txt.slice(last)); n.replaceWith(frag);
      });
    });
  }

  // Közös tooltip a változókhoz és a fogalmakhoz
  let tip;
  function show(target, x, y) {
    let title, def;
    if (target.dataset.g) { const d = define(target.dataset.g); if (!d) return; [title, def] = d; }
    else { title = target.dataset.title; def = target.dataset.def; }
    if (!tip) { tip = document.createElement('div'); tip.className = 'deftip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.innerHTML = ''; const h = document.createElement('b'); h.textContent = title; const p = document.createElement('div'); p.textContent = def;
    tip.append(h); if (def) tip.append(p);
    // ha a jel egy nagyobb képlettag része, annak a jelentése is ott áll alatta
    const up = target.dataset.g && target.parentElement.closest('[data-g]'), d2 = up && up.dataset.g !== target.dataset.g && define(up.dataset.g);
    if (d2) { const q = document.createElement('div'); q.className = 'deftip-up'; q.innerHTML = '<i></i><span></span>'; q.firstChild.textContent = (LOCAL.en ? 'Part of: ' : 'Része ennek: ') + d2[0]; q.lastChild.textContent = d2[1]; tip.append(q); }
    tip.style.display = 'block';
    const r = target.getBoundingClientRect(), w = tip.offsetWidth, hgt = tip.offsetHeight;
    let left = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    let top = r.top - hgt - 8; if (top < 60) top = r.bottom + 8;
    tip.style.left = left + 'px'; tip.style.top = top + 'px';
    document.querySelectorAll('.def-on').forEach(e => e.classList.remove('def-on')); target.classList.add('def-on');
  }
  function hide() { if (tip) tip.style.display = 'none'; document.querySelectorAll('.def-on').forEach(e => e.classList.remove('def-on')); }
  const findT = e => e.target.closest && e.target.closest('[data-g], .term');
  document.addEventListener('mouseover', e => { const t = findT(e); if (t) show(t); });
  document.addEventListener('mouseout', e => { const t = findT(e); if (t && !t.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', e => { const t = findT(e); if (t) show(t); });
  document.addEventListener('focusout', hide);
  document.addEventListener('click', e => { const t = findT(e); if (t) show(t); else hide(); });
  window.addEventListener('scroll', hide, { passive: true });

  KT.glossary = { preprocess, decorateTerms, define, setLocal, scope, extend };
})();
