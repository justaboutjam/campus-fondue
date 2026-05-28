import { useState, useEffect, useCallback } from "react";

const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Prompt:wght@300;400;500;600;700;800&display=swap";
document.head.appendChild(fontLink);

/* ═══════════════════ STORAGE ═══════════════════ */
const STORAGE_KEY = "school_reports_v1";

async function loadReportsFromStorage() {
  try {
    const result = await window.storage.get(STORAGE_KEY, true);
    if (result && result.value) return JSON.parse(result.value);
    return [];
  } catch { return []; }
}

async function saveReportsToStorage(reports) {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(reports), true);
    return true;
  } catch { return false; }
}

/* ═══════════════════ DESIGN TOKENS ═══════════════════ */
const T = {
  green:"#1b5e3b", greenMid:"#2d7a52", greenLight:"#e8f5ee", greenPale:"#f4fbf7",
  gold:"#b8860b", goldLight:"#fdf6e3", goldBorder:"#e8d5a0",
  cream:"#faf8f2", white:"#ffffff",
  text:"#1c2b20", textMid:"#4a6355", textLight:"#8aaa95",
  border:"#dce8e1", shadow:"0 2px 16px rgba(27,94,59,0.08)",
  radius:18, radiusSm:12,
};

/* ═══════════════════ DATA ═══════════════════ */
const USERS = [
  { id:6, name:"ผู้บริหาร",        role:"admin",    sub:"ผู้บริหาร",        avatar:"👑",   pass:"009" },
  { id:5, name:"ฝ่ายอาคารสถานที่", role:"facility", sub:"ฝ่ายอาคารสถานที่", avatar:"🔧",   pass:"1234" },
  { id:1, name:"ครู",              role:"reporter", sub:"ครู",              avatar:"👩‍🏫", pass:"001" },
  { id:2, name:"พี่เลี้ยง",        role:"reporter", sub:"พี่เลี้ยง",        avatar:"👩‍🍼", pass:"002" },
  { id:3, name:"แม่บ้าน",          role:"reporter", sub:"แม่บ้าน",          avatar:"🧹",   pass:"003" },
  { id:4, name:"แม่ครัว",          role:"reporter", sub:"แม่ครัว",          avatar:"👩‍🍳", pass:"004" },
];

const AREAS = ["ห้องเรียน อ.1","ห้องเรียน อ.2","ห้องเรียน อ.3","ห้องเรียน ป.1","ห้องเรียน ป.2","ห้องเรียน ป.3","ห้องเรียน ป.4","ห้องเรียน ป.5","ห้องเรียน ป.6","ห้องน้ำชั้น 1","ห้องน้ำชั้น 2","โรงอาหาร","สนามกีฬา","อาคารอำนวยการ","ห้องประชุม","ห้องคอมพิวเตอร์","ห้องวิทยาศาสตร์","ลานจอดรถ","สวนหย่อม","อื่นๆ"];
const CATEGORIES = ["โครงสร้างอาคาร","ระบบไฟฟ้า","ระบบประปา","เฟอร์นิเจอร์","เครื่องปรับอากาศ","เครื่องกรองน้ำดื่ม","ความสะอาด","ความปลอดภัย","ระบบ IT","อื่นๆ"];
const REPAIR_METHODS = ["ช่างโรงเรียนซ่อม","เรียกช่างเฉพาะทาง","จัดซื้อใหม่","ช่างโรงเรียน + จัดซื้ออุปกรณ์"];

const STATUS = {
  new:              { label:"แจ้งใหม่",          icon:"📋", color:"#1b5e3b", bg:"#e8f5ee", border:"#a8d5bc" },
  pending_approval: { label:"รออนุมัติ",         icon:"⏳", color:"#92600a", bg:"#fdf6e3", border:"#e8d5a0" },
  approved:         { label:"อนุมัติแล้ว",       icon:"✅", color:"#155a2e", bg:"#dcf0e4", border:"#86c9a0" },
  rejected:         { label:"ไม่อนุมัติ",        icon:"✕",  color:"#8b1a1a", bg:"#fdeaea", border:"#f0a0a0" },
  in_progress:      { label:"กำลังดำเนินการ",    icon:"🔨", color:"#1a3f6b", bg:"#e8f0fb", border:"#9ab8e8" },
  done:             { label:"เสร็จสิ้น",         icon:"✓",  color:"#0d4f2a", bg:"#d4eedd", border:"#6aba8a" },
};
const REPORTER_STATUS = {
  new:              { label:"รับเรื่องแล้ว",          icon:"📋", color:"#1b5e3b", bg:"#e8f5ee", border:"#a8d5bc" },
  pending_approval: { label:"อยู่ระหว่างดำเนินการ",  icon:"🔨", color:"#1a3f6b", bg:"#e8f0fb", border:"#9ab8e8" },
  approved:         { label:"อยู่ระหว่างดำเนินการ",  icon:"🔨", color:"#1a3f6b", bg:"#e8f0fb", border:"#9ab8e8" },
  in_progress:      { label:"อยู่ระหว่างดำเนินการ",  icon:"🔨", color:"#1a3f6b", bg:"#e8f0fb", border:"#9ab8e8" },
  rejected:         { label:"ไม่อนุมัติ",             icon:"✕",  color:"#8b1a1a", bg:"#fdeaea", border:"#f0a0a0" },
  done:             { label:"เสร็จสิ้น",              icon:"✓",  color:"#0d4f2a", bg:"#d4eedd", border:"#6aba8a" },
};
const ROLE_LABEL = { reporter:"ผู้แจ้ง", facility:"ฝ่ายอาคารสถานที่", admin:"ฝ่ายบริหาร" };

