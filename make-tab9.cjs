const fs = require("fs");
const code = `import React, { useState } from "react";
export default function MagneticLab() {
  const [flip, setFlip] = useState(false);
  const [cx, setCx] = useState(195);
  const [cy, setCy] = useState(55);
  const [B, setB] = useState(1.5);
  const [vel, setVel] = useState(4.0);
  const [qType, setQType] = useState("proton");

  // Dipole field calculation at compass (cx, cy) with poles at (110,95) and (210,95)
  const p1 = { x: 110, y: 95, m: flip ? -1 : 1 };
  const p2 = { x: 210, y: 95, m: flip ? 1 : -1 };
  const calcB = (x, y) => {
    const dx1 = x - p1.x, dy1 = y - p1.y, r1 = Math.max(18, Math.hypot(dx1, dy1));
    const dx2 = x - p2.x, dy2 = y - p2.y, r2 = Math.max(18, Math.hypot(dx2, dy2));
    const bx = p1.m * dx1 / (r1 ** 3) + p2.m * dx2 / (r2 ** 3);
    const by = p1.m * dy1 / (r1 ** 3) + p2.m * dy2 / (r2 ** 3);
    return Math.atan2(by, bx) * (180 / Math.PI);
  };
  const angle = calcB(cx, cy);

  // Lorentz Force F = q(v x B), Cyclotron radius r = mv / (|q|B)
  const spec = qType === "electron"
    ? { label: "Electron (e⁻)", q: -1, m: 0.55, color: "#38bdf8" }
    : qType === "alpha"
    ? { label: "Alpha (He²⁺)", q: 2, m: 4.0, color: "#fbbf24" }
    : { label: "Proton (p⁺)", q: 1, m: 1.0, color: "#f43f5e" };
  const radiusCm = (spec.m * vel) / (Math.abs(spec.q) * B);
  const pxR = Math.min(72, Math.max(16, radiusCm * 11));
  const dir = spec.q > 0 ? -1 : 1;

  return (
    <div style={{ padding: 18, borderRadius: 16, background: "rgba(15,23,42,0.96)", border: "1px solid rgba(56,189,248,0.45)", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <div>
          <h2 style={{ color: "#38bdf8", margin: 0, fontSize: 20 }}>🧲 Tab 9: Interactive Magnetic Field & Lorentz Force Lab</h2>
          <div style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 4 }}>Move the <b>Test Compass</b> around the dipole field lines and bend charged particles via <b>F = q(v × B)</b>!</div>
        </div>
        <button onClick={() => setFlip(!flip)} style={{ padding: "6px 12px", borderRadius: 8, border: "1px solid #f59e0b", background: "rgba(245,158,11,0.15)", color: "#fbbf24", fontSize: 12, fontWeight: "bold", cursor: "pointer" }}>
          Flip Magnet Poles ({flip ? "S — N" : "N — S"})
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))", gap: 16 }}>
        {/* Left: Bar Magnet Dipole Field + Compass */}
        <div style={{ padding: 14, borderRadius: 14, background: "#050810", border: "1px solid #1e293b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <b style={{ color: "#f8fafc", fontSize: 13.5 }}>1. Dipole Field Lines & Compass</b>
            <span style={{ color: "#4ade80", fontSize: 11.5, fontFamily: "monospace" }}>θ = {angle.toFixed(0)}°</span>
          </div>
          <svg viewBox="0 0 320 190" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setCx(((e.clientX - r.left) / r.width) * 320); setCy(((e.clientY - r.top) / r.height) * 190); }} style={{ width: "100%", height: 185, background: "#090d16", borderRadius: 10, cursor: "crosshair" }}>
            {[-52, -28, 28, 52].map((dy, idx) => (
              <path key={idx} d={\`M \${flip ? 210 : 110},95 C \${flip ? 255 : 65},\${95 + dy * 1.9} \${flip ? 65 : 255},\${95 + dy * 1.9} \${flip ? 110 : 210},95\`} fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" strokeDasharray="4,3" />
            ))}
            <rect x="105" y="80" width="55" height="30" rx="4" fill={flip ? "#2563eb" : "#dc2626"} />
            <rect x="160" y="80" width="55" height="30" rx="4" fill={flip ? "#dc2626" : "#2563eb"} />
            <text x="126" y="100" fill="#fff" fontSize="13" fontWeight="bold">{flip ? "S" : "N"}</text>
            <text x="182" y="100" fill="#fff" fontSize="13" fontWeight="bold">{flip ? "N" : "S"}</text>
            <g transform={\`translate(\${cx},\${cy}) rotate(\${angle})\`}>
              <circle cx="0" cy="0" r="14" fill="rgba(15,23,42,0.9)" stroke="#94a3b8" strokeWidth="1.5" />
              <polygon points="0,-3 11,0 0,3" fill="#ef4444" />
              <polygon points="0,-3 -11,0 0,3" fill="#e2e8f0" />
            </g>
          </svg>
          <div style={{ display: "flex", gap: 10, marginTop: 8, fontSize: 11, color: "#94a3b8", alignItems: "center" }}>
            <span>Compass X:</span><input type="range" min="25" max="295" value={cx} onChange={e => setCx(+e.target.value)} style={{ flex: 1 }} />
            <span>Y:</span><input type="range" min="20" max="170" value={cy} onChange={e => setCy(+e.target.value)} style={{ flex: 1 }} />
          </div>
        </div>

        {/* Right: Lorentz Force Cyclotron Deflection */}
        <div style={{ padding: 14, borderRadius: 14, background: "#050810", border: "1px solid #1e293b" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <b style={{ color: "#f8fafc", fontSize: 13.5 }}>2. Lorentz Force Cyclotron (F = qv × B)</b>
            <span style={{ color: spec.color, fontSize: 11.5, fontFamily: "monospace" }}>r = {radiusCm.toFixed(2)} cm</span>
          </div>
          <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
            {["proton", "electron", "alpha"].map(t => (
              <button key={t} onClick={() => setQType(t)} style={{ flex: 1, padding: "5px", borderRadius: 7, border: qType === t ? "1.5px solid #38bdf8" : "1px solid #334155", background: qType === t ? "#1e293b" : "#090d16", color: qType === t ? "#38bdf8" : "#94a3b8", fontSize: 11, fontWeight: "bold", cursor: "pointer" }}>
                {t === "proton" ? "Proton (+e)" : t === "electron" ? "Electron (−e)" : "Alpha (+2e)"}
              </button>
            ))}
          </div>
          <svg viewBox="0 0 320 145" style={{ width: "100%", height: 140, background: "#090d16", borderRadius: 10 }}>
            {[40, 100, 160, 220, 280].map(gx => [35, 75, 115].map(gy => (
              <text key={gx + "-" + gy} x={gx} y={gy} fill="#334155" fontSize="11" fontFamily="monospace">⊗</text>
            )))}
            <line x1="16" y1="75" x2="90" y2="75" stroke={spec.color} strokeWidth="2.5" />
            <path d={\`M 90,75 A \${pxR},\${pxR} 0 1,\${dir < 0 ? 0 : 1} \${90},\${75 + dir * 2 * pxR}\`} fill="none" stroke={spec.color} strokeWidth="2.5" strokeDasharray="5,3" />
            <circle cx="90" cy="75" r="5" fill={spec.color} />
            <text x="12" y="18" fill="#64748b" fontSize="10" fontFamily="monospace">Uniform B-Field (Into Page ⊗)</text>
          </svg>
          <div style={{ display: "flex", gap: 10, marginTop: 8, fontSize: 11, color: "#cbd5e1", alignItems: "center" }}>
            <span>B: <b>{B.toFixed(1)}T</b></span><input type="range" min="0.5" max="3.0" step="0.1" value={B} onChange={e => setB(+e.target.value)} style={{ flex: 1 }} />
            <span>v: <b>{vel.toFixed(1)}</b></span><input type="range" min="1.5" max="6.0" step="0.5" value={vel} onChange={e => setVel(+e.target.value)} style={{ flex: 1 }} />
          </div>
        </div>
      </div>
    </div>
  );
}
`;
fs.writeFileSync("src/modules/MagneticLab.jsx", code);
let a = fs.readFileSync("src/App.jsx", "utf8");
if (!a.includes("MagneticLab")) {
  a = 'import MagneticLab from "./modules/MagneticLab.jsx";\n' + a;
  a = a.replace('["circuit","⚡ 8. Circuit Lab"]', '["circuit","⚡ 8. Circuit Lab"],["mag","🧲 9. Magnetic Lab"]');
  a = a.replace('{tab==="circuit"&&<CircuitLab/>}', '{tab==="circuit"&&<CircuitLab/>}{tab==="mag"&&<MagneticLab/>}');
  fs.writeFileSync("src/App.jsx", a);
}
console.log("TAB_9_MAGNETIC_LAB_READY!");
