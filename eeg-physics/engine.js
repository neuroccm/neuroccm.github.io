/* Forward model: a current dipole in a head made of four nested spheres
   (brain, CSF, skull, scalp). Exact Legendre-series solution, units SI inside. */
const Head = (() => {
  const R = [0.080, 0.081, 0.086, 0.092];      // outer radii, m
  const N = 90;
  const sig = ratio => [0.33, 1.79, 0.33 / ratio, 0.33];
  const cache = new Map();
  // For each degree n: potential on scalp and on brain surface for a unit source r^-(n+1) term
  function transfer(ratio) {
    if (cache.has(ratio)) return cache.get(ratio);
    const s = sig(ratio), scalp = [0], dura = [0], ab = [0];
    for (let n = 1; n <= N; n++) {
      let V = 1, H = 0;                        // potential, sigma*r*dV/dr at the outer scalp
      for (let j = 3; j >= 1; j--) {
        const a = ((n + 1) * V + H / s[j]) / (2 * n + 1), b = (n * V - H / s[j]) / (2 * n + 1);
        const q = R[j - 1] / R[j], A = a * q ** n, B = b * q ** -(n + 1);
        V = A + B; H = s[j] * (n * A - (n + 1) * B);
      }
      const b = (n * V - H / s[0]) / (2 * n + 1);
      scalp.push(1 / b); dura.push(V / b); ab.push(V / b - 1);      // both relative to r1^-(n+1)
    }
    const t = { scalp, dura, ab }; cache.set(ratio, t); return t;
  }
  // Kernels against angle for 1 nAm at radius r0, in microvolts. where: 'scalp' | 'dura'.
  // rad: radial dipole. tan: multiply by cos(azimuth from dipole direction). lap: surface Laplacian of rad (uV/cm^2, sign flipped)
  const M = 720, kc = new Map();
  function kernel(r0, ratio, where = 'scalp') {
    const key = [r0.toFixed(5), ratio, where].join();
    if (kc.has(key)) return kc.get(key);
    const t = transfer(ratio)[where], q = r0 / R[0];
    const c = 1e-9 / (4 * Math.PI * 0.33 * R[0] ** 2) * 1e6;
    const rs = (where === 'scalp' ? R[3] : R[0]) * 100;
    const rad = new Float64Array(M + 1), tan = new Float64Array(M + 1), lap = new Float64Array(M + 1);
    for (let i = 0; i <= M; i++) {
      const x = Math.cos(Math.PI * i / M), sn = Math.sin(Math.PI * i / M);
      let p0 = 1, p1 = x, d0 = 0, d1 = 1, qn = 1, a = 0, b = 0, l = 0;
      for (let n = 1; n <= N; n++) {
        const w = qn * t[n];
        a += n * w * p1; b += w * d1; l += n * w * p1 * n * (n + 1);
        const p2 = ((2 * n + 1) * x * p1 - n * p0) / (n + 1), d2 = d0 + (2 * n + 1) * p1;
        p0 = p1; p1 = p2; d0 = d1; d1 = d2; qn *= q;
      }
      rad[i] = c * a; tan[i] = c * b * sn; lap[i] = c * l / (rs * rs);
    }
    const k = { rad, tan, lap }; if (kc.size > 400) kc.clear(); kc.set(key, k); return k;
  }
  // Smooth part of the potential inside the brain, on a grid of NR radii by NG angles
  const NR = 48, NG = 180;
  function inside(r0, ratio) {
    const t = transfer(ratio).ab, q = r0 / R[0], c = 1e-9 / (4 * Math.PI * 0.33 * R[0] ** 2) * 1e6;
    const rad = new Float64Array((NR + 1) * (NG + 1)), tan = new Float64Array(rad.length);
    for (let g = 0; g <= NG; g++) {
      const x = Math.cos(Math.PI * g / NG), sn = Math.sin(Math.PI * g / NG);
      let p0 = 1, p1 = x, d0 = 0, d1 = 1, qn = 1;
      for (let n = 1; n <= 50; n++) {
        const w = c * qn * t[n];
        for (let i = 0; i <= NR; i++) { const z = w * (i / NR) ** n, k = i * (NG + 1) + g; rad[k] += z * n * p1; tan[k] += z * d1 * sn; }
        const p2 = ((2 * n + 1) * x * p1 - n * p0) / (n + 1), d2 = d0 + (2 * n + 1) * p1;
        p0 = p1; p1 = p2; d0 = d1; d1 = d2; qn *= q;
      }
    }
    return { rad, tan };
  }
  // Fraction of a cortical pattern of the given wavelength (cm, measured on the scalp) that survives to the scalp
  function survives(lambda, ratio) {
    const n = 2 * Math.PI * R[3] * 100 / lambda, s = sig(ratio);
    let V = 1, H = 0;
    for (let j = 3; j >= 1; j--) {
      const a = ((n + 1) * V + H / s[j]) / (2 * n + 1), b = (n * V - H / s[j]) / (2 * n + 1);
      const q = R[j - 1] / R[j], A = a * q ** n, B = b * q ** -(n + 1);
      V = A + B; H = s[j] * (n * A - (n + 1) * B);
    }
    return 1 / V;
  }
  const at = (arr, ang) => { const f = Math.min(M, Math.abs(ang) / Math.PI * M), i = Math.min(M - 1, f | 0); return arr[i] + (arr[i + 1] - arr[i]) * (f - i); };
  return { R, N, NR, NG, transfer, kernel, inside, survives, at, sig };
})();
if (typeof module !== 'undefined') module.exports = Head;