/* ═══════════════════ HELPERS ═══════════════════ */
const fmt     = iso => new Date(iso).toLocaleDateString("th-TH",{day:"numeric",month:"short",year:"numeric"});
const fmtFull = iso => new Date(iso).toLocaleDateString("th-TH",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
const getUser = id => USERS.find(u => u.id === id || u.id === Number(id));

function Chip({ cfg }) {
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:4, background:cfg.bg, color:cfg.color, border:`1px solid ${cfg.border}`, fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:20, whiteSpace:"nowrap", fontFamily:"Prompt, sans-serif" }}>
      {cfg.icon} {cfg.label}
    </span>
  );
}
function Card({ children, style={} }) {
  return <div style={{ background:T.white, borderRadius:T.radius, border:`1px solid ${T.border}`, boxShadow:T.shadow, ...style }}>{children}</div>;
}
function Btn({ children, onClick, variant="primary", disabled=false, style={} }) {
  const v = {
    primary: { background:`linear-gradient(135deg,${T.green},${T.greenMid})`, color:"#fff", border:"none" },
    gold:    { background:`linear-gradient(135deg,#c8970e,#b8860b)`, color:"#fff", border:"none" },
    danger:  { background:`linear-gradient(135deg,#c0392b,#a93226)`, color:"#fff", border:"none" },
    success: { background:`linear-gradient(135deg,#1a7a42,#155a2e)`, color:"#fff", border:"none" },
    outline: { background:"transparent", color:T.textMid, border:`1.5px solid ${T.border}` },
  };
  return <button onClick={onClick} disabled={disabled} style={{ padding:"13px 20px", borderRadius:T.radiusSm, fontFamily:"Prompt, sans-serif", fontWeight:700, fontSize:15, cursor:disabled?"default":"pointer", opacity:disabled?0.45:1, ...v[variant], ...style }}>{children}</button>;
}
function Field({ label, children }) {
  return <div><label style={{ fontSize:12, color:T.textMid, fontWeight:600, display:"block", marginBottom:5, fontFamily:"Prompt, sans-serif" }}>{label}</label>{children}</div>;
}
const inp = { width:"100%", padding:"12px 14px", borderRadius:T.radiusSm, border:`1.5px solid ${T.border}`, fontSize:14, outline:"none", boxSizing:"border-box", fontFamily:"Prompt, sans-serif", background:"#fafcfa", color:T.text };

function Spinner({ text="กำลังโหลด..." }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"60px 20px", gap:16 }}>
      <div style={{ width:40, height:40, borderRadius:"50%", border:`3px solid ${T.greenLight}`, borderTopColor:T.green, animation:"spin 0.8s linear infinite" }} />
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <div style={{ fontSize:14, color:T.textMid, fontFamily:"Prompt, sans-serif" }}>{text}</div>
    </div>
  );
}
function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <div style={{ position:"fixed", top:76, left:"50%", transform:"translateX(-50%)", background:type==="error"?"#fdeaea":T.greenLight, color:type==="error"?"#8b1a1a":T.green, border:`1px solid ${type==="error"?"#f0a0a0":T.border}`, borderRadius:T.radiusSm, padding:"10px 20px", fontSize:13, fontWeight:700, fontFamily:"Prompt, sans-serif", zIndex:100, boxShadow:T.shadow, whiteSpace:"nowrap" }}>
      {msg}
    </div>
  );
}

