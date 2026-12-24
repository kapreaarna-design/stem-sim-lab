export function solveMNA(parts, wires, switchClosed) {
  const bat = parts.find(p => p.t === "bat");
  if (!bat) return { active: false, mA: 0, nodeV: {}, msg: "Drop a 9V Battery on board" };

  // Union-Find to merge all pins connected by ideal wires into electrical nodes
  const parent = {};
  const find = x => (parent[x] === undefined ? x : (parent[x] = find(parent[x])));
  const union = (a, b) => { const ra = find(a), rb = find(b); if (ra !== rb) parent[ra] = rb; };

  parts.forEach(p => { find(p.id + ":L"); find(p.id + ":R"); });
  wires.forEach(w => union(w.a, w.b));

  const gnd = find(bat.id + ":L"); // Negative terminal = 0V Reference Ground
  const vcc = find(bat.id + ":R"); // Positive terminal = 9V Source
  if (gnd === vcc) return { active: true, short: true, mA: 999, nodeV: {}, msg: "SHORT CIRCUIT (+ wired directly to -)" };

  const allNodes = Array.from(new Set(Object.keys(parent).map(find)));
  const unknowns = allNodes.filter(n => n !== gnd && n !== vcc);
  const idxMap = Object.fromEntries(unknowns.map((n, i) => [n, i]));
  const N = unknowns.length;

  const G = Array.from({ length: N }, () => Array(N).fill(0));
  const I = Array(N).fill(0);
  const V_BAT = 9.0;

  const stampResistor = (n1, n2, R) => {
    const g = 1 / Math.max(0.05, R);
    const i1 = idxMap[n1], i2 = idxMap[n2];
    if (i1 !== undefined) {
      G[i1][i1] += g;
      if (n2 === vcc) I[i1] += g * V_BAT;
    }
    if (i2 !== undefined) {
      G[i2][i2] += g;
      if (n1 === vcc) I[i2] += g * V_BAT;
    }
    if (i1 !== undefined && i2 !== undefined) {
      G[i1][i2] -= g;
      G[i2][i1] -= g;
    }
  };

  let batteryBranchG = 0;
  const branches = [];

  parts.forEach(p => {
    if (p.t === "bat") return;
    if (p.t === "sw" && !switchClosed) return;
    const n1 = find(p.id + ":L"), n2 = find(p.id + ":R");
    if (n1 === n2) return;
    let R = 220;
    if (p.t === "sw" || p.t === "amm") R = 0.2;
    else if (p.t === "res") R = 220;
    else if (p.t === "led") R = 140;
    else if (p.t === "buz") R = 300;
    else if (p.t === "volt") R = 1e7; // 10 MegaOhm ideal voltmeter
    stampResistor(n1, n2, R);
    branches.push({ part: p, n1, n2, R });
  });

  // Gaussian elimination with partial pivoting
  const V_sol = Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    let maxRow = i;
    for (let k = i + 1; k < N; k++) if (Math.abs(G[k][i]) > Math.abs(G[maxRow][i])) maxRow = k;
    [G[i], G[maxRow]] = [G[maxRow], G[i]];
    [I[i], I[maxRow]] = [I[maxRow], I[i]];
    if (Math.abs(G[i][i]) < 1e-12) continue;
    for (let k = i + 1; k < N; k++) {
      const f = G[k][i] / G[i][i];
      for (let j = i; j < N; j++) G[k][j] -= f * G[i][j];
      I[k] -= f * I[i];
    }
  }
  for (let i = N - 1; i >= 0; i--) {
    if (Math.abs(G[i][i]) < 1e-12) continue;
    let sum = I[i];
    for (let j = i + 1; j < N; j++) sum -= G[i][j] * V_sol[j];
    V_sol[i] = sum / G[i][i];
  }

  const getV = n => (n === gnd ? 0 : n === vcc ? V_BAT : V_sol[idxMap[n]] || 0);
  let totalBatCurrentA = 0;
  let voltmeterV = 0;
  const partCurrents = {};

  branches.forEach(b => {
    const vDrop = Math.abs(getV(b.n1) - getV(b.n2));
    const iA = vDrop / b.R;
    partCurrents[b.part.id] = iA * 1000;
    if (b.part.t === "volt") voltmeterV = vDrop;
    if (b.n1 === vcc || b.n2 === vcc) totalBatCurrentA += iA;
  });

  const mA = totalBatCurrentA * 1000;
  const active = mA > 0.5;
  const short = mA > 450;
  return {
    active,
    short,
    mA: short ? 999 : mA,
    voltmeterV,
    partCurrents,
    msg: !switchClosed && parts.some(p => p.t === "sw")
      ? "Switch is OPEN (0.0 mA)"
      : active
      ? "MNA SPICE Solved: " + mA.toFixed(1) + " mA"
      : "Open Circuit — Wire components between + and −"
  };
}