/* English version of js/topics/aring-stabilis.js. Same sections, ids and calculations as the Hungarian original. */
(function () {
  const { draw, slider, num, wireJumps, frame, explain, fmtTex, rng, normCdf, normPdf, normInv } = KTPlot.enc;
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
  <p class="hero-kicker">Price Fluctuations · Chapter 1</p>
  <h1>Stable distributions: when the tail is not thin</h1>
  <p class="hero-lead">The normal distribution is central because the sum of many small independent effects is normal. But what happens if among the individual effects there is, rarely, a gigantic one too, with such a fat tail that the standard deviation is infinite? Then the limiting distribution of the sum is a stable distribution. This chapter shows what makes this family “stable”, what its four parameters mean, how we simulate from it, how we estimate it from price data, and when it is not a good model.</p>
  <div class="hero-formula">$$\htmlClass{c-beta}{aX_1 + bX_2 \overset{d}{=} cX + d} \qquad \htmlClass{c-prem}{\varphi(t) = \exp\!\Big(-\gamma^\alpha|t|^\alpha\Big[1 + i\beta\tan\tfrac{\pi\alpha}{2}\,\mathrm{sign}(t)\big(|\gamma t|^{1-\alpha} - 1\big)\Big] + i\delta t\Big)}$$
    <div class="hero-legend"><span><i class="c-beta-bg"></i>stability: the sum of independent copies is of the same type</span><span><i class="c-prem-bg"></i>the characteristic function (S0 parametrisation, α ≠ 1)</span></div>
  </div>
  <ol class="story">
    <li><a href="#c-def"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 40 56, 48 8, 60 8 S 80 56, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/><path d="M8 52 C 30 52, 50 20, 60 20 S 90 52, 112 52" stroke="currentColor" stroke-width="2" fill="none" opacity=".5"/></svg><b>1. Definition</b><span>characteristic function</span></a></li>
    <li><a href="#c-param"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 56 C 30 56, 36 10, 48 10 S 80 50, 112 54" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>2. Parameters</b><span>α, β, γ, δ</span></a></li>
    <li><a href="#c-osszeg"><svg viewBox="0 0 120 64" aria-hidden="true"><rect x="14" y="40" width="10" height="16" fill="currentColor" opacity=".5"/><rect x="30" y="28" width="10" height="28" fill="currentColor" opacity=".5"/><rect x="46" y="12" width="10" height="44" fill="currentColor" opacity=".5"/><rect x="62" y="24" width="10" height="32" fill="currentColor" opacity=".5"/><rect x="78" y="40" width="10" height="16" fill="currentColor" opacity=".5"/><path d="M8 56 C 30 54, 40 10, 52 10 S 80 54, 112 56" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>3. Sums</b><span>generalised CLT</span></a></li>
    <li><a href="#c-szim"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M8 40 L20 38 L28 42 L36 36 L44 39 L50 14 L58 18 L66 15 L74 20 L82 17 L90 50 L98 46 L112 48" stroke="var(--hero-accent)" stroke-width="2.5" fill="none"/></svg><b>4. Simulation</b><span>Chambers–Mallows–Stuck</span></a></li>
    <li><a href="#c-becsles"><svg viewBox="0 0 120 64" aria-hidden="true"><path d="M10 56 L110 8" stroke="currentColor" stroke-width="2" opacity=".5"/><circle cx="22" cy="50" r="3" fill="var(--hero-accent)"/><circle cx="40" cy="40" r="3" fill="var(--hero-accent)"/><circle cx="58" cy="33" r="3" fill="var(--hero-accent)"/><circle cx="78" cy="22" r="3" fill="var(--hero-accent)"/><circle cx="96" cy="15" r="3" fill="var(--hero-accent)"/></svg><b>5. Estimation</b><span>quantiles, P-P plot</span></a></li>
  </ol>
</section>

<nav class="chips" aria-label="Fejezetek">
  <a href="#c-hatter">Theory</a><a href="#c-def">Definition</a><a href="#c-param">Parameters</a><a href="#c-nevezetes">Special cases</a><a href="#c-osszeg">Sums</a><a href="#c-szim">Simulation</a><a href="#c-becsles">Estimation</a><a href="#c-tobb">Several dimensions</a><a href="#c-folyamat">In practice</a><a href="#c-hibak">Mistakes</a><a href="#c-quiz">Practice</a>
</nav>
<p class="hint">Tip: move the mouse over a term with a dotted underline or over a symbol in a formula, and its definition appears. The risk management side of fat-tailed distributions: <a href="#/aring/evt">Extreme value theory</a>, <a href="#/aring/varcvar">VaR and CVaR</a>.</p>

<section class="sec" id="c-hatter">
<h2><span class="num">0</span>Theoretical background</h2>
<h3>Basic concepts before we start</h3>
<div class="concepts">
  <div><b>Tail of a distribution</b><i>the extreme values</i><p>The probability that the variable takes a very large (right tail, $P(X \gt x)$) or a very small (left tail, $P(X \lt -x)$) value, for large x. In risk management the left tail of returns is the language of losses.</p></div>
  <div><b>Fat tail</b><i>heavy tail</i><p>The tail decays more slowly than that of the normal distribution. The tail of the normal decreases at the rate of $e^{-x^2/2}$, that of a power-tailed distribution only at the rate of $x^{-\alpha}$: 10 times further out the probability falls not to a billionth but only to $10^\alpha$ of its value.</p></div>
  <div><b>Power tail, tail index</b><i>how fat is the tail?</i><p>$P(X \gt x) \approx C\,x^{-\alpha}$ for large x. The tail index α decides which moments are finite: $E|X|^r$ is finite if $r \lt \alpha$ (and infinite if r exceeds α). If $\alpha \lt 2$, the standard deviation is infinite.</p></div>
  <div><b>Characteristic function</b><i>the Fourier transform of the density</i><p>$\varphi(t) = E\,e^{itX}$: the Fourier transform of the density. It always exists, and determines the distribution uniquely. For a sum of independent variables it is the product of the characteristic functions, so it is the natural tool for sums.</p></div>
  <div><b>Type of a distribution</b><i>up to scale and shift</i><p>Two variables are of the same type if one is a linear transform of the other: $Y \overset{d}{=} cX + d$, $c \gt 0$. Normal distributions, for example, all belong to one type.</p></div>
  <div><b>Stable distribution</b><i>closed under addition</i><p>A distribution for which the sum $aX_1 + bX_2$ formed from its independent copies is of the same type as X itself. Addition does not “spoil” the shape, only rescales and shifts it.</p></div>
  <div><b>Domain of attraction</b><i>what the sums tend to</i><p>The set of distributions F for which the suitably normalised sum of independent copies tends to a given distribution G. The domain of attraction of the normal distribution, for example, contains the distributions with a finite standard deviation.</p></div>
  <div><b>Slowly varying function</b><i>almost constant</i><p>A function L for which $L(cx)/L(x) \to 1$ as $x \to \infty$, for every $c \gt 0$. For example a constant or $\log x$. It serves the “fine-tuning” of the power tail: $x^{-\alpha}L(x)$ behaves essentially like $x^{-\alpha}$.</p></div>
  <div><b>Parametrisation, convention</b><i>S0 and S1</i><p>The same family of distributions can be written with different parameters. For stable distributions there are two widespread conventions (S0 and S1), in which the location parameter δ means different things. We always have to check which one a book or program uses.</p></div>
  <div><b>Infinite divisibility</b><i>a sum of any number of terms</i><p>For every n X can be written as the sum of n independent, identically distributed terms. Stable distributions are like this ($X \overset{d}{=} n^{-1/\alpha}(X_1 + \dots + X_n)$ + shift), so they are natural models for a daily return, which is the sum of the returns of many shorter periods.</p></div>
  <div><b>Quantile</b><i>percentile</i><p>$x_p$ is the value below which the probability is p. Unlike the moments, the quantiles always exist, so the estimation of stable distributions can be built on quantiles.</p></div>
  <div><b>Equality in distribution</b><i>the same law</i><p>$X \overset{d}{=} Y$: the two variables have the same distribution, even if they are different as variables. The definition of stability is an equality of this kind.</p></div>
</div>

<h3>A little history</h3>
<p>Stable distributions were described by Paul Lévy in the 1920s, when he asked which distributions can be limits of independent sums; the general characteristic function was given by him together with Khinchin (1936). The 1949 book of Gnedenko and Kolmogorov completed the limit theorems. They were brought into finance by Benoit Mandelbrot in 1963: studying the changes of cotton prices, he found that the tails of returns are much fatter than normal, and proposed the stable family with an index of about α ≈ 1.7. Eugene Fama (1965) reached a similar result for the shares of the Dow Jones. Practical use was long hindered by the fact that the density has no closed form. Chambers, Mallows and Stuck (1976) gave a simple simulation formula, McCulloch (1986) a fast quantile-based estimate, and John Nolan (1997), building on Zolotarev's integral representations, an accurate numerical density. Later it turned out that returns summed over longer horizons are “more normal” than a stable model would predict; this directed research towards GARCH-type models and “tempered” stable models. The question of fat tails, however, has remained central ever since: this is also the subject of <a href="#/aring/evt">extreme value theory</a>.</p>

<h3>A legfontosabb gondolat</h3>
<div class="tiles">
  <div class="tile t1"><strong>Only a stable distribution can be a limit</strong><p>If the normalised sum of independent, identically distributed variables tends anywhere at all, then the (non-degenerate) limit is stable. The normal distribution is a special case of this (α = 2), whose domain of attraction contains the distributions with a finite standard deviation.</p></div>
  <div class="tile t2"><strong>α is the tail, γ is the scale</strong><p>If α &lt; 2, the tail decays at the rate of $x^{-\alpha}$, the standard deviation is infinite, and the scale is measured not by σ but by γ. In a sum it is not the variances but the values $\gamma^\alpha$ that add up.</p></div>
  <div class="tile t3"><strong>The density has no closed form, but everything else does</strong><p>The characteristic function, the simulation formula and the quantile ratios can be handled. The numerical density, the simulation and the estimation are built on these.</p></div>
</div>

<h3>The assumptions of the model, and why they are needed</h3>
<div class="assume">
<p><b>1. The returns are independent and identically distributed.</b> The summation rule (the monthly return is of the same type as the daily one) and the generalised central limit theorem are based on this. If volatility clusters (calm and stormy periods alternate, GARCH), the sums approach the normal faster than a stable model would say.</p>
<p><b>2. The variance is infinite (α &lt; 2).</b> This is the essence of the model, not a side effect. Its consequence is that the sample standard deviation does not converge, and tools based on variance (Markowitz portfolio, Sharpe ratio, correlation) in principle make no sense; scale- and quantile-based measures are needed instead.</p>
<p><b>3. The two tails have the same index.</b> In the stable family the right and the left tail decay with the same α, and β only divides the weight between them. If in the data the tail of losses clearly has a different rate from that of gains, the stable model cannot reproduce it; in this case the tails are modelled separately, with extreme value methods.</p>
<p><b>4. The parameters are constant over time.</b> The estimation gives a single set (α, β, γ, δ) for the whole sample. In crisis periods the scale can grow to several times its size; if we do not separate this (for example with a volatility model), the estimated α sees the change in scale as a “tail” too.</p>
<p><b>5. α &gt; 1 if we want a mean too.</b> If α ≤ 1, not even the expected value exists. For financial returns the estimates typically fall between 1.5 and 1.9, so the mean exists, but the variance is not finite.</p>
</div>
</section>

<section class="sec" id="c-def">
<h2><span class="num">1</span>Definition and characteristic function</h2>
<p>The definition says that addition stays within the family. A sum of two independent copies with any positive weights is a rescaled and shifted copy of the variable.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Stability</span>$$aX_1 + bX_2 \overset{d}{=} cX + d$$<p>For every $a, b \gt 0$ there is a $c \gt 0$ and a d. If $d = 0$ can always be chosen, X is strictly stable.</p></div>
  <div class="fcard"><span class="flabel">Domain of attraction</span>$$\frac{X_1 + \dots + X_n - a_n}{b_n} \Rightarrow G$$<p>F is in the domain of attraction of G if there is such a normalisation. Only a stable G has a non-empty domain of attraction.</p></div>
  <div class="fcard"><span class="flabel">Szimmetrikus eset</span>$$\varphi(t) = e^{-|t|^\alpha}, \quad 0 \lt \alpha \le 2$$<p>α = 2: $N(0, 2)$; α = 1: Cauchy. The density has a closed form only in these cases (and in the Lévy case).</p></div>
</div>
<details class="derive"><summary>Why is $e^{-|t|^\alpha}$ stable, and why can α &gt; 2 not occur?</summary>
<p><b>1. The characteristic function of a sum.</b> For independent variables $\varphi_{aX_1 + bX_2}(t) = E\,e^{it(aX_1 + bX_2)} = \varphi(at)\,\varphi(bt)$.</p>
<p><b>2. Substitution.</b> $\varphi(at)\varphi(bt) = e^{-a^\alpha|t|^\alpha}e^{-b^\alpha|t|^\alpha} = e^{-(a^\alpha + b^\alpha)|t|^\alpha} = \varphi(ct)$, where $c = (a^\alpha + b^\alpha)^{1/\alpha}$. This is exactly the characteristic function of $cX$, so $aX_1 + bX_2 \overset{d}{=} cX$, without a shift. In the normal case (α = 2) this is the well-known $c^2 = a^2 + b^2$: the variances add up.</p>
<p><b>3. Why α ≤ 2?</b> If α &gt; 2 held, then because of $\varphi(t) = 1 - |t|^\alpha + \dots$ $\varphi''(0) = 0$. But $\varphi''(0) = -E X^2$, so $E X^2 = 0$, that is, $X \equiv 0$, whose characteristic function is identically 1, not $e^{-|t|^\alpha}$. A contradiction: for α &gt; 2 the formula is not a characteristic function.</p>
<p><b>4. The summation constant.</b> For n independent copies similarly $X_1 + \dots + X_n \overset{d}{=} n^{1/\alpha}X$. For the normal this is the $\sqrt{n}$ rule; if α &lt; 2, the sum spreads out faster, because the large outliers dominate.</p>
</details>

<h3>The two parametrisations: why are there several, and who uses which?</h3>
<p>The general four-parameter form (index α, skewness β, scale γ, location δ) is usually written with two kinds of convention. The content is the same, only the meaning of the location parameter differs, and this easily leads to errors if we use a formula taken from a book with a program of another convention.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">S0 (Nolan; the lecture and this chapter)</span>$$\varphi(t) = \exp\!\Big(-\gamma^\alpha|t|^\alpha\Big[1 + i\beta\tan\tfrac{\pi\alpha}{2}\,\mathrm{sign}(t)\big(|\gamma t|^{1-\alpha} - 1\big)\Big] + i\delta t\Big)$$<p>It is continuous in every parameter, also at α = 1. δ remains near the peak, so this is the better one for estimation and numerical work.</p></div>
  <div class="fcard"><span class="flabel">S1 (Samorodnitsky–Taqqu; a mintavizsga)</span>$$\varphi(t) = \exp\!\Big(-|ct|^\alpha\Big[1 - i\beta\,\mathrm{sign}(t)\tan\tfrac{\pi\alpha}{2}\Big] + i\mu t\Big)$$<p>Simpler: in sums the location parameters add up exactly, and for α &gt; 1 μ is the expected value. On the other hand, it is not continuous at α = 1.</p></div>
  <div class="fcard"><span class="flabel">Conversion (α ≠ 1)</span>$$\delta_1 = \delta_0 - \beta\gamma\tan\tfrac{\pi\alpha}{2}$$<p>γ = c is the same. For α = 1 $\delta_1 = \delta_0 - \beta\frac{2}{\pi}\gamma\ln\gamma$, and in the characteristic function $-\frac{2}{\pi}\ln|t|$ stands in place of $\tan\frac{\pi\alpha}{2}$.</p></div>
</div>
<p>Who uses which? The theoretical literature (Samorodnitsky–Taqqu, Zolotarev) mostly uses S1, because the algebra is simpler. Nolan's program and book, as well as the default setting of the R package <code>stabledist</code> (<code>pm = 0</code>), use S0, because estimation and the numerical density are stable there. In R <code>pm = 1</code> gives S1. Every chart and formula of the chapter is in S0, with the standard variable γ = 1, δ = 0, unless we say otherwise.</p>
<div class="viz" id="viz-dens"></div>
</section>

<section class="sec" id="c-param">
<h2><span class="num">2</span>The role of the parameters</h2>
<p>α gives the fatness of the tail, β the ratio of the weights of the two tails, γ the scale, δ the location. γ and δ work in the usual way: if z is the p-quantile of the standard (γ = 1, δ = 0) distribution, then $\gamma z + \delta$ is that of the general one. So it is enough to know (and tabulate) the standard distribution as a function of α and β.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Expected value (S0, α &gt; 1)</span>$$E(X) = \delta - \beta\gamma\tan\frac{\pi\alpha}{2}$$<p>For β = 0 $E(X) = \delta$. If β ≠ 0 and α → 1, $|E(X)| \to \infty$, while the peak remains near 0.</p></div>
  <div class="fcard"><span class="flabel">Tail</span>$$P(X \gt x) \sim \gamma^\alpha c_\alpha(1 + \beta)\,x^{-\alpha}$$<p>$c_\alpha = \Gamma(\alpha)\sin\frac{\pi\alpha}{2}/\pi$; in the left tail $(1 - \beta)$ stands instead. If β = 1 and α &lt; 2, the left tail is not a power tail but much thinner.</p></div>
  <div class="fcard"><span class="flabel">Sum (independent terms)</span>$$X_1 + X_2 \sim S\big(\alpha,\ \beta^*,\ (\gamma_1^\alpha + \gamma_2^\alpha)^{1/\alpha},\ \delta_1 + \delta_2\big)$$<p>$\beta^* = \dfrac{\beta_1\gamma_1^\alpha + \beta_2\gamma_2^\alpha}{\gamma_1^\alpha + \gamma_2^\alpha}$. The additivity of the variance is replaced by the additivity of $\gamma^\alpha$.</p></div>
</div>
<details class="derive"><summary>Derivation: the summation rule, and what happens to the location parameter</summary>
<p><b>1. In S1 the exponents add up.</b> For independent terms the characteristic functions are multiplied, so the exponents add up: $-|t|^\alpha\big[\gamma_1^\alpha(1 - i\beta_1 s_t T) + \gamma_2^\alpha(1 - i\beta_2 s_t T)\big] + i(\mu_1 + \mu_2)t$, where $s_t = \mathrm{sign}(t)$ and $T = \tan\frac{\pi\alpha}{2}$.</p>
<p><b>2. Factoring out.</b> $= -|t|^\alpha(\gamma_1^\alpha + \gamma_2^\alpha)\big[1 - i\,\frac{\beta_1\gamma_1^\alpha + \beta_2\gamma_2^\alpha}{\gamma_1^\alpha + \gamma_2^\alpha}\,s_t T\big] + i(\mu_1 + \mu_2)t$. This has the same form: $\gamma^\alpha = \gamma_1^\alpha + \gamma_2^\alpha$, $\beta^*$ is an average weighted with $\gamma^\alpha$, and the locations add up.</p>
<p><b>3. A correction in S0.</b> Since $\delta_0 = \delta_1 + \beta\gamma T$, for the S0 location parameters we get $\delta = \delta_{01} + \delta_{02} + T(\beta^*\gamma - \beta_1\gamma_1 - \beta_2\gamma_2)$. In the case β = 0 (symmetric) the correction is 0, and the formula $\delta_1 + \delta_2$ of the lecture is exact.</p>
<p><b>4. Why does the expected value differ from the location?</b> The S1 location (for α &gt; 1) is the expected value: $E(X) = \delta_1 = \delta_0 - \beta\gamma T$. The S0 location, on the other hand, is chosen to remain near the peak. The difference of the two is $\beta\gamma T$, which tends to infinity as α → 1: the fat tail of the skewed distribution pulls the expected value further and further from the peak.</p>
</details>
</section>

<section class="sec" id="c-nevezetes">
<h2><span class="num">3</span>Special cases: normal, Cauchy, Lévy</h2>
<p>In three cases the density can also be written in closed form. All three are related to the normal distribution, which shows well that the stable family arises “naturally”.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Normal (α = 2)</span>$$f(x) = \frac{1}{2\gamma\sqrt{\pi}}e^{-(x - \delta)^2/(4\gamma^2)}$$<p>$\varphi(t) = e^{-\gamma^2t^2 + i\delta t}$, that is, $N(\delta, 2\gamma^2)$. β does not matter here, because $\tan\pi = 0$.</p></div>
  <div class="fcard"><span class="flabel">Cauchy (α = 1, β = 0)</span>$$f(x) = \frac{\gamma}{\pi\big((x - \delta)^2 + \gamma^2\big)}$$<p>The ratio of two independent standard normals; the same as the t-distribution with 1 degree of freedom. It does not even have an expected value.</p></div>
  <div class="fcard"><span class="flabel">Lévy (α = 1/2, β = 1)</span>$$f(x) = \sqrt{\frac{c}{2\pi}}\,\frac{e^{-c/(2x)}}{x^{3/2}}, \quad x \gt 0$$<p>$1/Y^2$ if Y is standard normal. In S1 $(1/2, 1, c, 0)$; in S0 the location is $\delta_0 = c$. The first passage time of Brownian motion.</p></div>
</div>
<details class="derive"><summary>Derivations: why X/Y is Cauchy, and why 1/Y² and the first passage time are Lévy</summary>
<p><b>1. Cauchy.</b> X, Y are independent standard normals. The density of the ratio is $f(x) = \int|y|\,\phi(xy)\phi(y)\,dy = \frac{1}{2\pi}\int|y|e^{-y^2(1 + x^2)/2}dy = \frac{1}{\pi}\cdot\frac{1}{1 + x^2}$, because $\int_0^\infty y\,e^{-ay^2/2}dy = 1/a$. The “lighthouse problem” is the same: if a lighthouse standing at a location δ and at a distance γ from the shore shines at a uniformly distributed angle, the position of the light spot on the shore is $\delta + \gamma\tan\Theta$, which has a Cauchy distribution.</p>
<p><b>2. Lévy as 1/Y².</b> $P(1/Y^2 \le x) = P(|Y| \ge x^{-1/2}) = 2\big(1 - \Phi(x^{-1/2})\big)$. Differentiating: $f(x) = 2\phi(x^{-1/2})\cdot\frac{1}{2}x^{-3/2} = \frac{1}{\sqrt{2\pi}}x^{-3/2}e^{-1/(2x)}$, the case c = 1.</p>
<p><b>3. First passage time.</b> Let $\tau_p$ be the time when the Brownian motion W first reaches the level p &gt; 0. By the reflection principle $P(\tau_p \le t) = 2P(W_t \ge p) = 2\big(1 - \Phi(p/\sqrt{t})\big) = P(p^2/Y^2 \le t)$. So $\tau_p \overset{d}{=} p^2/Y^2$: a Lévy distribution with parameter $c = p^2$. Its expected value is infinite: the Brownian motion certainly reaches the level, but on average in infinite time.</p>
<p><b>4. Stability directly.</b> If $\tau_p$ and $\tau_q$ are successive passages, then $\tau_{p+q} = \tau_p + \tau'_q$ (with independent terms, because of the strong Markov property). According to the scale $c = p^2$, $\gamma = p^2$, and $\gamma^{1/2}$ is additive: $\sqrt{\gamma_{p+q}} = p + q = \sqrt{\gamma_p} + \sqrt{\gamma_q}$, which is exactly the additivity of $\gamma^\alpha$ for α = 1/2.</p>
</details>
</section>

<section class="sec" id="c-osszeg">
<h2><span class="num">4</span>The generalised central limit theorem</h2>
<p>By the classical theorem the sum of terms with a finite standard deviation, normalised with $\sqrt{n}$, is normal in the limit. If the tail of the terms is a power tail, $x^{-\alpha}$, with exponent 0 &lt; α &lt; 2, then the standard deviation is infinite, and the sum normalised with $n^{1/\alpha}$ tends to an α-stable distribution.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Theorem (α &lt; 2)</span>$$P(X \gt x) \sim C_+x^{-\alpha}L(x), \quad P(X \lt -x) \sim C_-x^{-\alpha}L(x)$$<p>Then $a_n(X_1 + \dots + X_n) - b_n \Rightarrow Z$, where Z is α-stable; for a pure power tail $a_n = n^{-1/\alpha}$.</p></div>
  <div class="fcard"><span class="flabel">The parameters of the limiting distribution</span>$$\beta = \frac{C_+ - C_-}{C_+ + C_-}, \quad \gamma^\alpha c_\alpha = \frac{C_+ + C_-}{2}$$<p>The skewness is the ratio of the weights of the two tails; the scale comes from the coefficient of the tail.</p></div>
  <div class="fcard"><span class="flabel">What dominates?</span>$$\frac{\max_i|X_i|}{\sum_i|X_i|} \not\to 0, \quad \alpha \lt 1$$<p>With a fat tail a large part of the sum is given by a single term. For α &lt; 1 this ratio does not disappear even as n → ∞.</p></div>
</div>
<details class="derive"><summary>Sketch of the proof with the characteristic function (symmetric case)</summary>
<p><b>1. From the tail to the characteristic function near 0.</b> If $P(|X| \gt x) \sim 2Cx^{-\alpha}$ and X is symmetric, then $1 - \varphi_X(t) = E\big(1 - \cos tX\big) = \int_0^\infty t\sin(tx)\,P(|X| \gt x)\,dx$. With the substitution $tx = u$ this is, for small t, $\approx 2C|t|^\alpha\int_0^\infty\sin(u)u^{-\alpha}du = \gamma^\alpha|t|^\alpha$, where $\gamma^\alpha c_\alpha = C$.</p>
<p><b>2. The characteristic function of the sum.</b> $\varphi_{S_n/n^{1/\alpha}}(t) = \varphi_X(t/n^{1/\alpha})^n \approx \big(1 - \gamma^\alpha|t|^\alpha/n\big)^n \to e^{-\gamma^\alpha|t|^\alpha}$.</p>
<p><b>3. Continuity theorem.</b> Convergence in distribution follows from the pointwise convergence of the characteristic functions (Lévy's continuity theorem). The limit is exactly the symmetric α-stable distribution.</p>
<p><b>4. Why can only a stable distribution be a limit?</b> If $S_n$ normalised tends to G, then $S_{2n} = S_n + S'_n$ normalised also tends to G, but it can also be written as the sum of two independent terms tending to G. So the sum of two independent copies of G is of the type of G: G is stable.</p>
</details>
<div class="viz" id="viz-clt"></div>
<p>The financial consequence: if daily returns are α-stable, the monthly return (the sum of about 21 days) has the same shape, only $21^{1/\alpha}$ times wider. In the normal model the width is $\sqrt{21} \approx 4.6$ times, for α = 1.7 $21^{1/1.7} \approx 6.0$ times. The histograms of the lecture (daily and monthly aggregated returns) show this phenomenon; the empirical experience, however, is that the tail of monthly returns is already somewhat thinner, which indicates the weakness of the independence assumption (assumption 1).</p>
</section>

<section class="sec" id="c-szim">
<h2><span class="num">5</span>Simulation: the Chambers–Mallows–Stuck method</h2>
<p>The inverse distribution function method is expensive here, because the distribution function too can only be calculated numerically. Chambers, Mallows and Stuck (1976) produce a stable variable with a closed formula from a uniform and an exponential variable.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Szimmetrikus eset</span>$$Z = \frac{\sin(\alpha U)}{(\cos U)^{1/\alpha}}\left(\frac{\cos\big((1 - \alpha)U\big)}{W}\right)^{(1 - \alpha)/\alpha}$$<p>$U \sim \mathrm{Unif}(-\frac{\pi}{2}, \frac{\pi}{2})$, $W \sim \mathrm{Exp}(1)$, independent. The distribution of Z is $S(\alpha, 0)$.</p></div>
  <div class="fcard"><span class="flabel">General case (α ≠ 1)</span>$$Z = \frac{\sin\big(\alpha(U_0 + U)\big)}{\big(\cos(\alpha U_0)\cos U\big)^{1/\alpha}}\left(\frac{\cos\big(\alpha U_0 + (\alpha - 1)U\big)}{W}\right)^{\frac{1 - \alpha}{\alpha}}$$<p>$U_0 = \arctan\big(\beta\tan\frac{\pi\alpha}{2}\big)/\alpha$. The result is S1-standard; for S0 $Z - \beta\tan\frac{\pi\alpha}{2}$.</p></div>
  <div class="fcard"><span class="flabel">α = 1</span>$$Z = \frac{2}{\pi}\Big[\big(\tfrac{\pi}{2} + \beta U\big)\tan U - \beta\ln\frac{\frac{\pi}{2}W\cos U}{\frac{\pi}{2} + \beta U}\Big]$$<p>For α = 1, β = 0 $Z = \tan U$: the Cauchy distribution is the lighthouse formula.</p></div>
</div>
<details class="derive"><summary>Where does the formula come from? (sketch)</summary>
<p><b>1. Zolotarev's integral representation.</b> The distribution function can be written in the form $F(x) = c_1 + \frac{1}{\pi}\int_{-\theta_0}^{\pi/2}\exp\big(-x^{\alpha/(\alpha - 1)}V(\theta)\big)d\theta$, where V is an explicit function, monotone in θ. (We use this for the numerical density of the chapter too.)</p>
<p><b>2. Read as a mixture.</b> The integrand $\exp(-x^{\alpha/(\alpha - 1)}V(\theta))$ is exactly $P\big(W \gt x^{\alpha/(\alpha - 1)}V(\theta)\big)$ for a W with an Exp(1) distribution. That is, if Θ is uniform and W is exponential, then (for α &gt; 1, on the event $\Theta \gt -\theta_0$) the distribution of X is the same as that of the variable $\big(W/V(\Theta)\big)^{(\alpha - 1)/\alpha}$; for α &lt; 1 similarly, with the inequality reversed.</p>
<p><b>3. Written out.</b> Substituting the formula of $V(\theta)$ and writing $\Theta = U$, we get the form above. In the symmetric case $U_0 = 0$. So the method is exact (not an approximation), and from one pair of random numbers it gives a stable variable with a single formula.</p>
</details>
<div class="viz" id="viz-sim"></div>
</section>

<section class="sec" id="c-becsles">
<h2><span class="num">6</span>Parameter estimation and goodness of fit</h2>
<p>We cannot use moments, since the variance is infinite for α &lt; 2. There are three main methods:</p>
<div class="tiles">
  <div class="tile t1"><strong>Maximum likelihood</strong><p>The most efficient, and confidence intervals can also be calculated. The density has to be calculated numerically in every step (FFT or Nolan integral), so it is slow.</p></div>
  <div class="tile t2"><strong>Empirical characteristic function</strong><p>$\hat\varphi(t) = \frac{1}{n}\sum e^{itx_j}$ at a few points; $\ln(-\ln|\varphi(t)|^2) = \ln(2\gamma^\alpha) + \alpha\ln|t|$ is linear in $\ln|t|$, from which regression gives α and γ (Koutrouvelis). Fast, with medium accuracy.</p></div>
  <div class="tile t3"><strong>Quantile method</strong><p>McCulloch (1986): from five quantiles of the sample two ratios that depend only on α and β. Fast, robust, and a good starting value for ML. This is the most popular.</p></div>
</div>
<div class="fgrid">
  <div class="fcard"><span class="flabel">Quantile ratios</span>$$\nu_\alpha = \frac{x_{0.95} - x_{0.05}}{x_{0.75} - x_{0.25}}, \qquad \nu_\beta = \frac{x_{0.95} + x_{0.05} - 2x_{0.5}}{x_{0.75} - x_{0.25}}$$<p>Both are independent of γ and δ; $\nu_\alpha$ is strictly decreasing in α, $\nu_\beta$ is increasing in β. For the normal $\nu_\alpha = 2.439$.</p></div>
  <div class="fcard"><span class="flabel">Scale and location</span>$$\hat\gamma = \frac{\hat x_{0.75} - \hat x_{0.25}}{z_{0.75} - z_{0.25}}, \qquad \hat\delta = \hat x_{0.5} - \hat\gamma\,z_{0.5}$$<p>z is the quantile of the standard distribution with the estimated $(\hat\alpha, \hat\beta)$. The lemma: from any two quantiles $\gamma = \frac{x_{p_2} - x_{p_1}}{z_{p_2} - z_{p_1}}$.</p></div>
  <div class="fcard"><span class="flabel">Stabilised P-P plot (Michael, 1983)</span>$$r_i = \tfrac{2}{\pi}\arcsin\sqrt{\tfrac{i - 0.5}{n}}, \quad s_i = \tfrac{2}{\pi}\arcsin\sqrt{F(y_{(i)})}$$<p>The standard deviation of the points is (approximately) the same everywhere; the test statistic is $D_{SP} = \max_i|r_i - s_i|$.</p></div>
</div>
<details class="derive"><summary>Why does the P-P plot have to be “stabilised”?</summary>
<p><b>1. The plain P-P plot.</b> The values $U_{(i)} = F(y_{(i)})$ belonging to the i-th ordered sample element form a uniform ordered sample with expected value $\approx p = i/n$ and variance $\approx p(1 - p)/n$. In the tails (p ≈ 0 or 1) this is very small: the points always cling to the 45° line, and the poor fit of the tail cannot be seen.</p>
<p><b>2. The Q-Q plot exaggerates the other way.</b> There the standard deviation of the points in the tail is large, so one or two extreme values dominate the whole picture, especially with a fat tail.</p>
<p><b>3. Variance-stabilising transformation.</b> Let us look for a g for which the standard deviation of $g(U_{(i)})$ does not depend on p. With the delta method $\mathrm{Var}\,g(U_{(i)}) \approx g'(p)^2p(1 - p)/n$; this is constant if $g'(p) \propto 1/\sqrt{p(1 - p)}$, that is, $g(p) = \frac{2}{\pi}\arcsin\sqrt{p}$. Then $\mathrm{Var} \approx \frac{1}{\pi^2 n}$ at every point: the tail and the middle can be seen equally.</p>
</details>
<div class="viz" id="viz-fit"></div>
</section>

<section class="sec" id="c-tobb">
<h2><span class="num">7</span>Multi-dimensional stable distributions</h2>
<p>The definition carries over word for word to vectors: X is d-dimensional stable if $aX_1 + bX_2 \overset{d}{=} cX + f$ with a vector $f \in \mathbb{R}^d$. The parametrisation, however, is no longer finite: the dependence is described by a whole measure.</p>
<div class="fgrid">
  <div class="fcard"><span class="flabel">General form</span>$$\varphi(t) = \exp\big(-I(t) + it^T\mu\big), \quad I(t) = \int_{S_d}\psi(t^Ts)\,\Gamma(ds)$$<p>Γ is a finite spectral measure defined on the unit sphere, $\psi(u) = |u|^\alpha\big(1 - i\,\mathrm{sign}(u)\tan\frac{\pi\alpha}{2}\big)$.</p></div>
  <div class="fcard"><span class="flabel">Elliptical (sub-Gaussian)</span>$$\varphi(u) = \exp\big(-(\tfrac{1}{2}u^TRu)^{\alpha/2} + iu^T\mu\big)$$<p>$X = \sqrt{A}\,G$, where $G \sim N(0, R)$ and A is a positive α/2-stable variable independent of it. As for the normal, it is described by a matrix.</p></div>
  <div class="fcard"><span class="flabel">Projections</span>$$u^TX \sim S(\alpha, \beta_u, \gamma_u, \delta_u)$$<p>Every one-dimensional projection is stable, with the same α. In the elliptical case $\gamma_u = \sqrt{\frac{1}{2}u^TRu}$, so the scale of a portfolio can be calculated from R.</p></div>
</div>
<p>The spectral measure cannot be described with finitely many parameters. In practice we either approximate it with a measure concentrated on finitely many points, or use a parametric subfamily (for example the elliptical one). The elliptical case has an important property that differs from the normal: because of the common A the components are not independent even if R is diagonal. A large A causes an outlier in every direction at once, that is, the extreme values come together. In the <a href="#/aring/kopula">copulas</a> chapter we call this tail dependence.</p>
<div class="viz" id="viz-multi"></div>
</section>

<section class="sec" id="c-folyamat">
<h2><span class="num">8</span>Stable fitting in practice: the returns of a share</h2>
<p>In the practical homework (10 shares) the steps of the fitting are the following. At each step we describe what tool we work with and what to watch out for.</p>
<ol class="steps">
  <li><span class="who">Data</span><b>Log returns.</b> From the daily closing prices $r_t = \ln(P_t/P_{t-1})$, in per cent. We use prices adjusted for dividends and splits, otherwise a false “jump” arises on the day of the payment.</li>
  <li><span class="who">Exploratory analysis</span><b>Fat tail?</b> Histogram with a normal fit, Q-Q plot, kurtosis. A test of normality (Shapiro–Wilk, Anderson–Darling) almost always rejects for daily returns; this does not yet prove that the stable model is good.</li>
  <li><span class="who">R: stabledist / libstable</span><b>Starting value with the quantile method.</b> McCulloch estimate; we check whether the estimated $\hat\alpha$ falls between 1 and 2, and whether the sign of $\hat\beta$ agrees with the longer tail.</li>
  <li><span class="who">R: stableFit, ML</span><b>Maximum likelihood.</b> Numerical optimisation starting from the quantile estimate; it calculates the density numerically in every step, so on a large sample it may run for minutes. The result also gives standard errors.</li>
  <li><span class="who">Goodness of fit</span><b>Stabilised P-P plot and tests.</b> Michael's plot for the stable and the normal fit; KS or AD test. Since we estimated the parameters from the same sample, the tabulated critical values are too lenient: the p-value has to be calculated with a parametric bootstrap (chapter <a href="#/aring/bootstrap">Bootstrap</a>).</li>
  <li><span class="who">Risk management</span><b>Use and checking.</b> 99% VaR from the quantile of the fitted distribution, ranking of the shares by α and γ, and checking the stability: do we get similar parameters if we refit on the second half of the sample?</li>
</ol>
</section>

<section class="sec" id="c-hibak">
<h2><span class="num">9</span>Common mistakes</h2>
<div class="compare">
  <div class="bad"><b>✗ The sample standard deviation estimates the scale.</b><p class="ok">✓ If α &lt; 2, the standard deviation is infinite; the sample standard deviation grows with the sample size, and is determined by one or two outliers. The scale is measured by γ, estimated from quantiles.</p></div>
  <div class="bad"><b>✗ If the tail is fat, the distribution is stable.</b><p class="ok">✓ A t-distribution or a GARCH process is also fat-tailed, but typically with a finite standard deviation (tail index above 2), and their sums tend to the normal. Stability is a stronger statement about sums; it has to be checked on aggregated data too.</p></div>
  <div class="bad"><b>✗ β is the skewness calculated from the third moment.</b><p class="ok">✓ For α &lt; 2 the third moment does not exist. β is about the ratio of the weights of the two tails: $(1 + \beta)/(1 - \beta)$ = right / left tail coefficient.</p></div>
  <div class="bad"><b>✗ δ is the expected value.</b><p class="ok">✓ In S0 $E(X) = \delta - \beta\gamma\tan\frac{\pi\alpha}{2}$ (α &gt; 1); it is equal only for β = 0. In S1 δ is the expected value. Always check which parametrisation the program uses.</p></div>
  <div class="bad"><b>✗ In a sum the scales add up.</b><p class="ok">✓ It is the values $\gamma^\alpha$ that add up: $\gamma = (\gamma_1^\alpha + \gamma_2^\alpha)^{1/\alpha}$. For the normal this is the additivity of $\sigma^2$.</p></div>
  <div class="bad"><b>✗ The case α = 1, β ≠ 0 is also Cauchy.</b><p class="ok">✓ It is Cauchy only for β = 0. For α = 1, β ≠ 0 a logarithmic term appears in the characteristic function, and the density has no closed form.</p></div>
  <div class="bad"><b>✗ It fits well on the P-P plot, so the tail is good too.</b><p class="ok">✓ In the tail the plain P-P plot always clings to the 45° line. To examine the tail the stabilised (arcsin) version or the Q-Q plot is needed.</p></div>
</div>
</section>

<section class="sec" id="c-quiz">
<h2><span class="num">10</span>Practice questions</h2>
<div class="quiz">
<details><summary>What is the definition of a stable distribution, and what is the domain of attraction?</summary>
<div class="ans">X is stable if for every a, b &gt; 0 there is a c &gt; 0 and a d such that $aX_1 + bX_2 \overset{d}{=} cX + d$ with independent copies. F is in the domain of attraction of G if $(X_1 + \dots + X_n - a_n)/b_n \Rightarrow G$. Only stable distributions have a non-empty domain of attraction.</div></details>
<details><summary>Give two examples from the semester where we used the characteristic function!</summary>
<div class="ans">(1) The definition and parametrisation of one-dimensional stable distributions: the density has no closed form, the characteristic function does, and the density can be calculated with an inverse Fourier transform (for ML estimation). (2) Multi-dimensional stable distributions: the characteristic function with the spectral measure, and the elliptical form $\exp(-(u^TRu)^{\alpha/2} + iu^T\mu)$. (3) The proof of Wigner's theorem in the <a href="#/aring/randommatrix">random matrices</a> chapter.</div></details>
<details><summary>If $X_1 \sim S(1.5;\ 0.2;\ 1;\ 0)$ and $X_2 \sim S(1.5;\ -0.6;\ 2;\ 1)$ are independent, what is the distribution of the sum?</summary>
<div class="ans">$\gamma^{1.5} = 1 + 2^{1.5} = 3.828$, so $\gamma = 3.828^{2/3} = 2.447$. $\beta^* = (0.2\cdot 1 - 0.6\cdot 2.828)/3.828 = -0.391$. The location in S1 is $0 + 1 = 1$; in S0 the correction $\tan(0.75\pi)(\beta^*\gamma - \beta_1\gamma_1 - \beta_2\gamma_2)$ is added to this.</div></details>
<details><summary>Why is there no stable distribution with α &gt; 2?</summary>
<div class="ans">For $e^{-|t|^\alpha}$ with α &gt; 2 $\varphi''(0) = 0$, so $EX^2 = 0$ and X ≡ 0, which is a contradiction. So the formula is not a characteristic function.</div></details>
<details><summary>How does the quantile method work?</summary>
<div class="ans">From the 5%, 25%, 50%, 75% and 95% quantiles of the sample $\hat\nu_\alpha$ and $\hat\nu_\beta$; these depend only on α and β, and by inverting the table (interpolation) we get $\hat\alpha, \hat\beta$. Then $\hat\gamma = (\hat x_{0.75} - \hat x_{0.25})/(z_{0.75} - z_{0.25})$, $\hat\delta = \hat x_{0.5} - \hat\gamma z_{0.5}$.</div></details>
<details><summary>How do you simulate a symmetric α-stable variable?</summary>
<div class="ans">U is uniform on $(-\pi/2, \pi/2)$, W ~ Exp(1), independent; $Z = \frac{\sin\alpha U}{(\cos U)^{1/\alpha}}\big(\frac{\cos((1 - \alpha)U)}{W}\big)^{(1 - \alpha)/\alpha}$ (Chambers–Mallows–Stuck).</div></details>
<details><summary>Why is the stabilised P-P plot better than the plain one?</summary>
<div class="ans">On the plain P-P plot the variance of the points in the tail is small, $p(1 - p)/n$, so the fit of the tail cannot be seen. After the transformation $\frac{2}{\pi}\arcsin\sqrt{p}$ the variance of every point is about $1/(\pi^2 n)$, so the tail can be seen with the same weight as the middle; $\max|r_i - s_i|$ can also be used as a test statistic.</div></details>
<details><summary>What is the distribution of the first passage time of Brownian motion at a level p &gt; 0?</summary>
<div class="ans">From the reflection principle $P(\tau_p \le t) = 2(1 - \Phi(p/\sqrt{t}))$, which is the distribution of $p^2/Y^2$: a Lévy distribution with parameter c = p², α = 1/2, β = 1.</div></details>
</div>
</section>
`;

  // ---------- 1. sűrűség és farok ----------
  function vizDens(root) {
    const f = frame(root, 'The stable density and the two tails', 'On the left the standard S0(α, β) density (γ = 1, δ = 0) and for comparison the member α = 2, the normal N(0, 2) (dashed). On the right the tails on a log-log scale: the right tail P(X > x), the left tail P(X < −x). A power tail is a straight line on this scale, with slope −α; the dotted line is the theoretical asymptote. The normal tail plunges downwards.');
    const sA = slider(f.ctr, { label: 'α (index of stability)', min: 0.5, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'β (skewness)', min: -1, max: 1, step: 0.05, value: 0, format: n2 }, upd);
    buttons(f, [['Normal (2; 0)', () => set(2, 0)], ['Cauchy (1; 0)', () => set(1, 0)], ['Lévy (0.5; 1)', () => set(0.5, 1)], ['Return-like (1.7; −0.2)', () => set(1.7, -0.2)]]);
    function set(a, b) { sA.value = a; sB.value = b; upd(); }
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, be = sB.value, xs = [];
      for (let x = -6; x <= 6.0001; x += 0.05) xs.push(x);
      const d = xs.map(x => [x, sDens(x, al, be)]), nd = xs.map(x => [x, sDens(x, 2, 0)]), ym = Math.max(0.3, ...d.map(q => q[1])) * 1.12;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-6, 6], label: 'x', format: n0, ticks: 6 }, y: { domain: [0, ym], label: 'density', format: n2 },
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
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'x (log scale)', format: pow10, ticks: 3 }, y: { domain: [LO, 0], label: 'tail probability (log scale)', format: v => pow10(v) },
        legend: [{ label: 'right tail P(X > x)', color: C1 }, { label: 'left tail P(X < −x)', color: C2 }, { label: 'normal', color: C4 }],
        series: ser, tooltip: q => `x = ${n1(10 ** q[0])}: ${sciT(10 ** q[1])}` });
      const T = Math.tan(Math.PI * al / 2), mean = al > 1 && al < 2 ? -be * T : al >= 2 ? 0 : NaN, q99 = sQuant(0.99, al, be), q01 = sQuant(0.01, al, be), nq = Math.SQRT2 * normInv(0.99);
      const p5 = sSurv(5, al, be) + sSurv(5, al, -be), np5 = 2 * normSurv(5 / Math.SQRT2);
      f.out.innerHTML = `<span>expected value: <b>${isNaN(mean) ? 'does not exist (α ≤ 1)' : n3(mean)}</b></span><span>standard deviation: <b>${al < 2 ? 'infinite' : n3(Math.SQRT2)}</b></span><span>1% / 99% quantile: <b>${n2(q01)} / ${n2(q99)}</b> (normal: ±${n2(nq)})</span><span>P(|X| > 5): <b>${sciT(p5)}</b> (normal: ${sciT(np5)})</span>`;
      const t = 2, ph = Math.abs(al - 1) < 1e-9 ? -be * 2 / Math.PI * t * Math.log(t) : -be * T * (t - t ** al), mod = Math.exp(-(t ** al)), ca = cAl(al);
      const steps = [
        [`The characteristic function at t = ${t} (S0, γ = 1, δ = 0). The absolute value depends only on α, β gives the phase, that is, the asymmetry:`, Math.abs(al - 1) < 1e-9
          ? String.raw`\varphi(2) = \exp\!\Big(-2\Big[1 + i\beta\tfrac{2}{\pi}\ln 2\Big]\Big) = ${F(mod, 4)}\cdot e^{i\,(${F(ph, 4)})}`
          : String.raw`\varphi(2) = \exp\!\Big(-2^{${F(al, 2)}}\Big[1 + i\,(${F(be, 2)})\tan\tfrac{${F(al, 2)}\pi}{2}\big(2^{1 - ${F(al, 2)}} - 1\big)\Big]\Big) = ${F(mod, 4)}\cdot e^{i\,(${F(ph, 4)})}`],
        ['The density is the inverse Fourier transform. Since \\(\\varphi(-t) = \\overline{\\varphi(t)}\\), it is enough to integrate over the positive half-line; the chapter calculates this with Nolan\'s equivalent, non-oscillating integral:', Math.abs(al - 1) < 1e-9
          ? String.raw`f(1) = \frac{1}{\pi}\int_0^\infty e^{-t}\cos\!\big(t + \beta\tfrac{2}{\pi}\,t\ln t\big)\,dt = ${F(sDens(1, al, be), 5)}`
          : String.raw`f(1) = \frac{1}{\pi}\int_0^\infty e^{-t^{\alpha}}\cos\!\big(t + \beta\tan\tfrac{\pi\alpha}{2}(t - t^{\alpha})\big)\,dt = ${F(sDens(1, al, be), 5)}`],
      ];
      if (al < 2) steps.push([`The right tail at x = 10, exactly and from the asymptotic formula (\\(c_\\alpha = \\Gamma(\\alpha)\\sin\\frac{\\pi\\alpha}{2}/\\pi = ${F(ca, 4)}\\)). ${be <= -1 ? 'With β = −1 the asymptote is 0: the right tail is not a power tail but decreases much faster' : `The ratio of the exact value and the approximation is ${n3(sSurv(10, al, be) / (ca * (1 + be) * 10 ** -al))}`}:`, String.raw`P(X \gt 10) = ${sci(sSurv(10, al, be), 3)}, \qquad c_\alpha(1 + \beta)\,10^{-\alpha} = ${F(ca, 4)}\cdot ${F(1 + be, 2)}\cdot 10^{-${F(al, 2)}} = ${sci(ca * (1 + be) * 10 ** -al, 3)}`]);
      else steps.push(['For α = 2 the tail is normal: there is no power asymptote, the tail decays faster than exponentially.', String.raw`P(X \gt 10) = 1 - \Phi\big(10/\sqrt{2}\big) = ${sci(normSurv(10 / Math.SQRT2), 3)}`]);
      steps.push([al < 2 ? `Moments: \\(E|X|^r\\) is finite exactly when \\(r \\lt \\alpha = ${F(al, 2)}\\). ${al > 1 ? 'The mean exists, the variance is infinite.' : 'Not even the expected value exists.'} The 99% quantile is ${n2(q99)}, that of the normal (with the same γ) ${n2(nq)}: ${n0(Math.abs(q99 / nq) * 100)}% of it.` : 'α = 2: every moment is finite, the variance is 2γ² = 2.',
        al > 1 && al < 2 ? String.raw`E(X) = \delta - \beta\gamma\tan\tfrac{\pi\alpha}{2} = 0 - (${F(be, 2)})\cdot\tan(${F(al / 2, 3)}\pi) = ${F(mean, 4)}` : al >= 2 ? String.raw`E(X) = \delta = 0, \quad \mathrm{Var}(X) = 2\gamma^2 = 2` : String.raw`E|X| = \infty, \quad \text{because } \alpha = ${F(al, 2)} \le 1`]);
      explain(f.calc, null, steps);
    }
    upd();
  }

  // ---------- 2. általánosított CHT ----------
  const NS = [1, 2, 5, 10, 30, 100, 300, 1000];
  function vizClt(root) {
    const f = frame(root, 'The sum of terms with Pareto tails: where does it tend?', 'The terms have a symmetric Pareto distribution: the probability of |X| > x is x^(−α) if x ≥ 1, and the sign is ±1 with equal chances. On the left the normalised histogram of 3000 independent sums and the theoretical limiting distribution: for α < 2 α-stable (normalised with n^(1/α)), for α > 2 normal (with √n). On the right the proportion of the sum given by the largest term, as a function of the number of terms (median). With a fat tail this does not disappear quickly, and for α < 1 it does not disappear at all.');
    const sA = slider(f.ctr, { label: 'tail index α', min: 0.6, max: 3, step: 0.1, value: 1.5, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'number of terms n', min: 0, max: 7, step: 1, value: 4, format: v => String(NS[v]) }, upd);
    let seed = 3; buttons(f, [['New sample', () => { seed++; upd(); }]]);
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
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: stab ? `sum / n^(1/α)` : crit ? 'sum / √(n ln n)' : 'sum / √n', format: n0, ticks: 8 }, y: { domain: [0, ym], label: 'density', format: n2 },
        legend: [{ label: `simulation (n = ${n})`, color: C3 }, { label: stab ? `limit: S(${n1(al)}; 0; ${n2(ga)}; 0)` : `limit: N(0; ${n2(vr)})`, color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 75), width: 4 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      // a legnagyobb tag aránya
      const g2 = rng(5 + seed * 31), share = (a, m) => { const v = []; for (let r = 0; r < 600; r++) { let s = 0, mx = 0; for (let i = 0; i < m; i++) { const x = Math.abs(draw1(g2, a)); s += x; if (x > mx) mx = x; } v.push(mx / s); } v.sort((u, z) => u - z); return v[300]; };
      const cur = NS.map(m => [Math.log10(m), share(al, m)]), ref = NS.map(m => [Math.log10(m), share(3, m)]);
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 3], label: 'number of terms n (log scale)', format: v => pow10(v), ticks: 3 }, y: { domain: [0, 1.05], label: 'max |X_i| / Σ|X_i| (median)', format: n1 },
        legend: [{ label: `α = ${n1(al)}`, color: C1 }, { label: 'α = 3 (finite standard deviation)', color: MUTED }],
        series: [{ type: 'line', data: ref, color: MUTED, width: 1.8, dash: '6 4' }, { type: 'line', data: cur, color: C1, width: 2.4 }, { type: 'points', data: cur, color: C1, r: 4 }, { type: 'vline', value: Math.log10(n), color: C4, dash: '3 3' }],
        tooltip: q => `n = ${n0(10 ** q[0])}: ${n3(q[1])}` });
      const sh = cur[sN.value][1];
      f.out.innerHTML = `<span>normalisation: <b>${stab ? `n^(1/α) = ${n2(norm)}` : crit ? `√(n ln n) = ${n2(norm)}` : `√n = ${n2(norm)}`}</b> (√n = ${n2(Math.sqrt(n))})</span><span>outside the band [−8, 8]: <b>${out}</b> / ${R}</span><span>proportion of the largest term (median): <b>${n3(sh)}</b></span>`;
      const ca = stab ? cAl(al) : 0;
      explain(f.calc, null, [
        stab ? [`The tail: \\(P(X \\gt x) = \\tfrac{1}{2}x^{-\\alpha}\\), symmetrically. The scale of the limiting distribution is given by the tail coefficient: \\(\\gamma^\\alpha c_\\alpha = \\tfrac{1}{2}\\), where \\(c_\\alpha = ${F(ca, 4)}\\).`, String.raw`\gamma = \big(2c_\alpha\big)^{-1/\alpha} = \big(2\cdot ${F(ca, 4)}\big)^{-1/${F(al, 1)}} = ${F(ga, 4)}`]
          : [`α = ${n1(al)} ≥ 2: the variance is ${crit ? 'only just infinite (logarithmically). The distribution still belongs to the domain of attraction of the normal, but with the normalisation √(n ln n) instead of the classical √n, and the convergence is very slow.' : `finite, \\(E X^2 = \\int_1^\\infty x^2\\,\\alpha x^{-\\alpha - 1}dx = \\alpha/(\\alpha - 2)\\). The classical central limit theorem holds.`}`, crit ? String.raw`\frac{S_n}{\sqrt{n\ln n}} \Rightarrow N(0, 1)` : String.raw`\mathrm{Var}(X) = \frac{${F(al, 1)}}{${F(al, 1)} - 2} = ${F(vr, 3)}, \qquad \frac{S_n}{\sqrt{n}} \Rightarrow N(0;\ ${F(vr, 3)})`],
        stab ? [`The scale of the sum of n terms is \\(n^{1/\\alpha}\\) times larger. For n = ${n} this is ${n2(norm)}, compared with the multiplier \\(\\sqrt{n} = ${F(Math.sqrt(n), 2)}\\) of the normal model:`, String.raw`\gamma_n = n^{1/\alpha}\gamma = ${n}^{1/${F(al, 1)}}\cdot ${F(ga, 3)} = ${F(norm * ga, 3)} \qquad \big(\gamma_n^\alpha = n\,\gamma^\alpha:\ \text{a } \gamma^\alpha \text{ values add up}\big)`]
          : ['The standard deviation of the normalised sum settles at 1 (or at the standard deviation of a term); the proportion of the largest term tends to 0.', String.raw`\frac{\max_i|X_i|}{\sum_i|X_i|} \to 0`],
        stab ? ['Why is this the limit? The characteristic function near 0 is \\(1 - \\gamma^\\alpha|t|^\\alpha\\), so:', String.raw`\varphi_{S_n/n^{1/\alpha}}(t) = \varphi_X\big(t\,n^{-1/\alpha}\big)^n \approx \Big(1 - \frac{\gamma^\alpha|t|^\alpha}{n}\Big)^n \to e^{-\gamma^\alpha|t|^\alpha}, \quad \gamma^\alpha = ${F(ga ** al, 4)}`]
          : ['In the normal case the same idea with \\(1 - \\sigma^2t^2/2\\):', String.raw`\Big(1 - \frac{\sigma^2t^2}{2n}\Big)^n \to e^{-\sigma^2t^2/2}`],
        [`The proportion of the largest term for ${n} terms: ${n3(sh)} (for α = 3 ${n3(ref[sN.value][1])}). ${al < 1 ? 'For α < 1 this does not go to 0 even as n grows: the sum is determined by a few gigantic terms.' : al < 2 ? 'For α ∈ (1, 2) it decreases slowly, but it is much larger than with a finite standard deviation.' : 'With a finite standard deviation it disappears quickly: the sum is made up of many small terms.'}`, String.raw`\text{median}\Big(\frac{\max_i|X_i|}{\sum_i|X_i|}\Big)\Big|_{n = ${n}} = ${F(sh, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 3. Chambers–Mallows–Stuck ----------
  function vizSim(root) {
    const f = frame(root, 'Simulation and the “Lévy flight”', 'On the left a random walk of 400 steps with stable steps (blue) and the same number of normal steps (orange, the member α = 2). The stable path proceeds with rare, gigantic jumps; a circle marks the largest jump. On the right the histogram of 20,000 Chambers–Mallows–Stuck sample elements and the exact density: the formula is exact.');
    const sA = slider(f.ctr, { label: 'α', min: 0.6, max: 2, step: 0.05, value: 1.5, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'β', min: -1, max: 1, step: 0.1, value: 0, format: n1 }, upd);
    let seed = 7; buttons(f, [['New sample', () => { seed++; upd(); }]]);
    const [Lp, Rp] = twin(f);
    function upd() {
      const al = sA.value, be = Math.round(sB.value * 10) / 10, g = rng(19 + seed * 53), N = 400;
      const st = [[0, 0]], nm = [[0, 0]]; let s = 0, z = 0, big = { v: 0, i: 0 };
      for (let i = 1; i <= N; i++) { const x = cms(al, be, g(), expRand(g)); s += x; if (Math.abs(x) > Math.abs(big.v)) big = { v: x, i, y: s }; z += cms(2, 0, g(), expRand(g)); st.push([i, s]); nm.push([i, z]); }
      const all = st.concat(nm).map(q => q[1]), lo = Math.min(...all), hi = Math.max(...all), pad = (hi - lo) * 0.08 + 1;
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [0, N], label: 'step', format: n0, ticks: 5 }, y: { domain: [lo - pad, hi + pad], label: 'cumulative sum', format: n0 },
        legend: [{ label: `stable steps (α = ${n2(al)})`, color: C1 }, { label: 'normal steps', color: C4 }, { label: 'largest jump', color: C2 }],
        series: [{ type: 'line', data: nm, color: C4, width: 1.6 }, { type: 'line', data: st, color: C1, width: 1.8 }, { type: 'points', data: [[big.i, big.y]], color: C2, r: 6 }],
        tooltip: q => `step ${n0(q[0])}: ${n2(q[1])}` });
      const g2 = rng(1000 + seed), M = 20000, W = 8, nb = 80, w = 2 * W / nb, cnt = new Array(nb).fill(0); let out = 0;
      for (let i = 0; i < M; i++) { const x = cms(al, be, g2(), expRand(g2)), b = Math.floor((x + W) / w); if (b >= 0 && b < nb) cnt[b]++; else out++; }
      const hist = cnt.map((c, i) => [-W + (i + 0.5) * w, c / (M * w)]), dens = []; for (let x = -W; x <= W + 1e-9; x += 0.1) dens.push([x, sDens(x, al, be)]);
      const ym = Math.max(...hist.map(q => q[1]), ...dens.map(q => q[1])) * 1.12;
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: 'x', format: n0, ticks: 8 }, y: { domain: [0, ym], label: 'density', format: n2 },
        legend: [{ label: '20,000 CMS samples', color: C3 }, { label: 'exact density', color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 75), width: 3.5 })).concat([{ type: 'line', data: dens, color: C4, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}: ${n3(q[1])}` });
      const sumAbs = st.slice(1).reduce((u, q, i) => u + Math.abs(q[1] - st[i][1]), 0);
      f.out.innerHTML = `<span>largest step: <b>${n2(big.v)}</b> (step ${big.i})</span><span>it gives this much of the total path length: <b>${n1(Math.abs(big.v) / sumAbs * 100)}%</b></span><span>outside [−8, 8]: <b>${n1(out / M * 100)}%</b> (exactly: ${n1((sSurv(W, al, be) + sSurv(W, al, -be)) * 100)}%)</span>`;
      const u = 0.83, wv = 0.6, V = Math.PI * (u - 0.5), T = Math.tan(Math.PI * al / 2), one = Math.abs(al - 1) < 1e-9, two = al > 2 - 1e-9;
      const U0 = one ? 0 : Math.atan(be * T) / al, z1 = cms(al, be, u, wv) + (one ? 0 : be * T);
      explain(f.calc, null, [
        [`One sample element by hand: let the uniform random number be 0.83 and the exponential W = 0.6. We take the uniform one to the interval \\((-\\pi/2, \\pi/2)\\):`, String.raw`U = \pi(0.83 - 0.5) = ${F(V, 4)}, \qquad W = 0.6`],
        one ? ['For α = 1 the logarithmic formula holds:', String.raw`Z = \tfrac{2}{\pi}\Big[\big(\tfrac{\pi}{2} + ${F(be, 1)}\cdot ${F(V, 4)}\big)\tan(${F(V, 4)}) - ${F(be, 1)}\ln\frac{\frac{\pi}{2}\cdot 0.6\cdot\cos(${F(V, 4)})}{\frac{\pi}{2} + ${F(be, 1)}\cdot ${F(V, 4)}}\Big] = ${F(z1, 4)}`]
          : ['The skewness is introduced by the shift \\(U_0\\) (0 for β = 0):', String.raw`U_0 = \frac{\arctan\big(\beta\tan\frac{\pi\alpha}{2}\big)}{\alpha} = \frac{\arctan\big(${F(be, 1)}\cdot(${F(two ? 0 : T, 4)})\big)}{${F(al, 2)}} = ${F(U0, 4)}`],
        one ? ['For α = 1 the standard variables (γ = 1) of S0 and S1 coincide.', String.raw`Z_{S0} = Z = ${F(z1, 4)}`]
          : ['Substituted into the CMS formula (the result is S1-standard):', String.raw`Z = \frac{\sin\big(${F(al, 2)}(${F(U0, 4)} + ${F(V, 4)})\big)}{\big(\cos(${F(al * U0, 4)})\cos(${F(V, 4)})\big)^{1/${F(al, 2)}}}\left(\frac{\cos\big(${F(al * U0, 4)} + (${F(al - 1, 2)})\cdot ${F(V, 4)}\big)}{0.6}\right)^{${F((1 - al) / al, 4)}} = ${F(z1, 4)}`],
        one ? ['We repeat this with independent pairs (U, W): this is how the path on the left and the histogram on the right are made.', String.raw`X_1, X_2, \dots \text{ independent } S(${F(al, 2)}, ${F(be, 1)}) \text{ steps}`]
          : ['Finally we shift to the S0 parametrisation so that the histogram can be compared with the density of the chapter:', String.raw`Z_{S0} = Z - \beta\tan\tfrac{\pi\alpha}{2} = ${F(z1, 4)} - (${F(be, 1)})\cdot(${F(two ? 0 : T, 4)}) = ${F(z1 - (two ? 0 : be * T), 4)}`],
      ]);
    }
    upd();
  }

  // ---------- 4. kvantilis-módszer és stabilizált P-P ábra ----------
  function vizFit(root) {
    const f = frame(root, 'Estimation from quantiles, checking with the stabilised P-P plot', 'We generate simulated “daily returns” (in %) with the chosen true parameters (γ = 1%, δ = 0), then fit a stable distribution with McCulloch\'s quantile method and a normal distribution with moments. On the left the histogram with the two fitted densities. On the right Michael\'s stabilised P-P plot: with a good fit the points are on the 45° line, in the tails too.');
    const sA = slider(f.ctr, { label: 'true α', min: 0.8, max: 2, step: 0.05, value: 1.6, format: n2 }, upd);
    const sB = slider(f.ctr, { label: 'true β', min: -1, max: 1, step: 0.1, value: -0.2, format: n1 }, upd);
    const sN = slider(f.ctr, { label: 'sample size n', min: 100, max: 2000, step: 100, value: 750, format: n0 }, upd);
    let seed = 2; buttons(f, [['New sample', () => { seed++; upd(); }]]);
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
      draw(Lp, { width: 380, height: 320, autoFit: false, x: { domain: [-W, W], label: 'daily return (%)', format: W > 8 ? n0 : n1, ticks: 6 }, y: { domain: [0, ym], label: 'density', format: n2 },
        legend: [{ label: 'sample', color: C3 }, { label: 'stable fit', color: C1 }, { label: 'normal fit', color: C4 }],
        series: hist.map(q => ({ type: 'segment', from: [q[0], 0], to: [q[0], q[1]], color: fade(C3, 70), width: 4 })).concat([{ type: 'line', data: fnm, color: C4, width: 2, dash: '6 4' }, { type: 'line', data: fs, color: C1, width: 2.4 }]),
        tooltip: q => `${n2(q[0])}%: ${n3(q[1])}` });
      draw(Rp, { width: 380, height: 320, autoFit: false, x: { domain: [0, 1], label: 'r = (2/π)·arcsin√((i − 0.5)/n)', format: n1, ticks: 5 }, y: { domain: [0, 1], label: 's = (2/π)·arcsin√F(y₍ᵢ₎)', format: n1 },
        legend: [{ label: 'stable', color: C1 }, { label: 'normal', color: C4 }],
        series: [{ type: 'line', data: [[0, 0], [1, 1]], color: MUTED, width: 1.2, dash: '4 4', hover: false }, { type: 'points', data: pn, color: fade(C4, 80), r: 2.5, ring: false }, { type: 'points', data: ps, color: fade(C1, 85), r: 2.5, ring: false }],
        tooltip: q => `r = ${n3(q[0])}, s = ${n3(q[1])}` });
      const vS = -(e.de + e.ga * sQuant(0.01, e.al, e.be)), vN = -(mu + sd * normInv(0.01)), vE = -Q(0.01), vT = -sQuant(0.01, al, be);
      f.out.innerHTML = `<span>estimated α = <b>${n2(e.al)}</b>, β = <b>${n2(e.be)}</b>, γ = <b>${n3(e.ga)}</b>, δ = <b>${n3(e.de)}</b></span><span>D<sub>SP</sub>: stable <b>${n3(Ds)}</b>, normal <b>${n3(Dn)}</b></span><span>99% VaR (1-day, %): stable <b>${n2(vS)}</b>, normal <b>${n2(vN)}</b>, empirical ${n2(vE)}, true ${n2(vT)}</span><span>sample standard deviation: <b>${n2(sd)}</b>${out ? `; ${out} points off the chart` : ''}</span>`;
      const x = e.x;
      explain(f.calc, null, [
        [`The five quantiles of the ordered sample of ${n} elements (with linear interpolation):`, String.raw`\hat x_{0.05} = ${F(x[0], 3)},\ \hat x_{0.25} = ${F(x[1], 3)},\ \hat x_{0.5} = ${F(x[2], 3)},\ \hat x_{0.75} = ${F(x[3], 3)},\ \hat x_{0.95} = ${F(x[4], 3)}`],
        ['The two ratios, which do not depend on the scale and the location:', String.raw`\hat\nu_\alpha = \frac{${F(x[4], 3)} - (${F(x[0], 3)})}{${F(x[3], 3)} - (${F(x[1], 3)})} = ${F(e.va, 3)}, \qquad \hat\nu_\beta = \frac{${F(x[4], 3)} + (${F(x[0], 3)}) - 2\cdot(${F(x[2], 3)})}{${F(x[3], 3)} - (${F(x[1], 3)})} = ${F(e.vb, 3)}`],
        [`From the table (grid of α = 0.5…2, β = 0…1, with interpolation, and with reflection for negative β) the pair for which the theoretical ratios are the same. For the normal it would be \\(\\nu_\\alpha = 2.439\\); the larger \\(\\hat\\nu_\\alpha\\) is, the fatter the tail and the smaller α:`, String.raw`\nu_\alpha(\hat\alpha, \hat\beta) = ${F(e.va, 3)},\ \nu_\beta(\hat\alpha, \hat\beta) = ${F(e.vb, 3)} \;\Rightarrow\; \hat\alpha = ${F(e.al, 2)},\ \hat\beta = ${F(e.be, 2)}`],
        ['The scale and the location from the quantiles of the estimated standard distribution (z):', String.raw`\hat\gamma = \frac{${F(x[3], 3)} - (${F(x[1], 3)})}{${F(e.z[3], 3)} - (${F(e.z[1], 3)})} = ${F(e.ga, 3)}, \qquad \hat\delta = ${F(x[2], 3)} - ${F(e.ga, 3)}\cdot(${F(e.z[2], 3)}) = ${F(e.de, 3)}`],
        [`Check: the largest deviation of the stabilised P-P plot. That of the stable fit is ${n3(Ds)}, that of the normal ${n3(Dn)}; the standard deviation of the points is about \\(1/(\\pi\\sqrt{n}) = ${F(1 / (Math.PI * Math.sqrt(n)), 3)}\\) everywhere, and the deviation can be compared with this. ${Dn > 2.5 * Ds ? ' In the tail the normal fit visibly departs from the line.' : ' In a nearly normal case the two fits are similar.'}`, String.raw`D_{SP} = \max_i\Big|\tfrac{2}{\pi}\arcsin\sqrt{\tfrac{i - 0.5}{n}} - \tfrac{2}{\pi}\arcsin\sqrt{\hat F(y_{(i)})}\Big| = ${F(Ds, 3)}`],
      ]);
    }
    upd();
  }

  // ---------- 5. elliptikus (szub-Gauss) stabilis vektor ----------
  function vizMulti(root) {
    const f = frame(root, 'Two-dimensional elliptical stable distribution', 'On the left 1500 sample elements of the vector X = √A·G: G is a two-dimensional normal with correlation ρ, A is a positive α/2-stable “common scaler” independent of it. On the right G itself (the case α = 2). The stable cloud scatters outwards radially: a large A magnifies both coordinates at once.');
    const sA = slider(f.ctr, { label: 'α', min: 0.8, max: 1.95, step: 0.05, value: 1.5, format: n2 }, upd);
    const sR = slider(f.ctr, { label: 'ρ (in the matrix R)', min: -0.9, max: 0.9, step: 0.1, value: 0, format: n1 }, upd);
    let seed = 4; buttons(f, [['New sample', () => { seed++; upd(); }]]);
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
      draw(Lp, Object.assign(opt(X, C1), { legend: [{ label: `elliptical stable, α = ${n2(al)}`, color: C1 }] }));
      draw(Rp, Object.assign(opt(Gs, C4), { legend: [{ label: 'normal G (α = 2)', color: C4 }] }));
      const As2 = As.slice().sort((u, v) => u - v), gu = Math.sqrt((1 + rho) / 2);
      f.out.innerHTML = `<span>in the window [−8, 8]²: <b>${inside}</b> / ${M} points</span><span>both coordinates in their own 1% tail: stable <b>${jX}</b>, normal <b>${jG}</b> (~0.15 if independent)</span><span>median of the scaler A: <b>${n2(As2[M / 2])}</b>, its largest value: <b>${sciT(As2[M - 1])}</b></span>`;
      explain(f.calc, null, [
        [`The common scaler: A is a totally skewed (β = 1) stable variable with index \\(\\alpha/2 = ${F(a2, 3)}\\), so it is always positive, and its right tail is very fat. We choose its scale so that its Laplace transform is simple:`, String.raw`\gamma_A = \big(\cos\tfrac{\pi\alpha}{4}\big)^{2/\alpha} = \big(\cos(${F(al / 4, 4)}\pi)\big)^{2/${F(al, 2)}} = ${F(gA, 4)}, \qquad E\,e^{-sA} = e^{-s^{\alpha/2}}`],
        ['The characteristic function from the expected value over G, conditional on A, and then from the Laplace transform of A:', String.raw`E\,e^{iu^TX} = E\Big[E\big(e^{i\sqrt{A}\,u^TG}\,\big|\,A\big)\Big] = E\,e^{-A\,u^TRu/2} = \exp\!\Big(-\big(\tfrac{1}{2}u^TRu\big)^{\alpha/2}\Big)`],
        [`Projection: in the direction \\(u = (1, 1)/\\sqrt{2}\\) (an equally weighted portfolio) the scale is \\(\\sqrt{\\tfrac{1}{2}u^TRu}\\), because \\(u^TRu = 1 + \\rho\\):`, String.raw`u^TX \sim S\big(${F(al, 2)},\ 0,\ \gamma_u,\ 0\big), \qquad \gamma_u = \sqrt{\tfrac{1 + \rho}{2}} = \sqrt{\tfrac{1 + (${F(rho, 1)})}{2}} = ${F(gu, 4)}`],
        [`Joint extremes: at ${jX} points both coordinates fall into their own 1% tail, for the normal at ${jG}.${Math.abs(rho) < 0.05 ? '  With ρ = 0 the normal components are independent, but the stable ones are not: the common A magnifies them together.' : ''} This is tail dependence, which cannot be measured with correlation (for α < 2 correlation does not even exist).`, String.raw`P\big(|X_1| \gt q_1,\ |X_2| \gt q_2\big) \approx \frac{${jX}}{${M}} \gg 0.01\cdot 0.01`],
      ]);
    }
    upd();
  }

  KT.topicsEn['aring/stabilis'] = {
    glossary: { lang: 'en', common: true,
      defs: {
        al: ['α', 'Index of stability (characteristic exponent), 0 < α ≤ 2: the fatness of the tail. The tail decays at the rate of x^(−α); α = 2 is the normal.'],
        be: ['β', 'Skewness parameter, −1 ≤ β ≤ 1: the ratio of the weights of the right and the left tail is (1 + β)/(1 − β).'],
        ga: ['γ', 'Scale parameter (γ > 0): it takes over the role of the standard deviation; in a sum γ^α is additive.'],
        de: ['δ', 'Location parameter. In S0 it is near the peak; in S1 (α > 1) it is the expected value.'],
        ph: ['φ(t)', 'Characteristic function: E e^{itX}, the Fourier transform of the density.'],
        ca: ['c_α', 'Tail constant: Γ(α) sin(πα/2)/π. P(X > x) ≈ γ^α c_α (1 + β) x^(−α).'],
        nua: ['ν_α', 'Quantile ratio: (x₀.₉₅ − x₀.₀₅)/(x₀.₇₅ − x₀.₂₅). It depends only on α (and slightly on β); 2.439 for the normal.'],
        nub: ['ν_β', 'Quantile ratio: (x₀.₉₅ + x₀.₀₅ − 2x₀.₅)/(x₀.₇₅ − x₀.₂₅). It measures the asymmetry, and increases in β.'],
        x: ['x_p', 'The p-quantile of the distribution; with a hat the sample (empirical) quantile.'],
        z: ['z_p', 'The p-quantile of the standard (γ = 1, δ = 0) stable distribution.'],
        U: ['U', 'A uniformly distributed variable on the interval (−π/2, π/2) (CMS simulation).'],
        W: ['W', 'A variable with exponential (1) distribution (CMS simulation).'],
        U0: ['U₀', 'The shift due to skewness in the CMS formula: arctan(β tan(πα/2))/α.'],
        L: ['L(x)', 'Slowly varying function: L(cx)/L(x) → 1 as x → ∞.'],
        Gm: ['Γ', 'Gamma function, or (in the multi-dimensional case) the spectral measure on the unit sphere.'],
        R: ['R', 'Positive definite matrix in the elliptical stable distribution (the counterpart of the covariance matrix of the normal).'],
        A: ['A', 'Positive, α/2-stable common scaling variable in the elliptical representation.'],
        th0: ['θ₀', 'arctan(β tan(πα/2))/α: the lower limit of Nolan\'s integral (−θ₀).'],
        V: ['V(θ)', 'Zolotarev–Nolan function: it appears in the integral representation of the distribution function.'],
        DSP: ['D_SP', 'The test statistic of the stabilised P-P plot: max |r_i − s_i|.'],
        Phi: ['Φ', 'Standard normal distribution function.'], phi: ['ϕ', 'Standard normal density function.'],
        tau: ['τ_p', 'The first passage time of Brownian motion at level p.'],
        mu: ['μ', 'Location parameter in the S1 parametrisation (for α > 1 the expected value); in the multi-dimensional case the shift vector.'],
        c: ['c', 'S1 scale parameter (in the sample exam); it is the same as γ.'],
      },
      symbols: [
        [String.raw`\\hat\\alpha|\\alpha(?![A-Za-z])`, 'al'], [String.raw`\\hat\\beta|\\beta(?![A-Za-z^*])`, 'be'], [String.raw`\\hat\\gamma|\\gamma(?![A-Za-z_])`, 'ga'], [String.raw`\\hat\\delta|\\delta(?![A-Za-z_])`, 'de'],
        [String.raw`\\varphi(?![A-Za-z_])`, 'ph'], [String.raw`c_\\alpha`, 'ca'], [String.raw`\\hat\\nu_\\alpha|\\nu_\\alpha`, 'nua'], [String.raw`\\hat\\nu_\\beta|\\nu_\\beta`, 'nub'],
        [String.raw`\\hat x_\{0\{,\}(?:05|25|5|75|95)\}|(?<![A-Za-z\\{_])x_\{0\{,\}(?:05|25|5|75|95)\}`, 'x'], [String.raw`(?<![A-Za-z\\{_])z_\{0\{,\}(?:25|5|75)\}`, 'z'],
        [String.raw`U_0`, 'U0'], [String.raw`(?<![A-Za-z\\{_])L\(x\)`, 'L'], [String.raw`\\theta_0`, 'th0'], [String.raw`(?<![A-Za-z\\{_])V\(\\theta\)`, 'V'], [String.raw`D_\{SP\}`, 'DSP'],
        [String.raw`\\Phi(?![A-Za-z])`, 'Phi'], [String.raw`\\Gamma(?![A-Za-z])`, 'Gm'], [String.raw`\\tau_p`, 'tau'], [String.raw`\\mu(?![A-Za-z])`, 'mu'],
      ],
      terms: [
        ['stable distribution', 'Stable distribution', 'The sum of its independent copies has a distribution of the same type (rescaled, shifted).'],
        ['domain of attraction', 'Domain of attraction', 'The distributions whose normalised independent sums tend to a given limiting distribution.'],
        ['characteristic function', 'Characteristic function', 'φ(t) = E e^{itX}; for a sum of independent variables it is the product.'],
        ['fat tail', 'Fat tail', 'The tail decays more slowly than that of the normal, typically as a power.'],
        ['tail index', 'Tail index', 'α in the power tail P(X > x) ≈ C x^(−α); moments of order below α are finite.'],
        ['slowly varying', 'Slowly varying function', 'L(cx)/L(x) → 1 for every c > 0 as x → ∞.'],
        ['Cauchy', 'Cauchy distribution', 'The stable distribution with α = 1, β = 0; the ratio of two independent standard normals.'],
        ['Lévy distribution', 'Lévy distribution', 'The stable distribution with α = 1/2, β = 1; 1/Y² for a standard normal Y, the first passage time of Brownian motion.'],
        ['Chambers', 'Chambers–Mallows–Stuck method', 'Simulating a stable variable from a uniform and an exponential variable.'],
        ['McCulloch', 'McCulloch\'s quantile method', 'Estimating α and β from two quantile ratios by inverting a table, then γ and δ from the quantiles.'],
        ['P-P plot', 'P-P plot', 'The values of the fitted distribution function on the ordered sample as a function of the uniform quantiles.'],
        ['spectral measure', 'Spectral measure', 'A finite measure on the unit sphere that describes the dependence structure of the multi-dimensional stable distribution.'],
        ['sub-Gaussian', 'Sub-Gaussian (elliptical) stable', 'A vector of the form X = √A·G: a normal vector with a common, positive stable scaler.'],
        ['S0', 'S0 parametrisation', 'Nolan\'s convention: continuous in every parameter, δ near the peak.'],
        ['S1', 'S1 parametrisation', 'Samorodnitsky–Taqqu\'s convention: simpler algebra, for α > 1 δ is the expected value, not continuous at α = 1.'],
        ['reflection principle', 'Reflection principle', 'Reflecting the section of the Brownian motion after it reaches the level: P(max W ≥ p) = 2P(W_t ≥ p).'],
        ['infinitely divisible', 'Infinite divisibility', 'For every n it can be written as the sum of n independent, identically distributed terms.'],
      ],
    },
    render(c) {
      c.innerHTML = html;
      vizDens(c.querySelector('#viz-dens')); vizClt(c.querySelector('#viz-clt')); vizSim(c.querySelector('#viz-sim')); vizFit(c.querySelector('#viz-fit')); vizMulti(c.querySelector('#viz-multi'));
      wireJumps(c);
    },
  };
})();
