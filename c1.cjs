const fs = require("fs");
const p1 = `import React, { useState } from "react";
const CATALOG = {
  battery: { name: "9V DC Battery", color: "#f59e0b", formula: "V = 9.0 V DC", desc: "Supplies potential difference (+ to −) driving current through your drawn wires." },
  switch:  { name: "Toggle Switch", color: "#38bdf8", formula: "R_closed = 0 Ω | R_open = ∞", desc: "Click the switch on the board to open or close the physical contact bridge." },
  resistor:{ name: "220Ω Resistor", color: "#fb7185", formula: "V = I · R (220 Ω)", desc: "Limits current in series so the LED glows safely without burning out." },
  led:     { name: "Red LED",       color: "#ef4444", formula: "V_fwd ≈ 2.0 V", desc: "Emits bright red light when wired in a closed loop with a battery and resistor." },
  ammeter: { name: "Ammeter (mA)",  color: "#4ade80", formula: "I = Q / t (mA)", desc: "Measures series loop current in milliamperes with near-zero internal resistance." },
  buzzer:  { name: "Piezo Buzzer",  color: "#c084fc", formula: "f ≈ 2.4 kHz Tone", desc: "Converts electrical current into sound when energized in a closed loop." }
};
const DEMO_PARTS = [
  { id: "p1", type: "battery", x: 70, y: 120 }, { id: "p2", type: "switch", x: 210, y: 65 },
  { id: "p3", type: "ammeter", x: 360, y: 65 }, { id: "p4", type: "resistor", x: 500, y: 120 },
  { id: "p5", type: "led", x: 360, y: 215 }, { id: "p6", type: "buzzer", x: 210, y: 215 }
];
const DEMO_WIRES = [
  { id: "w1", from: "p1:R", to: "p2:L", color: "#ef4444" }, { id: "w2", from: "p2:R", to: "p3:L", color: "#38bdf8" },
  { id: "w3", from: "p3:R", to: "p4:L", color: "#4ade80" }, { id: "w4", from: "p4:R", to: "p5:R", color: "#f59e0b" },
  { id: "w5", from: "p5:L", to: "p6:R", color: "#c084fc" }, { id: "w6", from: "p6:L", to: "p1:L", color: "#94a3b8" }
];
function PartGraphic({ type, lit, closed, mA }) {
  if (type === "battery") return (<g><rect x="-34" y="-18" width="68" height="36" rx="5" fill="#1e293b" stroke="#f59e0b" strokeWidth="2"/><rect x="16" y="-18" width="18" height="36" rx="4" fill="#f59e0b"/><text x="20" y="5" fill="#090d16" fontSize="14" fontWeight="bold">+</text><text x="-24" y="5" fill="#f59e0b" fontSize="15" fontWeight="bold">−</text><text x="-10" y="4" fill="#e2e8f0" fontSize="9" fontFamily="monospace">9V</text></g>);
  if (type === "switch") return (<g><rect x="-34" y="-18" width="68" height="36" rx="6" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8"/><circle cx="-18" cy="4" r="4" fill="#38bdf8"/><circle cx="18" cy="4" r="4" fill="#38bdf8"/><line x1="-18" y1="4" x2={closed?"18":"14"} y2={closed?"4":"-11"} stroke={closed?"#4ade80":"#fbbf24"} strokeWidth="3.5" strokeLinecap="round"/></g>);
  if (type === "resistor") return (<g><line x1="-36" y1="0" x2="-22" y2="0" stroke="#94a3b8" strokeWidth="3"/><line x1="22" y1="0" x2="36" y2="0" stroke="#94a3b8" strokeWidth="3"/><rect x="-22" y="-11" width="44" height="22" rx="6" fill="#fde68a" stroke="#d97706" strokeWidth="1.5"/><rect x="-14" y="-11" width="4" height="22" fill="#dc2626"/><rect x="-4" y="-11" width="4" height="22" fill="#dc2626"/><rect x="6" y="-11" width="4" height="22" fill="#92400e"/></g>);
  if (type === "led") return (<g>{lit&&<circle cx="0" cy="-2" r="24" fill="rgba(239,68,68,0.42)"/>}<path d="M-13,10 L-13,-3 A13,13 0 0,1 13,-3 L13,10 Z" fill={lit?"#ef4444":"#7f1d1d"} stroke="#fca5a5" strokeWidth="1.6"/>{lit&&<><line x1="-22" y1="-14" x2="-15" y2="-9" stroke="#fef08a" strokeWidth="2"/><line x1="22" y1="-14" x2="15" y2="-9" stroke="#fef08a" strokeWidth="2"/><line x1="0" y1="-23" x2="0" y2="-17" stroke="#fef08a" strokeWidth="2"/></>}</g>);
  if (type === "ammeter") return (<g><circle cx="0" cy="0" r="20" fill="#0f172a" stroke="#4ade80" strokeWidth="2"/><line x1="0" y1="8" x2={Math.min(12,(mA||0)/2.5)} y2={8-Math.min(14,Math.max(4,(mA||0)/2))} stroke="#ef4444" strokeWidth="2"/><text x="-4" y="-3" fill="#4ade80" fontSize="9" fontWeight="bold">A</text></g>);
  return (<g><circle cx="0" cy="0" r="19" fill="#1e1b4b" stroke={lit?"#c084fc":"#64748b"} strokeWidth="2"/><circle cx="0" cy="0" r="6" fill={lit?"#e879f9":"#334155"}/>{lit&&<text x="-15" y="-22" fill="#e879f9" fontSize="9" fontWeight="bold">♪ BUZZ</text>}</g>);
}`;
fs.writeFileSync("src/modules/CircuitLab.jsx", p1);
console.log("C1 OK");
