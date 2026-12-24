const fs = require("fs");
const code = `import React, { useState } from "react";
const CARDS = [
  { cat: "Electricity", title: "Ohm's Law & Electrical Power", eq: "V = I · R   |   P = V · I = I²R", note: "Potential difference across an ohmic conductor is proportional to current; power scales quadratically with current." },
  { cat: "Electromagnetism", title: "Lorentz Magnetic Force & Cyclotron Radius", eq: "F = q(v × B)   |   r = (m · v) / (|q| · B)", note: "Magnetic force acts perpendicular to velocity, curving charged particles into circular paths without changing kinetic energy." },
  { cat: "Mechanics", title: "Quadratic Aerodynamic Drag", eq: "F_d = −k · v² · v̂   (k = ½ ρ C_d A)", note: "At high speeds, air resistance grows with the square of velocity, requiring RK4 numerical integration." },
  { cat: "Mechanics", title: "Rotational Dynamics & Angular Momentum", eq: "τ = I · α = dL / dt   |   K_rot = ½ I ω²", note: "Net external torque produces angular acceleration inversely proportional to the moment of inertia I." },
  { cat: "Oscillations", title: "Damped Harmonic Oscillator", eq: "m(d²x/dt²) + b(dx/dt) + kx = 0", note: "Damping ratio ζ = b / (2√(mk)) determines underdamped (ζ < 1), critically damped (ζ = 1), or overdamped motion." },
  { cat: "Optics", title: "Thin Lens & Magnification Formula", eq: "1/f = 1/v − 1/u   |   m = v / u", note: "Uses Cartesian sign convention: real images on the opposite side of a convex lens have positive v and inverted magnification." },
  { cat: "Optics", title: "Young's Double-Slit Fringe Width", eq: "β = (λ · D) / d   |   Δx = d · sinθ = nλ", note: "Constructive interference maxima occur when path difference equals an integer multiple of wavelength λ." },
  { cat: "Elasticity", title: "Young's Modulus & Elastic Energy", eq: "Y = (F / A) / (ΔL / L)   |   u = ½ · Stress · Strain", note: "Measures material stiffness in the linear elastic region before the yield point." },
  { cat: "Modern Physics", title: "Mass-Energy Equivalence & Photon Energy", eq: "E = m · c²   |   E_photon = h · f = h·c / λ", note: "Links relativistic rest mass to energy and quantizes electromagnetic radiation into discrete photons." },
  { cat: "Digital Logic", title: "1-Bit Full-Adder Boolean Equations", eq: "Sum = A ⊕ B ⊕ Cin   |   Cout = (A·B) + Cin·(A ⊕ B)", note: "Core arithmetic building block of multi-bit ALUs and CPU execution pipelines." }
];

export default function FormulaCards() {
  const [cat, setCat] = useState("All");
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [mastered, setMastered] = useState({});

  const cats = ["All", "Mechanics", "Electricity", "Electromagnetism", "Optics", "Modern Physics", "Digital Logic"];
  const deck = cat === "All" ? CARDS : CARDS.filter(c => c.cat === cat);
  const card = deck[idx % deck.length] || CARDS[0];
  const masteredCount = Object.values(mastered).filter(Boolean).length;

  const nextCard = () => { setFlipped(false); setIdx((idx + 1) % deck.length); };
  const prevCard = () => { setFlipped(false); setIdx((idx - 1 + deck.length) % deck.length); };

  return (
    <div style={{ padding: 18, borderRadius: 16, background: "rgba(15,23,42,0.96)", border: "1px solid rgba(192,132,252,0.45)", boxShadow: "0 10px 30px rgba(0,0,0,0.45)" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        <div>
          <h2 style={{ color: "#c084fc", margin: 0, fontSize: 20 }}>🧠 Tab 10: Active-Recall Physics & Logic Flashcards</h2>
          <div style={{ color: "#94a3b8", fontSize: 12.5, marginTop: 4 }}>Test yourself before flipping the card! Mastered: <b style={{ color: "#4ade80" }}>{masteredCount} / {CARDS.length}</b> formulas</div>
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          {cats.map(c => (
            <button key={c} onClick={() => { setCat(c); setIdx(0); setFlipped(false); }} style={{ padding: "5px 10px", borderRadius: 8, border: cat === c ? "1.5px solid #c084fc" : "1px solid #334155", background: cat === c ? "rgba(192,132,252,0.2)" : "#090d16", color: cat === c ? "#e9d5ff" : "#94a3b8", fontSize: 11, fontWeight: "bold", cursor: "pointer" }}>
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Flashcard */}
      <div onClick={() => setFlipped(!flipped)} style={{ minHeight: 190, padding: 24, borderRadius: 16, background: flipped ? "linear-gradient(145deg,#0f172a,#1e1b4b)" : "#050810", border: flipped ? "2px solid #4ade80" : "2px solid #38bdf8", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", textAlign: "center", cursor: "pointer", transition: "0.2s", marginBottom: 14 }}>
        <span style={{ padding: "3px 10px", borderRadius: 999, background: "#1e293b", color: "#38bdf8", fontSize: 11, fontWeight: "bold", marginBottom: 10 }}>
          {card.cat} • Card {(idx % deck.length) + 1} of {deck.length}
        </span>
        <div style={{ fontSize: 19, fontWeight: "bold", color: "#f8fafc", marginBottom: 12 }}>{card.title}</div>
        {flipped ? (
          <>
            <div style={{ padding: "10px 18px", borderRadius: 10, background: "rgba(74,222,128,0.12)", border: "1px solid #4ade80", color: "#4ade80", fontFamily: "monospace", fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
              {card.eq}
            </div>
            <div style={{ color: "#cbd5e1", fontSize: 13, maxWidth: 620, lineHeight: 1.5 }}>{card.note}</div>
          </>
        ) : (
          <div style={{ color: "#94a3b8", fontSize: 13.5, marginTop: 6 }}>🤔 Recall the formula in your head, then <b>click card to flip & verify</b></div>
        )}
      </div>

      {/* Controls */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <button onClick={prevCard} style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #475569", background: "#0f172a", color: "#e2e8f0", fontWeight: "bold", fontSize: 12.5, cursor: "pointer" }}>← Previous</button>
        <button onClick={() => setMastered({ ...mastered, [card.title]: !mastered[card.title] })} style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #4ade80", background: mastered[card.title] ? "#16a34a" : "rgba(74,222,128,0.15)", color: "#fff", fontWeight: "bold", fontSize: 12.5, cursor: "pointer" }}>
          {mastered[card.title] ? "✓ Mastered!" : "Mark as Mastered"}
        </button>
        <button onClick={nextCard} style={{ padding: "8px 16px", borderRadius: 10, border: "1px solid #38bdf8", background: "rgba(56,189,248,0.2)", color: "#38bdf8", fontWeight: "bold", fontSize: 12.5, cursor: "pointer" }}>Next Card →</button>
      </div>
    </div>
  );
}
`;
fs.writeFileSync("src/modules/FormulaCards.jsx", code);
let a = fs.readFileSync("src/App.jsx", "utf8");
if (!a.includes("FormulaCards")) {
  a = 'import FormulaCards from "./modules/FormulaCards.jsx";\n' + a;
  a = a.replace('["mag","🧲 9. Magnetic Lab"]', '["mag","🧲 9. Magnetic Lab"],["cards","🧠 10. Formula Cards"]');
  a = a.replace('{tab==="mag"&&<MagneticLab/>}', '{tab==="mag"&&<MagneticLab/>}{tab==="cards"&&<FormulaCards/>}');
  fs.writeFileSync("src/App.jsx", a);
}
console.log("TAB_10_FLASHCARDS_READY!");
