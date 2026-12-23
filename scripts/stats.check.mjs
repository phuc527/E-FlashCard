// Self-check: Welch t / p / Cohen's d against values computed independently.
import assert from 'node:assert/strict';
import { mean, sd, welch, cohenD, pValue } from '../src/lib/stats.js';

const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);

const a = [1, 2, 3, 4, 5];
const b = [2, 4, 6, 8, 10];
near(mean(a), 3);
near(sd(b), 3.1623);
const r = welch(a, b);
near(r.t, -1.8974);
near(r.df, 5.8824);

// Independent p: integrate the t density numerically (Simpson) and compare.
function tPdf(x, v) {
  const lg = (z) => {
    let s = 0;
    while (z < 7) {
      s -= Math.log(z);
      z += 1;
    }
    return s + (z - 0.5) * Math.log(z) - z + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * z) - 1 / (360 * z ** 3);
  };
  return (Math.exp(lg((v + 1) / 2) - lg(v / 2)) / Math.sqrt(v * Math.PI)) * (1 + (x * x) / v) ** (-(v + 1) / 2);
}
function pNumeric(t, v) {
  const n = 20000;
  const h = Math.abs(t) / n;
  let s = tPdf(0, v) + tPdf(Math.abs(t), v);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * tPdf(i * h, v);
  return 1 - 2 * ((s * h) / 3);
}
near(r.p, pNumeric(r.t, r.df), 1e-5);
near(pValue(2.0, 30), pNumeric(2.0, 30), 1e-5);
near(pValue(0, 10), 1);

near(cohenD(a, b), -1.2);
assert.equal(welch([1], [2, 3]), null);

console.log('stats.check ok – t=%s df=%s p=%s', r.t.toFixed(4), r.df.toFixed(3), r.p.toFixed(4));