/* ═══════════════════ LOGIN ═══════════════════ */
function Login({ onLogin }) {
  const [uid, setUid] = useState(""); const [pass, setPass] = useState(""); const [err, setErr] = useState("");
  const go = () => { const u = USERS.find(x=>x.id===+uid&&x.pass===pass); u ? onLogin(u) : setErr("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง"); };
  return (
    <div style={{ minHeight:"100vh", background:`linear-gradient(160deg,#0e3320 0%,#1b5e3b 45%,#2d7a52 100%)`, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, fontFamily:"Prompt, sans-serif", overflow:"hidden", position:"relative" }}>
      <div style={{ position:"absolute", width:260, height:260, borderRadius:"50%", background:"#fff", opacity:.06, top:-80, right:-80 }} />
      <div style={{ position:"absolute", width:180, height:180, borderRadius:"50%", background:"#fff", opacity:.08, bottom:-60, left:-40 }} />
      <div style={{ textAlign:"center", marginBottom:28 }}>
        <div style={{ width:80, height:80, borderRadius:"50%", background:"rgba(255,255,255,0.12)", border:"2px solid rgba(255,255,255,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:38, margin:"0 auto 14px" }}>🏫</div>
        <div style={{ color:"#fff", fontSize:22, fontWeight:800 }}>Campus Fondue</div>
        <div style={{ color:"rgba(255,255,255,0.55)", fontSize:12, marginTop:4, letterSpacing:1 }}>SCHOOL MAINTENANCE</div>
      </div>
      <div style={{ background:"rgba(255,255,255,0.97)", borderRadius:24, padding:"28px 24px", width:"100%", maxWidth:360, boxShadow:"0 20px 60px rgba(0,0,0,0.25)" }}>
        <div style={{ fontSize:15, fontWeight:700, color:T.text, marginBottom:18 }}>เข้าสู่ระบบ</div>
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <Field label="เลือกบัญชีผู้ใช้">
            <select value={uid} onChange={e=>setUid(e.target.value)} style={inp}>
              <option value="">-- กรุณาเลือกตำแหน่ง --</option>
              {USERS.map(u=><option key={u.id} value={u.id} style={{color:"#000"}}>{u.avatar} {u.name}</option>)}
            </select>
          </Field>

          <Field label="รหัสผ่าน"><input type="password" value={pass} onChange={e=>setPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&go()} placeholder="กรอกรหัสผ่าน" style={inp} /></Field>
        </div>
        {err && <div style={{ background:"#fdeaea", color:"#8b1a1a", border:"1px solid #f0a0a0", borderRadius:T.radiusSm, padding:"9px 12px", fontSize:13, margin:"12px 0" }}>{err}</div>}
        <Btn onClick={go} variant="primary" style={{ width:"100%", marginTop:18, padding:15, fontSize:16 }}>เข้าสู่ระบบ →</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════ HEADER ═══════════════════ */
function Header({ u, onLogout, badge, onDash, onRefresh }) {
  return (
    <div style={{ background:`linear-gradient(135deg,${T.green},${T.greenMid})`, padding:"14px 16px", position:"sticky", top:0, zIndex:20, boxShadow:"0 2px 12px rgba(27,94,59,0.25)" }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ fontSize:26 }}>🏫</div>
          <div>
            <div style={{ color:"rgba(255,255,255,0.7)", fontSize:10, letterSpacing:1, fontFamily:"Prompt, sans-serif" }}>CAMPUS FONDUE</div>
            <div style={{ color:"#fff", fontSize:13, fontWeight:700, fontFamily:"Prompt, sans-serif" }}>{u.avatar} {u.name}</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:6, alignItems:"center" }}>
          <div style={{ background:"rgba(255,255,255,0.15)", borderRadius:20, padding:"4px 10px", fontSize:11, color:"#fff", fontWeight:600, fontFamily:"Prompt, sans-serif" }}>{ROLE_LABEL[u.role]}</div>
          <button onClick={onRefresh} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, padding:"7px 10px", color:"#fff", fontSize:13, cursor:"pointer" }}>🔄</button>
          {u.role==="admin" && (
            <button onClick={onDash} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, padding:"7px 10px", color:"#fff", fontSize:13, cursor:"pointer", position:"relative" }}>
              📊{badge>0&&<span style={{ position:"absolute", top:-4, right:-4, background:"#e74c3c", color:"#fff", fontSize:9, fontWeight:900, width:16, height:16, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>{badge}</span>}
            </button>
          )}
          {u.role==="facility"&&badge>0&&<div style={{ background:"#e74c3c", borderRadius:20, padding:"4px 10px", fontSize:11, color:"#fff", fontWeight:700, fontFamily:"Prompt, sans-serif" }}>🔔 {badge} ใหม่</div>}
          <button onClick={onLogout} style={{ background:"rgba(255,255,255,0.12)", border:"1px solid rgba(255,255,255,0.2)", borderRadius:10, padding:"7px 12px", color:"rgba(255,255,255,0.8)", fontSize:12, cursor:"pointer", fontFamily:"Prompt, sans-serif" }}>ออก</button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ REPORT FORM ═══════════════════ */
function ReportForm({ currentUser, onSubmit, onCancel, saving }) {
  const [f, setF] = useState({ title:"", area:"", category:"", description:"", foundDate:new Date().toISOString().slice(0,10), images:[], reporterName:"" });
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const valid = f.title && f.area && f.category && f.description && f.foundDate && f.reporterName;
  const addImg = e => { [...e.target.files].forEach(file=>{ const r=new FileReader(); r.onload=ev=>setF(p=>({...p,images:[...p.images,{name:file.name,url:ev.target.result}]})); r.readAsDataURL(file); }); };
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:90 }}>
      <div style={{ background:`linear-gradient(135deg,${T.green},${T.greenMid})`, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onCancel} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
        <div><div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, letterSpacing:1 }}>NEW REPORT</div><div style={{ color:"#fff", fontSize:16, fontWeight:700 }}>แจ้งซ่อมใหม่</div></div>
      </div>
      <div style={{ padding:16, display:"flex", flexDirection:"column", gap:14 }}>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.green, marginBottom:14 }}>📝 ข้อมูลทั่วไป</div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Field label="ชื่อปัญหา / สิ่งที่เสีย *"><input value={f.title} onChange={e=>set("title",e.target.value)} placeholder="เช่น พัดลมห้อง ป.2 หยุดหมุน" style={inp} /></Field>
            <Field label="วันที่พบปัญหา *"><input type="date" value={f.foundDate} onChange={e=>set("foundDate",e.target.value)} style={inp} /></Field>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              <Field label="สถานที่ *"><input value={f.area} onChange={e=>set("area",e.target.value)} placeholder="เช่น ห้องเรียน ป.1/2, ห้องน้ำชั้น 2, โรงอาหาร..." style={inp} /></Field>
              <Field label="ประเภท *"><select value={f.category} onChange={e=>set("category",e.target.value)} style={inp}><option value="">เลือก...</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></Field>
            </div>
          </div>
        </Card>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.green, marginBottom:14 }}>📋 รายละเอียดอาการ</div>
          <Field label="อธิบายอาการที่เสีย *"><textarea value={f.description} onChange={e=>set("description",e.target.value)} rows={4} placeholder="อธิบายให้ละเอียด..." style={{ ...inp, resize:"none" }} /></Field>
        </Card>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.green, marginBottom:14 }}>📷 รูปภาพประกอบ</div>
          <label style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8, padding:20, borderRadius:T.radiusSm, border:`2px dashed ${T.border}`, cursor:"pointer", background:T.greenPale }}>
            <div style={{ fontSize:32 }}>📷</div>
            <div style={{ fontSize:14, fontWeight:600, color:T.textMid }}>แตะเพื่อเพิ่มรูปภาพ</div>
            <div style={{ fontSize:11, color:T.textLight }}>เลือกได้หลายรูป</div>
            <input type="file" accept="image/*" multiple onChange={addImg} style={{ display:"none" }} />
          </label>
          {f.images.length>0 && <div style={{ display:"flex", gap:8, marginTop:10, flexWrap:"wrap" }}>{f.images.map((img,i)=><div key={i} style={{ position:"relative" }}><img src={img.url} alt="" style={{ width:80, height:80, objectFit:"cover", borderRadius:10, border:`2px solid ${T.border}` }} /><button onClick={()=>set("images",f.images.filter((_,j)=>j!==i))} style={{ position:"absolute", top:-6, right:-6, background:"#c0392b", color:"#fff", border:"none", borderRadius:"50%", width:20, height:20, fontSize:11, cursor:"pointer" }}>×</button></div>)}</div>}
        </Card>
      </div>
      <Card style={{ padding:16, margin:"0 0 0 0" }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.green, marginBottom:14 }}>✍️ ชื่อเล่นผู้แจ้ง</div>
          <Field label="ชื่อเล่นของคุณ *">
            <input value={f.reporterName} onChange={e=>set("reporterName",e.target.value)} placeholder="เช่น ครูนิด, พี่แอม, น้องมิ้น" style={inp} />
          </Field>
        </Card>
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:`1px solid ${T.border}`, padding:"12px 16px" }}>
        <Btn onClick={()=>valid&&!saving&&onSubmit(f)} variant={valid?"primary":"outline"} disabled={!valid||saving} style={{ width:"100%", padding:15, fontSize:16 }}>{saving?"⏳ กำลังบันทึก...":"📨 ส่งแจ้งซ่อม"}</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════ PLAN FORM ═══════════════════ */
