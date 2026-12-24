const fs = require("fs");
const p2 = `
const DEV = {
  bat: { n: "DC Battery (9V)", s: "9V Battery", c: "#f59e0b", f: "V = EMF − I·r", u: "Provides potential difference that pushes charges around a closed loop.", tip: "Never connect a battery directly to an ammeter or LED without a resistor." },
  sw: { n: "SPST Knife Switch", s: "Switch", c: "#38bdf8", f: "R_open = ∞ | R_closed ≈ 0 Ω", u: "Controls current by breaking (open) or completing (closed) the circuit path.", tip: "Click the switch placed on the breadboard grid to flip it between OPEN and CLOSED." },
  res: { n: "Carbon Resistor (220Ω)", s: "220Ω Resistor", c: "#fb7185", f: "V = I · R (Ohm Law)", u: "Limits current and divides voltage to protect LEDs from burning out.", tip: "Adding resistors in series increases total resistance and dims the LED safely." },
  led: { n: "Light Emitting Diode", s: "Red LED", c: "#ef4444", f: "V_fwd ≈ 2.0V (I_max = 30mA)", u: "Converts electrical energy directly into light when forward-biased above 2.0V.", tip: "Always pair an LED with a current-limiting resistor in series." },
  amm: { n: "Analog/Digital Ammeter", s: "Ammeter (A)", c: "#4ade80", f: "I = Q / t (mA)", u: "Measures electric current flowing through a branch in milliamperes.", tip: "Always connect an ammeter in SERIES so all loop current passes through it." },
  wire: { n: "Copper Jumper Wire", s: "Copper Wire", c: "#38bdf8", f: "R = ρ·(L/A) ≈ 0 Ω", u: "Provides a near-zero-resistance metallic pathway connecting grid slots.", tip: "Drag wires to bridge empty slots and complete a continuous closed loop." }
};
const SLOTS = Array.from({length:9},(_,i)=>i).filter(i=>i!==4);
const INIT = {0:"bat",1:"sw",2:"amm",5:"res",8:"led",7:"wire",6:"wire",3:"wire"};
export default function CircuitLab() {
  const [tool, setTool] = useState("bat");
  const [bd, setBd] = useState(INIT);
  const [cl, setCl] = useState(true);
  const [v, setV] = useState(9);
  const pts = SLOTS.map(i => bd[i] || null);
  const full = pts.every(Boolean);
  const bats = pts.filter(p => p === "bat").length;
  const sws = pts.filter(p => p === "sw").length;
  const ress = pts.filter(p => p === "res").length;
  const leds = pts.filter(p => p === "led").length;
  const amms = pts.filter(p => p === "amm").length;
  const on = full && bats >= 1 && (sws === 0 || cl);
  const totV = bats * v, drop = leds * 2, totR = Math.max(10, ress * 220 + (ress === 0 ? 15 : 0));
  const rawI = on && totV > drop ? ((totV - drop) / totR) * 1000 : 0;
  const sc = on && ress === 0 && leds === 0, ov = on && leds > 0 && rawI > 45;
  const mA = sc ? 999 : rawI;
  const put = (i, k) => { setBd({...bd, [i]: k}); setTool(k); };
  const tap = i => { const cur = bd[i]; if (cur === "sw") { setCl(!cl); setTool("sw"); return; } if (cur === tool) { const n = {...bd}; delete n[i]; setBd(n); } else put(i, tool); };
  const inf = DEV[tool] || DEV.bat;
  return (<div style={{padding:18,borderRadius:16,background:"rgba(15,23,42,0.96)",border:"1px solid rgba(74,222,128,0.45)"}}>
    <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:14}}>
      <div><h2 style={{color:"#4ade80",margin:0,fontSize:20}}>⚡ Tab 8: Tinkercad-Style Interactive Circuit Lab</h2><div style={{color:"#94a3b8",fontSize:12.5,marginTop:4}}><b>Drag & Drop</b> hardware icons onto the breadboard slots (or tap on mobile). Click the <b>Switch</b> to toggle current!</div></div>
      <div style={{display:"flex",gap:8}}><button onClick={()=>{setBd(INIT);setCl(true)}} style={{padding:"6px 12px",borderRadius:8,border:"1px solid #38bdf8",background:"rgba(56,189,248,0.15)",color:"#38bdf8",fontSize:12,fontWeight:"bold",cursor:"pointer"}}>Load Sample</button><button onClick={()=>setBd({})} style={{padding:"6px 12px",borderRadius:8,border:"1px solid #f43f5e",background:"rgba(244,63,94,0.15)",color:"#fb7185",fontSize:12,fontWeight:"bold",cursor:"pointer"}}>Clear Board</button></div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(130px,1fr))",gap:10,marginBottom:16}}>
      {Object.entries(DEV).map(([k,d])=>(<div key={k} draggable onDragStart={e=>{e.dataTransfer.setData("part",k);setTool(k)}} onClick={()=>setTool(k)} style={{padding:"10px 8px",borderRadius:12,border:tool===k?"2px solid "+d.c:"1px solid #334155",background:tool===k?"#1e293b":"#090d16",color:tool===k?d.c:"#cbd5e1",display:"flex",flexDirection:"column",alignItems:"center",cursor:"grab"}}><Icon t={k} on={true} cl={true} mA={30}/><div style={{fontWeight:"bold",fontSize:12,marginTop:4}}>{d.s}</div><div style={{fontSize:10,color:"#64748b"}}>Drag or Click</div></div>))}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(310px,1fr))",gap:16}}>
      <div style={{padding:16,borderRadius:14,background:"#050810",border:"1px solid #1e293b"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:10}}><span style={{color:"#e2e8f0",fontWeight:"bold",fontSize:13.5}}>Breadboard Loop (Drop Parts Here)</span><span style={{color:on?"#4ade80":"#fbbf24",fontSize:11.5,fontWeight:"bold"}}>{sc?"⚠️ SHORT CIRCUIT!":on?"● CLOSED LOOP ACTIVE":"○ OPEN (0 mA)"}</span></div>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}><span style={{color:"#94a3b8",fontSize:12}}>Battery EMF: <b style={{color:"#f59e0b"}}>{v} V</b></span><input type="range" min="3" max="12" step="1.5" value={v} onChange={e=>setV(+e.target.value)} style={{flex:1}}/></div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
          {Array.from({length:9},(_,c)=>{
            if(c===4)return(<div key={c} style={{height:90,borderRadius:12,background:"#0f172a",border:"1px dashed #334155",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",textAlign:"center"}}><div style={{fontSize:10,color:"#94a3b8",fontWeight:"bold"}}>LOOP AMMETER</div><div style={{fontSize:18,fontWeight:"bold",color:amms>0?"#4ade80":"#64748b",fontFamily:"monospace"}}>{amms>0?mA.toFixed(1)+" mA":"No Meter"}</div><div style={{fontSize:10,color:"#64748b"}}>R_eq={ress*220}Ω</div></div>);
            const pk=bd[c],dev=pk?DEV[pk]:null,glow=pk==="led"&&on&&mA>2;
            return(<div key={c} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const d=e.dataTransfer.getData("part");if(d)put(c,d)}} onClick={()=>tap(c)} style={{height:90,borderRadius:12,background:dev?"#1e293b":"#0b1120",border:glow?"2px solid #ef4444":dev?"1.5px solid "+dev.c:"1.5px dashed #334155",boxShadow:glow?"0 0 22px rgba(239,68,68,0.8)":"none",display:"flex",flexDirection:"column",justifyContent:"center",alignItems:"center",cursor:"pointer",padding:4,textAlign:"center"}}>{dev?<><Icon t={pk} on={on&&mA>0} cl={cl} mA={mA}/><div style={{fontSize:10.5,fontWeight:"bold",color:dev.c,marginTop:2}}>{pk==="sw"?(cl?"Switch: CLOSED":"Switch: OPEN"):glow?(ov?"💥 OVERLOAD!":"💡 LED ON"):dev.s}</div></>:<span style={{fontSize:10.5,color:"#475569"}}>Drop Here</span>}</div>);
          })}
        </div>
      </div>
      <div style={{padding:16,borderRadius:14,background:"#090d16",border:"1.5px solid "+inf.c}}>
        <b style={{color:inf.c,fontSize:16}}>📘 Device Guide: {inf.n}</b>
        <div style={{display:"flex",justifyContent:"center",padding:10,background:"#050810",borderRadius:10,margin:"10px 0"}}><Icon t={tool} on={true} cl={cl} mA={mA}/></div>
        <div style={{padding:"8px 10px",borderRadius:8,background:"#0f172a",color:"#38bdf8",fontFamily:"monospace",fontSize:12,marginBottom:10}}>Law: {inf.f}</div>
        <p style={{color:"#e2e8f0",fontSize:13,lineHeight:1.5,margin:"0 0 10px"}}><b>How It Works:</b> {inf.u}</p>
        <div style={{padding:10,borderRadius:8,background:"rgba(251,191,36,0.1)",border:"1px solid rgba(251,191,36,0.35)",color:"#fde68a",fontSize:12}}><b>🔬 Lab Tip:</b> {inf.tip}</div>
      </div>
    </div>
  </div>);
}`;
fs.appendFileSync("src/modules/CircuitLab.jsx", p2);
let a = fs.readFileSync("src/App.jsx", "utf8");
a = a.replace("<CircuitLab />\n      ", "");
a = a.replace('["track","7. Classroom Quiz"]', '["track","7. Classroom Quiz"],["circuit","⚡ 8. Circuit Lab"]');
a = a.replace('{tab==="track"&&<Tracker/>}', '{tab==="track"&&<Tracker/>}{tab==="circuit"&&<CircuitLab/>}');
fs.writeFileSync("src/App.jsx", a);
console.log("ALL DONE!");
