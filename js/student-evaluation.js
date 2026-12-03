import { db } from "./firebase-config.js";
import { collection,getDocs,doc,setDoc,updateDoc,query,where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const $=id=>document.getElementById(id), former=["Left","Inactive","Dropped","Graduated"];
const classNames={"06":"Class 6","07":"Class 7","08":"Class 8","09":"Class 9","10":"Class 10","HSC1":"HSC 1st Year","HSC2":"HSC 2nd Year"};
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const num=v=>Number.isFinite(Number(v))?Number(v):0;
const clamp=(v,min,max)=>Math.min(max,Math.max(min,num(v)));
const fmt=v=>Number(v||0).toFixed(2).replace(/\.00$/,"");
let periods=[],students=[],results=[],exams=[],attendance=[],evaluations=[],activePeriod=null,selectedEval=null,modalInstance=null;
function adminUnlocked(){return sessionStorage.getItem("milestoneAdminSegmentUnlocked")==="yes";}
function gate(){const ok=adminUnlocked();$("gateNotice").classList.toggle("hidden",ok);$("createPeriod").disabled=!ok;$("calculateBtn").disabled=!ok||!activePeriod;$("publishBtn").disabled=!ok||!activePeriod||activePeriod?.status==="published";if(!ok){$("calcMessage").textContent="Unlock the Admin Segment in this browser to manage evaluations.";}}
function activeStudent(s){return !former.includes(String(s.status||"Active").trim());}
function getSubjects(s){return [...new Set((Array.isArray(s.subjects)?s.subjects:[]).map(x=>String(x||"").trim()).filter(Boolean))];}
function dateInRange(value,start,end){const d=String(value||"").slice(0,10);return d&&d>=start&&d<=end;}
function periodLabel(p){return p.name+" ("+p.startDate.split("-").reverse().join("/")+" – "+p.endDate.split("-").reverse().join("/")+")";}
async function loadBase(){const [p,s,r,e,a]=await Promise.all([getDocs(collection(db,"evaluationPeriods")),getDocs(collection(db,"students")),getDocs(collection(db,"results")),getDocs(collection(db,"exams")),getDocs(collection(db,"attendance"))]);periods=p.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>String(b.startDate).localeCompare(String(a.startDate)));students=s.docs.map(d=>({firebaseId:d.id,...d.data()}));results=r.docs.map(d=>({id:d.id,...d.data()}));exams=e.docs.map(d=>({id:d.id,...d.data()}));attendance=a.docs.map(d=>({id:d.id,...d.data()}));renderPeriods();}
function renderPeriods(){const sel=$("periodSelect"),old=sel.value;sel.innerHTML='<option value="">Select an evaluation period</option>'+periods.map(p=>'<option value="'+esc(p.id)+'">'+esc(periodLabel(p))+'</option>').join("");if(periods.some(p=>p.id===old))sel.value=old;else if(activePeriod&&periods.some(p=>p.id===activePeriod.id))sel.value=activePeriod.id;selectPeriod(sel.value);}
function selectPeriod(id){activePeriod=periods.find(p=>p.id===id)||null;const published=activePeriod?.status==="published";$("periodStatus").textContent=activePeriod?(published?"Published":"Draft"):"No period selected";$("periodStatus").className="badge "+(published?"text-bg-success":activePeriod?"text-bg-warning":"text-bg-secondary");$("calculateBtn").disabled=!activePeriod||!adminUnlocked();$("publishBtn").disabled=!activePeriod||!adminUnlocked()||published;$("calcMessage").textContent=activePeriod?periodLabel(activePeriod):"Select or create an evaluation period to begin.";if(activePeriod)loadEvaluations();else{evaluations=[];renderEvaluations();renderRankings();}}
async function loadEvaluations(){const snap=await getDocs(query(collection(db,"studentEvaluations"),where("periodId","==",activePeriod.id)));evaluations=snap.docs.map(d=>({id:d.id,...d.data()}));renderEvaluations();renderRankings();}
async function createPeriod(){if(!adminUnlocked())return;const name=$("periodName").value.trim(),startDate=$("periodStart").value,endDate=$("periodEnd").value;if(!name||!startDate||!endDate){alert("Enter a period name, start date and end date.");return;}if(endDate<startDate){alert("End date cannot be earlier than start date.");return;}const ref=doc(collection(db,"evaluationPeriods"));const p={name,startDate,endDate,weights:{academic:30,attendance:30,teacher:30,development:10},status:"draft",createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()};await setDoc(ref,p);$("periodName").value="";await loadBase();$("periodSelect").value=ref.id;selectPeriod(ref.id);}
function calcAcademic(student){
 const relevantExams=exams.filter(ex=>{
  const exClass=ex.studentClass||"";
  const exGroup=ex.group||"";
  const examDate=ex.startDate||ex.examDate||"";
  return exClass===student.studentClass&&exGroup===(student.group||"")&&dateInRange(examDate,activePeriod.startDate,activePeriod.endDate);
 });
 const examById=new Map(exams.map(e=>[e.id,e]));
 const studentResults=results.filter(r=>r.studentId===student.studentId&&(r.studentClass||"")===student.studentClass&&(r.group||"")===(student.group||""));
 const percentages=[];
 for(const ex of relevantExams){
  const exRows=studentResults.filter(r=>r.examId===ex.id);
  const configured=(Array.isArray(ex.subjects)?ex.subjects:[]).map(x=>typeof x==="string"?x:(x.subject||x.name||x.subjectName||"")).map(x=>String(x).trim()).filter(Boolean);
  const enrolled=getSubjects(student);
  const expected=configured.length?configured.filter(name=>!enrolled.length||enrolled.some(s=>s.toLowerCase()===name.toLowerCase())):[...new Set(exRows.map(r=>String(r.subject||"").trim()).filter(Boolean))];
  if(!expected.length)continue;
  const found=new Map(exRows.map(r=>[String(r.subject||"").trim().toLowerCase(),r]));
  if(expected.some(name=>!found.has(name.toLowerCase())))return {complete:false,percent:null,score:null,examCount:percentages.length,reason:"Missing subject result in "+(ex.examName||"an exam")};
  let obtained=0,full=0;
  expected.forEach(name=>{const row=found.get(name.toLowerCase());obtained+=num(row.obtainedMarks);full+=num(row.fullMarks);});
  if(full>0)percentages.push(obtained/full*100);
 }
 // Older results without a matching exam definition are used only when no scheduled exam definitions exist for this class and period.
 if(!relevantExams.length){
  const legacy=new Map();
  studentResults.forEach(r=>{const ex=examById.get(r.examId);const date=ex?.startDate||ex?.examDate||String(r.createdAt||"").slice(0,10);if(!dateInRange(date,activePeriod.startDate,activePeriod.endDate))return;const key=r.examId||r.examName||"legacy";if(!legacy.has(key))legacy.set(key,{obtained:0,full:0});const x=legacy.get(key);x.obtained+=num(r.obtainedMarks);x.full+=num(r.fullMarks);});
  [...legacy.values()].filter(x=>x.full>0).forEach(x=>percentages.push(x.obtained/x.full*100));
 }
 if(!percentages.length)return {complete:false,percent:null,score:null,examCount:0,reason:"No complete exam results found"};
 const percent=percentages.reduce((a,b)=>a+b,0)/percentages.length;
 return {complete:true,percent,score:percent*.3,examCount:percentages.length};
}