function PlanForm({ report, onSubmit, onCancel, saving }) {
  const [p, setP] = useState({ method:"", cost:"", estimatedDate:"", note:"" });
  const set = (k,v) => setP(x=>({...x,[k]:v}));
  const valid = p.method && p.cost && p.estimatedDate;
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:90 }}>
      <div style={{ background:`linear-gradient(135deg,#7a5900,${T.gold})`, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onCancel} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
        <div><div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, letterSpacing:1 }}>FACILITY PLAN</div><div style={{ color:"#fff", fontSize:16, fontWeight:700 }}>กรอกแผนดำเนินการ</div></div>
      </div>
      <div style={{ padding:16, display:"flex", flexDirection:"column", gap:14 }}>
        <Card style={{ padding:14, borderLeft:`4px solid ${T.gold}` }}>
          <div style={{ fontSize:11, color:T.gold, fontWeight:700, marginBottom:4 }}>งานที่รับ</div>
          <div style={{ fontSize:15, fontWeight:700, color:T.text }}>{report.title}</div>
          <div style={{ fontSize:12, color:T.textMid, marginTop:2 }}>📍 {report.area}</div>
        </Card>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#8b6914", marginBottom:12 }}>🔧 วิธีดำเนินการ *</div>
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {REPAIR_METHODS.map(m=><button key={m} onClick={()=>set("method",m)} style={{ padding:"13px 14px", borderRadius:T.radiusSm, border:`2px solid ${p.method===m?T.gold:T.border}`, background:p.method===m?T.goldLight:"#fff", color:p.method===m?"#7a5900":T.textMid, fontWeight:p.method===m?700:400, fontSize:14, cursor:"pointer", textAlign:"left", fontFamily:"Prompt, sans-serif" }}>{p.method===m?"✓ ":""}{m}</button>)}
          </div>
        </Card>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:"#8b6914", marginBottom:12 }}>💰 รายละเอียดงบประมาณ</div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            <Field label="ค่าใช้จ่ายประมาณการ (บาท) *"><input type="number" value={p.cost} onChange={e=>set("cost",e.target.value)} placeholder="0" style={inp} /></Field>
            <Field label="วันประมาณการแล้วเสร็จ *"><input type="date" value={p.estimatedDate} onChange={e=>set("estimatedDate",e.target.value)} style={inp} /></Field>
            <Field label="หมายเหตุ"><textarea value={p.note} onChange={e=>set("note",e.target.value)} rows={3} placeholder="เช่น ต้องสั่งอะไหล่..." style={{ ...inp, resize:"none" }} /></Field>
          </div>
        </Card>
      </div>
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:`1px solid ${T.border}`, padding:"12px 16px" }}>
        <Btn onClick={()=>valid&&!saving&&onSubmit(p)} variant="gold" disabled={!valid||saving} style={{ width:"100%", padding:15, fontSize:16 }}>{saving?"⏳ กำลังบันทึก...":"📤 ส่งขออนุมัติผู้บริหาร"}</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════ CLOSE FORM ═══════════════════ */
function CloseForm({ report, onSubmit, onCancel, saving }) {
  const [images, setImages] = useState([]);
  const addImg = e => { [...e.target.files].forEach(file=>{ const r=new FileReader(); r.onload=ev=>setImages(p=>[...p,{name:file.name,url:ev.target.result}]); r.readAsDataURL(file); }); };
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:90 }}>
      <div style={{ background:`linear-gradient(135deg,#0d4f2a,${T.green})`, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
        <button onClick={onCancel} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
        <div><div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, letterSpacing:1 }}>CLOSE JOB</div><div style={{ color:"#fff", fontSize:16, fontWeight:700 }}>ปิดงานซ่อม</div></div>
      </div>
      <div style={{ padding:16 }}>
        <Card style={{ padding:14, borderLeft:`4px solid ${T.green}`, marginBottom:16 }}>
          <div style={{ fontSize:11, color:T.green, fontWeight:700, marginBottom:4 }}>กำลังปิดงาน</div>
          <div style={{ fontSize:15, fontWeight:700, color:T.text }}>{report.title}</div>
        </Card>
        <Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.green, marginBottom:14 }}>📸 รูปภาพหลังซ่อมเสร็จ</div>
          <label style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10, padding:24, borderRadius:T.radiusSm, border:`2px dashed ${T.greenMid}`, cursor:"pointer", background:T.greenPale }}>
            <div style={{ fontSize:40 }}>📸</div>
            <div style={{ fontSize:14, fontWeight:700, color:T.green }}>ถ่ายรูปสภาพหลังซ่อม</div>
            <div style={{ fontSize:11, color:T.textLight }}>ต้องแนบอย่างน้อย 1 รูป</div>
            <input type="file" accept="image/*" multiple onChange={addImg} style={{ display:"none" }} />
          </label>
          {images.length>0 && <div style={{ display:"flex", gap:8, marginTop:12, flexWrap:"wrap" }}>{images.map((img,i)=><div key={i} style={{ position:"relative" }}><img src={img.url} alt="" style={{ width:90, height:90, objectFit:"cover", borderRadius:12, border:`2px solid ${T.greenMid}` }} /><button onClick={()=>setImages(p=>p.filter((_,j)=>j!==i))} style={{ position:"absolute", top:-6, right:-6, background:"#c0392b", color:"#fff", border:"none", borderRadius:"50%", width:20, height:20, fontSize:11, cursor:"pointer" }}>×</button></div>)}</div>}
        </Card>
      </div>
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:`1px solid ${T.border}`, padding:"12px 16px" }}>
        <Btn onClick={()=>images.length>0&&!saving&&onSubmit(images)} variant="success" disabled={images.length===0||saving} style={{ width:"100%", padding:15, fontSize:16 }}>{saving?"⏳ กำลังบันทึก...":"✓ ยืนยันปิดงาน"}</Btn>
      </div>
    </div>
  );
}

