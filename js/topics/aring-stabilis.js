/* Áringadozások · 1. fejezet: stabilis eloszlások. Definíció és vonzáskörzet, a karakterisztikus függvény (S0- és
   S1-paraméterezés), a paraméterek szerepe, nevezetes esetek (normális, Cauchy, Lévy), az általánosított centrális
   határeloszlás-tétel, a Chambers–Mallows–Stuck-szimuláció, a McCulloch-féle kvantilis-módszer és a Michael-féle
   stabilizált P-P ábra, végül a többdimenziós (elliptikus) stabilis eloszlás.
   A sűrűséget és az eloszlásfüggvényt Nolan (1997) integrál-előállításával számoljuk, a kvantilis-táblát ugyanezzel
   előre kiszámoltuk. A kifejtés, a példák és az ábrák sajátok. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normCdf, normPdf, normInv } = KTPlot;
  const F = (v, d = 2) => fmtTex(v, d);
  const C1 = 'var(--series-1)', C2 = 'var(--series-2)', C3 = 'var(--series-3)', C4 = 'var(--neon-amber)', MUTED = 'var(--text-secondary)';
  const fade = (c, k) => `color-mix(in srgb, ${c} ${k}%, transparent)`;
  const n0 = num(0), n1 = num(1), n2 = num(2), n3 = num(3), n4 = num(4);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const pow10 = v => Math.abs(v - Math.round(v)) < 1e-9 ? '10' + String(Math.round(v)).split('').map(ch => SUP[ch]).join('') : '';
  const sci = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${F(m, d)}\\cdot 10^{${e}}`; };
  const sciT = (v, d = 2) => { if (v === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(v))), m = v / 10 ** e; return `${num(d)(m)}·10${String(e).split('').map(ch => SUP[ch]).join('')}`; };

  function buttons(f, list) {
    const box = document.createElement('div'); box.className = 'controls';
    const out = list.map(([label, onClick]) => { const b = document.createElement('button'); b.className = 'btn'; b.textContent = label; b.addEventListener('click', onClick); box.appendChild(b); return b; });
    f.ctr.after(box); return out;
  }
  const twin = f => { f.plot.className = 'plot twin'; f.plot.innerHTML = '<div></div><div></div>'; return [f.plot.children[0], f.plot.children[1]]; };
  const expRand = g => -Math.log(1 - g());

  // ---------- stabilis eloszlás numerikája (S0-paraméterezés, Nolan 1997 integrálelőállítása) ----------
  const GL = (() => { const n = 24, x = [], w = [];
    for (let i = 1; i <= n; i++) { let z = Math.cos(Math.PI * (i - 0.25) / (n + 0.5)), pp = 1;
      for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } pp = n * (z * p1 - p2) / (z * z - 1); const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-15) break; }
      x.push(z); w.push(2 / ((1 - z * z) * pp * pp)); }
    return { x, w }; })();
  function quad(f, a, b, m = 4) { if (!(b > a)) return 0; let s = 0; const h = (b - a) / m; for (let k = 0; k < m; k++) { const c = a + (k + 0.5) * h, r = h / 2; for (let i = 0; i < GL.x.length; i++) s += GL.w[i] * f(c + r * GL.x[i]) * r; } return s; }
  function lgamma(z) { const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * z))) - lgamma(1 - z); z -= 1; let a = c[0]; const t = z + 7.5; for (let i = 1; i < 9; i++) a += c[i] / (z + i); return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(a); }
  const HALF = Math.PI / 2, EPS = 1e-12;
  // h(θ) monoton; a [lo, hi] szakaszon megkeressük, hol veszi fel a lev szintet
  function lvl(h, lo, hi, lev) { const up = h(hi) > h(lo); let a = lo, b = hi; for (let i = 0; i < 70; i++) { const m = (a + b) / 2, v = h(m); if ((v < lev) === up) a = m; else b = m; } return (a + b) / 2; }
  // a (x, α, β) pontra a Nolan-féle h(θ) = c·V(θ), az integrálás határai és a skálázó tényezők
  function setup(x, al, be) {
    if (Math.abs(al - 1) < 1e-9) {
      const lx = -Math.PI * x / (2 * be) + Math.log(2 / Math.PI); // log-skálán számolunk, hogy a farokban se legyen túl-/alulcsordulás
      const h = th => Math.exp(lx + Math.log((HALF + be * th) / Math.cos(th)) + (HALF + be * th) * Math.tan(th) / be);
      return { h, lo: -HALF + EPS, hi: HALF - EPS, one: true };
    }
    const T = Math.tan(Math.PI * al / 2), zeta = -be * T, th0 = Math.atan(be * T) / al, e = al / (al - 1), lc = e * Math.log(x - zeta) + Math.log(Math.cos(al * th0)) / (al - 1);
    const h = th => Math.exp(lc + e * Math.log(Math.cos(th) / Math.sin(al * (th0 + th))) + Math.log(Math.cos(al * th0 + (al - 1) * th) / Math.cos(th)));
    return { h, lo: -th0 + EPS, hi: HALF - EPS, zeta, th0 };
  }
  // ∫ g(h(θ)) dθ, a lényeges tartományra szűkítve (h ∈ [1e-14, 60]) és a csúcsnál (h = 1) kettévágva
  function integ(S, g, flat) {
    const { h, lo, hi } = S, up = h(hi) > h(lo), a = h(lo), b = h(hi);
    const L = (Math.min(a, b) < 1e-14) ? lvl(h, lo, hi, 1e-14) : (up ? lo : hi), H = (Math.max(a, b) > 60) ? lvl(h, lo, hi, 60) : (up ? hi : lo);
    const p = (Math.min(a, b) < 1 && Math.max(a, b) > 1) ? lvl(h, lo, hi, 1) : (L + H) / 2;
    const u = Math.min(L, H), v = Math.max(L, H), pm = Math.min(Math.max(p, u), v), f = th => { const q = h(th); return isFinite(q) ? g(q) : g(Infinity); };
    let s = quad(f, u, pm, 6) + quad(f, pm, v, 6);
    if (flat) { // a levágott részek: ahol h < 1e-14, ott g ≈ g(0); ahol h > 60, ott g ≈ g(∞)
      const g0 = g(0), gi = g(Infinity); if (up) s += (u - lo) * g0 + (hi - v) * gi; else s += (u - lo) * gi + (hi - v) * g0; }
    return s;
  }
  function sDens(x, al, be) {
    if (al > 2 - 1e-9) return Math.exp(-x * x / 4) / Math.sqrt(4 * Math.PI);
    if (Math.abs(al - 1) < 1e-9) {
      if (Math.abs(be) < 1e-9) return 1 / (Math.PI * (1 + x * x));
      if (be < 0) return sDens(-x, al, -be);
      return integ(setup(x, al, be), q => q * Math.exp(-q)) / (2 * be);
    }
    const T = Math.tan(Math.PI * al / 2), zeta = -be * T, th0 = Math.atan(be * T) / al;
    if (Math.abs(x - zeta) < 1e-7 * (1 + Math.abs(zeta))) return Math.exp(lgamma(1 + 1 / al)) * Math.cos(th0) / (Math.PI * Math.pow(1 + zeta * zeta, 1 / (2 * al)));
    if (x < zeta) return sDens(-x, al, -be);
    if (th0 <= -HALF + 1e-9) return 0; // α < 1, β = −1: a tartó (−∞, ζ], ζ fölött a sűrűség 0
    return al * integ(setup(x, al, be), q => q * Math.exp(-q)) / (Math.PI * Math.abs(al - 1) * (x - zeta));
  }
  // túlélésfüggvény P(X > x), pontosan a farokban is (nincs kivonásos kiejtés)
  function sSurv(x, al, be) {
    if (al > 2 - 1e-9) return normSurv(x / Math.SQRT2);
    if (Math.abs(al - 1) < 1e-9) {
      if (Math.abs(be) < 1e-9) return 0.5 - Math.atan(x) / Math.PI;
      if (be < 0) return 1 - sSurv(-x, al, -be);
      return integ(setup(x, al, be), q => -Math.expm1(-q), true) / Math.PI;
    }
    const T = Math.tan(Math.PI * al / 2), zeta = -be * T, th0 = Math.atan(be * T) / al;
    if (Math.abs(x - zeta) < 1e-12) return 1 - (HALF - th0) / Math.PI;
    if (x < zeta) return 1 - sSurv(-x, al, -be);
    if (th0 <= -HALF + 1e-9) return 0;
    const S = setup(x, al, be);
    if (al > 1) return integ(S, q => Math.exp(-q), true) / Math.PI;
    return integ(S, q => -Math.expm1(-q), true) / Math.PI;
  }
  const sCdf = (x, al, be) => 1 - sSurv(x, al, be);
  function normSurv(z) { if (z < 5) return 1 - normCdf(z); let cf = z; for (let k = 40; k >= 1; k--) cf = z + k / cf; return normPdf(z) / cf; }
  function sQuant(p, al, be) { let lo = -1, hi = 1; while (sCdf(lo, al, be) > p) lo *= 2; while (sCdf(hi, al, be) < p) hi *= 2; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (sCdf(m, al, be) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
  // Chambers–Mallows–Stuck: U ~ egyenletes(0,1), W ~ Exp(1); a visszaadott érték S0-standard
  function cms(al, be, u, w) {
    const V = Math.PI * (u - 0.5);
    if (Math.abs(al - 1) < 1e-9) { const a = HALF + be * V; return 2 / Math.PI * (a * Math.tan(V) - be * Math.log(HALF * w * Math.cos(V) / a)); }
    const T = Math.tan(Math.PI * al / 2), B = Math.atan(be * T) / al;
    return Math.sin(al * (V + B)) / Math.pow(Math.cos(al * B) * Math.cos(V), 1 / al) * Math.pow(Math.cos(al * B + (al - 1) * V) / w, (1 - al) / al) - be * T;
  }
  const cAl = al => Math.exp(lgamma(al)) * Math.sin(Math.PI * al / 2) / Math.PI;

  // ---------- kvantilis-tábla a McCulloch-módszerhez ----------
  // QT[a][b] = [z_0,05, z_0,25, z_0,5, z_0,75, z_0,95] a standard S0(α, β) eloszlásra; α = 0,5; 0,6; …; 2,0 és β = 0; 0,1; …; 1
  const QT = [[[-57.304,-1.2838,0,1.2838,57.304],[-45.407,-0.9501,0.0068331,1.6949,70.602],[-34.911,-0.69417,0.036495,2.1829,85.3],[-25.816,-0.51699,0.091697,2.7479,101.4],[-18.122,-0.42098,0.17268,3.3896,118.9],[-11.83,-0.39956,0.27943,4.108,137.8],[-6.9394,-0.39156,0.4119,4.9031,158.1],[-3.4525,-0.37421,0.57003,5.7748,179.8],[-1.3755,-0.34439,0.7538,6.723,202.91],[-0.76711,-0.30121,0.96317,7.7478,227.41],[-0.73968,-0.24432,1.1981,8.8492,253.31]],[[-27.44,-1.1621,0,1.1621,27.44],[-22.535,-0.91426,0.018723,1.4573,32.742],[-18.045,-0.71686,0.053208,1.7974,38.427],[-13.987,-0.57409,0.10692,2.1804,44.483],[-10.385,-0.49149,0.18,2.6047,50.9],[-7.2695,-0.45904,0.27198,3.0688,57.668],[-4.6786,-0.43739,0.38231,3.5715,64.778],[-2.6686,-0.41086,0.51043,4.1116,72.222],[-1.3342,-0.37569,0.65583,4.6882,79.993],[-0.90623,-0.33071,0.81804,5.3004,88.084],[-0.85233,-0.27555,0.99664,5.9473,96.49]],[[-16.235,-1.0901,0,1.0901,16.235],[-13.683,-0.89773,0.027407,1.3144,18.932],[-11.286,-0.74093,0.064974,1.5681,21.764],[-9.0565,-0.62411,0.11637,1.849,24.723],[-7.0124,-0.55087,0.18217,2.1551,27.805],[-5.1756,-0.50977,0.26206,2.4851,31.001],[-3.5775,-0.47818,0.35549,2.8377,34.309],[-2.2675,-0.44512,0.46187,3.2116,37.722],[-1.3424,-0.40671,0.58064,3.6059,41.238],[-1.0319,-0.3615,0.71127,4.0198,44.853],[-0.9565,-0.30893,0.85327,4.4525,48.563]],[[-10.956,-1.0455,0,1.0455,10.956],[-9.4206,-0.89229,0.033014,1.2219,12.553],[-7.9521,-0.76526,0.072354,1.419,14.204],[-6.5589,-0.66778,0.12124,1.6347,15.908],[-5.2517,-0.60032,0.18061,1.8675,17.658],[-4.0459,-0.55385,0.25049,2.116,19.454],[-2.9643,-0.5157,0.3305,2.3791,21.291],[-2.0466,-0.47831,0.4202,2.6557,23.169],[-1.3864,-0.43813,0.51911,2.9452,25.084],[-1.1459,-0.39357,0.62675,3.2467,27.035],[-1.0548,-0.34389,0.7427,3.5596,29.02]],[[-8.0679,-1.0176,0,1.0176,8.0679],[-7.0521,-0.89335,0.036075,1.1591,9.1116],[-6.0681,-0.78868,0.076038,1.316,10.18],[-5.1211,-0.70532,0.12236,1.4865,11.271],[-4.2184,-0.64206,0.17613,1.6692,12.383],[-3.3707,-0.59304,0.2376,1.863,13.513],[-2.5954,-0.55111,0.30666,2.0669,14.66],[-1.9262,-0.51117,0.38302,2.2802,15.824],[-1.4549,-0.4703,0.46635,2.5022,17.003],[-1.2508,-0.42691,0.55628,2.7322,18.196],[-1.1492,-0.38018,0.65247,2.9697,19.402]],[[-6.3137,-1,0,1,6.3137],[-5.5983,-0.89795,0.037169,1.1151,7.0433],[-4.8982,-0.81027,0.076715,1.2417,7.7844],[-4.2179,-0.73745,0.12039,1.3787,8.5358],[-3.5626,-0.6781,0.16918,1.5248,9.2962],[-2.9405,-0.62869,0.22349,1.6792,10.065],[-2.366,-0.58514,0.2834,1.841,10.84],[-1.871,-0.54413,0.34879,2.0096,11.623],[-1.5297,-0.50341,0.41945,2.1844,12.411],[-1.3487,-0.46157,0.49515,2.3649,13.205],[-1.2413,-0.41776,0.57563,2.5508,14.005]],[[-5.1646,-0.98885,0,0.98885,5.1646],[-4.6385,-0.9041,0.036777,1.0832,5.6978],[-4.1211,-0.82959,0.075,1.1864,6.2365],[-3.6151,-0.76526,0.11584,1.2974,6.78],[-3.1248,-0.71,0.16009,1.4154,7.3273],[-2.6573,-0.66181,0.20818,1.5396,7.878],[-2.2263,-0.61834,0.26028,1.6696,8.4316],[-1.8615,-0.5775,0.31642,1.8047,8.9878],[-1.6041,-0.53765,0.37651,1.9445,9.5462],[-1.4416,-0.49766,0.44041,2.0885,10.107],[-1.3325,-0.45674,0.50796,2.2365,10.669]],[[-4.3687,-0.98154,0,0.98154,4.3687],[-3.9719,-0.91059,0.035263,1.0594,4.7693],[-3.5806,-0.84675,0.071396,1.1437,5.1729],[-3.1971,-0.78979,0.10915,1.2339,5.5786],[-2.8252,-0.73899,0.1491,1.3295,5.986],[-2.4716,-0.69322,0.19162,1.43,6.3946],[-2.1494,-0.65116,0.23692,1.5348,6.8042],[-1.8796,-0.61152,0.2851,1.6436,7.2145],[-1.6768,-0.57321,0.33616,1.756,7.6254],[-1.5313,-0.53536,0.39004,1.8717,8.0367],[-1.424,-0.49734,0.44667,1.9903,8.4483]],[[-3.7947,-0.97638,0,0.97638,3.7947],[-3.4922,-0.91684,0.032886,1.0407,4.0999],[-3.1939,-0.8621,0.066283,1.1096,4.407],[-2.9021,-0.81196,0.10065,1.1829,4.7152],[-2.6205,-0.766,0.13639,1.2602,5.0242],[-2.3552,-0.72358,0.17376,1.3411,5.3336],[-2.1158,-0.68398,0.21298,1.4254,5.6433],[-1.9122,-0.64645,0.25416,1.5128,5.9529],[-1.7482,-0.61031,0.29735,1.6029,6.2624],[-1.6193,-0.57495,0.34256,1.6957,6.5717],[-1.517,-0.5399,0.38977,1.7907,6.8807]],[[-3.3699,-0.97237,0,0.97237,3.3699],[-3.1402,-0.92265,0.02982,1.0253,3.6022],[-2.9145,-0.87608,0.059929,1.0813,3.8362],[-2.695,-0.83253,0.090601,1.1404,4.0712],[-2.4848,-0.79176,0.12207,1.2024,4.3068],[-2.2881,-0.75343,0.15454,1.267,4.5426],[-2.1097,-0.71718,0.18816,1.3341,4.7785],[-1.9531,-0.68258,0.22303,1.4036,5.0142],[-1.8195,-0.64923,0.25923,1.4752,5.2497],[-1.7071,-0.61677,0.29679,1.5487,5.4848],[-1.6124,-0.58486,0.33574,1.6241,5.7195]],[[-3.0519,-0.96893,0,0.96893,3.0519],[-2.8811,-0.92803,0.026177,1.0119,3.2256],[-2.7142,-0.88912,0.052509,1.0568,3.4011],[-2.5528,-0.85212,0.079145,1.1038,3.5779],[-2.3988,-0.8169,0.10622,1.1527,3.7556],[-2.2542,-0.78331,0.13385,1.2034,3.9337],[-2.1208,-0.75116,0.16215,1.2559,4.112],[-1.9999,-0.72025,0.19118,1.3101,4.2903],[-1.8919,-0.69036,0.22103,1.3658,4.4685],[-1.7962,-0.66128,0.25172,1.423,4.6465],[-1.7117,-0.63281,0.28329,1.4815,4.8242]],[[-2.8143,-0.96577,0,0.96577,2.8143],[-2.6919,-0.9331,0.02202,0.99965,2.9393],[-2.5727,-0.90161,0.044114,1.0347,3.0663],[-2.4575,-0.87126,0.066356,1.071,3.1947],[-2.3472,-0.84199,0.088816,1.1085,3.3243],[-2.2424,-0.81373,0.11156,1.1472,3.4546],[-2.1437,-0.78641,0.13464,1.187,3.5855],[-2.0518,-0.75992,0.1581,1.2279,3.7167],[-1.9666,-0.73417,0.182,1.2698,3.8481],[-1.8882,-0.70906,0.20637,1.3128,3.9796],[-1.8162,-0.6845,0.23124,1.3566,4.111]],[[-2.6373,-0.96274,0,0.96274,2.6373],[-2.5545,-0.93803,0.017366,0.98809,2.722],[-2.4736,-0.91394,0.034762,1.0141,2.8081],[-2.3951,-0.89047,0.052219,1.0407,2.8956],[-2.3192,-0.86758,0.069766,1.068,2.9842],[-2.2461,-0.84525,0.087431,1.096,3.0736],[-2.176,-0.82346,0.10524,1.1245,3.1638],[-2.109,-0.80216,0.12322,1.1537,3.2546],[-2.0452,-0.78133,0.14139,1.1835,3.3457],[-1.9848,-0.76093,0.15977,1.2139,3.4373],[-1.9276,-0.74091,0.17838,1.2449,3.5291]],[[-2.5049,-0.95976,0,0.95976,2.5049],[-2.4543,-0.94299,0.012195,0.9768,2.5563],[-2.4047,-0.92648,0.024399,0.99412,2.6086],[-2.3561,-0.91024,0.036621,1.0117,2.6616],[-2.3085,-0.89426,0.04887,1.0296,2.7153],[-2.262,-0.87853,0.061153,1.0477,2.7696],[-2.2167,-0.86304,0.073481,1.0662,2.8244],[-2.1726,-0.84778,0.085861,1.0849,2.8798],[-2.1297,-0.83275,0.0983,1.1039,2.9356],[-2.0881,-0.81794,0.11081,1.1231,2.9918],[-2.0478,-0.80333,0.12339,1.1426,3.0483]],[[-2.4043,-0.9568,0,0.9568,2.4043],[-2.3807,-0.94819,0.0064445,0.96549,2.4281],[-2.3573,-0.93963,0.01289,0.97424,2.4521],[-2.3342,-0.93115,0.019338,0.98305,2.4764],[-2.3113,-0.92273,0.025789,0.99194,2.5008],[-2.2887,-0.91437,0.032245,1.0009,2.5255],[-2.2663,-0.90608,0.038707,1.0099,2.5504],[-2.2442,-0.89784,0.045175,1.019,2.5754],[-2.2223,-0.88967,0.051651,1.0282,2.6006],[-2.2008,-0.88156,0.058136,1.0374,2.626],[-2.1795,-0.87351,0.064632,1.0467,2.6515]],[[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262],[-2.3262,-0.95387,5.3173e-8,0.95387,2.3262]]];
  // bilineáris interpoláció a táblában; negatív β-ra a tükrözés: z_p(α, −β) = −z_{1−p}(α, β)
  function qtab(al, be) {
    const neg = be < 0, b = Math.abs(be), ia = Math.min(14, Math.max(0, Math.floor((al - 0.5) * 10))), ta = Math.min(1, Math.max(0, (al - 0.5) * 10 - ia)), ib = Math.min(9, Math.floor(b * 10)), tb = Math.min(1, b * 10 - ib);
    const q = [0, 1, 2, 3, 4].map(k => (1 - ta) * (1 - tb) * QT[ia][ib][k] + ta * (1 - tb) * QT[ia + 1][ib][k] + (1 - ta) * tb * QT[ia][ib + 1][k] + ta * tb * QT[ia + 1][ib + 1][k]);
    return neg ? [-q[4], -q[3], -q[2], -q[1], -q[0]] : q;
  }
  const nuA = q => (q[4] - q[0]) / (q[3] - q[1]), nuB = q => (q[4] + q[0] - 2 * q[2]) / (q[3] - q[1]);
  // McCulloch (1986): a minta két kvantilis-arányához megkeressük azt az (α, β)-t, amelynél az elméleti arányok ugyanezek
  function mcculloch(sorted) {
    const n = sorted.length, Q = p => { const h = (n - 1) * p, i = Math.floor(h); return sorted[i] + (h - i) * ((sorted[i + 1] ?? sorted[i]) - sorted[i]); };
    const x = [0.05, 0.25, 0.5, 0.75, 0.95].map(Q), va = nuA(x), vb = nuB(x);
    let best = null;
    for (let a = 0.5; a <= 2.0001; a += 0.01) for (let b = -1; b <= 1.0001; b += 0.02) {
      const q = qtab(a, b), e = (Math.log(nuA(q)) - Math.log(va)) ** 2 + ((nuB(q) - vb) / 2) ** 2;
      if (!best || e < best.e) best = { e, a: Math.min(a, 2), b: Math.max(-1, Math.min(1, b)) };
    }
    const z = qtab(best.a, best.b), g = (x[3] - x[1]) / (z[3] - z[1]), d = x[2] - g * z[2];
    return { x, va, vb, al: best.a, be: best.b, ga: g, de: d, z };
  }

  const html = String.raw`
<section class="hero">
  <p class="hero-kicker">Áringadozások · 1. fejezet</p>
  <h1>Stabilis eloszlások: amikor a farok nem vékony</h1>
  <p class="hero-lead">A normális eloszlás azért központi, mert sok kis független hatás összege normális. De mi történik, ha az egyes hatások között ritkán óriási is akad, olyan vastag farokkal, hogy a szórás végtelen? Akkor az összeg határeloszlása egy stabilis eloszlás. Ez a fejezet megmutatja, mi teszi „stabilissá” ezt a családot, mit jelent a négy paraméterük, hogyan szimulálunk belőlük, hogyan becsüljük őket árfolyamadatokból, és mikor nem jó modell.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{aX_1 + bX_2 \overset{d}{=} cX + d} \qquad \htmlClass{c-prem}{\varphi(t) = \exp\!\Big(-\gamma^\alpha|t|^\alpha\Big[1 + i\beta\tan\tfrac{\pi\alpha}{2}\,\mathrm{sign}(t)\big(|\gamma t|^{1-\alpha} - 1\big)\Big] + i\delta t\Big)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>stabilitás: független példányok összege ugyanolyan típusú</span><span><i class="c-prem-bg"></i>a karakterisztikus függvény (S0-paraméterezés, α ≠ 1)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-def"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 40 56, 48 8, 60 8 S 80 56, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 52 C 30 52, 50 20, 60 20 S 90 52, 112 52" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Definíció</b><span>karakterisztikus függvény</span></a></li>
    <li><a href="#c-param"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 36 10, 48 10 S 80 50, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Paraméterek</b><span>α, β, γ, δ</span></a></li>
    <li><a href="#c-osszeg"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="10" height="16" fill="currentColor" opacity=".5"/><rect x="30" y="28" width="10" height="28" fill="currentColor" opacity=".5"/><rect x="46" y="12" width="10" height="44" fill="currentColor" opacity=".5"/><rect x="62" y="24" width="10" height="32" fill="currentColor" opacity=".5"/><rect x="78" y="40" width="10" height="16" fill="currentColor" opacity=".5"/><path d="M8 56 C 30 54, 40 10, 52 10 S 80 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Összegek</b><span>általánosított CHT</span></a></li>
    <li><a href="#c-szim"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 38 L28 42 L36 36 L44 39 L50 14 L58 18 L66 15 L74 20 L82 17 L90 50 L98 46 L112 48" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Szimuláció</b><span>Chambers–Mallows–Stuck</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="22" cy="50" r="3" fill="var(--hero-accent)"/><circle cx="40" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="58" cy="33" r="3" fill="var(--hero-accent)"/><circle cx="78" cy="22" r="3" fill="var(--hero-accent)"/><circle cx="96" cy="15" r="3" fill="var(--hero-accent)"/></svg><b>5. Becslés</b><span>kvantilisek, P-P ábra</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Elmélet</a><a href="#c-def">Definíció</a><a href="#c-param">Paraméterek</a><a href="#c-nevezetes">Nevezetes esetek</a><a href="#c-osszeg">Összegek</a><a href="#c-szim">Szimuláció</a><a href="#c-becsles">Becslés</a><a href="#c-tobb">Több dimenzió</a><a href="#c-folyamat">A gyakorlatban</a><a href="#c-hibak">Hibák</a><a href="#c-quiz">Gyakorlás</a>
</nav>
<p class="hint">Tipp: vidd az egeret egy pontozott aláhúzású fogalomra vagy képletbeli jelre, és megjelenik a definíciója. A vastag farkú eloszlások kockázatkezelési oldala: <a href="#/aring/evt">Extrémérték-elmélet</a>, <a href="#/aring/varcvar">VaR és CVaR</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Elméleti háttér</h2>
<h3>Alapfogalmak, mielőtt belevágunk</h3>
<div class="concepts">
  <div><b>Eloszlás farka</b><i>tail</i><p>Annak a valószínűsége, hogy a változó nagyon nagy (jobb farok, $P(X \gt x)$) vagy nagyon kicsi (bal farok, $P(X \lt -x)$) értéket vesz fel, nagy x-re. A kockázatkezelésben a bal farok a veszteségek nyelve.</p></div>
  <div><b>Vastag farok</b><i>heavy tail</i><p>A farok lassabban cseng le, mint a normális eloszlásé. A normálisé $e^{-x^2/2}$ ütemben fogy, egy hatványfarkú eloszlásé csak $x^{-\alpha}$ ütemben: 10-szer messzebb a valószínűség nem milliárdod-, hanem csak $10^\alpha$-ad részére esik.</p></div>
  <div><b>Hatványfarok, farokindex</b><i>power tail, tail index</i><p>$P(X \gt x) \approx C\,x^{-\alpha}$ nagy x-re. Az α farokindex dönti el, mely momentumok végesek: $E|X|^r$ pontosan akkor véges, ha $r \lt \alpha$. $\alpha \lt 2$ esetén a szórás végtelen.</p></div>
  <div><b>Karakterisztikus függvény</b><i>characteristic function</i><p>$\varphi(t) = E\,e^{itX}$: a sűrűség Fourier-transzformáltja. Mindig létezik, és egyértelműen meghatározza az eloszlást. Független változók összegéé a karakterisztikus függvények szorzata, ezért összegeknél ez a természetes eszköz.</p></div>
  <div><b>Eloszlástípus</b><i>type of a distribution</i><p>Két változó azonos típusú, ha az egyik a másik lineáris transzformáltja: $Y \overset{d}{=} cX + d$, $c \gt 0$. A normális eloszlások például mind egy típusba tartoznak.</p></div>
  <div><b>Stabilis eloszlás</b><i>stable distribution</i><p>Olyan eloszlás, amelynek független példányaiból képzett $aX_1 + bX_2$ összeg ugyanolyan típusú, mint maga X. Az összeadás „nem rontja el” az alakot, csak átskáláz és eltol.</p></div>
  <div><b>Vonzáskörzet</b><i>domain of attraction</i><p>Azoknak az F eloszlásoknak a köre, amelyek független példányainak alkalmasan normált összege egy adott G eloszláshoz tart. A normális eloszlás vonzáskörzete például a véges szórású eloszlásokat tartalmazza.</p></div>
  <div><b>Lassan változó függvény</b><i>slowly varying</i><p>Olyan L függvény, amelyre $L(cx)/L(x) \to 1$, ha $x \to \infty$, minden $c \gt 0$-ra. Például a konstans vagy a $\log x$. A hatványfarok „finomhangolására” szolgál: $x^{-\alpha}L(x)$ lényegében úgy viselkedik, mint $x^{-\alpha}$.</p></div>
  <div><b>Paraméterezés, konvenció</b><i>parametrization</i><p>Ugyanazt az eloszláscsaládot többféle paraméterrel is fel lehet írni. A stabilis eloszlásoknál két elterjedt konvenció van (S0 és S1), amelyekben a δ helyparaméter mást jelent. Mindig meg kell nézni, melyiket használja egy könyv vagy program.</p></div>
  <div><b>Végtelen oszthatóság</b><i>infinite divisibility</i><p>X minden n-re felírható n független, azonos eloszlású tag összegeként. A stabilis eloszlások ilyenek ($X \overset{d}{=} n^{-1/\alpha}(X_1 + \dots + X_n)$ + eltolás), ezért természetes modellek egy napi hozamra, amely sok rövidebb időszak hozamának összege.</p></div>
  <div><b>Kvantilis</b><i>quantile</i><p>$x_p$ az az érték, amely alatt a valószínűség p. A kvantilisek mindig léteznek, a momentumokkal ellentétben, ezért a stabilis eloszlások becslése kvantilisekre épülhet.</p></div>
  <div><b>Eloszlásbeli egyenlőség</b><i>equality in distribution</i><p>$X \overset{d}{=} Y$: a két változónak azonos az eloszlása, akkor is, ha mint változók különbözők. A stabilitás definíciója ilyen egyenlőség.</p></div>
</div>

<h3>Egy kis történet</h3>
<p>A stabilis eloszlásokat Paul Lévy írta le az 1920-as években, amikor azt kérdezte, mely eloszlások lehetnek független összegek határeloszlásai; az általános karakterisztikus függvényt Hincsinnel közösen adta meg (1936). Gnyegyenko és Kolmogorov 1949-es könyve tette teljessé a határeloszlás-tételeket. A pénzügyekbe Benoit Mandelbrot hozta be 1963-ban: gyapotárak változásait vizsgálva azt találta, hogy a hozamok farkai sokkal vastagabbak a normálisnál, és a stabilis családot javasolta α ≈ 1,7 körüli indexszel. Eugene Fama (1965) a Dow Jones részvényein hasonló eredményre jutott. A gyakorlati használatot sokáig az akadályozta, hogy a sűrűségnek nincs zárt alakja. Chambers, Mallows és Stuck (1976) egyszerű szimulációs képletet adtak, McCulloch (1986) gyors kvantilis-alapú becslést, Zolotarev integrál-előállításaira építve pedig John Nolan (1997) pontos numerikus sűrűséget. Később kiderült, hogy a hosszabb időtávra összegzett hozamok „normálisabbak”, mint ahogy egy stabilis modell jósolná; ez a GARCH-típusú és a „csonkított” (tempered) stabilis modellek felé terelte a kutatást. A vastag farok kérdése azonban azóta is központi: erről szól az <a href="#/aring/evt">extrémérték-elmélet</a> is.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Csak stabilis lehet határeloszlás</strong><p>Ha független, azonos eloszlású változók normált összege egyáltalán tart valahová, akkor a határ stabilis. A normális eloszlás ennek egy speciális esete (α = 2), a véges szórású eloszlások vonzáskörzete.</p></div>
  <div class="tile t2"><strong>α a farok, γ a skála</strong><p>α &lt; 2 esetén a farok $x^{-\alpha}$ ütemű, a szórás végtelen, és a skálát nem σ, hanem γ méri. Összegnél nem a varianciák, hanem a $\gamma^\alpha$ értékek adódnak össze.</p></div>
  <div class="tile t3"><strong>A sűrűség nincs zárt alakban, de minden más igen</strong><p>A karakterisztikus függvény, a szimulációs képlet és a kvantilis-arányok kezelhetők. Ezekre épül a numerikus sűrűség, a szimuláció és a becslés.</p></div>
</div>

<h3>A modell feltevései, és miért kellenek</h3>
<div class="assume">
<p><b>1. A hozamok függetlenek és azonos eloszlásúak.</b> Az összegzési szabály (a havi hozam ugyanolyan típusú, mint a napi) és az általánosított centrális határeloszlás-tétel erre épül. Ha a volatilitás csomósodik (nyugodt és viharos időszakok váltakoznak, GARCH), az összegek gyorsabban közelednek a normálishoz, mint ahogy egy stabilis modell mondaná.</p>
<p><b>2. A variancia végtelen (α &lt; 2).</b> Ez a modell lényege, nem mellékhatása. Következménye, hogy a minta szórása nem konvergál, a variancián alapuló eszközök (Markowitz-portfólió, Sharpe-ráta, korreláció) elvben nem értelmesek; helyettük skála- és kvantilisalapú mértékek kellenek.</p>
<p><b>3. A két farok azonos indexű.</b> A stabilis családban a jobb és a bal farok ugyanazzal az α-val cseng le, β csak a súlyukat osztja meg. Ha az adatokban a veszteségi farok láthatóan más ütemű, mint a nyereségi, a stabilis modell nem tudja visszaadni; ilyenkor a farkakat külön, extrémérték-módszerekkel modellezzük.</p>
<p><b>4. A paraméterek időben állandók.</b> A becslés egyetlen (α, β, γ, δ) négyest ad a teljes mintára. Válságidőszakokban a skála sokszorosára nőhet; ha ezt nem választjuk le (például egy volatilitásmodellel), a becsült α a skála változását is „farokként” látja.</p>
<p><b>5. α &gt; 1, ha átlagot is akarunk.</b> α ≤ 1 esetén a várható érték sem létezik. Pénzügyi hozamokra a becslések jellemzően 1,5 és 1,9 közé esnek, így az átlag létezik, de a szórás nem.</p>
</div>
</section>

<section class="sec" id="c-def">
<h2><span class="num">1</span>Definíció és karakterisztikus függvény</h2>
<p>A definíció azt mondja ki, hogy az összeadás a családon belül tart. Két független példány tetszőleges pozitív súlyú összege a változó egy átskálázott és eltolt példánya.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Stabilitás</span>$$aX_1 + bX_2 \overset{d}{=} cX + d$$<p>Minden $a, b \gt 0$-hoz van $c \gt 0$ és d. Ha mindig $d = 0$ választható, X szigorúan stabilis.</p></div>
  <div class="fcard"><span class="flabel">Vonzáskörzet</span>$$\frac{X_1 + \dots + X_n - a_n}{b_n} \Rightarrow G$$<p>F a G vonzáskörzetében van, ha van ilyen normálás. Csak stabilis G-nek nem üres a vonzáskörzete.</p></div>
  <div class="fcard"><span class="flabel">Szimmetrikus eset</span>$$\varphi(t) = e^{-|t|^\alpha}, \quad 0 \lt \alpha \le 2$$<p>α = 2: $N(0, 2)$; α = 1: Cauchy. A sűrűség csak ezekben (és a Lévy-esetben) zárt alakú.</p></div>
</div>
<details class="derive"><summary>Miért stabilis az $e^{-|t|^\alpha}$, és miért nem lehet α &gt; 2?</summary>
<p><b>1. Összeg karakterisztikus függvénye.</b> Független változóknál $\varphi_{aX_1 + bX_2}(t) = E\,e^{it(aX_1 + bX_2)} = \varphi(at)\,\varphi(bt)$.</p>
<p><b>2. Behelyettesítés.</b> $\varphi(at)\varphi(bt) = e^{-a^\alpha|t|^\alpha}e^{-b^\alpha|t|^\alpha} = e^{-(a^\alpha + b^\alpha)|t|^\alpha} = \varphi(ct)$, ahol $c = (a^\alpha + b^\alpha)^{1/\alpha}$. Ez éppen $cX$ karakterisztikus függvénye, tehát $aX_1 + bX_2 \overset{d}{=} cX$, eltolás nélkül. Normális esetben (α = 2) ez a jól ismert $c^2 = a^2 + b^2$: a varianciák összeadódnak.</p>
<p><b>3. Miért α ≤ 2?</b> Ha α &gt; 2 volna, $\varphi(t) = 1 - |t|^\alpha + \dots$ miatt $\varphi''(0) = 0$. De $\varphi''(0) = -E X^2$, tehát $E X^2 = 0$, vagyis $X \equiv 0$, aminek a karakterisztikus függvénye azonosan 1, nem $e^{-|t|^\alpha}$. Ellentmondás: α &gt; 2-re a képlet nem karakterisztikus függvény.</p>
<p><b>4. Az összegzési konstans.</b> n független példányra ugyanígy $X_1 + \dots + X_n \overset{d}{=} n^{1/\alpha}X$. A normálisnál ez a $\sqrt{n}$-szabály; α &lt; 2 esetén az összeg gyorsabban szóródik szét, mert a nagy kiugrások dominálnak.</p>
</details>

<h3>A két paraméterezés: miért van belőlük több, és ki melyiket használja?</h3>
<p>A négyparaméteres általános alakot (α index, β ferdeség, γ skála, δ hely) kétféle konvencióval szokás felírni. A tartalom ugyanaz, csak a helyparaméter jelentése más, és ez könnyen hibához vezet, ha egy könyvből vett képletet egy más konvenciójú programmal számolunk.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">S0 (Nolan; az előadás és ez a fejezet)</span>$$\varphi(t) = \exp\!\Big(-\gamma^\alpha|t|^\alpha\Big[1 + i\beta\tan\tfrac{\pi\alpha}{2}\,\mathrm{sign}(t)\big(|\gamma t|^{1-\alpha} - 1\big)\Big] + i\delta t\Big)$$<p>Minden paraméterben folytonos, α = 1-nél is. δ a csúcs közelében marad, ezért becsléshez és numerikához ez a jobb.</p></div>
  <div class="fcard"><span class="flabel">S1 (Samorodnitsky–Taqqu; a mintavizsga)</span>$$\varphi(t) = \exp\!\Big(-|ct|^\alpha\Big[1 - i\beta\,\mathrm{sign}(t)\tan\tfrac{\pi\alpha}{2}\Big] + i\mu t\Big)$$<p>Egyszerűbb, összegeknél a helyparaméterek pontosan összeadódnak, α &gt; 1-re μ a várható érték. Viszont α = 1-nél nem folytonos.</p></div>
  <div class="fcard"><span class="flabel">Átváltás (α ≠ 1)</span>$$\delta_1 = \delta_0 - \beta\gamma\tan\tfrac{\pi\alpha}{2}$$<p>γ = c ugyanaz. α = 1-re $\delta_1 = \delta_0 - \beta\frac{2}{\pi}\gamma\ln\gamma$, a karakterisztikus függvényben pedig $\tan\frac{\pi\alpha}{2}$ helyett $-\frac{2}{\pi}\ln|t|$ áll.</p></div>
</div>
<p>Ki melyiket használja? Az elméleti irodalom (Samorodnitsky–Taqqu, Zolotarev) többnyire az S1-et, mert az algebra egyszerűbb. Nolan programja és könyve, valamint az R <code>stabledist</code> csomag alapbeállítása (<code>pm = 0</code>) az S0-t, mert a becslés és a numerikus sűrűség ott stabil. Az R-ben <code>pm = 1</code> adja az S1-et. A fejezet minden ábrája és képlete S0-ban van, γ = 1, δ = 0 standard változóval, ha mást nem mondunk.</p>
<div class="viz" id="viz-dens"></div>
</section>

<section class="sec" id="c-param">
<h2><span class="num">2</span>A paraméterek szerepe</h2>
<p>α a farok vastagságát adja, β a két farok súlyának arányát, γ a skálát, δ a helyet. γ és δ a szokásos módon működik: ha z a standard (γ = 1, δ = 0) eloszlás p-kvantilise, akkor $\gamma z + \delta$ az általános eloszlásé. Ezért elég a standard eloszlást ismerni (és táblázni) α és β függvényében.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Várható érték (S0, α &gt; 1)</span>$$E(X) = \delta - \beta\gamma\tan\frac{\pi\alpha}{2}$$<p>β = 0-nál $E(X) = \delta$. β ≠ 0 és α → 1 esetén $|E(X)| \to \infty$, miközben a csúcs a 0 közelében marad.</p></div>
  <div class="fcard"><span class="flabel">Farok</span>$$P(X \gt x) \sim \gamma^\alpha c_\alpha(1 + \beta)\,x^{-\alpha}$$<p>$c_\alpha = \Gamma(\alpha)\sin\frac{\pi\alpha}{2}/\pi$; a bal farokban $(1 - \beta)$ áll. β = 1 és α &lt; 2 esetén a bal farok nem hatványos, sokkal vékonyabb.</p></div>
  <div class="fcard"><span class="flabel">Összeg (független tagok)</span>$$X_1 + X_2 \sim S\big(\alpha,\ \beta^*,\ (\gamma_1^\alpha + \gamma_2^\alpha)^{1/\alpha},\ \delta_1 + \delta_2\big)$$<p>$\beta^* = \dfrac{\beta_1\gamma_1^\alpha + \beta_2\gamma_2^\alpha}{\gamma_1^\alpha + \gamma_2^\alpha}$. A variancia additivitását a $\gamma^\alpha$ additivitása veszi át.</p></div>
</div>
<details class="derive"><summary>Levezetés: az összegzési szabály, és mi történik a helyparaméterrel</summary>
<p><b>1. S1-ben a kitevők összeadódnak.</b> Független tagoknál a karakterisztikus függvények szorzódnak, a kitevők összeadódnak: $-|t|^\alpha\big[\gamma_1^\alpha(1 - i\beta_1 s_t T) + \gamma_2^\alpha(1 - i\beta_2 s_t T)\big] + i(\mu_1 + \mu_2)t$, ahol $s_t = \mathrm{sign}(t)$ és $T = \tan\frac{\pi\alpha}{2}$.</p>
<p><b>2. Kiemelés.</b> $= -|t|^\alpha(\gamma_1^\alpha + \gamma_2^\alpha)\big[1 - i\,\frac{\beta_1\gamma_1^\alpha + \beta_2\gamma_2^\alpha}{\gamma_1^\alpha + \gamma_2^\alpha}\,s_t T\big] + i(\mu_1 + \mu_2)t$. Ez ugyanolyan alakú: $\gamma^\alpha = \gamma_1^\alpha + \gamma_2^\alpha$, $\beta^*$ a $\gamma^\alpha$-val súlyozott átlag, a hely összeadódik.</p>
<p><b>3. S0-ban egy korrekció.</b> Mivel $\delta_0 = \delta_1 + \beta\gamma T$, az S0-helyparaméterekre $\delta = \delta_{01} + \delta_{02} + T(\beta^*\gamma - \beta_1\gamma_1 - \beta_2\gamma_2)$ adódik. β = 0 (szimmetrikus) esetben a korrekció 0, és az előadás $\delta_1 + \delta_2$ képlete pontos.</p>
<p><b>4. Miért tér el a várható érték a helytől?</b> Az S1-hely (α &gt; 1-re) a várható érték: $E(X) = \delta_1 = \delta_0 - \beta\gamma T$. Az S0-hely viszont úgy van választva, hogy a csúcs közelében maradjon. A kettő különbsége $\beta\gamma T$, ami α → 1-nél végtelenhez tart: a ferde eloszlás vastag farka a várható értéket egyre messzebb húzza a csúcstól.</p>
</details>
</section>

<section class="sec" id="c-nevezetes">
<h2><span class="num">3</span>Nevezetes esetek: normális, Cauchy, Lévy</h2>
<p>Három esetben a sűrűség zárt alakban is felírható. Mindhárom kapcsolatban van a normális eloszlással, ami jól mutatja, hogy a stabilis család „természetesen” keletkezik.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Normális (α = 2)</span>$$f(x) = \frac{1}{2\gamma\sqrt{\pi}}e^{-(x - \delta)^2/(4\gamma^2)}$$<p>$\varphi(t) = e^{-\gamma^2t^2 + i\delta t}$, vagyis $N(\delta, 2\gamma^2)$. β itt nem számít, mert $\tan\pi = 0$.</p></div>
  <div class="fcard"><span class="flabel">Cauchy (α = 1, β = 0)</span>$$f(x) = \frac{\gamma}{\pi\big((x - \delta)^2 + \gamma^2\big)}$$<p>Két független standard normális hányadosa; ugyanaz, mint az 1 szabadságfokú t-eloszlás. Várható értéke sincs.</p></div>
  <div class="fcard"><span class="flabel">Lévy (α = 1/2, β = 1)</span>$$f(x) = \sqrt{\frac{c}{2\pi}}\,\frac{e^{-c/(2x)}}{x^{3/2}}, \quad x \gt 0$$<p>$1/Y^2$, ha Y standard normális. S1-ben $(1/2, 1, c, 0)$; S0-ban a hely $\delta_0 = c$. A Brown-mozgás első átlépési ideje.</p></div>
</div>
<details class="derive"><summary>Levezetések: miért Cauchy az X/Y, és miért Lévy az 1/Y² és az első átlépési idő</summary>
<p><b>1. Cauchy.</b> X, Y független standard normális. A hányados sűrűsége $f(x) = \int|y|\,\phi(xy)\phi(y)\,dy = \frac{1}{2\pi}\int|y|e^{-y^2(1 + x^2)/2}dy = \frac{1}{\pi}\cdot\frac{1}{1 + x^2}$, mert $\int_0^\infty y\,e^{-ay^2/2}dy = 1/a$. A „világítótorony-feladat” ugyanez: ha egy δ helyen, γ magasan álló torony egyenletes eloszlású szögben világít, a fényfolt helye a parton $\delta + \gamma\tan\Theta$, ami Cauchy-eloszlású.</p>
<p><b>2. Lévy mint 1/Y².</b> $P(1/Y^2 \le x) = P(|Y| \ge x^{-1/2}) = 2\big(1 - \Phi(x^{-1/2})\big)$. Deriválva: $f(x) = 2\phi(x^{-1/2})\cdot\frac{1}{2}x^{-3/2} = \frac{1}{\sqrt{2\pi}}x^{-3/2}e^{-1/(2x)}$, a c = 1 eset.</p>
<p><b>3. Első átlépési idő.</b> Legyen $\tau_p$ az az idő, amikor a W Brown-mozgás először eléri a p &gt; 0 szintet. A tükrözési elv szerint $P(\tau_p \le t) = 2P(W_t \ge p) = 2\big(1 - \Phi(p/\sqrt{t})\big) = P(p^2/Y^2 \le t)$. Tehát $\tau_p \overset{d}{=} p^2/Y^2$: Lévy-eloszlás $c = p^2$ paraméterrel. Várható értéke végtelen: a Brown-mozgás biztosan eléri a szintet, de átlagosan végtelen idő alatt.</p>
<p><b>4. A stabilitás közvetlenül.</b> Ha $\tau_p$ és $\tau_q$ egymás utáni átlépések, akkor $\tau_{p+q} = \tau_p + \tau'_q$ (független tagokkal, az erős Markov-tulajdonság miatt). A $c = p^2$ skála szerint $\gamma = p^2$, és $\gamma^{1/2}$ additív: $\sqrt{\gamma_{p+q}} = p + q = \sqrt{\gamma_p} + \sqrt{\gamma_q}$, ami éppen a $\gamma^\alpha$-additivitás α = 1/2-re.</p>
</details>
</section>

<section class="sec" id="c-osszeg">
<h2><span class="num">4</span>Az általánosított centrális határeloszlás-tétel</h2>
<p>A klasszikus tétel szerint véges szórású tagok összege $\sqrt{n}$-nel normálva normális. Ha a tagok farka hatványos, $x^{-\alpha}$, 0 &lt; α &lt; 2 kitevővel, akkor a szórás végtelen, és az összeg $n^{1/\alpha}$-val normálva egy α-stabilis eloszláshoz tart.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Tétel (α &lt; 2)</span>$$P(X \gt x) \sim C_+x^{-\alpha}L(x), \quad P(X \lt -x) \sim C_-x^{-\alpha}L(x)$$<p>Ekkor $a_n(X_1 + \dots + X_n) - b_n \Rightarrow Z$, Z α-stabilis; tisztán hatványos faroknál $a_n = n^{-1/\alpha}$.</p></div>
  <div class="fcard"><span class="flabel">A határeloszlás paraméterei</span>$$\beta = \frac{C_+ - C_-}{C_+ + C_-}, \quad \gamma^\alpha c_\alpha = \frac{C_+ + C_-}{2}$$<p>A ferdeség a két farok súlyának aránya; a skála a farok együtthatójából jön.</p></div>
  <div class="fcard"><span class="flabel">Mi dominál?</span>$$\frac{\max_i|X_i|}{\sum_i|X_i|} \not\to 0, \quad \alpha \lt 1$$<p>Vastag faroknál az összeg jelentős részét egyetlen tag adja. α &lt; 1-nél ez az arány n → ∞-re sem tűnik el.</p></div>
</div>
<details class="derive"><summary>Vázlatos bizonyítás a karakterisztikus függvénnyel (szimmetrikus eset)</summary>
<p><b>1. A farokból a karakterisztikus függvény a 0 körül.</b> Ha $P(|X| \gt x) \sim 2Cx^{-\alpha}$ és X szimmetrikus, akkor $1 - \varphi_X(t) = E\big(1 - \cos tX\big) = \int_0^\infty t\sin(tx)\,P(|X| \gt x)\,dx$. A $tx = u$ helyettesítéssel ez kis t-re $\approx 2C|t|^\alpha\int_0^\infty\sin(u)u^{-\alpha}du = \gamma^\alpha|t|^\alpha$, ahol $\gamma^\alpha c_\alpha = C$.</p>
<p><b>2. Az összeg karakterisztikus függvénye.</b> $\varphi_{S_n/n^{1/\alpha}}(t) = \varphi_X(t/n^{1/\alpha})^n \approx \big(1 - \gamma^\alpha|t|^\alpha/n\big)^n \to e^{-\gamma^\alpha|t|^\alpha}$.</p>
<p><b>3. Folytonossági tétel.</b> A karakterisztikus függvények pontonkénti konvergenciájából (Lévy folytonossági tétele) következik az eloszlásbeli konvergencia. A határ éppen a szimmetrikus α-stabilis eloszlás.</p>
<p><b>4. Miért csak stabilis lehet a határ?</b> Ha $S_n$ normálva G-hez tart, akkor $S_{2n} = S_n + S'_n$ normálva is G-hez tart, de két független, G-hez tartó tag összegeként is írható. Így G két független példányának összege G-típusú: G stabilis.</p>
</details>
<div class="viz" id="viz-clt"></div>
<p>Pénzügyi következmény: ha a napi hozamok α-stabilisak, a havi hozam (kb. 21 napi összeg) ugyanolyan alakú, csak $21^{1/\alpha}$-szor szélesebb. A normális modellben a szélesség $\sqrt{21} \approx 4{,}6$-szoros, α = 1,7-nél $21^{1/1{,}7} \approx 6{,}0$-szeres. Az előadás hisztogramjai (napi és havi aggregált hozamok) ezt a jelenséget mutatják; az empirikus tapasztalat viszont az, hogy a havi hozamok farka már valamivel vékonyabb, ami a függetlenségi feltevés (1. feltevés) gyengeségét jelzi.</p>
</section>

<section class="sec" id="c-szim">
<h2><span class="num">5</span>Szimuláció: a Chambers–Mallows–Stuck-módszer</h2>
<p>Az inverz eloszlásfüggvény módszere itt drága, mert az eloszlásfüggvény is csak numerikusan számolható. Chambers, Mallows és Stuck (1976) egy egyenletes és egy exponenciális változóból zárt képlettel állít elő stabilis változót.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szimmetrikus eset</span>$$Z = \frac{\sin(\alpha U)}{(\cos U)^{1/\alpha}}\left(\frac{\cos\big((1 - \alpha)U\big)}{W}\right)^{(1 - \alpha)/\alpha}$$<p>$U \sim \mathrm{Egy}(-\frac{\pi}{2}, \frac{\pi}{2})$, $W \sim \mathrm{Exp}(1)$, függetlenek. Z eloszlása $S(\alpha, 0)$.</p></div>
  <div class="fcard"><span class="flabel">Általános eset (α ≠ 1)</span>$$Z = \frac{\sin\big(\alpha(U_0 + U)\big)}{\big(\cos(\alpha U_0)\cos U\big)^{1/\alpha}}\left(\frac{\cos\big(\alpha U_0 + (\alpha - 1)U\big)}{W}\right)^{\frac{1 - \alpha}{\alpha}}$$<p>$U_0 = \arctan\big(\beta\tan\frac{\pi\alpha}{2}\big)/\alpha$. Az eredmény S1-standard; S0-ra $Z - \beta\tan\frac{\pi\alpha}{2}$.</p></div>
  <div class="fcard"><span class="flabel">α = 1</span>$$Z = \frac{2}{\pi}\Big[\big(\tfrac{\pi}{2} + \beta U\big)\tan U - \beta\ln\frac{\frac{\pi}{2}W\cos U}{\frac{\pi}{2} + \beta U}\Big]$$<p>β = 0-ra $Z = \tan U$: a Cauchy-eloszlás a világítótorony-képlet.</p></div>
</div>
<details class="derive"><summary>Honnan jön a képlet? (vázlat)</summary>
<p><b>1. Zolotarev integrál-előállítása.</b> Az eloszlásfüggvény felírható $F(x) = c_1 + \frac{1}{\pi}\int_{-\theta_0}^{\pi/2}\exp\big(-x^{\alpha/(\alpha - 1)}V(\theta)\big)d\theta$ alakban, ahol V egy explicit, θ-ban monoton függvény. (Ezt használjuk a fejezet numerikus sűrűségéhez is.)</p>
<p><b>2. Keverékként olvasva.</b> Az integrandus $\exp(-x^{\alpha/(\alpha - 1)}V(\theta))$ éppen $P\big(W \gt x^{\alpha/(\alpha - 1)}V(\theta)\big)$ egy Exp(1) eloszlású W-re. Vagyis ha Θ egyenletes, W exponenciális, akkor (α &gt; 1 esetén, a $\Theta \gt -\theta_0$ eseményen) X eloszlása megegyezik a $\big(W/V(\Theta)\big)^{(\alpha - 1)/\alpha}$ változóéval; α &lt; 1-re hasonlóan, fordított egyenlőtlenséggel.</p>
<p><b>3. Kifejtve.</b> $V(\theta)$ képletét behelyettesítve és $\Theta = U$-t írva kapjuk a fenti alakot. A szimmetrikus esetben $U_0 = 0$. Ezért a módszer pontos (nem közelítés), és egy véletlen számpárból egyetlen képlettel ad egy stabilis változót.</p>
</details>
<div class="viz" id="viz-sim"></div>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">6</span>Paraméterbecslés és illeszkedésvizsgálat</h2>
<p>Momentumokat nem használhatunk, hiszen α &lt; 2-nél a szórás végtelen. Három fő módszer van:</p>
<div class="tiles">
  <div class="tile t1"><strong>Maximum likelihood</strong><p>A leghatékonyabb, konfidenciaintervallum is számolható. A sűrűséget minden lépésben numerikusan kell számolni (FFT vagy Nolan-integrál), ezért lassú.</p></div>
  <div class="tile t2"><strong>Empirikus karakterisztikus függvény</strong><p>$\hat\varphi(t) = \frac{1}{n}\sum e^{itx_j}$ néhány pontban; $\ln(-\ln|\varphi(t)|^2) = \ln(2\gamma^\alpha) + \alpha\ln|t|$ lineáris $\ln|t|$-ben, ebből regresszióval α és γ (Koutrouvelis). Gyors, közepes pontosság.</p></div>
  <div class="tile t3"><strong>Kvantilis-módszer</strong><p>McCulloch (1986): a minta öt kvantiliséből két arány, amely csak α-tól és β-tól függ. Gyors, robusztus, és jó kezdőérték az ML-hez. Ez a legnépszerűbb.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Kvantilis-arányok</span>$$\nu_\alpha = \frac{x_{0{,}95} - x_{0{,}05}}{x_{0{,}75} - x_{0{,}25}}, \qquad \nu_\beta = \frac{x_{0{,}95} + x_{0{,}05} - 2x_{0{,}5}}{x_{0{,}75} - x_{0{,}25}}$$<p>Mindkettő független γ-tól és δ-tól; $\nu_\alpha$ α-ban szigorúan csökkenő, $\nu_\beta$ β-ban növő. Normálisra $\nu_\alpha = 2{,}439$.</p></div>
  <div class="fcard"><span class="flabel">Skála és hely</span>$$\hat\gamma = \frac{\hat x_{0{,}75} - \hat x_{0{,}25}}{z_{0{,}75} - z_{0{,}25}}, \qquad \hat\delta = \hat x_{0{,}5} - \hat\gamma\,z_{0{,}5}$$<p>z a becsült $(\hat\alpha, \hat\beta)$-jú standard eloszlás kvantilise. A lemma: bármely két kvantilisből $\gamma = \frac{x_{p_2} - x_{p_1}}{z_{p_2} - z_{p_1}}$.</p></div>
  <div class="fcard"><span class="flabel">Stabilizált P-P ábra (Michael, 1983)</span>$$r_i = \tfrac{2}{\pi}\arcsin\sqrt{\tfrac{i - 0{,}5}{n}}, \quad s_i = \tfrac{2}{\pi}\arcsin\sqrt{F(y_{(i)})}$$<p>A pontok szórása mindenütt azonos; tesztstatisztika $D_{SP} = \max_i|r_i - s_i|$.</p></div>
</div>
<details class="derive"><summary>Miért kell „stabilizálni” a P-P ábrát?</summary>
<p><b>1. A sima P-P ábra.</b> Az i-edik rendezett mintaelemhez tartozó $U_{(i)} = F(y_{(i)})$ egyenletes rendezett minta, várható értéke $\approx p = i/n$, szórásnégyzete $\approx p(1 - p)/n$. A farkakban (p ≈ 0 vagy 1) ez nagyon kicsi: a pontok mindig a 45°-os egyenesre simulnak, a farok rossz illeszkedése nem látszik.</p>
<p><b>2. A Q-Q ábra fordítva túloz.</b> Ott a farokbeli pontok szórása nagy, így egy-két szélsőséges érték az egész képet uralja, vastag faroknál különösen.</p>
<p><b>3. Varianciastabilizáló transzformáció.</b> Keressünk olyan g-t, amelyre $g(U_{(i)})$ szórása nem függ p-től. A delta-módszerrel $\mathrm{Var}\,g(U_{(i)}) \approx g'(p)^2p(1 - p)/n$; ez akkor állandó, ha $g'(p) \propto 1/\sqrt{p(1 - p)}$, azaz $g(p) = \frac{2}{\pi}\arcsin\sqrt{p}$. Ekkor $\mathrm{Var} \approx \frac{1}{\pi^2 n}$ minden pontban: a farok és a közép egyformán látszik.</p>
</details>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">7</span>Többdimenziós stabilis eloszlások</h2>
<p>A definíció szó szerint átvihető vektorokra: X d-dimenziós stabilis, ha $aX_1 + bX_2 \overset{d}{=} cX + f$ egy $f \in \mathbb{R}^d$ vektorral. A paraméterezés azonban már nem véges: a függőséget egy egész mérték írja le.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Általános alak</span>$$\varphi(t) = \exp\big(-I(t) + it^T\mu\big), \quad I(t) = \int_{S_d}\psi(t^Ts)\,\Gamma(ds)$$<p>Γ az egységgömbön értelmezett véges spektrálmérték, $\psi(u) = |u|^\alpha\big(1 - i\,\mathrm{sign}(u)\tan\frac{\pi\alpha}{2}\big)$.</p></div>
  <div class="fcard"><span class="flabel">Elliptikus (szub-Gauss)</span>$$\varphi(u) = \exp\big(-(\tfrac{1}{2}u^TRu)^{\alpha/2} + iu^T\mu\big)$$<p>$X = \sqrt{A}\,G$, ahol $G \sim N(0, R)$ és A egy tőle független, pozitív α/2-stabilis változó. A normálishoz hasonlóan egy mátrix írja le.</p></div>
  <div class="fcard"><span class="flabel">Vetületek</span>$$u^TX \sim S(\alpha, \beta_u, \gamma_u, \delta_u)$$<p>Minden egydimenziós vetület stabilis, ugyanazzal az α-val. Elliptikus esetben $\gamma_u = \sqrt{\frac{1}{2}u^TRu}$, ezért egy portfólió skálája R-ből számolható.</p></div>
</div>
<p>A spektrálmérték nem írható le véges sok paraméterrel. A gyakorlatban vagy véges sok pontba koncentrált méréssel közelítjük, vagy egy paraméteres részcsaládot (például az elliptikusat) használunk. Az elliptikus esetnek van egy fontos, a normálistól eltérő tulajdonsága: a közös A miatt a komponensek akkor sem függetlenek, ha R diagonális. Egy nagy A minden irányban egyszerre okoz kiugrást, vagyis a szélsőséges értékek együtt jönnek. Ezt a <a href="#/aring/kopula">kopulák</a> fejezetben farokösszefüggésnek nevezzük.</p>
<div class="viz" id="viz-multi"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">8</span>Stabilis illesztés a gyakorlatban: egy részvény hozamai</h2>
<p>A gyakorlati házi feladatban (10 részvény) az illesztés lépései a következők. Mindegyik lépésnél leírjuk, milyen eszközzel dolgozunk, és mit kell figyelni.</p>
<ol class="steps">
  <li><span class="who">Adat</span><b>Log-hozamok.</b> A napi záróárakból $r_t = \ln(P_t/P_{t-1})$, százalékban. Az osztalék- és felosztásigazított árat használjuk, különben a kifizetés napján hamis „ugrás” keletkezik.</li>
  <li><span class="who">Feltáró elemzés</span><b>Vastag farok?</b> Hisztogram normális illesztéssel, Q-Q ábra, csúcsosság. A normális teszt (Shapiro–Wilk, Anderson–Darling) napi hozamokra szinte mindig elutasít; ez még nem bizonyítja, hogy a stabilis modell jó.</li>
  <li><span class="who">R: stabledist / libstable</span><b>Kezdőérték a kvantilis-módszerrel.</b> McCulloch-becslés; ellenőrizzük, hogy a becsült $\hat\alpha$ 1 és 2 közé esik-e, és hogy $\hat\beta$ előjele egyezik-e a hosszabb farokkal.</li>
  <li><span class="who">R: stableFit, ML</span><b>Maximum likelihood.</b> A kvantilis-becslésből indulva numerikus optimalizálás; a sűrűséget minden lépésben numerikusan számolja, ezért nagy mintán perceket is futhat. Az eredmény standard hibákat is ad.</li>
  <li><span class="who">Illeszkedés</span><b>Stabilizált P-P ábra és tesztek.</b> Michael-féle ábra a stabilis és a normális illesztésre; KS- vagy AD-teszt. Mivel a paramétereket ugyanabból a mintából becsültük, a táblázatos kritikus értékek túl engedékenyek: a p-értéket parametrikus bootstrappal kell számolni (<a href="#/aring/bootstrap">Bootstrap</a> fejezet).</li>
  <li><span class="who">Kockázatkezelés</span><b>Felhasználás és ellenőrzés.</b> Az illesztett eloszlás kvantiliséből 99%-os VaR, a részvények rangsorolása α és γ szerint, és a stabilitás ellenőrzése: a minta második felére újra illesztve hasonló paramétereket kapunk-e.</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">9</span>Gyakori hibák</h2>
<div class="compare">
  <div class="bad"><b>✗ A minta szórása becsli a skálát.</b><p class="ok">✓ α &lt; 2 esetén a szórás végtelen; a minta szórása a mintamérettel nő, és egy-két kiugró érték határozza meg. A skálát γ méri, kvantilisekből becsülve.</p></div>
  <div class="bad"><b>✗ Ha a farok vastag, az eloszlás stabilis.</b><p class="ok">✓ A t-eloszlás vagy egy GARCH-folyamat is vastag farkú, de jellemzően véges szórással (farokindex 2 fölött), és összegük a normálishoz tart. A stabilitás az összegekre vonatkozó, erősebb állítás; ellenőrizni kell aggregált adatokon is.</p></div>
  <div class="bad"><b>✗ β a harmadik momentumból számolt ferdeség.</b><p class="ok">✓ α &lt; 2-nél a harmadik momentum nem létezik. β a két farok súlyának aránya: $(1 + \beta)/(1 - \beta)$ = jobb / bal farok-együttható.</p></div>
  <div class="bad"><b>✗ δ a várható érték.</b><p class="ok">✓ S0-ban $E(X) = \delta - \beta\gamma\tan\frac{\pi\alpha}{2}$ (α &gt; 1); csak β = 0-nál egyezik. S1-ben δ a várható érték. Mindig nézd meg, melyik paraméterezést használja a program.</p></div>
  <div class="bad"><b>✗ Összegnél a skálák összeadódnak.</b><p class="ok">✓ A $\gamma^\alpha$ értékek adódnak össze: $\gamma = (\gamma_1^\alpha + \gamma_2^\alpha)^{1/\alpha}$. Normálisnál ez a $\sigma^2$-additivitás.</p></div>
  <div class="bad"><b>✗ Az α = 1, β ≠ 0 eset is Cauchy.</b><p class="ok">✓ Cauchy csak β = 0-nál. α = 1, β ≠ 0-nál a karakterisztikus függvényben logaritmikus tag jelenik meg, és a sűrűség nem zárt alakú.</p></div>
  <div class="bad"><b>✗ A P-P ábrán jól illeszkedik, tehát a farok is jó.</b><p class="ok">✓ A sima P-P ábra a farokban mindig a 45°-os egyenesre simul. A stabilizált (arcsin) változat vagy a Q-Q ábra kell a farok vizsgálatához.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">10</span>Gyakorló kérdések</h2>
<div class="quiz">
<details><summary>Mi a stabilis eloszlás definíciója, és mi a vonzáskörzet?</summary>
<div class="ans">X stabilis, ha minden a, b &gt; 0-hoz van c &gt; 0 és d, hogy $aX_1 + bX_2 \overset{d}{=} cX + d$ független példányokkal. F a G vonzáskörzetében van, ha $(X_1 + \dots + X_n - a_n)/b_n \Rightarrow G$. Csak stabilis eloszlásoknak nem üres a vonzáskörzete.</div></details>
<details><summary>Adj két példát, ahol a félévben a karakterisztikus függvényt használtuk!</summary>
<div class="ans">(1) Az egydimenziós stabilis eloszlások definíciója és paraméterezése: a sűrűség nem zárt alakú, a karakterisztikus függvény igen, és a sűrűség inverz Fourier-transzformációval számolható (ML-becsléshez). (2) A többdimenziós stabilis eloszlások: a spektrálmértékes karakterisztikus függvény, illetve az elliptikus $\exp(-(u^TRu)^{\alpha/2} + iu^T\mu)$ alak. (3) A Wigner-tétel bizonyítása a <a href="#/aring/randommatrix">random mátrixok</a> fejezetben.</div></details>
<details><summary>Ha $X_1 \sim S(1{,}5;\ 0{,}2;\ 1;\ 0)$ és $X_2 \sim S(1{,}5;\ -0{,}6;\ 2;\ 1)$ függetlenek, mi az összeg eloszlása?</summary>
<div class="ans">$\gamma^{1{,}5} = 1 + 2^{1{,}5} = 3{,}828$, így $\gamma = 3{,}828^{2/3} = 2{,}447$. $\beta^* = (0{,}2\cdot 1 - 0{,}6\cdot 2{,}828)/3{,}828 = -0{,}391$. A hely S1-ben $0 + 1 = 1$; S0-ban ehhez még a $\tan(0{,}75\pi)(\beta^*\gamma - \beta_1\gamma_1 - \beta_2\gamma_2)$ korrekció jön.</div></details>
<details><summary>Miért nincs α &gt; 2 stabilis eloszlás?</summary>
<div class="ans">$e^{-|t|^\alpha}$-ra α &gt; 2-nél $\varphi''(0) = 0$, tehát $EX^2 = 0$, X ≡ 0, ami ellentmondás. Tehát a képlet nem karakterisztikus függvény.</div></details>
<details><summary>Hogyan működik a kvantilis-módszer?</summary>
<div class="ans">A minta 5%, 25%, 50%, 75%, 95%-os kvantiliséből $\hat\nu_\alpha$ és $\hat\nu_\beta$; ezek csak α-tól és β-tól függnek, a táblázat (interpoláció) invertálásával kapjuk $\hat\alpha, \hat\beta$-t. Utána $\hat\gamma = (\hat x_{0{,}75} - \hat x_{0{,}25})/(z_{0{,}75} - z_{0{,}25})$, $\hat\delta = \hat x_{0{,}5} - \hat\gamma z_{0{,}5}$.</div></details>
<details><summary>Hogyan szimulálsz szimmetrikus α-stabilis változót?</summary>
<div class="ans">U egyenletes $(-\pi/2, \pi/2)$-n, W ~ Exp(1), függetlenek; $Z = \frac{\sin\alpha U}{(\cos U)^{1/\alpha}}\big(\frac{\cos((1 - \alpha)U)}{W}\big)^{(1 - \alpha)/\alpha}$ (Chambers–Mallows–Stuck).</div></details>
<details><summary>Miért jobb a stabilizált P-P ábra a simánál?</summary>
<div class="ans">A sima P-P ábrán a farokbeli pontok szórása $p(1 - p)/n$ szerint kicsi, ezért a farok illeszkedése nem látszik. Az $\frac{2}{\pi}\arcsin\sqrt{p}$ transzformáció után minden pont szórása kb. $1/(\pi^2 n)$, így a farok ugyanolyan súllyal látszik, mint a közép; $\max|r_i - s_i|$ tesztstatisztikaként is használható.</div></details>
<details><summary>Milyen eloszlású a Brown-mozgás első átlépési ideje egy p &gt; 0 szinten?</summary>
<div class="ans">A tükrözési elvből $P(\tau_p \le t) = 2(1 - \Phi(p/\sqrt{t}))$, ami $p^2/Y^2$ eloszlása: Lévy-eloszlás c = p² paraméterrel, α = 1/2, β = 1.</div></details>
</div>
</section>
`;

  // ---------- 1. sűrűség és farok ----------
  function vizDens(root) {
    const f = frame(root, 'A stabilis sűrűség és a két farok', 'Bal oldalon a standard S0(α, β) sűrűség (γ = 1, δ = 0) és összehasonlításként az α = 2 tag, az N(0, 2) normális (szaggatott). Jobb oldalon a farkak log-log skálán: a jobb farok P(X > x), a bal farok P(X < −x). Hatványfarok ezen a skálán egyenes, meredeksége −α; a pontozott vonal az elméleti aszimptota. A normális farok lefelé zuhan.');
    const sA = slider(f.ctr, { label: 'α (stabilitási index)', min: 0.5, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'β (ferdeség)', min: -1, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    buttons(f, [['Normális (2; 0)', () => set(2, 0)], ['Cauchy (1; 0)', () => set(1, 0)], ['Lévy (0,5; 1)', () => set(0.5, 1)], ['Hozamszerű (1,7; −0,2)', () => set(1.7, -0.2)]]);
    function set(a, b) { sA.value = a; sB.value = b; upd(); }
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, be = sB.value, xs = [];
      for (let x = -6; x <= 6.0001; x += 0.05) xs.push(x);
      const d = xs.map(x => [x, sDens(x, al, be)]), nd = xs.map(x => [x, sDens(x, 2, 0)]), ym = Math.max(0.3, ...d.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-6, 6], label: 'x', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: `S0(${n2(al)}; ${n2(be)})`, color: C1 }, { label: 'N(0, 2)', color: C4 }],
        series: [{ type: 'area', data: d, color: C1, opacity: 0.18 }, { type: 'line', data: nd, color: C4, width: 1.8, dash: '6 4', hover: false }, { type: 'line', data: d, color: C1, width: 2.4 }],
        tooltip: q => `f(${n2(q[0])}) = ${n4(q[1])}` });
      const lx = []; for (let v = 0; v <= 3.0001; v += 0.05) lx.push(v);
      const LO = -8, clip = v => v > 0 && Math.log10(v) >= LO ? Math.log10(v) : NaN;
      const rt = lx.map(v => [v, clip(sSurv(10 ** v, al, be))]), lt = lx.map(v => [v, clip(sSurv(10 ** v, al, -be))]), nt = lx.map(v => [v, clip(normSurv(10 ** v / Math.SQRT2))]);
      const ser = [{ type: 'line', data: nt.filter(q => isFinite(q[1])), color: C4, width: 1.8, dash: '6 4', hover: false }];
      if (al < 2) { const ca = cAl(al); if (be > -1) ser.push({ type: 'line', data: lx.map(v => [v, Math.log10(ca * (1 + be)) - al * v]).filter(q => q[1] >= LO), color: C1, width: 1.2, dash: '2 4', hover: false });
        if (be < 1) ser.push({ type: 'line', data: lx.map(v => [v, Math.log10(ca * (1 - be)) - al * v]).filter(q => q[1] >= LO), color: C2, width: 1.2, dash: '2 4', hover: false }); }
      ser.push({ type: 'line', data: lt.filter(q => isFinite(q[1])), color: C2, width: 2.4 }, { type: 'line', data: rt.filter(q => isFinite(q[1])), color: C1, width: 2.4 });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'x (log skála)', format: pow10, ticks: 3 }, y: { domain: [LO, 0], label: 'farokvalószínűség (log skála)', format: v => pow10(v) },
        legend: [{ label: 'jobb farok P(X > x)', color: C1 }, { label: 'bal farok P(X < −x)', color: C2 }, { label: 'normális', color: C4 }],
        series: ser, tooltip: q => `x = ${n1(10 ** q[0])}: ${sciT(10 ** q[1])}` });
      const T = Math.tan(Math.PI * al / 2), mean = al > 1 && al < 2 ? -be * T : al >= 2 ? 0 : NaN, q99 = sQuant(0.99, al, be), q01 = sQuant(0.01, al, be), nq = Math.SQRT2 * normInv(0.99);
      const p5 = sSurv(5, al, be) + sSurv(5, al, -be), np5 = 2 * normSurv(5 / Math.SQRT2);
      f.out.innerHTML = `<span>várható érték: <b>${isNaN(mean) ? 'nem létezik (α ≤ 1)' : n3(mean)}</b></span><span>szórás: <b>${al < 2 ? 'végtelen' : n3(Math.SQRT2)}</b></span><span>1% / 99%-os kvantilis: <b>${n2(q01)} / ${n2(q99)}</b> (normális: ±${n2(nq)})</span><span>P(|X| > 5): <b>${sciT(p5)}</b> (normális: ${sciT(np5)})</span>`;
      const t = 2, ph = Math.abs(al - 1) < 1e-9 ? -be * 2 / Math.PI * t * Math.log(t) : -be * T * (t - t ** al), mod = Math.exp(-(t ** al)), ca = cAl(al);
      const steps = [
        [`A karakterisztikus függvény a t = ${t} pontban (S0, γ = 1, δ = 0). Az abszolút érték csak α-tól függ, β a fázist, vagyis az aszimmetriát adja:`, Math.abs(al - 1) < 1e-9
          ? String.raw`\varphi(2) = \exp\!\Big(-2\Big[1 + i\beta\tfrac{2}{\pi}\ln 2\Big]\Big) = ${F(mod, 4)}\cdot e^{i\,(${F(ph, 4)})}`
          : String.raw`\varphi(2) = \exp\!\Big(-2^{${F(al, 2)}}\Big[1 + i\,(${F(be, 2)})\tan\tfrac{${F(al, 2)}\pi}{2}\big(2^{1 - ${F(al, 2)}} - 1\big)\Big]\Big) = ${F(mod, 4)}\cdot e^{i\,(${F(ph, 4)})}`],
        ['A sűrűség az inverz Fourier-transzformáció. Mivel \\(\\varphi(-t) = \\overline{\\varphi(t)}\\), elég a pozitív félegyenesen integrálni; a fejezet ezt Nolan ekvivalens, nem oszcilláló integráljával számolja:', Math.abs(al - 1) < 1e-9
          ? String.raw`f(1) = \frac{1}{\pi}\int_0^\infty e^{-t}\cos\!\big(t + \beta\tfrac{2}{\pi}\,t\ln t\big)\,dt = ${F(sDens(1, al, be), 5)}`
          : String.raw`f(1) = \frac{1}{\pi}\int_0^\infty e^{-t^{\alpha}}\cos\!\big(t + \beta\tan\tfrac{\pi\alpha}{2}(t - t^{\alpha})\big)\,dt = ${F(sDens(1, al, be), 5)}`],
      ];
      if (al < 2) steps.push([`A jobb farok x = 10-nél, pontosan és az aszimptotikus képletből (\\(c_\\alpha = \\Gamma(\\alpha)\\sin\\frac{\\pi\\alpha}{2}/\\pi = ${F(ca, 4)}\\)). ${be <= -1 ? 'β = −1 mellett az aszimptota 0: a jobb farok nem hatványos, sokkal gyorsabban fogy' : `A pontos érték és a közelítés aránya ${n3(sSurv(10, al, be) / (ca * (1 + be) * 10 ** -al))}`}:`, String.raw`P(X \gt 10) = ${sci(sSurv(10, al, be), 3)}, \qquad c_\alpha(1 + \beta)\,10^{-\alpha} = ${F(ca, 4)}\cdot ${F(1 + be, 2)}\cdot 10^{-${F(al, 2)}} = ${sci(ca * (1 + be) * 10 ** -al, 3)}`]);
      else steps.push(['α = 2-nél a normális farok: nincs hatványos aszimptota, a farok az exponenciálisnál is gyorsabban cseng le.', String.raw`P(X \gt 10) = 1 - \Phi\big(10/\sqrt{2}\big) = ${sci(normSurv(10 / Math.SQRT2), 3)}`]);
      steps.push([al < 2 ? `Momentumok: \\(E|X|^r\\) pontosan akkor véges, ha \\(r \\lt \\alpha = ${F(al, 2)}\\). ${al > 1 ? 'Az átlag létezik, a szórás nem.' : 'Még a várható érték sem létezik.'} A 99%-os kvantilis ${n2(q99)}, a normálisé (azonos γ mellett) ${n2(nq)}: a ${n0(Math.abs(q99 / nq) * 100)}%-a.` : 'α = 2: minden momentum véges, a variancia 2γ² = 2.',
        al > 1 && al < 2 ? String.raw`E(X) = \delta - \beta\gamma\tan\tfrac{\pi\alpha}{2} = 0 - (${F(be, 2)})\cdot\tan(${F(al / 2, 3)}\pi) = ${F(mean, 4)}` : al >= 2 ? String.raw`E(X) = \delta = 0, \quad \mathrm{Var}(X) = 2\gamma^2 = 2` : String.raw`E|X| = \infty, \quad \text{mert } \alpha = ${F(al, 2)} \le 1`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. általánosított CHT ----------
  const NS = [1, 2, 5, 10, 30, 100, 300, 1000];
  function vizClt(root) {
    const f = frame(root, 'Pareto-farkú tagok összege: hová tart?', 'A tagok szimmetrikus Pareto-eloszlásúak: |X| > x valószínűsége x^(−α), ha x ≥ 1, az előjel ±1 egyforma eséllyel. Bal oldalon 3000 független összeg normált hisztogramja és az elméleti határeloszlás: α < 2 esetén α-stabilis (n^(1/α)-val normálva), α > 2 esetén normális (√n-nel). Jobb oldalon az a hányad, amelyet a legnagyobb tag ad az összegből, a tagok számának függvényében (medián). Vastag faroknál ez nem tűnik el.');
    const sA = slider(f.ctr, { label: 'farokindex α', min: 0.6, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'tagok száma n', min: 0, max: 7, step: 1, value: 4, format: v => String(NS[v]) }, upd);
    let seed = 3; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    const draw1 = (g, al) => (g() < 0.5 ? -1 : 1) * Math.pow(1 - g(), -1 / al);
    function upd() {
      const al = Math.round(sA.value * 10) / 10, n = NS[sN.value], g = rng(11 + seed * 97), R = 3000;
      const stab = al < 2, crit = Math.abs(al - 2) < 1e-9, ga = stab ? Math.pow(2 * cAl(al), -1 / al) : 1, vr = al > 2 ? al / (al - 2) : 1;
      const norm = stab ? Math.pow(n, 1 / al) : crit ? Math.sqrt(n * Math.max(Math.log(n), 1)) : Math.sqrt(n);
      const sums = []; for (let r = 0; r < R; r++) { let s = 0; for (let i = 0; i < n; i++) s += draw1(g, al); sums.push(s / norm); }
      const W = 8, nb = 64, w = 2 * W / nb, cnt = new Array(nb).fill(0); let out = 0; sums.forEach(v => { const b = Math.floor((v + W) / w); if (b >= 0 && b < nb) cnt[b]++; else out++; });
      const dens = []; for (let x = -W; x <= W + 1e-9; x += 0.1) dens.push([x, stab ? sDens(x / ga, al, 0) / ga : normPdf(x / Math.sqrt(vr)) / Math.sqrt(vr)]);
      const hist = cnt.map((c, i) => [-W + (i + 0.5) * w, c / (R * w)]), ym = Math.max(...hist.map(q => q[1]), ...dens.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: stab ? `összeg / n^(1/α)` : crit ? 'összeg / √(n ln n)' : 'összeg / √n', format: n0, ticks: 8 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: `szimuláció (n = ${n})`, color: C3 }, { label: stab ? `határ: S(${n1(al)}; 0; ${n2(ga)}; 0)` : `határ: N(0; ${n2(vr)})`, color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 75), width: 4 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      // a legnagyobb tag aránya
      const g2 = rng(5 + seed * 31), share = (a, m) => { const v = []; for (let r = 0; r < 600; r++) { let s = 0, mx = 0; for (let i = 0; i < m; i++) { const x = Math.abs(draw1(g2, a)); s += x; if (x > mx) mx = x; } v.push(mx / s); } v.sort((u, z) => u - z); return v[300]; };
      const cur = NS.map(m => [Math.log10(m), share(al, m)]), ref = NS.map(m => [Math.log10(m), share(3, m)]);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'tagok száma n (log skála)', format: v => pow10(v), ticks: 3 }, y: { domain: [0, 1.05], label: 'max |X_i| / Σ|X_i| (medián)', format: n1 },
        legend: [{ label: `α = ${n1(al)}`, color: C1 }, { label: 'α = 3 (véges szórás)', color: MUTED }],
        series: [{ type: 'line', data: ref, color: MUTED, width: 1.8, dash: '6 4' }, { type: 'line', data: cur, color: C1, width: 2.4 }, { type: 'points', data: cur, color: C1, r: 4 }, { type: 'vline', value: Math.log10(n), color: C4, dash: '3 3' }],
        tooltip: q => `n = ${n0(10 ** q[0])}: ${n3(q[1])}` });
      const sh = cur[sN.value][1];
      f.out.innerHTML = `<span>normálás: <b>${stab ? `n^(1/α) = ${n2(norm)}` : crit ? `√(n ln n) = ${n2(norm)}` : `√n = ${n2(norm)}`}</b> (√n = ${n2(Math.sqrt(n))})</span><span>a [−8, 8] sávon kívül: <b>${out}</b> / ${R}</span><span>legnagyobb tag aránya (medián): <b>${n3(sh)}</b></span>`;
      const ca = stab ? cAl(al) : 0;
      explain(f.calc, null, [
        stab ? [`A farok: \\(P(X \\gt x) = \\tfrac{1}{2}x^{-\\alpha}\\), szimmetrikusan. A határeloszlás skáláját a farok-együttható adja: \\(\\gamma^\\alpha c_\\alpha = \\tfrac{1}{2}\\), ahol \\(c_\\alpha = ${F(ca, 4)}\\).`, String.raw`\gamma = \big(2c_\alpha\big)^{-1/\alpha} = \big(2\cdot ${F(ca, 4)}\big)^{-1/${F(al, 1)}} = ${F(ga, 4)}`]
          : [`α = ${n1(al)} ≥ 2: a variancia ${crit ? 'éppen végtelen (logaritmikusan). Az eloszlás még a normális vonzáskörzetébe tartozik, de nem a klasszikus √n, hanem √(n ln n) normálással, és a konvergencia nagyon lassú.' : `véges, \\(E X^2 = \\int_1^\\infty x^2\\,\\alpha x^{-\\alpha - 1}dx = \\alpha/(\\alpha - 2)\\). A klasszikus centrális határeloszlás-tétel érvényes.`}`, crit ? String.raw`\frac{S_n}{\sqrt{n\ln n}} \Rightarrow N(0, 1)` : String.raw`\mathrm{Var}(X) = \frac{${F(al, 1)}}{${F(al, 1)} - 2} = ${F(vr, 3)}, \qquad \frac{S_n}{\sqrt{n}} \Rightarrow N(0;\ ${F(vr, 3)})`],
        stab ? [`Az n-tagú összeg skálája \\(n^{1/\\alpha}\\)-szeres. n = ${n}-re ez ${n2(norm)}, szemben a normális modell \\(\\sqrt{n} = ${F(Math.sqrt(n), 2)}\\) szorzójával:`, String.raw`\gamma_n = n^{1/\alpha}\gamma = ${n}^{1/${F(al, 1)}}\cdot ${F(ga, 3)} = ${F(norm * ga, 3)} \qquad \big(\gamma_n^\alpha = n\,\gamma^\alpha:\ \text{a } \gamma^\alpha \text{ értékek adódnak össze}\big)`]
          : ['A normált összeg szórása 1-re (illetve a tag szórására) áll be; a legnagyobb tag aránya 0-hoz tart.', String.raw`\frac{\max_i|X_i|}{\sum_i|X_i|} \to 0`],
        stab ? ['Miért ez a határ? A karakterisztikus függvény a 0 körül \\(1 - \\gamma^\\alpha|t|^\\alpha\\), így:', String.raw`\varphi_{S_n/n^{1/\alpha}}(t) = \varphi_X\big(t\,n^{-1/\alpha}\big)^n \approx \Big(1 - \frac{\gamma^\alpha|t|^\alpha}{n}\Big)^n \to e^{-\gamma^\alpha|t|^\alpha}, \quad \gamma^\alpha = ${F(ga ** al, 4)}`]
          : ['A normális esetben ugyanez a gondolat \\(1 - \\sigma^2t^2/2\\)-vel:', String.raw`\Big(1 - \frac{\sigma^2t^2}{2n}\Big)^n \to e^{-\sigma^2t^2/2}`],
        [`A legnagyobb tag aránya ${n} tagnál: ${n3(sh)} (α = 3 mellett ${n3(ref[sN.value][1])}). ${al < 1 ? 'α < 1-nél ez n növelésével sem megy 0-hoz: az összeget néhány óriási tag határozza meg.' : al < 2 ? 'α ∈ (1, 2)-ben lassan csökken, de jóval nagyobb, mint véges szórásnál.' : 'Véges szórásnál gyorsan eltűnik: az összeg sok kis tagból áll össze.'}`, String.raw`\text{medián}\Big(\frac{\max_i|X_i|}{\sum_i|X_i|}\Big)\Big|_{n = ${n}} = ${F(sh, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Chambers–Mallows–Stuck ----------
  function vizSim(root) {
    const f = frame(root, 'Szimuláció és „Lévy-repülés”', 'Bal oldalon egy 400 lépéses véletlen bolyongás stabilis lépésekkel (kék) és ugyanannyi normális lépéssel (narancs, az α = 2 tag). A stabilis pálya ritka, óriási ugrásokkal halad; a legnagyobb ugrást kör jelöli. Jobb oldalon 20 000 Chambers–Mallows–Stuck-mintaelem hisztogramja és a pontos sűrűség: a képlet egzakt.');
    const sA = slider(f.ctr, { label: 'α', min: 0.6, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: -1, max: 1, step: 0.1, value: 0, format: n1 }, upd);
    let seed = 7; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, be = Math.round(sB.value * 10) / 10, g = rng(19 + seed * 53), N = 400;
      const st = [[0, 0]], nm = [[0, 0]]; let s = 0, z = 0, big = { v: 0, i: 0 };
      for (let i = 1; i <= N; i++) { const x = cms(al, be, g(), expRand(g)); s += x; if (Math.abs(x) > Math.abs(big.v)) big = { v: x, i, y: s }; z += cms(2, 0, g(), expRand(g)); st.push([i, s]); nm.push([i, z]); }
      const all = st.concat(nm).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 + 1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, N], label: 'lépés', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'kumulált összeg', format: n0 },
        legend: [{ label: `stabilis lépések (α = ${n2(al)})`, color: C1 }, { label: 'normális lépések', color: C4 }, { label: 'legnagyobb ugrás', color: C2 }],
        series: [{ type: 'line', data: nm, color: C4, width: 1.6 }, { type: 'line', data: st, color: C1, width: 1.8 }, { type: 'points', data: [[big.i, big.y]], color: C2, r: 6 }],
        tooltip: q => `${n0(q[0])}. lépés: ${n2(q[1])}` });
      const g2 = rng(1000 + seed), M = 20000, W = 8, nb = 80, w = 2 * W / nb, cnt = new Array(nb).fill(0); let out = 0;
      for (let i = 0; i < M; i++) { const x = cms(al, be, g2(), expRand(g2)), b = Math.floor((x + W) / w); if (b >= 0 && b < nb) cnt[b]++; else out++; }
      const hist = cnt.map((c, i) => [-W + (i + 0.5) * w, c / (M * w)]), dens = []; for (let x = -W; x <= W + 1e-9; x += 0.1) dens.push([x, sDens(x, al, be)]);
      const ym = Math.max(...hist.map(q => q[1]), ...dens.map(q => q[1])) * 1.12;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: 'x', format: n0, ticks: 8 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: '20 000 CMS-minta', color: C3 }, { label: 'pontos sűrűség', color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 75), width: 3.5 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      const sumAbs = st.slice(1).reduce((u, q, i) => u + Math.abs(q[1] - st[i][1]), 0);
      f.out.innerHTML = `<span>legnagyobb lépés: <b>${n2(big.v)}</b> (${big.i}. lépés)</span><span>a teljes úthossz ennyiedét adja: <b>${n1(Math.abs(big.v) / sumAbs * 100)}%</b></span><span>[−8, 8]-on kívül: <b>${n1(out / M * 100)}%</b> (pontosan: ${n1((sSurv(W, al, be) + sSurv(W, al, -be)) * 100)}%)</span>`;
      const u = 0.83, wv = 0.6, V = Math.PI * (u - 0.5), T = Math.tan(Math.PI * al / 2), one = Math.abs(al - 1) < 1e-9, two = al > 2 - 1e-9;
      const U0 = one ? 0 : Math.atan(be * T) / al, z1 = cms(al, be, u, wv) + (one ? 0 : be * T);
      explain(f.calc, null, [
        [`Egy mintaelem kézzel: legyen az egyenletes véletlenszám 0,83, az exponenciális W = 0,6. Az egyenletest a \\((-\\pi/2, \\pi/2)\\) intervallumra visszük:`, String.raw`U = \pi(0{,}83 - 0{,}5) = ${F(V, 4)}, \qquad W = 0{,}6`],
        one ? ['α = 1 esetén a logaritmikus képlet érvényes:', String.raw`Z = \tfrac{2}{\pi}\Big[\big(\tfrac{\pi}{2} + ${F(be, 1)}\cdot ${F(V, 4)}\big)\tan(${F(V, 4)}) - ${F(be, 1)}\ln\frac{\frac{\pi}{2}\cdot 0{,}6\cdot\cos(${F(V, 4)})}{\frac{\pi}{2} + ${F(be, 1)}\cdot ${F(V, 4)}}\Big] = ${F(z1, 4)}`]
          : ['A ferdeséget az \\(U_0\\) eltolás viszi be (β = 0-nál 0):', String.raw`U_0 = \frac{\arctan\big(\beta\tan\frac{\pi\alpha}{2}\big)}{\alpha} = \frac{\arctan\big(${F(be, 1)}\cdot(${F(two ? 0 : T, 4)})\big)}{${F(al, 2)}} = ${F(U0, 4)}`],
        one ? ['α = 1-nél S0 és S1 standard változója (γ = 1) egybeesik.', String.raw`Z_{S0} = Z = ${F(z1, 4)}`]
          : ['Behelyettesítve a CMS-képletbe (az eredmény S1-standard):', String.raw`Z = \frac{\sin\big(${F(al, 2)}(${F(U0, 4)} + ${F(V, 4)})\big)}{\big(\cos(${F(al * U0, 4)})\cos(${F(V, 4)})\big)^{1/${F(al, 2)}}}\left(\frac{\cos\big(${F(al * U0, 4)} + (${F(al - 1, 2)})\cdot ${F(V, 4)}\big)}{0{,}6}\right)^{${F((1 - al) / al, 4)}} = ${F(z1, 4)}`],
        one ? ['Ezt ismételjük független (U, W) párokkal: így készül a bal oldali pálya és a jobb oldali hisztogram.', String.raw`X_1, X_2, \dots \text{ független } S(${F(al, 2)}, ${F(be, 1)}) \text{ lépések}`]
          : ['Végül az S0-paraméterezésre tolunk, hogy a hisztogram a fejezet sűrűségével legyen összevethető:', String.raw`Z_{S0} = Z - \beta\tan\tfrac{\pi\alpha}{2} = ${F(z1, 4)} - (${F(be, 1)})\cdot(${F(two ? 0 : T, 4)}) = ${F(z1 - (two ? 0 : be * T), 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. kvantilis-módszer és stabilizált P-P ábra ----------
  function vizFit(root) {
    const f = frame(root, 'Becslés kvantilisekből, ellenőrzés stabilizált P-P ábrával', 'Szimulált „napi hozamokat” (%-ban) generálunk a választott valódi paraméterekkel (γ = 1%, δ = 0), majd McCulloch kvantilis-módszerével stabilis, momentumokkal normális eloszlást illesztünk. Bal oldalon a hisztogram a két illesztett sűrűséggel. Jobb oldalon a Michael-féle stabilizált P-P ábra: jó illesztésnél a pontok a 45°-os egyenesen vannak, a farokban is.');
    const sA = slider(f.ctr, { label: 'valódi α', min: 0.8, max: 2, step: 0.05, value: 1.6, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'valódi β', min: -1, max: 1, step: 0.1, value: -0.2, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'mintaméret n', min: 100, max: 2000, step: 100, value: 750, format: n0 }, upd);
    let seed = 2; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, be = Math.round(sB.value * 10) / 10, n = sN.value, g = rng(41 + seed * 71);
      const y = []; for (let i = 0; i < n; i++) y.push(cms(al, be, g(), expRand(g))); y.sort((u, v) => u - v);
      const e = mcculloch(y), mu = y.reduce((u, v) => u + v, 0) / n, sd = Math.sqrt(y.reduce((u, v) => u + (v - mu) ** 2, 0) / (n - 1));
      // illesztett eloszlásfüggvény rácson (asinh-skálán, hogy a farok is sűrű legyen), majd lineáris interpoláció
      const zs = y.map(v => (v - e.de) / e.ga), a0 = Math.asinh(zs[0]) - 0.01, a1 = Math.asinh(zs[n - 1]) + 0.01, G = 240, grid = [];
      for (let k = 0; k <= G; k++) { const z = Math.sinh(a0 + (a1 - a0) * k / G); grid.push(sCdf(z, e.al, e.be)); }
      const Fst = z => { const h = (Math.asinh(z) - a0) / (a1 - a0) * G, k = Math.max(0, Math.min(G - 1, Math.floor(h))), t = h - k; return Math.min(1, Math.max(0, grid[k] + t * (grid[k + 1] - grid[k]))); };
      const asq = p => 2 / Math.PI * Math.asin(Math.sqrt(Math.min(1, Math.max(0, p))));
      let Ds = 0, Dn = 0; const ps = [], pn = [], step = Math.max(1, Math.floor(n / 300));
      for (let i = 0; i < n; i++) { const r = asq((i + 0.5) / n), s1 = asq(Fst(zs[i])), s2 = asq(normCdf((y[i] - mu) / sd)); Ds = Math.max(Ds, Math.abs(r - s1)); Dn = Math.max(Dn, Math.abs(r - s2)); if (i % step === 0 || i === n - 1) { ps.push([r, s1]); pn.push([r, s2]); } }
      const Q = p => { const h = (n - 1) * p, i = Math.floor(h); return y[i] + (h - i) * ((y[i + 1] ?? y[i]) - y[i]); };
      const lo = Q(0.01), hi = Q(0.99), W = Math.min(Math.max(Math.abs(lo), Math.abs(hi)) * 1.15, 6 * (Q(0.75) - Q(0.25))), nb = 50, w = 2 * W / nb, cnt = new Array(nb).fill(0); let out = 0;
      y.forEach(v => { const b = Math.floor((v + W) / w); if (b >= 0 && b < nb) cnt[b]++; else out++; });
      const hist = cnt.map((c, i) => [-W + (i + 0.5) * w, c / (n * w)]), fs = [], fnm = [];
      for (let k = 0; k <= 160; k++) { const x = -W + 2 * W * k / 160; fs.push([x, sDens((x - e.de) / e.ga, e.al, e.be) / e.ga]); fnm.push([x, normPdf((x - mu) / sd) / sd]); }
      const ym = Math.max(...hist.map(q => q[1]), ...fs.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: 'napi hozam (%)', format: W > 8 ? n0 : n1, ticks: 6 }, y: { domain: [0, ym], label: 'sűrűség', format: n2 },
        legend: [{ label: 'minta', color: C3 }, { label: 'stabilis illesztés', color: C1 }, { label: 'normális illesztés', color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 70), width: 4 })).concat([{ type: 'line', data: fnm, color: C4, width: 2, dash: '6 4' }, { type: 'line', data: fs, color: C1, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}%: ${n3(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'r = (2/π)·arcsin√((i − 0,5)/n)', format: n1, ticks: 5 }, y: { domain: [0, 1], label: 's = (2/π)·arcsin√F(y₍ᵢ₎)', format: n1 },
        legend: [{ label: 'stabilis', color: C1 }, { label: 'normális', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'points', data: pn, color: fade(C4, 80), r: 2.5, ring: false }, { type: 'points', data: ps, color: fade(C1, 85), r: 2.5, ring: false }],
        tooltip: q => `r = ${n3(q[0])}, s = ${n3(q[1])}` });
      const vS = -(e.de + e.ga * sQuant(0.01, e.al, e.be)), vN = -(mu + sd * normInv(0.01)), vE = -Q(0.01), vT = -sQuant(0.01, al, be);
      f.out.innerHTML = `<span>becsült α = <b>${n2(e.al)}</b>, β = <b>${n2(e.be)}</b>, γ = <b>${n3(e.ga)}</b>, δ = <b>${n3(e.de)}</b></span><span>D<sub>SP</sub>: stabilis <b>${n3(Ds)}</b>, normális <b>${n3(Dn)}</b></span><span>99%-os VaR (1 napos, %): stabilis <b>${n2(vS)}</b>, normális <b>${n2(vN)}</b>, empirikus ${n2(vE)}, valódi ${n2(vT)}</span><span>minta szórása: <b>${n2(sd)}</b>${out ? `; ábrán kívül ${out} pont` : ''}</span>`;
      const x = e.x;
      explain(f.calc, null, [
        [`A rendezett ${n} elemű minta öt kvantilise (lineáris interpolációval):`, String.raw`\hat x_{0{,}05} = ${F(x[0], 3)},\ \hat x_{0{,}25} = ${F(x[1], 3)},\ \hat x_{0{,}5} = ${F(x[2], 3)},\ \hat x_{0{,}75} = ${F(x[3], 3)},\ \hat x_{0{,}95} = ${F(x[4], 3)}`],
        ['A két arány, amely nem függ a skálától és a helytől:', String.raw`\hat\nu_\alpha = \frac{${F(x[4], 3)} - (${F(x[0], 3)})}{${F(x[3], 3)} - (${F(x[1], 3)})} = ${F(e.va, 3)}, \qquad \hat\nu_\beta = \frac{${F(x[4], 3)} + (${F(x[0], 3)}) - 2\cdot(${F(x[2], 3)})}{${F(x[3], 3)} - (${F(x[1], 3)})} = ${F(e.vb, 3)}`],
        [`A táblázatból (α = 0,5…2, β = 0…1 rács, interpolációval, negatív β-ra tükrözéssel) az a pár, amelynél az elméleti arányok ugyanezek. Normálisra \\(\\nu_\\alpha = 2{,}439\\) lenne; minél nagyobb \\(\\hat\\nu_\\alpha\\), annál vastagabb a farok, annál kisebb α:`, String.raw`\nu_\alpha(\hat\alpha, \hat\beta) = ${F(e.va, 3)},\ \nu_\beta(\hat\alpha, \hat\beta) = ${F(e.vb, 3)} \;\Rightarrow\; \hat\alpha = ${F(e.al, 2)},\ \hat\beta = ${F(e.be, 2)}`],
        ['A skála és a hely a becsült standard eloszlás kvantiliseiből (z):', String.raw`\hat\gamma = \frac{${F(x[3], 3)} - (${F(x[1], 3)})}{${F(e.z[3], 3)} - (${F(e.z[1], 3)})} = ${F(e.ga, 3)}, \qquad \hat\delta = ${F(x[2], 3)} - ${F(e.ga, 3)}\cdot(${F(e.z[2], 3)}) = ${F(e.de, 3)}`],
        [`Ellenőrzés: a stabilizált P-P ábra legnagyobb eltérése. A stabilis illesztésé ${n3(Ds)}, a normálisé ${n3(Dn)}; a pontok szórása mindenütt kb. \\(1/(\\pi\\sqrt{n}) = ${F(1 / (Math.PI * Math.sqrt(n)), 3)}\\), ehhez mérhető az eltérés. ${Dn > 2.5 * Ds ? 'A normális illesztés a farokban látványosan elválik az egyenestől.' : 'Közel normális esetben a két illesztés hasonló.'}`, String.raw`D_{SP} = \max_i\Big|\tfrac{2}{\pi}\arcsin\sqrt{\tfrac{i - 0{,}5}{n}} - \tfrac{2}{\pi}\arcsin\sqrt{\hat F(y_{(i)})}\Big| = ${F(Ds, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. elliptikus (szub-Gauss) stabilis vektor ----------
  function vizMulti(root) {
    const f = frame(root, 'Kétdimenziós elliptikus stabilis eloszlás', 'Bal oldalon az X = √A·G vektor 1500 mintaeleme: G kétdimenziós normális ρ korrelációval, A tőle független, pozitív α/2-stabilis „közös skálázó”. Jobb oldalon maga G (az α = 2 eset). A stabilis felhő kifelé sugárirányban szétszóródik: egy nagy A mindkét koordinátát egyszerre nagyítja.');
    const sA = slider(f.ctr, { label: 'α', min: 0.8, max: 1.95, step: 0.05, value: 1.5, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'ρ (az R mátrixban)', min: -0.9, max: 0.9, step: 0.1, value: 0, format: n1 }, upd);
    let seed = 4; buttons(f, [['Új minta', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, rho = Math.round(sR.value * 10) / 10, g = rng(23 + seed * 89), M = 1500, a2 = al / 2, gA = Math.pow(Math.cos(Math.PI * al / 4), 2 / al), Ta = Math.tan(Math.PI * a2 / 2);
      const X = [], Gs = [], As = [];
      for (let i = 0; i < M; i++) { const u1 = Math.max(g(), 1e-12), u2 = g(), z1 = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2), z2 = Math.sqrt(-2 * Math.log(u1)) * Math.sin(2 * Math.PI * u2);
        const g1 = z1, g2 = rho * z1 + Math.sqrt(1 - rho * rho) * z2, A = gA * (cms(a2, 1, g(), expRand(g)) + Ta); As.push(A); Gs.push([g1, g2]); X.push([Math.sqrt(A) * g1, Math.sqrt(A) * g2]); }
      const L = 8, inside = X.filter(q => Math.abs(q[0]) <= L && Math.abs(q[1]) <= L).length;
      const q99 = arr => { const s = arr.slice().sort((u, v) => u - v); return s[Math.floor(0.99 * s.length)]; };
      const joint = P => { const t1 = q99(P.map(q => Math.abs(q[0]))), t2 = q99(P.map(q => Math.abs(q[1]))); return P.filter(q => Math.abs(q[0]) > t1 && Math.abs(q[1]) > t2).length; };
      const jX = joint(X), jG = joint(Gs);
      const opt = (P, col) => ({ width: 380, height: 340, autoFit: false, x: { domain: [-L, L], label: 'X₁', format: n0, ticks: 8 }, y: { domain: [-L, L], label: 'X₂', format: n0 }, series: [{ type: 'points', data: P, color: fade(col, 60), r: 2.2, ring: false }], tooltip: q => `(${n2(q[0])}; ${n2(q[1])})` });
      draw(Lp, Object.assign(opt(X, C1), { legend: [{ label: `elliptikus stabilis, α = ${n2(al)}`, color: C1 }] }));
      draw(Rp, Object.assign(opt(Gs, C4), { legend: [{ label: 'normális G (α = 2)', color: C4 }] }));
      const As2 = As.slice().sort((u, v) => u - v), gu = Math.sqrt((1 + rho) / 2);
      f.out.innerHTML = `<span>a [−8, 8]² ablakban: <b>${inside}</b> / ${M} pont</span><span>mindkét koordináta a saját 1%-os farkában: stabilis <b>${jX}</b>, normális <b>${jG}</b> (függetlennél ~0,15)</span><span>az A skálázó mediánja: <b>${n2(As2[M / 2])}</b>, legnagyobb értéke: <b>${sciT(As2[M - 1])}</b></span>`;
      explain(f.calc, null, [
        [`A közös skálázó: A egy teljesen ferde (β = 1), \\(\\alpha/2 = ${F(a2, 3)}\\) indexű stabilis változó, ezért mindig pozitív, és nagyon vastag a jobb farka. A skáláját úgy választjuk, hogy a Laplace-transzformáltja egyszerű legyen:`, String.raw`\gamma_A = \big(\cos\tfrac{\pi\alpha}{4}\big)^{2/\alpha} = \big(\cos(${F(al / 4, 4)}\pi)\big)^{2/${F(al, 2)}} = ${F(gA, 4)}, \qquad E\,e^{-sA} = e^{-s^{\alpha/2}}`],
        ['A karakterisztikus függvény a G-re vett feltételes várható értékből, majd A Laplace-transzformáltjából:', String.raw`E\,e^{iu^TX} = E\Big[E\big(e^{i\sqrt{A}\,u^TG}\,\big|\,A\big)\Big] = E\,e^{-A\,u^TRu/2} = \exp\!\Big(-\big(\tfrac{1}{2}u^TRu\big)^{\alpha/2}\Big)`],
        [`Vetület: \\(u = (1, 1)/\\sqrt{2}\\) irányban (egyenlő súlyú portfólió) a skála \\(\\sqrt{\\tfrac{1}{2}u^TRu}\\), mert \\(u^TRu = 1 + \\rho\\):`, String.raw`u^TX \sim S\big(${F(al, 2)},\ 0,\ \gamma_u,\ 0\big), \qquad \gamma_u = \sqrt{\tfrac{1 + \rho}{2}} = \sqrt{\tfrac{1 + (${F(rho, 1)})}{2}} = ${F(gu, 4)}`],
        [`Közös szélsőségek: ${jX} pontnál esik mindkét koordináta a saját 1%-os farkába, a normálisnál ${jG}-nél.${Math.abs(rho) < 0.05 ? ' ρ = 0 mellett a normális komponensek függetlenek, a stabilisak viszont nem: a közös A együtt nagyítja őket.' : ''} Ez a farokösszefüggés, amelyet korrelációval nem lehet mérni (α < 2-nél a korreláció nem is létezik).`, String.raw`P\big(|X_1| \gt q_1,\ |X_2| \gt q_2\big) \approx \frac{${jX}}{${M}} \gg 0{,}01\cdot 0{,}01`],
      ]);
    }
    upd();
  }

  KT.topics['aring/stabilis'] = {
    glossary: {
      defs: {
        al: ['α', 'Stabilitási index (karakterisztikus exponens), 0 < α ≤ 2: a farok vastagsága. A farok x^(−α) ütemben cseng le; α = 2 a normális.'],
        be: ['β', 'Ferdeségi paraméter, −1 ≤ β ≤ 1: a jobb és a bal farok súlyának aránya, (1 + β)/(1 − β).'],
        ga: ['γ', 'Skálaparaméter (γ > 0): a szórás szerepét veszi át; összegnél γ^α additív.'],
        de: ['δ', 'Helyparaméter. S0-ban a csúcs közelében van; S1-ben (α > 1) a várható érték.'],
        ph: ['φ(t)', 'Karakterisztikus függvény: E e^{itX}, a sűrűség Fourier-transzformáltja.'],
        ca: ['c_α', 'Farokállandó: Γ(α) sin(πα/2)/π. P(X > x) ≈ γ^α c_α (1 + β) x^(−α).'],
        nua: ['ν_α', 'Kvantilis-arány: (x₀,₉₅ − x₀,₀₅)/(x₀,₇₅ − x₀,₂₅). Csak α-tól (és kicsit β-tól) függ; normálisra 2,439.'],
        nub: ['ν_β', 'Kvantilis-arány: (x₀,₉₅ + x₀,₀₅ − 2x₀,₅)/(x₀,₇₅ − x₀,₂₅). Az aszimmetriát méri, β-ban növő.'],
        x: ['x_p', 'Az eloszlás p-kvantilise; kalappal a mintabeli (empirikus) kvantilis.'],
        z: ['z_p', 'A standard (γ = 1, δ = 0) stabilis eloszlás p-kvantilise.'],
        U: ['U', 'Egyenletes eloszlású változó a (−π/2, π/2) intervallumon (CMS-szimuláció).'],
        W: ['W', 'Exponenciális (1) eloszlású változó (CMS-szimuláció).'],
        U0: ['U₀', 'A ferdeség miatti eltolás a CMS-képletben: arctan(β tan(πα/2))/α.'],
        L: ['L(x)', 'Lassan változó függvény: L(cx)/L(x) → 1, ha x → ∞.'],
        Gm: ['Γ', 'Gamma-függvény, illetve (többdimenziós esetben) a spektrálmérték az egységgömbön.'],
        R: ['R', 'Pozitív definit mátrix az elliptikus stabilis eloszlásban (a normális kovarianciamátrixának megfelelője).'],
        A: ['A', 'Pozitív, α/2-stabilis közös skálázó változó az elliptikus előállításban.'],
        th0: ['θ₀', 'arctan(β tan(πα/2))/α: Nolan integráljának alsó határa (−θ₀).'],
        V: ['V(θ)', 'Zolotarev–Nolan-függvény: az eloszlásfüggvény integrál-előállításában szerepel.'],
        DSP: ['D_SP', 'A stabilizált P-P ábra tesztstatisztikája: max |r_i − s_i|.'],
        Phi: ['Φ', 'Standard normális eloszlásfüggvény.'], phi: ['ϕ', 'Standard normális sűrűségfüggvény.'],
        tau: ['τ_p', 'A Brown-mozgás első átlépési ideje a p szinten.'],
        mu: ['μ', 'Helyparaméter az S1-paraméterezésben (α > 1-re a várható érték); többdimenziós esetben eltolásvektor.'],
        c: ['c', 'S1-skálaparaméter (a mintavizsgában); megegyezik γ-val.'],
      },
      symbols: [
        [String.raw`\\hat\\alpha|\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\hat\\beta|\\beta(?![A-Za-z^*])`, 'be'], [String.raw`\\hat\\gamma|\\gamma(?![A-Za-z_])`, 'ga'], [String.raw`\\hat\\delta|\\delta(?![A-Za-z_])`, 'de'],
        [String.raw`\\varphi(?![A-Za-z_])`, 'ph'], [String.raw`c_\\alpha`, 'ca'], [String.raw`\\hat\\nu_\\alpha|\\nu_\\alpha`, 'nua'], [String.raw`\\hat\\nu_\\beta|\\nu_\\beta`, 'nub'],
        [String.raw`\\hat x_\{0\{,\}(?:05|25|5|75|95)\}|(?<![A-Za-z\\{_])x_\{0\{,\}(?:05|25|5|75|95)\}`, 'x'], [String.raw`(?<![A-Za-z\\{_])z_\{0\{,\}(?:25|5|75)\}`, 'z'],
        [String.raw`U_0`, 'U0'], [String.raw`(?<![A-Za-z\\{_])L\(x\)`, 'L'], [String.raw`\\theta_0`, 'th0'], [String.raw`(?<![A-Za-z\\{_])V\(\\theta\)`, 'V'], [String.raw`D_\{SP\}`, 'DSP'],
        [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\Gamma(?![A-Za-z])`, 'Gm'], [String.raw`\\tau_p`, 'tau'], [String.raw`\\mu(?![A-Za-z])`, 'mu'],
      ],
      terms: [
        ['stabilis eloszlás', 'Stabilis eloszlás', 'Független példányainak összege ugyanolyan típusú (átskálázott, eltolt) eloszlású.'],
        ['vonzáskörzet', 'Vonzáskörzet', 'Azok az eloszlások, amelyek független összegei normálva egy adott határeloszláshoz tartanak.'],
        ['karakterisztikus függvény', 'Karakterisztikus függvény', 'φ(t) = E e^{itX}; független összegé a szorzat.'],
        ['vastag farok', 'Vastag farok', 'A farok lassabban cseng le, mint a normálisé, tipikusan hatványosan.'],
        ['farokindex', 'Farokindex', 'α a P(X > x) ≈ C x^(−α) hatványfarokban; az α-nál kisebb rendű momentumok végesek.'],
        ['lassan változó', 'Lassan változó függvény', 'L(cx)/L(x) → 1 minden c > 0-ra, ha x → ∞.'],
        ['Cauchy', 'Cauchy-eloszlás', 'α = 1, β = 0 stabilis eloszlás; két független standard normális hányadosa.'],
        ['Lévy-eloszlás', 'Lévy-eloszlás', 'α = 1/2, β = 1 stabilis eloszlás; 1/Y² standard normális Y-ra, a Brown-mozgás első átlépési ideje.'],
        ['Chambers', 'Chambers–Mallows–Stuck-módszer', 'Stabilis változó szimulációja egy egyenletes és egy exponenciális változóból.'],
        ['McCulloch', 'McCulloch-féle kvantilis-módszer', 'α és β becslése két kvantilis-arányból táblázat-inverzióval, majd γ és δ a kvantilisekből.'],
        ['P-P ábra', 'P-P ábra', 'Az illesztett eloszlásfüggvény értékei a rendezett mintán az egyenletes kvantilisek függvényében.'],
        ['spektrálmérték', 'Spektrálmérték', 'Véges mérték az egységgömbön, amely a többdimenziós stabilis eloszlás függőségi szerkezetét írja le.'],
        ['szub-Gauss', 'Szub-Gauss (elliptikus) stabilis', 'X = √A·G alakú vektor: normális vektor egy közös, pozitív stabilis skálázóval.'],
        ['S0', 'S0-paraméterezés', 'Nolan konvenciója: minden paraméterben folytonos, δ a csúcs közelében.'],
        ['S1', 'S1-paraméterezés', 'Samorodnitsky–Taqqu konvenciója: egyszerűbb algebra, α > 1-re δ a várható érték, α = 1-nél nem folytonos.'],
        ['tükrözési elv', 'Tükrözési elv', 'A Brown-mozgás szintátlépés utáni szakaszát tükrözve: P(max W ≥ p) = 2P(W_t ≥ p).'],
        ['végtelenül osztható', 'Végtelen oszthatóság', 'Minden n-re felírható n független, azonos eloszlású tag összegeként.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizDens(c.querySelector('#viz-dens')); vizClt(c.querySelector('#viz-clt')); vizSim(c.querySelector('#viz-sim')); vizFit(c.querySelector('#viz-fit')); vizMulti(c.querySelector('#viz-multi'));
      wireJumps(c);
    },
  };
})();
