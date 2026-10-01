const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");

const app = express();
const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const DATA = path.join(ROOT, "data");
const UPLOADS = path.join(DATA, "uploads");
const DBFILE = path.join(DATA, "civic-data.json");
fs.mkdirSync(UPLOADS, { recursive: true });

function defaultDb(){
  return { complaints: [], admins: [{ username: process.env.ADMIN_USER || "admin", password: process.env.ADMIN_PASSWORD || "admin123" }] };
}
function loadDb(){
  try {
    if(!fs.existsSync(DBFILE)) {
      const d=defaultDb(); fs.writeFileSync(DBFILE, JSON.stringify(d,null,2)); return d;
    }
    const d=JSON.parse(fs.readFileSync(DBFILE,"utf8"));
    if(!Array.isArray(d.complaints)) d.complaints=[];
    if(!Array.isArray(d.admins) || !d.admins.length) d.admins=defaultDb().admins;
    return d;
  } catch(e) {
    console.error("Database read error:",e.message);
    return defaultDb();
  }
}
function saveDb(d){
  const tmp=DBFILE+".tmp";
  fs.writeFileSync(tmp, JSON.stringify(d,null,2));
  fs.renameSync(tmp, DBFILE);
}
loadDb();

const estimates = {
  "Street Light": "2–3 working days",
  "Water Supply": "Depends on issue",
  "Road / Pothole": "3–7 working days",
  "Garbage / Waste": "24–48 hours",
  "Drainage / Waterlogging": "Depends on severity",
  "Parking / Traffic": "3–7 working days",
  "Healthcare": "Depends on issue",
  "Education / Community Space": "Depends on issue",
  "Public Toilet": "2–5 working days",
  "Other Problem": "To be assessed"
};

const upload = multer({
  storage: multer.diskStorage({
    destination: (_, __, cb) => cb(null, UPLOADS),
    filename: (_, file, cb) => cb(null, Date.now()+"-"+crypto.randomBytes(6).toString("hex")+path.extname(file.originalname).toLowerCase())
  }),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = /^(image\/(jpeg|png|webp|heic|heif)|audio\/(webm|wav|mp4|mpeg))$/.test(file.mimetype);
    cb(ok ? null : new Error("Unsupported file type"), ok);
  }
});

app.use(express.json({limit:"1mb"}));
app.use("/uploads", express.static(UPLOADS));
app.use("/citizen", express.static(path.join(ROOT,"citizen")));
app.use("/admin", express.static(path.join(ROOT,"admin")));
app.get("/",(_,res)=>res.redirect("/citizen/"));

function id(){ return "CC-"+crypto.randomBytes(3).toString("hex").toUpperCase(); }
function auth(req,res,next){
  if((req.headers.authorization||"")!=="Bearer demo-admin-session") return res.status(401).json({error:"Unauthorized"});
  next();
}
app.get("/api/config",(_,res)=>res.json({area:"Cheeta Camp–Trombay",emergency:"112",estimates}));

app.post("/api/complaints", upload.fields([{name:"photo",maxCount:1},{name:"audio",maxCount:1}]), (req,res)=>{
  try{
    const category=req.body.category||"Other Problem", now=new Date().toISOString();
    const complaint={
      id:id(), category, description:req.body.description||"",
      photo_path:req.files?.photo?.[0]?"/uploads/"+req.files.photo[0].filename:null,
      audio_path:req.files?.audio?.[0]?"/uploads/"+req.files.audio[0].filename:null,
      latitude:req.body.latitude?Number(req.body.latitude):null,
      longitude:req.body.longitude?Number(req.body.longitude):null,
      address:req.body.address||"", reporter_phone:req.body.phone||"", status:"Pending",
      expected_days:estimates[category]||"To be assessed", created_at:now, updated_at:now
    };
    const db=loadDb(); db.complaints.push(complaint); saveDb(db);
    res.json({ok:true,complaint});
  }catch(e){ res.status(400).json({error:e.message}); }
});

app.get("/api/complaints/:id",(req,res)=>{
  const c=loadDb().complaints.find(x=>x.id===req.params.id.toUpperCase());
  if(!c) return res.status(404).json({error:"Complaint not found"});
  res.json(c);
});

app.post("/api/admin/login",(req,res)=>{
  const {username,password}=req.body||{};
  const a=loadDb().admins.find(x=>x.username===username && x.password===password);
  if(!a) return res.status(401).json({error:"Invalid username or password"});
  res.json({ok:true,token:"demo-admin-session"});
});
app.get("/api/admin/complaints",auth,(req,res)=>{
  res.json(loadDb().complaints.sort((a,b)=>b.created_at.localeCompare(a.created_at)));
});
app.patch("/api/admin/complaints/:id",auth,(req,res)=>{
  const allowed=["Pending","In Progress","Resolved"];
  if(!allowed.includes(req.body.status)) return res.status(400).json({error:"Invalid status"});
  const db=loadDb(), c=db.complaints.find(x=>x.id===req.params.id);
  if(!c) return res.status(404).json({error:"Complaint not found"});
  c.status=req.body.status; c.updated_at=new Date().toISOString(); saveDb(db); res.json({ok:true});
});
app.get("/api/admin/summary",auth,(req,res)=>{
  const out={total:0,Pending:0,"In Progress":0,Resolved:0};
  for(const c of loadDb().complaints){ out.total++; if(Object.prototype.hasOwnProperty.call(out,c.status)) out[c.status]++; }
  res.json(out);
});
app.use((err,req,res,next)=>res.status(400).json({error:err.message||"Request failed"}));
app.listen(PORT,()=>console.log(`Apna Cheeta Camp portal: http://localhost:${PORT}`));