/* ═══════════════════ DETAIL ═══════════════════ */
function Detail({ report, currentUser, onBack, onAction, saving }) {
  const [rejectReason, setRejectReason] = useState(""); const [showReject, setShowReject] = useState(false);
  const role = currentUser.role;
  const rep = getUser(report.reportedBy);
  const statusCfg = role==="reporter" ? REPORTER_STATUS[report.status] : STATUS[report.status];
  const Section = ({ title, icon, children, accent }) => (
    <Card style={{ padding:16, marginBottom:12, borderLeft:accent?`4px solid ${accent}`:"none" }}>
      <div style={{ fontSize:12, fontWeight:700, color:accent||T.textMid, marginBottom:10 }}>{icon} {title}</div>
      {children}
    </Card>
  );
  const Row = ({label,value,vs={}}) => (
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"6px 0", borderBottom:`1px solid ${T.greenLight}` }}>
      <span style={{ fontSize:13, color:T.textMid }}>{label}</span>
      <span style={{ fontSize:13, fontWeight:700, color:T.text, ...vs }}>{value}</span>
    </div>
  );
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:110 }}>
      <div style={{ background:`linear-gradient(135deg,${T.green},${T.greenMid})`, padding:"14px 16px 20px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
          <button onClick={onBack} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
        </div>
        <Chip cfg={statusCfg} />
        <div style={{ color:"#fff", fontSize:18, fontWeight:800, marginTop:10, lineHeight:1.4 }}>{report.title}</div>
        <div style={{ color:"rgba(255,255,255,0.7)", fontSize:13, marginTop:4 }}>📍 {report.area} · 🗂 {report.category}</div>
        {report.foundDate && <div style={{ color:"rgba(255,255,255,0.55)", fontSize:11, marginTop:4 }}>พบปัญหาวันที่ {fmt(report.foundDate+"T00:00:00")}</div>}
      </div>
      <div style={{ padding:16 }}>
        <Section title="อาการที่พบ" icon="📋" accent={T.green}><div style={{ fontSize:14, color:T.text, lineHeight:1.8 }}>{report.description}</div></Section>
        {report.images?.length>0 && <Section title="รูปภาพที่แจ้ง" icon="📷"><div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>{report.images.map((img,i)=><img key={i} src={img.url} alt="" style={{ width:90, height:90, objectFit:"cover", borderRadius:12, border:`2px solid ${T.border}` }} />)}</div></Section>}
        <Section title="ผู้แจ้ง" icon="👤">
          <Row label="ชื่อ" value={report.reporterName || "-"} />
          <Row label="ตำแหน่ง" value={`${rep?.avatar||""} ${rep?.name||"ไม่ทราบ"}`} />
          <Row label="วันที่แจ้ง" value={fmtFull(report.reportedAt)} />
        </Section>
        {report.plan && (role==="facility"||role==="admin") && (
          <Section title="แผนดำเนินการ" icon="🔧" accent={T.gold}>
            <Row label="วิธีซ่อม" value={report.plan.method} />
            <Row label="ค่าใช้จ่าย" value={`฿${Number(report.plan.cost).toLocaleString()}`} vs={{ color:"#0d4f2a" }} />
            <Row label="วันประมาณการแล้วเสร็จ" value={fmt(report.plan.estimatedDate+"T00:00:00")} />
            {report.plan.note && <div style={{ fontSize:13, color:T.textMid, marginTop:8, paddingTop:8, borderTop:`1px solid ${T.border}` }}>📝 {report.plan.note}</div>}
          </Section>
        )}
        {report.plan && role==="reporter" && ["pending_approval","approved","in_progress"].includes(report.status) && (
          <Card style={{ padding:16, marginBottom:12, background:T.greenPale }}>
            <div style={{ fontSize:12, color:T.textMid, marginBottom:6 }}>📅 วันประมาณการแล้วเสร็จ</div>
            <div style={{ fontSize:20, fontWeight:800, color:T.green }}>{fmt(report.plan.estimatedDate+"T00:00:00")}</div>
          </Card>
        )}
        {report.adminNote && (role==="facility"||role==="admin") && <div style={{ background:"#d4eedd", border:"1px solid #6aba8a", borderRadius:T.radiusSm, padding:"12px 16px", marginBottom:12 }}><div style={{ fontSize:11, fontWeight:700, color:"#0d4f2a", marginBottom:4 }}>✅ หมายเหตุผู้บริหาร</div><div style={{ fontSize:13, color:"#155a2e" }}>{report.adminNote}</div></div>}
        {report.rejectedReason && <div style={{ background:"#fdeaea", border:"1px solid #f0a0a0", borderRadius:T.radiusSm, padding:"12px 16px", marginBottom:12 }}><div style={{ fontSize:11, fontWeight:700, color:"#8b1a1a", marginBottom:4 }}>✕ เหตุผลที่ไม่อนุมัติ</div><div style={{ fontSize:13, color:"#6b1d1d" }}>{report.rejectedReason}</div></div>}
        {role==="admin" && report.status !== "done" && (
          <div style={{ marginBottom:12 }}>
            <button onClick={()=>onAction("delete")}
              style={{ width:"100%", padding:"12px", borderRadius:T.radiusSm, border:"1.5px solid #f0a0a0", background:"#fff", color:"#c0392b", fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:"Prompt, sans-serif" }}>
              🗑️ ลบรายการนี้
            </button>
          </div>
        )}
        {report.closeImages?.length>0 && <Section title="รูปภาพหลังซ่อมเสร็จ" icon="📸" accent="#0d4f2a"><div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:8 }}>{report.closeImages.map((img,i)=><img key={i} src={img.url} alt="" style={{ width:90, height:90, objectFit:"cover", borderRadius:12, border:"2px solid #6aba8a" }} />)}</div>{report.facilityClosedAt&&<div style={{ fontSize:11, color:T.textLight }}>ปิดงานเมื่อ {fmtFull(report.facilityClosedAt)}</div>}</Section>}
      </div>
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#fff", borderTop:`1px solid ${T.border}`, padding:"12px 16px", display:"flex", flexDirection:"column", gap:8 }}>
        {role==="facility"&&report.status==="new"&&<Btn onClick={()=>onAction("accept")} variant="gold" style={{ width:"100%", padding:15 }}>📋 รับเรื่องและกรอกแผนดำเนินการ</Btn>}
        {role==="facility"&&report.status==="approved"&&<Btn onClick={()=>onAction("start")} variant="primary" disabled={saving} style={{ width:"100%", padding:15 }}>{saving?"⏳...":"🔨 เริ่มดำเนินการซ่อม"}</Btn>}
        {role==="facility"&&report.status==="in_progress"&&<Btn onClick={()=>onAction("close")} variant="success" style={{ width:"100%", padding:15 }}>📸 ถ่ายรูปและปิดงาน</Btn>}
        {role==="admin"&&report.status==="pending_approval"&&!showReject&&(
          <div style={{ display:"flex", gap:10 }}>
            <Btn onClick={()=>onAction("approve")} variant="success" disabled={saving} style={{ flex:1, padding:14 }}>{saving?"⏳...":"✓ อนุมัติ"}</Btn>
            <Btn onClick={()=>setShowReject(true)} variant="danger" style={{ flex:1, padding:14 }}>✕ ไม่อนุมัติ</Btn>
          </div>
        )}
        {role==="admin"&&report.status==="pending_approval"&&showReject&&(
          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            <input value={rejectReason} onChange={e=>setRejectReason(e.target.value)} placeholder="ระบุเหตุผลที่ไม่อนุมัติ..." style={inp} />
            <div style={{ display:"flex", gap:8 }}>
              <Btn onClick={()=>setShowReject(false)} variant="outline" style={{ flex:1, padding:12 }}>ยกเลิก</Btn>
              <Btn onClick={()=>rejectReason&&onAction("reject",rejectReason)} variant="danger" disabled={!rejectReason||saving} style={{ flex:2, padding:12 }}>{saving?"⏳...":"ยืนยันไม่อนุมัติ"}</Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════ LIST VIEW ═══════════════════ */
function ListView({ currentUser, reports, onSelect, onNew, loading }) {
  const [tab, setTab] = useState("all"); const [search, setSearch] = useState("");
  const role = currentUser.role;
  const tabs = role==="reporter" ? [["all","ทั้งหมด"],["new","รับเรื่อง"],["in_progress","ดำเนินการ"],["done","เสร็จ"],["rejected","ไม่อนุมัติ"]]
    : role==="facility" ? [["all","ทั้งหมด"],["new","ใหม่"],["pending_approval","รออนุมัติ"],["approved","อนุมัติแล้ว"],["in_progress","กำลังซ่อม"],["done","เสร็จ"]]
    : [["all","ทั้งหมด"],["pending_approval","รออนุมัติ"],["approved","อนุมัติ"],["in_progress","ดำเนินการ"],["done","เสร็จ"],["rejected","ไม่อนุมัติ"]];
  const base = role==="reporter" ? reports.filter(r=>r.reportedBy==currentUser.id) : reports;
  const filtered = base.filter(r=>{
    if(search&&!r.title.includes(search)&&!r.area.includes(search)) return false;
    if(tab==="all") return true;
    if(role==="reporter"&&tab==="in_progress") return ["pending_approval","approved","in_progress"].includes(r.status);
    return r.status===tab;
  });
  const count = k => { if(k==="all") return base.length; if(role==="reporter"&&k==="in_progress") return base.filter(r=>["pending_approval","approved","in_progress"].includes(r.status)).length; return base.filter(r=>r.status===k).length; };
  const alertCount = role==="admin" ? reports.filter(r=>r.status==="pending_approval").length : role==="facility" ? reports.filter(r=>r.status==="new").length : 0;
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:90 }}>
      <div style={{ background:"#fff", borderBottom:`1px solid ${T.border}`, padding:"10px 12px" }}>
        <div style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:2 }}>
          {tabs.map(([k,label])=>{ const n=count(k); const active=tab===k; return <button key={k} onClick={()=>setTab(k)} style={{ whiteSpace:"nowrap", padding:"7px 14px", borderRadius:20, border:`1.5px solid ${active?T.green:T.border}`, background:active?T.green:"#fff", color:active?"#fff":T.textMid, fontWeight:active?700:400, fontSize:12, cursor:"pointer", fontFamily:"Prompt, sans-serif", display:"flex", alignItems:"center", gap:5 }}>{label}{n>0&&<span style={{ background:active?"rgba(255,255,255,0.25)":T.greenLight, color:active?"#fff":T.green, borderRadius:10, padding:"0 6px", fontSize:10, fontWeight:700 }}>{n}</span>}</button>; })}
        </div>
      </div>
      <div style={{ padding:"10px 14px 6px" }}>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:T.textLight }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ค้นหาชื่อปัญหา หรือสถานที่..." style={{ ...inp, paddingLeft:34 }} />
        </div>
      </div>
      {alertCount>0&&<div style={{ margin:"4px 14px 0", background:T.goldLight, border:`1px solid ${T.goldBorder}`, borderRadius:T.radiusSm, padding:"10px 14px", display:"flex", alignItems:"center", gap:8 }}><span style={{ fontSize:16 }}>⚠️</span><span style={{ fontSize:13, color:"#7a5900", fontWeight:600 }}>มี {alertCount} รายการรอการ{role==="admin"?"อนุมัติ":"ดำเนินการ"}</span></div>}
      <div style={{ padding:"10px 14px" }}>
        {loading ? <Spinner text="กำลังโหลดข้อมูล..." /> : filtered.length===0 ? (
          <div style={{ textAlign:"center", padding:"60px 20px" }}><div style={{ fontSize:52, marginBottom:12 }}>📭</div><div style={{ fontSize:15, color:T.textLight }}>ไม่มีรายการในหมวดนี้</div></div>
        ) : filtered.sort((a,b)=>new Date(b.reportedAt)-new Date(a.reportedAt)).map(r=>{
          const rep=getUser(r.reportedBy); const cfg=role==="reporter"?REPORTER_STATUS[r.status]:STATUS[r.status]; const isNew=r.status==="new"&&role==="facility";
          return (
            <div key={r.id} onClick={()=>onSelect(r.id)} style={{ background:"#fff", borderRadius:T.radius, padding:"14px 16px", marginBottom:10, border:`1.5px solid ${isNew?T.goldBorder:T.border}`, cursor:"pointer", boxShadow:T.shadow }}>
              {isNew&&<div style={{ height:3, background:`linear-gradient(90deg,${T.gold},#e8c45a)`, borderRadius:2, marginBottom:10, marginLeft:-16, marginRight:-16, marginTop:-14, borderTopLeftRadius:T.radius, borderTopRightRadius:T.radius }} />}
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:8 }}><Chip cfg={cfg} /><span style={{ fontSize:11, color:T.textLight }}>{fmt(r.reportedAt)}</span></div>
              <div style={{ fontSize:15, fontWeight:700, color:T.text, marginBottom:4 }}>{r.title}</div>
              <div style={{ fontSize:12, color:T.textMid, marginBottom:10 }}>📍 {r.area} · 🗂 {r.category}</div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", paddingTop:8, borderTop:`1px solid ${T.greenLight}` }}>
                <span style={{ fontSize:12, color:T.textLight }}>{rep?.avatar} {rep?.name}{r.reporterName ? ` · ${r.reporterName}` : ""}</span>
                <div style={{ display:"flex", gap:10, alignItems:"center" }}>
                  {r.plan&&(role==="facility"||role==="admin")&&<span style={{ fontSize:12, fontWeight:700, color:"#0d4f2a" }}>฿{Number(r.plan.cost).toLocaleString()}</span>}
                  {r.plan&&role==="reporter"&&["pending_approval","approved","in_progress"].includes(r.status)&&<span style={{ fontSize:11, color:T.green, fontWeight:600 }}>📅 {fmt(r.plan.estimatedDate+"T00:00:00")}</span>}
                  <span style={{ color:T.textLight, fontSize:14 }}>›</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {role==="reporter"&&<button onClick={onNew} style={{ position:"fixed", bottom:24, right:20, width:60, height:60, borderRadius:"50%", border:"none", background:`linear-gradient(135deg,${T.green},${T.greenMid})`, color:"#fff", fontSize:28, cursor:"pointer", boxShadow:`0 6px 24px rgba(27,94,59,0.4)`, zIndex:10, display:"flex", alignItems:"center", justifyContent:"center" }}>+</button>}
    </div>
  );
}

