const fs = require("fs");
const code = `import React, { useState } from "react";

export default function SiliconLab() {
  const [aBits, setABits] = useState([0, 1, 0, 1]); // 5
  const [bBits, setBBits] = useState([0, 0, 1, 1]); // 3
  const [op, setOp] = useState("ADD");
  const [stage, setStage] = useState(2); // 0=Fetch, 1=Decode, 2=Execute

  const toDec = bits => bits[0]*8 + bits[1]*4 + bits[2]*2 + bits[3];
  const valA = toDec(aBits);
  const valB = toDec(bBits);

  let raw = 0;
  if (op === "ADD") raw = valA + valB;
  else if (op === "SUB") raw = (valA - valB + 16) % 16;
  else if (op === "AND") raw = valA & valB;
  else if (op === "OR") raw = valA | valB;
  else if (op === "XOR") raw = valA ^ valB;

  const carry = (op === "ADD" && valA + valB > 15) || (op === "SUB" && valA < valB) ? 1 : 0;
  const outVal = raw & 15;
  const outBits = [8, 4, 2, 1].map(mask => (outVal & mask) ? 1 : 0);
  const zeroFlag = outVal === 0 ? 1 : 0;

  const toggleBit = (arr, setArr, idx) => {
    const next = [...arr];
    next[idx] = next[idx] ? 0 : 1;
    setArr(next);
    setStage(2);
  };

  const stages = ["1. FETCH Instruction", "2. DECODE Opcode", "3. EXECUTE in ALU"];

  return (
    <div style={{ padding: 18, borderRadius: 16, background: "rgba(15,23,42,0.96)", border: "1px solid rgba(56,189,248,0.5)", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <div>
          <h2 style={{ color: "#38bdf8", margin: 0, fontSize: 20 }}>🖥️ Tab 6: Interactive 4-Bit Silicon ALU & CPU Datapath</h2>
          <div style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 4 }}>Toggle binary switches in <b>Register A & B</b>, pick an <b>ALU Opcode</b>, and pulse the <b>CPU Clock</b> to watch signals propagate!</div>
        </div>
        <button onClick={() => setStage((stage + 1) % 3)} style={{ padding: "7px 14px", borderRadius: 8, border: "1px solid #4ade80", background: "rgba(74,222,128,0.18)", color: "#4ade80", fontSize: 12, fontWeight: "bold", cursor: "pointer" }}>
          ⏱ Step Clock Pulse ({stages[stage]})
        </button>
      </div>

      {/* Opcode Selector */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
        {[
          { id: "ADD", label: "ADD (A + B)", desc: "Binary Addition with Carry" },
          { id: "SUB", label: "SUB (A − B)", desc: "Two's Complement Subtraction" },
          { id: "AND", label: "AND (A & B)", desc: "Bitwise Logic Mask" },
          { id: "OR",  label: "OR (A | B)",  desc: "Bitwise Union" },
          { id: "XOR", label: "XOR (A ⊕ B)", desc: "Bitwise Difference Detector" }
        ].map(o => (
          <button key={o.id} onClick={() => { setOp(o.id); setStage(2); }} style={{ flex: "1 1 130px", padding: "8px 10px", borderRadius: 10, border: op === o.id ? "2px solid #38bdf8" : "1px solid #334155", background: op === o.id ? "#1e293b" : "#090d16", color: op === o.id ? "#38bdf8" : "#cbd5e1", cursor: "pointer", textAlign: "left" }}>
            <div style={{ fontWeight: "bold", fontSize: 12.5 }}>{o.label}</div>
            <div style={{ fontSize: 10, color: "#64748b" }}>{o.desc}</div>
          </button>
        ))}
      </div>

      {/* Interactive Datapath Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 14 }}>
        {/* Register Inputs */}
        <div style={{ padding: 14, borderRadius: 14, background: "#050810", border: stage === 0 ? "1.5px solid #fbbf24" : "1px solid #1e293b" }}>
          <b style={{ color: "#fbbf24", fontSize: 13.5 }}>1. Input Registers (Click Bits to Toggle)</b>
          {[
            { name: "Register A", bits: aBits, set: setABits, val: valA, col: "#38bdf8" },
            { name: "Register B", bits: bBits, set: setBBits, val: valB, col: "#c084fc" }
          ].map((reg, rIdx) => (
            <div key={rIdx} style={{ marginTop: 12, padding: 10, borderRadius: 10, background: "#090d16", border: "1px solid #1e293b" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 12 }}>
                <span style={{ color: reg.col, fontWeight: "bold" }}>{reg.name}</span>
                <span style={{ color: "#e2e8f0", fontFamily: "monospace" }}>Dec: <b>{reg.val}</b> | Hex: <b>0x{reg.val.toString(16).toUpperCase()}</b></span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6 }}>
                {reg.bits.map((b, i) => (
                  <button key={i} onClick={() => toggleBit(reg.bits, reg.set, i)} style={{ padding: "8px 0", borderRadius: 8, border: b ? "1.5px solid " + reg.col : "1px solid #334155", background: b ? "rgba(56,189,248,0.2)" : "#0f172a", color: b ? "#fff" : "#64748b", fontFamily: "monospace", fontWeight: "bold", fontSize: 14, cursor: "pointer" }}>
                    {b}<div style={{ fontSize: 9, fontWeight: "normal" }}>2^{3 - i}</div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Visual Silicon Bus & ALU SVG */}
        <div style={{ padding: 14, borderRadius: 14, background: "#050810", border: stage === 1 ? "1.5px solid #38bdf8" : "1px solid #1e293b", display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <b style={{ color: "#38bdf8", fontSize: 13.5, marginBottom: 8 }}>2. Live 4-Bit Silicon Bus & ALU Core</b>
          <svg viewBox="0 0 280 175" style={{ width: "100%", height: 170, background: "#090d16", borderRadius: 10 }}>
            {aBits.map((b, i) => (
              <line key={"a" + i} x1="18" y1={24 + i * 12} x2="95" y2={38 + i * 8} stroke={b ? "#38bdf8" : "#1e293b"} strokeWidth={b ? "2.5" : "1.5"} />
            ))}
            {bBits.map((b, i) => (
              <line key={"b" + i} x1="18" y1={105 + i * 12} x2="95" y2={105 + i * 8} stroke={b ? "#c084fc" : "#1e293b"} strokeWidth={b ? "2.5" : "1.5"} />
            ))}
            <polygon points="95,20 185,52 185,123 95,155 95,102 118,87.5 95,73" fill="#0f172a" stroke="#4ade80" strokeWidth="2.2" />
            <text x="126" y="84" fill="#4ade80" fontSize="12" fontWeight="bold">ALU</text>
            <text x="123" y="100" fill="#fbbf24" fontSize="10" fontFamily="monospace">{op}</text>
            {outBits.map((b, i) => (
              <line key={"o" + i} x1="185" y1={68 + i * 12} x2="262" y2={68 + i * 12} stroke={b ? "#4ade80" : "#1e293b"} strokeWidth={b ? "3" : "1.5"} />
            ))}
          </svg>
        </div>

        {/* Output Register & Status Flags */}
        <div style={{ padding: 14, borderRadius: 14, background: "#050810", border: stage === 2 ? "1.5px solid #4ade80" : "1px solid #1e293b" }}>
          <b style={{ color: "#4ade80", fontSize: 13.5 }}>3. Output Accumulator & CPU Flags</b>
          <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: "#090d16", border: "1px solid #1e293b" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12 }}>
              <span style={{ color: "#4ade80", fontWeight: "bold" }}>Result LEDs</span>
              <span style={{ color: "#f8fafc", fontFamily: "monospace" }}>Dec: <b>{outVal}</b> | Hex: <b>0x{outVal.toString(16).toUpperCase()}</b></span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 6, marginBottom: 12 }}>
              {outBits.map((b, i) => (
                <div key={i} style={{ padding: "10px 0", borderRadius: 8, background: b ? "rgba(74,222,128,0.22)" : "#0f172a", border: b ? "2px solid #4ade80" : "1px solid #334155", boxShadow: b ? "0 0 14px rgba(74,222,128,0.5)" : "none", textAlign: "center", fontFamily: "monospace", fontWeight: "bold", color: b ? "#4ade80" : "#475569", fontSize: 15 }}>
                  {b}<div style={{ fontSize: 9, fontWeight: "normal" }}>OUT{3 - i}</div>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <div style={{ flex: 1, padding: "8px", borderRadius: 8, background: carry ? "rgba(251,191,36,0.2)" : "#0f172a", border: carry ? "1px solid #fbbf24" : "1px solid #334155", textAlign: "center", fontSize: 11.5, color: carry ? "#fbbf24" : "#64748b", fontWeight: "bold" }}>
                Carry Flag (C): {carry}
              </div>
              <div style={{ flex: 1, padding: "8px", borderRadius: 8, background: zeroFlag ? "rgba(56,189,248,0.2)" : "#0f172a", border: zeroFlag ? "1px solid #38bdf8" : "1px solid #334155", textAlign: "center", fontSize: 11.5, color: zeroFlag ? "#38bdf8" : "#64748b", fontWeight: "bold" }}>
                Zero Flag (Z): {zeroFlag}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 10, padding: 9, borderRadius: 8, background: "rgba(56,189,248,0.1)", color: "#bae6fd", fontSize: 11.5, lineHeight: 1.45 }}>
            <b>How Hardware Works:</b> Every CPU instruction routes binary voltages (5V = 1, 0V = 0) along copper buses into the ALU's logic gates, updating the accumulator and status flags on each clock edge.
          </div>
        </div>
      </div>
    </div>
  );
}
`;

fs.writeFileSync("src/modules/SiliconLab.jsx", code);
let a = fs.readFileSync("src/App.jsx", "utf8");
if (!a.includes("SiliconLab")) {
  a = 'import SiliconLab from "./modules/SiliconLab.jsx";\n' + a;
}
a = a.replace('{tab==="alu"&&<ALU/>}', '{tab==="alu"&&<SiliconLab/>}');
fs.writeFileSync("src/App.jsx", a);
console.log("TAB_6_SILICON_LAB_FIXED!");
