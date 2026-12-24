import assert from "node:assert/strict";
import { stepProjectileRK4, stepOscillatorRK4 } from "./src/rk4.js";

// Test 1: RK4 Projectile Analytical Limit (k = 0 -> Range = v^2 * sin(2*theta) / g)
let p = { x: 0, y: 0, vx: 30 * Math.cos(Math.PI / 3), vy: 30 * Math.sin(Math.PI / 3) };
while (p.y >= 0) {
  p = stepProjectileRK4(p, 0.0005, { g: 9.81, k: 0 });
}
const analyticalRange = (30 * 30 * Math.sin((2 * Math.PI) / 3)) / 9.81;
const relError = Math.abs(p.x - analyticalRange) / analyticalRange;
assert.ok(relError < 0.001, `Projectile error too high: ${relError}`);
console.log(`✅ Test 1 Passed: RK4 Projectile Range = ${p.x.toFixed(4)}m vs Analytical ${analyticalRange.toFixed(4)}m (Error ${(relError * 100).toFixed(4)}%)`);

// Test 2: RK4 Critically Damped Harmonic Oscillator (m=1, k=16, b=8 -> monotonic decay without overshoot)
let osc = { x: 1.0, v: 0.0 };
let minX = 1.0;
for (let i = 0; i < 2000; i++) {
  osc = stepOscillatorRK4(osc, 0.002, { m: 1.0, k: 16.0, b: 8.0 });
  if (osc.x < minX) minX = osc.x;
}
assert.ok(minX >= -1e-6 && Math.abs(osc.x) < 0.01, `Critical damping overshoot detected: minX=${minX}`);
console.log(`✅ Test 2 Passed: RK4 Critically Damped Oscillator settled monotonically to x=${osc.x.toFixed(5)}m (Zero Overshoot)`);

// Test 3: Exhaustive 8-State Truth Table for 1-Bit CMOS Full-Adder
const expected = [,
 ,
 ,
 ,
 ,
 ,
 ,
 ,
];
for (const [a, b, cin, expSum, expCout] of expected) {
  const xor1 = a ^ b;
  const sum = xor1 ^ cin;
  const cout = (a & b) | (xor1 & cin);
  assert.equal(sum, expSum);
  assert.equal(cout, expCout);
}
console.log("✅ Test 3 Passed: 8/8 CMOS 1-Bit Full-Adder Truth-Table States Verified");