/* ═══════════════════ DASHBOARD ═══════════════════ */
function Dashboard({ reports, onBack, onClearAll }) {
  const total = reports.length;
  const budget = reports.filter(r=>r.plan&&["approved","in_progress","done"].includes(r.status)).reduce((s,r)=>s+Number(r.plan?.cost||0),0);
  const stats = [
    { label:"รายการทั้งหมด", val:total, icon:"📋", c:T.green },
    { label:"รออนุมัติ", val:reports.filter(r=>r.status==="pending_approval").length, icon:"⏳", c:"#8b6914" },
    { label:"กำลังดำเนินการ", val:reports.filter(r=>r.status==="in_progress").length, icon:"🔨", c:"#1a3f6b" },
    { label:"เสร็จสิ้น", val:reports.filter(r=>r.status==="done").length, icon:"✓", c:"#0d4f2a" },
  ];
  const byArea = AREAS.map(a=>({a,n:reports.filter(r=>r.area===a).length})).filter(x=>x.n>0).sort((a,b)=>b.n-a.n).slice(0,7);
  return (
    <div style={{ fontFamily:"Prompt, sans-serif", background:T.cream, minHeight:"100vh", paddingBottom:40 }}>
      <div style={{ background:`linear-gradient(135deg,${T.green},${T.greenMid})`, padding:"14px 16px 20px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:14 }}>
          <button onClick={onBack} style={{ background:"rgba(255,255,255,0.15)", border:"none", borderRadius:10, width:36, height:36, color:"#fff", fontSize:18, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>←</button>
          <div><div style={{ color:"rgba(255,255,255,0.6)", fontSize:10, letterSpacing:1 }}>OVERVIEW</div><div style={{ color:"#fff", fontSize:16, fontWeight:700 }}>ภาพรวมการซ่อมบำรุง</div></div>
        </div>
      </div>
      <div style={{ padding:16 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:14 }}>
          {stats.map(s=><Card key={s.label} style={{ padding:"16px 14px" }}><div style={{ fontSize:22, marginBottom:6 }}>{s.icon}</div><div style={{ fontSize:32, fontWeight:900, color:s.c }}>{s.val}</div><div style={{ fontSize:12, color:T.textMid }}>{s.label}</div></Card>)}
        </div>
        <Card style={{ padding:16, marginBottom:14 }}>
          <div style={{ fontSize:12, color:T.textMid, marginBottom:4 }}>💰 งบประมาณที่อนุมัติแล้ว (รวม)</div>
          <div style={{ fontSize:34, fontWeight:900, color:"#0d4f2a" }}>฿{budget.toLocaleString()}</div>
        </Card>
        {byArea.length>0&&<Card style={{ padding:16 }}>
          <div style={{ fontSize:13, fontWeight:700, color:T.text, marginBottom:14 }}>📍 ปัญหาแยกตามสถานที่</div>
          {byArea.map(x=><div key={x.a} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}><div style={{ flex:2, fontSize:12, color:T.textMid }}>{x.a}</div><div style={{ flex:3, height:8, background:T.greenLight, borderRadius:4, overflow:"hidden" }}><div style={{ height:"100%", width:`${(x.n/total)*100}%`, background:`linear-gradient(90deg,${T.green},${T.greenMid})`, borderRadius:4 }} /></div><div style={{ fontSize:13, fontWeight:800, color:T.green, width:18, textAlign:"right" }}>{x.n}</div></div>)}
        </Card>}
        <div style={{ marginTop:20, padding:"0 0 8px" }}>
          <button onClick={()=>{
            if(window.confirm("ต้องการล้างข้อมูลทั้งหมดหรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้")) {
              onClearAll();
            }
          }} style={{ width:"100%", padding:"13px", borderRadius:T.radiusSm, border:"1.5px solid #f0a0a0", background:"#fff", color:"#c0392b", fontWeight:700, fontSize:14, cursor:"pointer", fontFamily:"Prompt, sans-serif" }}>
            🗑️ ล้างข้อมูลทั้งหมด
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════ ROOT APP ═══════════════════ */
export default function App() {
  const [cu, setCu] = useState(null);
  const [reports, setReports] = useState([]);
  const [view, setView] = useState("list");
  const [selId, setSelId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ msg:"", type:"success" });

  const showToast = (msg, type="success") => { setToast({ msg, type }); setTimeout(()=>setToast({ msg:"", type:"success" }),3000); };

  const loadReports = useCallback(async () => {
    setLoading(true);
    const data = await loadReportsFromStorage();
    setReports(data);
    setLoading(false);
  }, []);

  useEffect(() => { if(cu) loadReports(); }, [cu, loadReports]);

  if(!cu) return <Login onLogin={u=>{ setCu(u); setView("list"); }} />;

  const upd = async (id, patch) => {
    const updated = reports.map(r => String(r.id)===String(id) ? { ...r, ...patch } : r);
    setSaving(true);
    await saveReportsToStorage(updated);
    setReports(updated);
    setSaving(false);
    showToast("บันทึกเรียบร้อย ✓");
  };

  const sel = reports.find(r=>String(r.id)===String(selId));
  const badge = cu.role==="admin" ? reports.filter(r=>r.status==="pending_approval").length : cu.role==="facility" ? reports.filter(r=>r.status==="new").length : 0;

  if(view==="form") return <ReportForm currentUser={cu} saving={saving} onCancel={()=>setView("list")} onSubmit={async f=>{
    const report = { ...f, id:Date.now(), status:"new", reportedBy:cu.id, reportedAt:new Date().toISOString(), plan:null, adminNote:"", rejectedReason:"", facilityClosedAt:null, closeImages:[] };
    setSaving(true);
    const updated = [report, ...reports];
    await saveReportsToStorage(updated);
    setReports(updated);
    setSaving(false);
    setView("list");
    showToast("ส่งแจ้งซ่อมเรียบร้อย ✓");
  }} />;

  if(view==="planform"&&sel) return <PlanForm report={sel} saving={saving} onCancel={()=>setView("detail")} onSubmit={async plan=>{ await upd(selId,{ status:"pending_approval", plan }); setView("detail"); }} />;
  if(view==="closeform"&&sel) return <CloseForm report={sel} saving={saving} onCancel={()=>setView("detail")} onSubmit={async imgs=>{ await upd(selId,{ status:"done", closeImages:imgs, facilityClosedAt:new Date().toISOString() }); setView("detail"); }} />;

  if(view==="dashboard") return <><Header u={cu} onLogout={()=>setCu(null)} badge={badge} onDash={()=>setView("list")} onRefresh={loadReports} /><Dashboard reports={reports} onBack={()=>setView("list")} onClearAll={async()=>{ await saveReportsToStorage([]); setReports([]); setView("list"); showToast("ล้างข้อมูลทั้งหมดเรียบร้อย"); }} /></>;

  if(view==="detail"&&sel) return <>
    <Toast msg={toast.msg} type={toast.type} />
    <Header u={cu} onLogout={()=>setCu(null)} badge={badge} onDash={()=>setView("dashboard")} onRefresh={loadReports} />
    <Detail report={sel} currentUser={cu} saving={saving} onBack={()=>setView("list")} onAction={async(action,payload)=>{
      if(action==="accept"){ setView("planform"); return; }
      if(action==="close"){ setView("closeform"); return; }
      if(action==="approve") await upd(selId,{ status:"approved", adminNote:"อนุมัติแล้ว" });
      if(action==="reject") await upd(selId,{ status:"rejected", rejectedReason:payload });
      if(action==="start") await upd(selId,{ status:"in_progress" });
      if(action==="delete") {
        const updated = reports.filter(r=>String(r.id)!==String(selId));
        await saveReportsToStorage(updated);
        setReports(updated);
        setView("list");
        showToast("ลบรายการเรียบร้อย");
      }
    }} />
  </>;

  return <>
    <Toast msg={toast.msg} type={toast.type} />
    <Header u={cu} onLogout={()=>setCu(null)} badge={badge} onDash={()=>setView("dashboard")} onRefresh={loadReports} />
    {cu.role==="admin"&&<div style={{ background:"#fff", padding:"10px 14px", borderBottom:`1px solid ${T.border}`, fontFamily:"Prompt, sans-serif" }}><button onClick={()=>setView("dashboard")} style={{ padding:"8px 16px", borderRadius:20, border:`1.5px solid ${T.border}`, background:T.greenPale, color:T.green, fontWeight:700, fontSize:12, cursor:"pointer", fontFamily:"Prompt, sans-serif" }}>📊 ดูภาพรวม</button></div>}
    <ListView currentUser={cu} reports={reports} loading={loading} onSelect={id=>{ setSelId(id); setView("detail"); }} onNew={()=>setView("form")} />
  </>;
}
