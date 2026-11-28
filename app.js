const STORAGE_KEY = "fitlog_v1";
const schedule = {1:"Strength",2:"Cardio",3:"Strength",4:"Cardio",5:"Strength"};
const dayNames = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const fullDays = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const $ = id => document.getElementById(id);
let state = loadState();
let viewDate = new Date(); viewDate.setDate(1);
let selectedDate = dateKey(new Date());

function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function parseDate(key){const [y,m,d]=key.split("-").map(Number);return new Date(y,m-1,d);}
function loadState(){try{const saved=JSON.parse(localStorage.getItem(STORAGE_KEY))||{};return {logs:saved.logs||{},name:saved.name||"",startDate:saved.startDate||dateKey(new Date())};}catch{return {logs:{},name:"",startDate:dateKey(new Date())};}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state));}
function isWorkout(key){return !!schedule[parseDate(key).getDay()];}
function status(key){if(!isWorkout(key))return "rest";const entry=state.logs[key];if(entry?.status==="completed")return "completed";if(entry?.status==="excused")return "excused";return key<dateKey(new Date())?"missed":"pending";}
function labelStatus(s){return ({completed:"COMPLETED",missed:"MISSED",pending:"PENDING",rest:"REST DAY",excused:"EXCUSED"})[s]||s.toUpperCase();}
function weekStart(d){const x=new Date(d);x.setDate(x.getDate()-((x.getDay()+6)%7));x.setHours(0,0,0,0);return x;}
function weekKeys(d){const start=weekStart(d);return Array.from({length:5},(_,i)=>{const x=new Date(start);x.setDate(start.getDate()+i);return dateKey(x);});}
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function render(){
  const today=new Date(), todayKey=dateKey(today);
  $("todayLabel").textContent=today.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"}).toUpperCase();
  $("greeting").textContent=state.name?`Let's go, ${state.name}.`:"One session at a time.";
  const keys=weekKeys(today), done=keys.filter(k=>status(k)==="completed").length;
  $("weekProgressText").innerHTML=`${done}<span>/5</span>`;
  $("totalCompleted").textContent=Object.values(state.logs).filter(x=>x.status==="completed").length;
  const dueKeys=[];for(let d=parseDate(state.startDate);dateKey(d)<=todayKey;d.setDate(d.getDate()+1)){const k=dateKey(d);if(isWorkout(k))dueKeys.push(k);}
  const missed=dueKeys.filter(k=>status(k)==="missed").length;
  $("totalMissed").textContent=missed;
  const completed=dueKeys.filter(k=>status(k)==="completed").length;
  $("completionRate").textContent=(dueKeys.length?Math.round(completed/dueKeys.length*100):0)+"%";
  $("currentStreak").innerHTML=`${calcStreak()} <small>sessions</small>`;
  $("monthLabel").textContent=viewDate.toLocaleDateString("en-US",{month:"long",year:"numeric"});
  renderCalendar(todayKey);renderSchedule();renderPenalty();renderHistory();
  $("weekProgressText").parentElement.querySelector("span");
  document.querySelector(".goal-line i").style.width=(done/5*100)+"%";
}
function renderCalendar(todayKey){
  const el=$("calendar");el.innerHTML="";
  dayNames.forEach(n=>{const h=document.createElement("div");h.className="weekday";h.textContent=n.toUpperCase();el.append(h);});
  const year=viewDate.getFullYear(),month=viewDate.getMonth(),first=new Date(year,month,1),offset=first.getDay(),days=new Date(year,month+1,0).getDate();
  for(let i=0;i<offset;i++){const blank=document.createElement("div");blank.className="day empty";el.append(blank);}
  for(let day=1;day<=days;day++){
    const d=new Date(year,month,day),key=dateKey(d),s=status(key),b=document.createElement("button");
    b.className=`day ${s}${key===todayKey?" today":""}${key===selectedDate?" selected":""}`;
    b.innerHTML=`<span class="num">${day}</span>${s==="completed"?'<span class="check">✓</span>':""}<span class="kind">${s==="rest"?"REST":s==="completed"?"DONE":s==="missed"?"MISSED":schedule[d.getDay()]||"REST"}</span>`;
    b.addEventListener("click",()=>{selectedDate=key;renderCalendar(todayKey);renderSelectedDay();});el.append(b);
  }
  renderSelectedDay();
}
function renderSelectedDay(){
  const key=selectedDate,d=parseDate(key),s=status(key),workout=schedule[d.getDay()];
  const box=$("selectedDay");
  let actions="";
  if(workout){
    if(s==="completed") actions=`<button class="secondary-button" id="undoBtn">Undo completion</button>`;
    else if(s==="excused") actions=`<button class="secondary-button" id="undoBtn">Remove excuse</button>`;
    else if(key<=dateKey(new Date())) actions=`<button class="primary-button" id="completeBtn">✓ Mark completed</button><button class="secondary-button" id="excuseBtn">Mark excused</button>`;
    else actions=`<span class="muted small">Available on the scheduled day.</span>`;
  }else actions=`<span class="muted small">Recovery day. Rest is part of the plan.</span>`;
  box.innerHTML=`<div><span class="eyebrow">SELECTED DAY · ${labelStatus(s)}</span><h3>${d.toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</h3><p class="muted small">${workout||"Recovery / Rest Day"}${state.logs[key]?.note?" · "+escapeHtml(state.logs[key].note):""}</p></div><div class="day-actions">${actions}</div>`;
  if($("completeBtn"))$("completeBtn").onclick=()=>{state.logs[key]={...(state.logs[key]||{}),status:"completed"};save();render();showToast("Workout completed. Nice work!");};
  if($("excuseBtn"))$("excuseBtn").onclick=()=>{const reason=prompt("Reason for exception (illness, emergency, etc.):");if(reason===null)return;state.logs[key]={status:"excused",note:reason.trim()||"Approved exception"};save();render();showToast("Day marked as excused.");};
  if($("undoBtn"))$("undoBtn").onclick=()=>{delete state.logs[key];save();render();showToast("Workout status reset.");};
}
function renderSchedule(){
  const keys=weekKeys(new Date());$("scheduleList").innerHTML=keys.map(k=>{const d=parseDate(k),s=status(k),name=s==="completed"?"Completed":s==="missed"?"Missed":s==="excused"?"Excused":s==="pending"?"Pending":"Upcoming";return `<div class="schedule-item"><span class="schedule-day">${dayNames[d.getDay()].toUpperCase()}</span><span class="schedule-bullet ${s}"></span><span class="schedule-type">${schedule[d.getDay()]}</span><span class="schedule-status ${s}">${name}</span></div>`;}).join("");
}
function renderPenalty(){
  const count=weekKeys(new Date()).filter(k=>status(k)==="missed").length;
  const consequences=["No penalty this week. Keep it up.","1 missed: write a short self-evaluation.","2 missed: one-day entertainment restriction.","3 missed: complete a mandatory weekly review.","4–5 missed: review your full schedule and commitment."];
  $("penaltyCurrent").textContent=consequences[Math.min(count,4)];
}
function renderHistory(){
  const rows=Object.keys(state.logs).filter(k=>isWorkout(k)).sort((a,b)=>b.localeCompare(a)).slice(0,12);
  const allDue=rows.concat(Object.keys(state.logs).length?[]:[]);
  const recentDue=[];for(let i=0;i<45;i++){const d=new Date();d.setDate(d.getDate()-i);const k=dateKey(d);if(isWorkout(k)&&k<=dateKey(new Date()))recentDue.push(k);}
  const keys=[...new Set([...rows,...recentDue])].sort((a,b)=>b.localeCompare(a)).slice(0,12);
  $("historyBody").innerHTML=keys.length?keys.map(k=>{const d=parseDate(k),s=status(k),entry=state.logs[k]||{};return `<tr><td>${d.toLocaleDateString("en-US",{day:"2-digit",month:"short",year:"numeric"})}</td><td>${schedule[d.getDay()]}</td><td><span class="status-tag ${s}">${labelStatus(s)}</span></td><td>${escapeHtml(entry.note||"—")}</td></tr>`;}).join(""):`<tr><td colspan="4" class="muted">No workout records yet.</td></tr>`;
}
function calcStreak(){
  let count=0,d=new Date();d.setHours(0,0,0,0);
  if(!isWorkout(dateKey(d))||status(dateKey(d))!=="completed")d.setDate(d.getDate()-1);
  for(let i=0;i<370;i++){const k=dateKey(d);if(isWorkout(k)){if(status(k)==="completed")count++;else break;}d.setDate(d.getDate()-1);}
  return count;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("prevMonth").onclick=()=>{viewDate.setMonth(viewDate.getMonth()-1);render();};
$("nextMonth").onclick=()=>{viewDate.setMonth(viewDate.getMonth()+1);render();};
$("settingsBtn").onclick=()=>{$("userName").value=state.name||"";$("settingsModal").classList.remove("hidden");};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>$(b.dataset.close).classList.add("hidden"));
$("settingsModal").onclick=e=>{if(e.target.id==="settingsModal")$("settingsModal").classList.add("hidden");};
$("saveSettings").onclick=()=>{state.name=$("userName").value.trim();save();$("settingsModal").classList.add("hidden");render();showToast("Settings saved.");};
$("resetData").onclick=()=>{if(confirm("Delete all FITLOG records from this browser? This cannot be undone.")){state={logs:{},name:"",startDate:dateKey(new Date())};save();$("settingsModal").classList.add("hidden");render();showToast("All local data has been reset.");}};
$("exportBtn").onclick=()=>{const lines=[["Date","Workout","Status","Note"],...Object.keys(state.logs).sort().map(k=>[k,schedule[parseDate(k).getDay()],status(k),state.logs[k].note||""])];const csv=lines.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="fitlog-history.csv";a.click();URL.revokeObjectURL(a.href);};
render();
