import { db } from "./firebase-config.js";
import { collection, getDocs, doc, setDoc, query, where } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const formerStatuses = ["Left", "Inactive", "Dropped", "Graduated"];
const classNames = {"06":"Class 6","07":"Class 7","08":"Class 8","09":"Class 9","10":"Class 10","HSC1":"HSC 1st Year","HSC2":"HSC 2nd Year"};
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n = value => Number.isFinite(Number(value)) ? Number(value) : 0;
const clamp = (value,min,max) => Math.min(max,Math.max(min,n(value)));
const fmt = value => Number(value || 0).toFixed(2).replace(/\.00$/,"");
let students=[], results=[], exams=[], attendance=[], teacherReports=[], evaluations=[], periods=[], activePeriod=null, selectedEval=null, modal=null;

function adminUnlocked(){ return sessionStorage.getItem("milestoneAdminSegmentUnlocked")==="yes"; }
function isActive(student){ return !formerStatuses.includes(String(student.status || "Active").trim()); }
function subjectsOf(student){ return [...new Set((Array.isArray(student.subjects)?student.subjects:[]).map(x=>String(x||"").trim()).filter(Boolean))]; }
function inPeriod(value,period){ const date=String(value||"").slice(0,10); return !!date && date>=period.startDate && date<=period.endDate; }
function monthParts(date=new Date()){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit"}).formatToParts(date);
 const year=parts.find(x=>x.type==="year").value, month=parts.find(x=>x.type==="month").value;
 return {key:year+"-"+month,start:year+"-"+month+"-01",end:year+"-"+month+"-"+String(new Date(Number(year),Number(month),0).getDate()).padStart(2,"0"),label:new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",month:"long",year:"numeric"}).format(date)};
}
function setGate(){
 const allowed=adminUnlocked();
 $("gateNotice").classList.toggle("hidden",allowed);
 $("calculateBtn").disabled=!allowed;
 if(!allowed) $("calcMessage").textContent="Unlock the Admin Segment in this browser to enter or edit teacher scores.";
}
async function loadSourceData(){
 const [studentSnap,resultSnap,examSnap,attendanceSnap,periodSnap,teacherSnap]=await Promise.all([
  getDocs(collection(db,"students")),getDocs(collection(db,"results")),getDocs(collection(db,"exams")),getDocs(collection(db,"attendance")),getDocs(collection(db,"evaluationPeriods")),getDocs(collection(db,"teacherEvaluationReports"))
 ]);
 students=studentSnap.docs.map(d=>({firebaseId:d.id,...d.data()}));
 results=resultSnap.docs.map(d=>({id:d.id,...d.data()}));
 exams=examSnap.docs.map(d=>({id:d.id,...d.data()}));
 attendance=attendanceSnap.docs.map(d=>({id:d.id,...d.data()}));
 periods=periodSnap.docs.map(d=>({id:d.id,...d.data()}));
 teacherReports=teacherSnap.docs.map(d=>({id:d.id,...d.data()}));
}
async function ensureCurrentMonth(){
 const month=monthParts();
 let period=periods.find(p=>p.id===month.key);
 if(!period){
  const data={name:month.label,startDate:month.start,endDate:month.end,weights:{academic:30,attendance:30,teacher:30,development:10},createdAt:new Date().toISOString(),automatic:true};
  await setDoc(doc(db,"evaluationPeriods",month.key),data);
  period={id:month.key,...data}; periods.push(period);
 }
 activePeriod=period;
 const select=$("periodSelect");
 periods.sort((a,b)=>String(b.id).localeCompare(String(a.id)));
 select.innerHTML=periods.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name||p.id)+'</option>').join("");
 select.value=activePeriod.id;
 $("periodStatus").textContent="Automatically saved";
 $("periodStatus").className="badge text-bg-success";
}
function calcAcademic(student){
 const studentResults=results.filter(r=>String(r.studentId||"")===String(student.studentId||""));
 const relevant=exams.filter(ex=>ex.studentClass===student.studentClass&&(ex.group||"")===(student.group||"")&&inPeriod(ex.startDate||ex.examDate,activePeriod));
 const percentages=[];
 for(const exam of relevant){
  const rows=studentResults.filter(r=>r.examId===exam.id);
  const examSubjects=(Array.isArray(exam.subjects)?exam.subjects:[]).map(x=>typeof x==="string"?x:(x.subject||x.name||x.subjectName||"")).map(x=>String(x).trim()).filter(Boolean);
  const enrolled=subjectsOf(student);
  const expected=examSubjects.filter(s=>!enrolled.length||enrolled.some(x=>x.toLowerCase()===s.toLowerCase()));
  if(!expected.length)continue;
  const bySubject=new Map(rows.map(r=>[String(r.subject||"").trim().toLowerCase(),r]));
  if(expected.some(s=>!bySubject.has(s.toLowerCase()))) return {complete:false,percent:null,score:null,examCount:percentages.length,reason:"Missing marks for "+(exam.examName||"an exam")};
  let got=0,full=0;
  expected.forEach(s=>{const r=bySubject.get(s.toLowerCase());got+=n(r.obtainedMarks);full+=n(r.fullMarks);});
  if(full>0) percentages.push(got/full*100);
 }
 if(!relevant.length){
  const legacy=new Map();
  studentResults.forEach(r=>{
   const exam=exams.find(x=>x.id===r.examId);
   const date=exam?.startDate||exam?.examDate||String(r.examDate||r.createdAt||"").slice(0,10);
   if(!inPeriod(date,activePeriod))return;
   const key=r.examId||r.examName||"legacy";
   if(!legacy.has(key))legacy.set(key,{got:0,full:0});
   const item=legacy.get(key);item.got+=n(r.obtainedMarks);item.full+=n(r.fullMarks);
  });
  [...legacy.values()].filter(x=>x.full>0).forEach(x=>percentages.push(x.got/x.full*100));
 }
 if(!percentages.length)return {complete:false,percent:null,score:null,examCount:0,reason:"No exam results in this month"};
 const percent=percentages.reduce((a,b)=>a+b,0)/percentages.length;
 return {complete:true,percent,score:percent*.30,examCount:percentages.length};
}
function calcAttendance(student){
 const rows=attendance.filter(a=>String(a.studentId||"")===String(student.studentId||"")&&inPeriod(a.attendanceDate,activePeriod));
 if(!rows.length)return {complete:false,percent:null,score:null,sessions:0,present:0};
 const present=rows.filter(a=>String(a.status||"").toLowerCase()==="present").length;
 const percent=present/rows.length*100;
 return {complete:true,percent,score:percent*.30,sessions:rows.length,present};
}
function makeEvaluation(student,old={}){
 const academic=calcAcademic(student),att=calcAttendance(student);
 const assigned=subjectsOf(student);
 const reports=teacherReports.filter(r=>r.periodId===activePeriod.id&&r.studentFirebaseId===student.firebaseId);
 const subjectFinals=[];
 const teacherBreakdown={};
 const required=assigned.length?assigned:["General"];
 for(const subject of required){
  const subjectReports=reports.filter(r=>String(r.subject||"").toLowerCase()===String(subject).toLowerCase());
  const monthly=subjectReports.filter(r=>r.reportType==="monthly").sort((a,b)=>String(b.updatedAt||"").localeCompare(String(a.updatedAt||"")))[0];
  const daily=subjectReports.filter(r=>r.reportType==="daily"&&Number.isFinite(Number(r.totalScore)));
  if(!monthly)continue;
  const monthlyScore=clamp(monthly.totalScore,0,100);
  const dailyAverage=daily.length?daily.reduce((sum,r)=>sum+clamp(r.totalScore,0,100),0)/daily.length:null;
  const finalScore=dailyAverage===null?monthlyScore:monthlyScore*.70+dailyAverage*.30;
  subjectFinals.push(finalScore);
  teacherBreakdown[subject]={monthly:monthlyScore,dailyAverage,dailyCount:daily.length,finalScore};
 }
 const teacherPercent=subjectFinals.length===required.length?subjectFinals.reduce((a,b)=>a+b,0)/required.length:null;
 const teacherScore=teacherPercent===null?null:teacherPercent*.30;
 const teacherScores=Object.fromEntries(Object.entries(teacherBreakdown).map(([subject,data])=>[subject,data.finalScore]));
 const developmentScore=clamp(old.developmentScore??0,0,10);
 const total=academic.complete&&att.complete&&teacherScore!==null?academic.score+att.score+teacherScore+developmentScore:null;
 return {...old,id:old.id||activePeriod.id+"_"+student.firebaseId,periodId:activePeriod.id,studentFirebaseId:student.firebaseId,studentId:student.studentId||"",studentName:student.studentName||"",studentClass:student.studentClass||"",group:student.group||"",subjects:assigned,academic,attendance:att,teacherScores,teacherBreakdown,teacherPercent,teacherScore,developmentScore,developmentNote:old.developmentNote||"",totalScore:total,complete:total!==null,updatedAt:new Date().toISOString()};
}
async function loadEvaluations(){
 const snap=await getDocs(query(collection(db,"studentEvaluations"),where("periodId","==",activePeriod.id)));
 const oldByFirebase=new Map(snap.docs.map(d=>[d.data().studentFirebaseId||"",{id:d.id,...d.data()}]));
 evaluations=students.filter(isActive).map(s=>makeEvaluation(s,oldByFirebase.get(s.firebaseId)||{}));
 await saveAllEvaluations();
 renderAll();
}
async function saveAllEvaluations(){
 for(const e of evaluations){
  const id=activePeriod.id+"_"+e.studentFirebaseId;
  e.id=id;
  await setDoc(doc(db,"studentEvaluations",id),e);
 }
}
function renderAll(){renderEvaluationTable();renderRankings();}
function renderEvaluationTable(){
 const body=$("evaluationRows");
 const list=filteredEvaluations();
 if(!list.length){body.innerHTML='<tr><td colspan="8" class="text-center text-secondary py-4">No active students found.</td></tr>';return;}
 body.innerHTML=list.map(e=>{
  const idx=evaluations.indexOf(e);
  return '<tr><td><strong>'+esc(e.studentName)+'</strong><div class="small text-secondary">'+esc(e.studentId)+' · '+esc(classNames[e.studentClass]||e.studentClass)+'</div></td><td>'+(e.academic.complete?fmt(e.academic.score):'<span class="text-warning">Pending</span>')+'</td><td>'+(e.attendance.complete?fmt(e.attendance.score):'<span class="text-warning">Pending</span>')+'</td><td>'+(e.teacherScore===null?'<span class="text-warning">Not entered</span>':fmt(e.teacherScore))+'</td><td>'+fmt(e.developmentScore)+'</td><td class="score-pill">'+(e.totalScore===null?"—":fmt(e.totalScore))+'</td><td><span class="badge '+(e.complete?'text-bg-success':'text-bg-warning')+'">'+(e.complete?'Complete':'Incomplete')+'</span></td><td><button class="btn btn-sm btn-outline-primary edit-score" data-index="'+idx+'" '+(!adminUnlocked()?'disabled':'')+'>Enter / Edit</button></td></tr>';
 }).join("");
 const complete=evaluations.filter(e=>e.complete).length;
 $("reviewSummary").textContent=complete+" of "+evaluations.length+" students currently have complete scores. All records are saved automatically.";
 $("calcMessage").textContent="Monthly scores refreshed and saved automatically.";
}
function filteredEvaluations(){
 const cls=$("classFilter").value,group=$("groupFilter").value;
 return evaluations.filter(e=>(!cls||e.studentClass===cls)&&(!group||e.group===group));
}
function renderRankings(){
 const type=$("rankingType").value,scope=$("rankingScope").value,cls=$("rankingClass").value;
 let list=evaluations.filter(e=>e.complete);
 if(scope==="class"){if(!cls){$("rankingRows").innerHTML='<tr><td colspan="8" class="text-center text-secondary py-4">Choose a class to view its ranking.</td></tr>';return;}list=list.filter(e=>e.studentClass===cls);}
 const get=e=>type==="academic"?e.academic.score:type==="attendance"?e.attendance.score:type==="teacher"?e.teacherScore:e.totalScore;
 list.sort((a,b)=>get(b)-get(a)||String(a.studentName).localeCompare(String(b.studentName)));
 $("rankingRows").innerHTML=list.length?list.map((e,i)=>'<tr><td class="rank-number">'+(i+1)+'</td><td><strong>'+esc(e.studentName)+'</strong><div class="small text-secondary">'+esc(e.studentId)+'</div></td><td>'+esc(classNames[e.studentClass]||e.studentClass)+'</td><td class="score-pill">'+fmt(get(e))+'</td><td>'+fmt(e.academic.score)+'</td><td>'+fmt(e.attendance.score)+'</td><td>'+fmt(e.teacherScore)+'</td><td>'+fmt(e.developmentScore)+'</td></tr>').join(""):'<tr><td colspan="8" class="text-center text-secondary py-4">Rankings will appear when students have complete scores.</td></tr>';
 $("publishedBadge").textContent="Live ranking";
 $("publishedBadge").className="badge text-bg-success";
}
function openStudent(index){
 selectedEval=evaluations[index];if(!selectedEval)return;
 const list=selectedEval.subjects.length?selectedEval.subjects:["General"];
 $("studentModalBody").innerHTML='<div class="mb-3"><strong>'+esc(selectedEval.studentName)+'</strong> · '+esc(selectedEval.studentId)+' · '+esc(classNames[selectedEval.studentClass]||selectedEval.studentClass)+'</div><div class="alert alert-light border small">Academic: '+(selectedEval.academic.complete?fmt(selectedEval.academic.percent)+'% from '+selectedEval.academic.examCount+' exam(s)':esc(selectedEval.academic.reason||"Pending"))+'<br>Attendance: '+(selectedEval.attendance.complete?fmt(selectedEval.attendance.percent)+'% ('+selectedEval.attendance.present+'/'+selectedEval.attendance.sessions+' sessions)':"No attendance record for this month")+'</div><h6>Subject-wise teacher evaluation</h6><p class="small text-secondary">Enter a score from 0 to 100 for each assigned subject. The average becomes 30 points.</p><div class="row g-3">'+list.map(s=>'<div class="col-md-6"><label class="form-label">'+esc(s)+' (%)</label><input class="form-control teacher-score-input" data-subject="'+esc(s)+'" type="number" min="0" max="100" step="0.01" value="'+esc(selectedEval.teacherScores?.[s]??"")+'" placeholder="0–100"></div>').join("")+'</div><div class="mt-3"><label class="form-label">Development score (out of 10)</label><input id="developmentInput" class="form-control" type="number" min="0" max="10" step="0.5" value="'+esc(selectedEval.developmentScore)+'"><label class="form-label mt-3">Development note / reason</label><textarea id="developmentNote" class="form-control" rows="2" maxlength="500">'+esc(selectedEval.developmentNote)+'</textarea></div>';
 modal.show();
}
async function saveStudentScore(){
 if(!selectedEval||!adminUnlocked())return;
 const scores={};document.querySelectorAll(".teacher-score-input").forEach(input=>{if(input.value.trim()!=="")scores[input.dataset.subject]=clamp(input.value,0,100);});
 const required=selectedEval.subjects.length?selectedEval.subjects:["General"];
 if(required.some(s=>scores[s]===undefined)){alert("Please enter a score for every assigned subject.");return;}
 const dev=$("developmentInput").value;if(dev===""||Number(dev)<0||Number(dev)>10){alert("Development score must be between 0 and 10.");return;}
 selectedEval.teacherScores=scores;selectedEval.developmentScore=Number(dev);selectedEval.developmentNote=$("developmentNote").value.trim();
 const avg=required.reduce((sum,s)=>sum+scores[s],0)/required.length;
 selectedEval.teacherPercent=avg;selectedEval.teacherScore=avg*.30;
 selectedEval.totalScore=selectedEval.academic.complete&&selectedEval.attendance.complete?selectedEval.academic.score+selectedEval.attendance.score+selectedEval.teacherScore+selectedEval.developmentScore:null;
 selectedEval.complete=selectedEval.totalScore!==null;selectedEval.updatedAt=new Date().toISOString();selectedEval.updatedBy="Admin";
 await setDoc(doc(db,"studentEvaluations",selectedEval.id),selectedEval);
 modal.hide();renderAll();
}
async function refreshScores(){
 if(!adminUnlocked())return;
 $("calculateBtn").disabled=true;$("calcMessage").textContent="Refreshing and saving scores…";
 try{
  await loadSourceData();await ensureCurrentMonth();await loadEvaluations();
 }catch(error){console.error(error);$("calcMessage").textContent="Could not refresh scores. Check the database connection and try again.";}
 finally{$("calculateBtn").disabled=!adminUnlocked();}
}
$("periodSelect").addEventListener("change",async event=>{
 const found=periods.find(p=>p.id===event.target.value);if(!found)return;
 activePeriod=found;$("periodStatus").textContent=found.name||found.id;
 await loadEvaluations();
});
$("calculateBtn").addEventListener("click",refreshScores);
$("evaluationRows").addEventListener("click",event=>{const button=event.target.closest(".edit-score");if(button)openStudent(Number(button.dataset.index));});
$("saveStudentScore").addEventListener("click",saveStudentScore);
["classFilter","groupFilter","rankingType","rankingScope","rankingClass"].forEach(id=>$(id).addEventListener("change",()=>{renderEvaluationTable();renderRankings();}));
modal=new bootstrap.Modal($("studentModal"));
setGate();
refreshScores();
