/* FE course site: router, pages, board, builder, search, tour, agent. Plain JS, no build step. */
{
const M=FE.modules, T=FE.tools, LB=FE.labs, E=FE.labEngines;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="fe-course-v2";
let S={col:{},tasks:[],labs:{},sqlDone:{},q:{},code:{},draft:null,weekly:{},chat:[],provider:"claude",toured:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||"{}"))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const toast=t=>{const d=$("#toast");d.textContent=t;d.classList.add("on");clearTimeout(toast.t);toast.t=setTimeout(()=>d.classList.remove("on"),2600)};
const tag=(o)=>o==="o"?'<span class="badge">Original</span>':o==="i"?'<span class="badge inf">Inference</span>':'<span class="badge own">Owner</span>';
const COLS=[["todo","Not started"],["doing","In progress"],["done","Completed"]];

/* ---------- task model ---------- */
const starter=()=>M.flatMap(m=>m.tasks.map((t,i)=>({id:`s${m.n}-${i}`,bucket:String(m.n),type:"Starter",title:t,starter:true,col:S.col[`s${m.n}-${i}`]||"todo"})));
const allTasks=()=>starter().concat(S.tasks);
const setCol=(id,col)=>{const c=S.tasks.find(t=>t.id===id);if(c)c.col=col;else S.col[id]=col;save()};
const modProg=n=>{const m=M[n-1];const d=m.tasks.filter((_,i)=>(S.col[`s${n}-${i}`]||"todo")==="done").length;const labs=m.labs.filter(l=>!LB[l].href);const ld=labs.filter(l=>S.labs[l]).length;return {d,t:m.tasks.length,ld,lt:labs.length,pct:Math.round((d+ld)/(m.tasks.length+labs.length)*100)}};
const ring=(p,size=54)=>{const r=(size-8)/2,c=2*Math.PI*r;return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${p}% complete"><circle cx="${size/2}" cy="${size/2}" r="${r}" class="rbg"/><circle cx="${size/2}" cy="${size/2}" r="${r}" class="rfg" stroke-dasharray="${c}" stroke-dashoffset="${c*(1-p/100)}"/><text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle">${p}%</text></svg>`};
const bar=p=>`<div class="bar"><i style="width:${p}%"></i></div>`;

/* ---------- context for the agent ---------- */
let CTX={page:"Home",detail:"",code:null,review:null};
let runHook=null;

/* ---------- editor ---------- */
function editor(host,value,mode,onChange){
  if(window.CodeMirror){
    const cm=window.CodeMirror(host,{value,mode,lineNumbers:true,indentUnit:4,tabSize:4,viewportMargin:Infinity,lineWrapping:false,
      extraKeys:{Tab:c=>c.replaceSelection("    "),"Cmd-Enter":()=>runHook&&runHook(),"Ctrl-Enter":()=>runHook&&runHook()}});
    cm.on("change",()=>onChange&&onChange(cm.getValue()));
    return {get:()=>cm.getValue(),set:v=>cm.setValue(v),refresh:()=>cm.refresh()};
  }
  const ta=document.createElement("textarea");ta.className="code-fallback";ta.value=value;ta.spellcheck=false;ta.setAttribute("aria-label","Code editor");
  ta.addEventListener("input",()=>onChange&&onChange(ta.value));
  ta.addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();ta.setRangeText("    ",ta.selectionStart,ta.selectionEnd,"end")}if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();runHook&&runHook()}});
  host.appendChild(ta);return {get:()=>ta.value,set:v=>ta.value=v,refresh:()=>{}};
}
const codeBlock=(code,lang)=>`<div class="codeblock"><div class="cb-top"><span>${esc(lang)}</span><button class="link copy" data-copy="${esc(code)}">Copy</button></div><pre><code>${esc(code)}</code></pre></div>`;
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(!b)return;const t=b.dataset.copy;(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast("Copied"),()=>toast("Copy blocked: select the text instead"))});

/* ---------- pages ---------- */
const crumbs=a=>`<nav class="crumbs" aria-label="Breadcrumb">${a.map(([t,h],i)=>h&&i<a.length-1?`<a href="${h}">${esc(t)}</a>`:`<span>${esc(t)}</span>`).join('<span class="sep">/</span>')}</nav>`;

function home(){
  const tasks=allTasks(),done=tasks.filter(t=>t.col==="done").length;
  const labsDone=Object.keys(LB).filter(k=>!LB[k].href&&S.labs[k]).length,labsAll=Object.keys(LB).filter(k=>!LB[k].href).length;
  const qa=FE.questions.filter(q=>S.q[q[0]]==="Answered").length;
  const next=M.find(m=>modProg(m.n).pct<100)||M[0];
  const now=new Date(),d=now.getFullYear()===2026&&now.getMonth()===11?now.getDate():null;
  const wk=FE.schedule.find(s=>d&&d>=s[0]&&d<=s[1]);
  CTX={page:"Home",detail:"Overview of the six workstreams, progress, and this week's focus."};
  return `<section class="hero"><div class="wrap hero-in">
  <div class="hero-txt"><p class="eyebrow">Financial engineering onboarding course</p>
  <h1>Learn the FE work tracker by doing the work</h1>
  <p class="lead">Six modules from onboarding to monitoring. Each one explains the tools, gives you a lab to practice in, and turns what you learn into Planner tasks.</p>
  <div class="ctas"><a class="btn pri" href="#module-${next.n}">${done||labsDone?"Continue":"Start"} module ${next.n}</a><button class="btn" id="tourBtn" type="button">Take the 1 minute tour</button></div>
  <p class="fine">Personal inventory, not confirmed scope. Synthetic data only.</p></div>
  <img class="hero-img" src="img/hero.webp" alt="Illustration of a laptop showing a loan balance curve, with SQL and Python code cards, a kanban board and stacked pipeline layers" width="3168" height="1344"></div></section>
  <section class="wrap stats" id="stats">
   <div class="stat"><b>${done}<small>/${tasks.length}</small></b><span>tasks completed</span>${bar(done/tasks.length*100)}</div>
   <div class="stat"><b>${labsDone}<small>/${labsAll}</small></b><span>labs passed</span>${bar(labsDone/labsAll*100)}</div>
   <div class="stat"><b>${qa}<small>/12</small></b><span>open questions answered</span>${bar(qa/12*100)}</div>
   <div class="stat wk"><span class="eyebrow">${wk?"This week":"Practice plan"}</span><b class="sm">${esc((wk||FE.schedule[0])[2])}</b><span>${esc((wk||FE.schedule[0])[3])}</span><a href="${LB[(wk||FE.schedule[0])[5]].href||"#lab-"+(wk||FE.schedule[0])[5]}">Open the lab →</a></div>
  </section>
  <section class="wrap"><div class="sec-head"><h2>Your modules</h2><a href="#course">View the course →</a></div>
  <div class="mgrid">${M.map(modCard).join("")}</div></section>
  <section class="wrap split"><div class="panel"><h3>How a module works</h3><ol class="path">
   <li><b>Learn</b><span>Read the goal and open each tool page: why the role needs it, how to start, sample code.</span></li>
   <li><b>Practice</b><span>Run SQL, Python, API and Git labs in the browser. Review checks your work.</span></li>
   <li><b>Capture</b><span>Turn what you found into Planner tasks with the task builder.</span></li>
   <li><b>Review</b><span>Move tasks on the board and answer the weekly questions.</span></li></ol></div>
   <div class="panel"><h3>Ask the agent anywhere</h3><p>The panel on the right knows which page or lab you are on. Ask it to explain a query, review code, or suggest the next exercise.</p><button class="btn pri" type="button" data-agent="Where should I start this week, given my progress?">Ask where to start</button><p class="fine">Never paste firm code or data. Synthetic only.</p></div></section>`;
}
const modCard=m=>{const p=modProg(m.n);return `<a class="mcard" href="#module-${m.n}"><img src="${m.img}" alt="" loading="lazy" width="1376" height="768"><div class="mc-body"><span class="mnum">Module ${m.n}</span><h3>${esc(m.name)}</h3><p>${esc(m.goal)}</p><div class="mc-foot"><span>${m.tools.length} tools · ${m.labs.length} labs · ${m.tasks.length} tasks</span>${ring(p.pct,46)}</div></div></a>`};

function course(){
  CTX={page:"Course",detail:"All six modules and the December 19 to 31 practice path."};
  return `<section class="pagehead"><div class="wrap">${crumbs([["Home","#home"],["Course"]])}<h1>Course</h1><p class="lead">Six modules, one per Planner bucket. Work through them in order or jump to what your week needs. ${tag("o")}</p></div></section>
  <section class="wrap"><h2>Practice path, December 19 to 31</h2><p class="muted">Personal practice at about 1 to 2 hours a day. Real onboarding needs come first.</p>${schedule()}</section>
  <section class="wrap"><h2>Modules</h2><div class="mgrid">${M.map(modCard).join("")}</div></section>`;
}
function schedule(){
  const now=new Date(),d=now.getFullYear()===2026&&now.getMonth()===11?now.getDate():null;
  return `<ol class="steps">${FE.schedule.map(s=>{const on=d&&d>=s[0]&&d<=s[1],past=d&&d>s[1];const l=LB[s[5]];return `<li class="${on?"on":past?"past":""}"><span class="dot"></span><div><b>${s[2]}${on?' <span class="pill">Now</span>':""}</b><p>${esc(s[3])}</p><span class="muted">Deliverable: ${esc(s[4])}</span><a href="${l.href||"#lab-"+s[5]}">Practice: ${esc(l.title)} →</a></div></li>`}).join("")}</ol>`;
}

let modTab="overview";
function module(n){
  const m=M[n-1];if(!m)return notFound();const p=modProg(n);
  CTX={page:`Module ${n}: ${m.name}`,detail:`Goal: ${m.goal} Tools: ${m.tools.map(t=>T[t].name).join(", ")}. Labs: ${m.labs.map(l=>LB[l].title).join(", ")}.`};
  const tabs=[["overview","Overview"],["tools","Tools"],["practice","Practice"],["tasks","Starter tasks"],["good","Make it good"]];
  return `<section class="mhead"><div class="wrap mhead-in"><div>${crumbs([["Course","#course"],[`Module ${n}`]])}
   <span class="mnum">Module ${n} of 6</span><h1>${esc(m.name)}</h1><p class="lead">${esc(m.goal)} ${tag("o")}</p>
   <div class="mstat">${ring(p.pct,64)}<div><b>${p.d} of ${p.t}</b> starter tasks done<br><b>${p.ld} of ${p.lt}</b> labs passed</div></div></div>
   <img src="${m.img}" alt="" width="1376" height="768"></div>
   <div class="wrap"><div class="tabs" role="tablist">${tabs.map(([k,t])=>`<button role="tab" type="button" class="tab${modTab===k?" on":""}" data-mtab="${k}" aria-selected="${modTab===k}">${t}</button>`).join("")}</div></div></section>
   <section class="wrap" id="mbody">${modBody(m)}</section>
   <section class="wrap mnav">${n>1?`<a class="btn" href="#module-${n-1}">← Module ${n-1}</a>`:"<span></span>"}${n<6?`<a class="btn pri" href="#module-${n+1}">Module ${n+1}: ${esc(M[n].short)} →</a>`:`<a class="btn pri" href="#board">Go to the board →</a>`}</section>`;
}
function modBody(m){
  if(modTab==="overview") return `<div class="split"><div><h2>Lesson path</h2><ol class="path big">
   <li><b>Learn the tools</b><span>${m.tools.length} tool guides with why, how to start, and sample code.</span><button class="link" data-mtab="tools" type="button">Open tools →</button></li>
   <li><b>Practice</b><span>${m.labs.map(l=>esc(LB[l].title)).join(", ")}.</span><button class="link" data-mtab="practice" type="button">Open labs →</button></li>
   <li><b>Capture starter tasks</b><span>${m.tasks.length} tasks from the tracker, already on your board.</span><button class="link" data-mtab="tasks" type="button">Open tasks →</button></li>
   <li><b>Make it good</b><span>What separates a strong result from a weak one.</span><button class="link" data-mtab="good" type="button">Open tips →</button></li></ol></div>
   <div><div class="panel"><h3>Useful output ${tag("o")}</h3><p>${esc(m.output)}</p></div>
   ${m.extra.map(x=>`<div class="panel callout"><h3>${esc(x[0])} ${tag("o")}</h3><p>${esc(x[1])}</p></div>`).join("")}</div></div>`;
  if(modTab==="tools") return `<h2>Tools and skills to explore ${tag("o")}</h2><p class="muted">The tracker lists these as a learning list. None is confirmed as installed or approved at the firm.</p><div class="tgrid">${m.tools.map(toolCard).join("")}</div>`;
  if(modTab==="practice") return `<h2>Practice labs</h2><div class="lgrid">${m.labs.map(labCard).join("")}</div>`;
  if(modTab==="tasks") return `<div class="sec-head"><h2>Starter Planner tasks ${tag("o")}</h2><a href="#board">Open the board →</a></div><p class="muted">Ticking a task moves it to Completed on the board.</p><ul class="checklist">${m.tasks.map((t,i)=>{const id=`s${m.n}-${i}`,c=S.col[id]||"todo";return `<li><label><input type="checkbox" data-task="${id}" ${c==="done"?"checked":""}><span>${esc(t)}</span></label><span class="pill ${c}">${COLS.find(x=>x[0]===c)[1]}</span></li>`}).join("")}</ul>`;
  return `<div class="split"><div><h2>Make it good ${tag("i")}</h2><ul class="tips">${m.good.map(g=>`<li>${esc(g)}</li>`).join("")}</ul></div><div class="panel"><h3>Open questions this module feeds</h3>${m.qs.map(id=>{const q=FE.questions.find(x=>x[0]===id);return `<div class="qrow"><b>${id}</b><span>${esc(q[2])}</span><span class="pill">${S.q[id]||"Open"}</span></div>`}).join("")}<a href="#docs-questions">Update status →</a></div></div>`;
}
const toolCard=id=>{const t=T[id];return `<a class="tcard" href="#tool-${id}"><span class="cat">${esc(t.cat)}</span><h3>${esc(t.name)}</h3><p>${esc(t.why)}</p><span class="go">${t.lab?"Guide and lab →":"Guide →"}</span></a>`};
const labCard=id=>{const l=LB[id];const done=S.labs[id];return `<a class="lcard" href="${l.href||"#lab-"+id}"><div class="lc-top"><span class="lang">${esc(l.lang)}</span>${done?'<span class="pill done">Passed</span>':""}</div><h3>${esc(l.title)}</h3><p>${esc(l.intro)}</p><span class="muted">${esc(l.level)} · about ${l.mins} min · ${esc(l.engine)}</span></a>`};

function tool(id){
  const t=T[id];if(!t)return notFound();const mods=M.filter(m=>m.tools.includes(id));
  CTX={page:`Tool guide: ${t.name}`,detail:`Why: ${t.why} What: ${t.what} Start: ${t.start.join(" ")}`};
  const docs=t.docs?(t.docs.startsWith("#")?`<a class="btn" href="${t.docs}">Open the glossary</a>`:`<a class="btn" href="${esc(t.docs)}" target="_blank" rel="noopener">Official docs ↗</a>`):"";
  return `<section class="pagehead"><div class="wrap">${crumbs([["Course","#course"],[mods[0]?`Module ${mods[0].n}`:"Tools",mods[0]?`#module-${mods[0].n}`:"#course"],[t.name]])}
  <span class="cat">${esc(t.cat)}</span><h1>${esc(t.name)}</h1><div class="chips">${mods.map(m=>`<a class="chip" href="#module-${m.n}">Module ${m.n}: ${esc(m.short)}</a>`).join("")}</div></div></section>
  <section class="wrap split wide"><div>
   <div class="panel"><h3>Why the role needs it ${tag("o")}</h3><p>${esc(t.why)}</p></div>
   <h2>What it is ${tag("i")}</h2><p>${esc(t.what)}</p>
   <h2>How to start</h2><ol class="numbered">${t.start.map(s=>`<li>${esc(s)}</li>`).join("")}</ol>
   <h2>Example</h2>${codeBlock(t.snippet.code,t.snippet.lang)}
  </div><aside>
   ${t.lab?`<div class="panel accent"><h3>Practice it</h3><p>${esc(LB[t.lab].intro)}</p><a class="btn pri" href="${LB[t.lab].href||"#lab-"+t.lab}">Open: ${esc(LB[t.lab].title)}</a></div>`:""}
   <div class="panel"><h3>Recommended libraries and features ${tag("i")}</h3><div class="chips">${t.libs.map(l=>`<span class="chip">${esc(l)}</span>`).join("")}</div></div>
   <div class="panel"><h3>Go deeper</h3><div class="btnrow">${docs}<button class="btn" type="button" data-agent="Explain ${esc(t.name)} for this role and give me a 20 minute exercise using synthetic data.">Ask the agent</button></div></div>
  </aside></section>`;
}

let labFilter="All";
function labs(){
  CTX={page:"Practice labs",detail:"Catalog of SQL, Python, API, Git and Planner labs."};
  const ids=Object.keys(LB),langs=["All",...new Set(ids.map(i=>LB[i].lang))];
  return `<section class="pagehead"><div class="wrap">${crumbs([["Home","#home"],["Practice labs"]])}<h1>Practice labs</h1><p class="lead">Every lab runs in your browser on synthetic data. Run your work, then press Review to check it and see why it matters for the role. ${tag("i")}</p>
  <div class="chips" role="group" aria-label="Filter by language">${langs.map(l=>`<button type="button" class="chip${labFilter===l?" on":""}" data-labf="${esc(l)}">${esc(l)}</button>`).join("")}</div></div></section>
  <section class="wrap"><div class="lgrid">${ids.filter(i=>labFilter==="All"||LB[i].lang===labFilter).map(labCard).join("")}</div></section>`;
}

/* ---------- lab shells ---------- */
const labHead=(id,extra="")=>{const l=LB[id];return `<section class="labhead"><div class="wrap">${crumbs([["Practice labs","#labs"],[l.title]])}<div class="lh-row"><div><h1>${esc(l.title)}</h1><p class="muted">${esc(l.engine)} · ${esc(l.level)} · about ${l.mins} min · Modules ${l.mods.join(", ")} ${S.labs[id]?'<span class="pill done">Passed</span>':""}</p></div>${extra}</div><p class="lead sm">${esc(l.intro)}</p></div></section>`};
const passLab=id=>{if(!S.labs[id]){S.labs[id]=true;save();toast("Lab passed. Progress saved.")}};
const reviewHtml=(items,extra="")=>`<ul class="review">${items.map(([ok,t])=>`<li class="${ok?"ok":"no"}"><span aria-hidden="true">${ok?"✓":"!"}</span>${esc(t)}</li>`).join("")}</ul>${extra}`;

let sqlI=0;
function labSql(){
  const ex=E.sqlEx[sqlI],key="sql-"+sqlI;
  CTX={page:"SQL lab",detail:`Exercise ${sqlI+1}: ${ex.p} Schema: ${E.sqlSchema}`,code:()=>ed&&ed.get(),review:null};
  setTimeout(()=>mountSql(ex,key));
  return labHead("sql")+`<section class="wrap lab">
  <div class="lab-l"><div class="exnav">${E.sqlEx.map((x,i)=>`<button type="button" class="exb${i===sqlI?" on":""}${S.sqlDone[i]?" ok":""}" data-sqlex="${i}" aria-label="Exercise ${i+1}${S.sqlDone[i]?", passed":""}">${i+1}</button>`).join("")}</div>
   <h2>${sqlI+1}. ${esc(ex.t)}</h2><p>${esc(ex.p)}</p>
   <details><summary>Hint</summary><p>${esc(ex.h)}</p></details>
   <details><summary>Tables</summary><pre class="schema">${esc(E.sqlSchema)}</pre><p class="fine">Synthetic data: 8 loans, 3 scenarios, 24 months of cash flows.</p></details>
   <div class="panel sm"><h3>Why this matters</h3><p>${esc(ex.why)}</p></div>
   <p class="fine">SQLite here. SQL Server (SSMS) differs: TOP n instead of LIMIT n, ISNULL instead of IFNULL.</p></div>
  <div class="lab-r"><div class="edhead"><span>query.sql</span><div class="btnrow"><button class="btn" id="solBtn" type="button">Show solution</button><button class="btn" id="revBtn" type="button">Review</button><button class="btn pri" id="runBtn" type="button">Run <kbd>⌘↵</kbd></button></div></div>
   <div class="editor" id="ed"></div><div class="out" id="out"><p class="muted">Run your query to see results.</p></div><div id="rev"></div></div></section>`;
}
let ed=null;
function mountSql(ex,key){
  ed=editor($("#ed"),S.code[key]??ex.s,"text/x-sql",v=>{S.code[key]=v;save()});
  const out=$("#out"),rev=$("#rev");
  const show=res=>{if(!res.length){out.innerHTML='<p class="muted">Query ran. No rows returned.</p>';return}const r=res[res.length-1];out.innerHTML=`<p class="muted">${r.values.length} row${r.values.length===1?"":"s"}</p><div class="tscroll"><table class="grid"><thead><tr>${r.columns.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.values.slice(0,200).map(v=>`<tr>${v.map(x=>`<td>${x===null?'<i class="null">NULL</i>':esc(typeof x==="number"?Math.round(x*100)/100:x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`};
  const run=async()=>{out.innerHTML='<p class="muted">Loading SQL engine...</p>';try{show(await E.sqlRun(ed.get()))}catch(e){out.innerHTML=`<p class="err">${esc(e.message)}</p>`}};
  runHook=run;$("#runBtn").onclick=run;
  $("#revBtn").onclick=async()=>{rev.innerHTML='<p class="muted">Checking...</p>';const r=await E.sqlCheck(ed.get(),sqlI);CTX.review=r.msg+" "+(r.notes||[]).join(" ");
    if(r.ok){S.sqlDone[sqlI]=true;save();if(E.sqlEx.every((_,i)=>S.sqlDone[i]))passLab("sql")}
    rev.innerHTML=`<div class="panel ${r.ok?"good":"warn"}"><h3>${r.ok?"Correct":"Not yet"}</h3>${reviewHtml([[r.ok,r.msg],...(r.notes||[]).map(n=>[false,n])])}<p><b>For the role:</b> ${esc(ex.why)}</p><div class="btnrow">${r.ok&&sqlI<E.sqlEx.length-1?`<button class="btn pri" type="button" data-sqlex="${sqlI+1}">Next exercise →</button>`:""}<button class="btn" type="button" data-agent="Review my SQL for this exercise. Explain what it does line by line and how it differs in SQL Server.">Ask the agent to explain</button></div></div>`;
    $$(".exb").forEach((b,i)=>b.classList.toggle("ok",!!S.sqlDone[i]))};
  $("#solBtn").onclick=()=>{ed.set(ex.a.replace(/ (FROM|WHERE|JOIN|GROUP BY|ORDER BY) /g,"\n$1 ")+";");toast("Solution loaded. Read it, then run it.")};
}

function labPy(id){
  const cfg=E.py[id],key="py-"+id;
  CTX={page:LB[id].title,detail:LB[id].intro,code:()=>ped&&ped.get(),review:null};
  const tasks={"py-amort":["Finish cpr_to_smm: the annual to monthly conversion.","Apply prepayment to the balance left after scheduled principal.","Run it: the final balance should be zero at every CPR, and WAL should fall as CPR rises.","Review checks seven invariants."],
   "py-test":["Fill in the three TODO tests.","Run checks them against the real engine: they must pass.","Review also runs them against engines with three planted bugs: a unit bug, a balance bug, and an off by one. Good tests catch all three."],
   "py-bench":["Fix the SMM conversion so the vector version matches the loop.","Run times 10, 100, and 1,000 scenarios both ways.","Review passes when every size reconciles within 1e-6 and the vector version is at least 3x faster at 1,000."]}[id];
  setTimeout(()=>mountPy(id,cfg,key));
  return labHead(id)+`<section class="wrap lab"><div class="lab-l"><h2>What to do</h2><ol class="numbered">${tasks.map(t=>`<li>${esc(t)}</li>`).join("")}</ol>
   <details><summary>Show solution</summary>${codeBlock(cfg.solution,"python")}</details>
   <div class="panel sm"><h3>Why this matters ${tag("o")}</h3><p>${id==="py-amort"?"The tracker's own exercise: model a 30 year loan, compare 0, 8, and 20% CPR, reconcile monthly balances with explicit timing conventions.":id==="py-test"?"Add or study unit and regression tests for cash flow invariants. A refactor is only safe when tests would catch a change.":"Benchmark before optimizing. Speed does not count without reconciliation."}</p></div>
   <p class="fine">Python runs in your browser through Pyodide. The first run downloads about 10 MB.</p></div>
   <div class="lab-r"><div class="edhead"><span>${id==="py-test"?"test_cashflows.py":id==="py-bench"?"scenarios.py":"cashflows.py"}</span><div class="btnrow"><button class="btn" id="resetBtn" type="button">Reset</button><button class="btn" id="revBtn" type="button">Review</button><button class="btn pri" id="runBtn" type="button">Run <kbd>⌘↵</kbd></button></div></div>
   <div class="editor tall" id="ed"></div><pre class="console" id="out">Press Run.</pre><div id="rev"></div></div></section>`;
}
let ped=null;
function mountPy(id,cfg,key){
  ped=editor($("#ed"),S.code[key]??cfg.starter,"python",v=>{S.code[key]=v;save()});
  const out=$("#out"),rev=$("#rev");const st=t=>out.textContent=t;
  const exec=async()=>{st("Running...");const r=await E.pyRun(ped.get(),cfg.check,st);let res=null;try{res=r.res?JSON.parse(r.res):null}catch(e){}return {...r,res}};
  const run=async()=>{try{const r=await exec();
    if(id==="py-test"&&r.res){const real=r.res.real;st((r.out||"")+Object.entries(real).map(([k,v])=>`${v[0]?"PASSED":"FAILED"}  ${k}${v[1]?"  "+v[1]:""}`).join("\n")+`\n\n${Object.values(real).filter(v=>v[0]).length} of ${Object.keys(real).length} passed on the real engine`);}
    else if(id==="py-bench"&&r.res){st((r.out||"")+"scenarios   loop ms   vector ms   max diff     reconciles\n"+r.res.map(x=>`${String(x[0]).padStart(9)}   ${String(x[1]).padStart(7)}   ${String(x[2]).padStart(9)}   ${x[3].toExponential(1).padStart(9)}   ${x[4]?"yes":"NO"}`).join("\n"))}
    else st((r.out||"(no output)")+(r.err?"\n"+r.err:""));
    return r}catch(e){st("Could not start Python: "+e.message+"\nCheck your connection; the runtime loads from cdn.jsdelivr.net.")}};
  runHook=run;$("#runBtn").onclick=run;
  $("#resetBtn").onclick=()=>{ped.set(cfg.starter);toast("Starter code restored")};
  $("#revBtn").onclick=async()=>{const r=await run();if(!r)return;let items=[],pass=false,extra="";
    if(r.err&&!r.res){items=[[false,"The code raised an error. Fix it and run again."]]}
    else if(id==="py-amort"){items=r.res||[];pass=items.length>0&&items.every(x=>x[0])}
    else if(id==="py-test"){const real=r.res.real,n=Object.keys(real).length,ok=Object.values(real).every(v=>v[0]);
      const kill=b=>Object.values(r.res[b]).some(v=>!v[0]);const names={units:"Unit bug: SMM computed as CPR / 12",noprepay:"Balance bug: prepayment not taken off the balance",offbyone:"Off by one: the last month is never projected"};
      items=[[n>=3,`At least three tests (${n} found)`],[ok,"Every test passes on the real engine"],...Object.keys(names).map(b=>[kill(b),(kill(b)?"Caught: ":"Missed: ")+names[b]])];pass=items.every(x=>x[0]);
      extra=`<p class="fine">A test that only says pass catches nothing. That is why the TODO stubs pass on every engine.</p>`}
    else if(id==="py-bench"){const rows=r.res||[];const big=rows[2]||[0,0,1];const sp=big[2]?big[1]/big[2]:0;
      items=[[rows.length&&rows.every(x=>x[4]),"Vector results reconcile to the loop within 1e-6 at every size"],[sp>=3,`At least 3x faster at 1,000 scenarios (${sp.toFixed(1)}x)`]];pass=items.every(x=>x[0])}
    CTX.review=items.map(x=>(x[0]?"pass: ":"fail: ")+x[1]).join("; ");
    if(pass)passLab(id);
    rev.innerHTML=`<div class="panel ${pass?"good":"warn"}"><h3>${pass?"All checks pass":"Review"}</h3>${reviewHtml(items,extra)}<div class="btnrow"><button class="btn" type="button" data-agent="Review my Python for this lab. What would a model owner or reviewer at a financial firm push back on?">Ask the agent for a code review</button></div></div>`};
}

function labApi(){
  CTX={page:"API lab",detail:"Simulated run API: POST /v1/runs, GET /v1/runs/{id}, GET /v1/runs/{id}/results?page=&page_size=",code:()=>aed&&aed.get(),review:null};
  setTimeout(mountApi);
  return labHead("api")+`<section class="wrap lab"><div class="lab-l"><h2>Missions</h2><ul class="review" id="miss"></ul>
   <h3>Contract</h3><pre class="schema">POST /v1/runs             submit, returns 202
GET  /v1/runs/{run_id}     status: queued, running, succeeded
GET  /v1/runs/{run_id}/results?page=1&page_size=25</pre>
   <div class="panel sm"><h3>Why this matters ${tag("i")}</h3><p>Thousands of scenarios will not fit in one web request. A job model (submit, poll, fetch) is the shape a dashboard needs. The tracker asks about authentication, JSON schemas, pagination, timeouts, retries, errors, and versioning.</p></div>
   <button class="btn" id="apiReset" type="button">Reset the server</button></div>
  <div class="lab-r"><div class="reqbar"><select id="meth" aria-label="Method"><option>POST</option><option>GET</option><option>DELETE</option></select><input id="url" aria-label="URL" value="/v1/runs"><button class="btn pri" id="sendBtn" type="button">Send <kbd>⌘↵</kbd></button></div>
   <div class="chips" id="presets"></div>
   <div class="edhead"><span>Request body (JSON)</span></div><div class="editor" id="ed"></div>
   <div class="edhead"><span>Response</span><span id="status" class="pill"></span></div><pre class="console" id="out">Send a request.</pre>
   <details><summary>Same call in Python (httpx)</summary><div id="pycall"></div></details></div></section>`;
}
let aed=null,lastRun="run_0001";
function mountApi(){
  const body=S.code.api??JSON.stringify({loan_ids:["L-1001","L-1004"],scenario_ids:["BASE","FAST"],assumption_version:"v3"},null,2);
  aed=editor($("#ed"),body,{name:"javascript",json:true},v=>{S.code.api=v;save()});
  const presets=[["Valid submit","POST","/v1/runs",body],["Bad request","POST","/v1/runs",JSON.stringify({loan_ids:["1001"],scenario_ids:["STRESS"]},null,2)],["Results too early","GET",()=>`/v1/runs/${lastRun}/results`],["Poll status","GET",()=>`/v1/runs/${lastRun}`],["Results page 2","GET",()=>`/v1/runs/${lastRun}/results?page=2&page_size=25`],["Unknown run","GET","/v1/runs/run_9999"]];
  $("#presets").innerHTML=presets.map((p,i)=>`<button class="chip" type="button" data-pre="${i}">${p[0]}</button>`).join("");
  $("#presets").onclick=e=>{const b=e.target.closest("[data-pre]");if(!b)return;const p=presets[+b.dataset.pre];$("#meth").value=p[1];$("#url").value=typeof p[2]==="function"?p[2]():p[2];if(p[3])aed.set(p[3]);pyc()};
  const miss=()=>{$("#miss").innerHTML=E.api.missions.map(([k,t])=>`<li class="${E.api.done[k]?"ok":"no"}"><span aria-hidden="true">${E.api.done[k]?"✓":"○"}</span>${esc(t)}</li>`).join("");if(E.api.missions.every(([k])=>E.api.done[k]))passLab("api")};
  const pyc=()=>{const m=$("#meth").value,u=$("#url").value;$("#pycall").innerHTML=codeBlock(`import httpx\n\nBASE = "https://runs.example.test"  # synthetic\nr = httpx.${m.toLowerCase()}(f"{BASE}${u}"${m==="POST"?`,\n    json=${aed.get().replace(/\n/g,"\n    ")}`:""},\n    timeout=10)\nprint(r.status_code, r.json())`,"python")};
  const send=()=>{const m=$("#meth").value,u=$("#url").value;const r=E.api.handle(m,u,aed.get());if(r.body&&r.body.run_id&&r.status===202)lastRun=r.body.run_id;
    $("#status").textContent=r.status+" "+({200:"OK",202:"Accepted",400:"Bad Request",404:"Not Found",405:"Method Not Allowed",409:"Conflict",422:"Unprocessable Entity"}[r.status]||"");$("#status").className="pill "+(r.status<300?"done":"warn");
    $("#out").textContent=JSON.stringify(r.body,null,2);CTX.review=`${m} ${u} -> ${r.status} ${JSON.stringify(r.body).slice(0,400)}`;miss();pyc()};
  runHook=send;$("#sendBtn").onclick=send;$("#url").addEventListener("input",pyc);$("#meth").addEventListener("change",pyc);
  $("#apiReset").onclick=()=>{E.api.reset();lastRun="run_0001";miss();$("#out").textContent="Server reset.";$("#status").textContent=""};
  miss();pyc();
}

function labGit(){
  CTX={page:"Git lab",detail:"Simulated terminal. Missions: branch, test before commit, clear messages, separate refactor and logic commits, push for review.",code:()=>$("#term")&&$("#term").innerText.slice(-1500),review:null};
  setTimeout(mountGit);
  return labHead("git")+`<section class="wrap lab"><div class="lab-l"><h2>Missions</h2><ul class="review" id="miss"></ul>
   <details open><summary>Suggested sequence</summary><pre class="schema">git switch -c refactor/split-engine
edit cashflows.py
pytest
git add cashflows.py
git commit -m "Move monthly step into apply_month"
edit cashflows.py
pytest
git add .
git commit -m "Apply prepayment after scheduled principal"
git push</pre></details>
   <div class="panel sm"><h3>Why this matters ${tag("o")}</h3><p>Never change calculation logic and structure in the same step. Refactor with outputs held equal, then change logic as a separate, reviewed step.</p></div>
   <button class="btn" id="gitReset" type="button">Reset the repo</button></div>
  <div class="lab-r"><div class="term" id="term" aria-live="polite"><div class="tl muted">Simulated repo: practice-loan-model. Type help.</div></div>
   <form class="tin" id="tform"><span class="prompt" id="prompt"></span><input id="tinput" aria-label="Terminal command" autocomplete="off" spellcheck="false" autocapitalize="off"></form>
   <div class="btnrow"><button class="btn" type="button" data-agent="Explain what I did in this Git session and what a reviewer would look for in my pull request.">Ask the agent about my session</button></div></div></section>`;
}
function mountGit(){
  const term=$("#term"),inp=$("#tinput"),hist=[];let hi=0;
  const pr=()=>$("#prompt").textContent=`(${E.git.branch}) $`;
  const miss=()=>{const ms=E.git.missions();$("#miss").innerHTML=ms.map(([ok,t])=>`<li class="${ok?"ok":"no"}"><span aria-hidden="true">${ok?"✓":"○"}</span>${esc(t)}</li>`).join("");if(ms.every(x=>x[0]))passLab("git");CTX.review=ms.map(x=>(x[0]?"done: ":"todo: ")+x[1]).join("; ")};
  const line=(t,c="")=>{const d=document.createElement("div");d.className="tl "+c;d.textContent=t;term.appendChild(d);term.scrollTop=term.scrollHeight};
  $("#tform").onsubmit=e=>{e.preventDefault();const v=inp.value;inp.value="";if(v.trim())hist.push(v);hi=hist.length;line(`(${E.git.branch}) $ ${v}`,"cmd");
    if(v.trim()==="clear"){term.innerHTML="";pr();return}const o=E.git.exec(v);if(o)line(o);pr();miss()};
  inp.addEventListener("keydown",e=>{if(e.key==="ArrowUp"&&hi>0){hi--;inp.value=hist[hi];e.preventDefault()}if(e.key==="ArrowDown"){hi=Math.min(hist.length,hi+1);inp.value=hist[hi]||""}});
  $("#gitReset").onclick=()=>{E.git.reset();term.innerHTML='<div class="tl muted">Repo reset. Type help.</div>';pr();miss()};
  term.onclick=()=>inp.focus();runHook=null;pr();miss();
}

/* ---------- board ---------- */
let bf={b:"All",type:"All",q:""};
function board(){
  CTX={page:"Board",detail:"Kanban of all Planner tasks: Not started, In progress, Completed."};
  const ts=allTasks().filter(t=>(bf.b==="All"||t.bucket===bf.b)&&(bf.type==="All"||t.type===bf.type)&&(!bf.q||t.title.toLowerCase().includes(bf.q.toLowerCase())));
  const wq=["What did I learn about the firm's actual workflow this week?","Which items are confirmed assignments versus observations or ideas?","Which assumptions, owners, or interfaces remain unclear?","What modeling or engineering dependency could block progress?","What can I document now so I do not need to ask the same question twice?","What one Python, SQL, API, or testing skill should I practice next?"];
  return `<section class="pagehead"><div class="wrap">${crumbs([["Home","#home"],["Board"]])}<div class="sec-head"><h1>Board</h1><a class="btn pri" href="#builder">New task</a></div>
  <div class="filters"><div class="chips" role="group" aria-label="Bucket">${["All","1","2","3","4","5","6"].map(b=>`<button type="button" class="chip${bf.b===b?" on":""}" data-bf="${b}">${b==="All"?"All buckets":b+" "+M[b-1].short}</button>`).join("")}</div>
  <select id="bfType" aria-label="Type">${["All","Starter","Observed","Learning","Proposed","Assigned"].map(t=>`<option${bf.type===t?" selected":""}>${t}</option>`).join("")}</select><input id="bfQ" type="search" placeholder="Filter tasks" value="${esc(bf.q)}" aria-label="Filter tasks"></div></div></section>
  <section class="wrap boardwrap"><div class="kanban">${COLS.map(([k,t])=>{const c=ts.filter(x=>x.col===k);return `<div class="kcol" data-col="${k}"><div class="khead"><b>${t}</b><span class="pill">${c.length}</span></div><div class="kbody" data-drop="${k}">${c.map(kcard).join("")||'<p class="muted empty">Drop tasks here</p>'}</div></div>`}).join("")}</div>
  <aside class="panel weekly"><h3>Weekly review ${tag("o")}</h3><ul class="checklist sm">${wq.map((q,i)=>`<li><label><input type="checkbox" data-wk="${i}" ${S.weekly[i]?"checked":""}><span>${esc(q)}</span></label></li>`).join("")}</ul><button class="btn" id="newWeek" type="button">Start a new week</button><p class="fine">Archive outdated items. Keep personal learning apart from production commitments.</p></aside></section>`;
}
const kcard=t=>`<article class="kcard" draggable="true" data-id="${t.id}"><div class="kc-top"><span class="bk b${t.bucket}">${t.bucket} ${esc(M[t.bucket-1].short)}</span><span class="ty">${esc(t.type)}</span></div><button class="kc-title" type="button" data-open="${t.id}">${esc(t.title)}</button><select class="kc-move" data-move="${t.id}" aria-label="Move task">${COLS.map(([k,l])=>`<option value="${k}"${t.col===k?" selected":""}>${l}</option>`).join("")}</select></article>`;
function openTask(id){
  const t=allTasks().find(x=>x.id===id);if(!t)return;
  const rows=t.starter?[["Source","Starter task from the tracker, module "+t.bucket]]:FIELDS.filter(f=>f[1]).map(f=>[f[0],t[f[1]]||""]);
  modal(`<h2>${esc(t.title)}</h2><p class="muted">Bucket ${t.bucket}: ${esc(M[t.bucket-1].name)} · ${esc(t.type)}</p><dl class="dl">${rows.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])||'<span class="muted">empty</span>'}</dd>`).join("")}</dl>
   <div class="btnrow">${t.starter?`<button class="btn pri" type="button" data-asbuild="${id}">Write it up in the task format</button>`:`<a class="btn pri" href="#builder" data-edit="${id}">Edit</a><button class="btn" type="button" data-del="${id}">Delete</button>`}<button class="btn" type="button" data-agent="Help me turn this task into a strong Planner task: ${esc(t.title)}">Ask the agent</button></div>`);
}

/* ---------- builder ---------- */
const FIELDS=[["Title","title"],["Type",null],["Why it matters","why"],["What I know so far","know"],["Questions / missing information","q"],["Next action","next"],["Owner (only if confirmed)","owner"],["Dependency / blocker","block"],["Target date (only if known)","date"],["Evidence / link","ev"],["Done when","done"]];
let editId=null,libF={b:"All",q:""};
function builder(){
  CTX={page:"Task builder",detail:"Reusable Planner task format with nine quality checks.",code:()=>taskText(readForm()),review:null};
  setTimeout(mountBuilder);
  return `<section class="pagehead"><div class="wrap">${crumbs([["Home","#home"],["Task builder"]])}<h1>Task builder</h1><p class="lead">Write a task in the reusable format ${tag("o")}, score it ${tag("i")}, and save it to your board. Copy the text into the task's notes in Planner.</p></div></section>
  <section class="wrap build"><form id="tf" autocomplete="off"><div class="chips"><span class="muted">Start from:</span>${FE.examples.map((x,i)=>`<button type="button" class="chip" data-ex="${i}">Example ${i+1}</button>`).join("")}<button type="button" class="chip" id="clr">Blank</button></div>
   <div class="row2"><label>Bucket<select id="f-bucket">${M.map(m=>`<option value="${m.n}">${m.n}. ${esc(m.name)}</option>`).join("")}</select></label>
   <fieldset class="seg"><legend>Type</legend>${["Observed","Learning","Proposed","Assigned"].map(t=>`<label><input type="radio" name="type" value="${t}" id="f-t-${t}"><span>${t}</span></label>`).join("")}</fieldset></div>
   <label>Title<input id="f-title" placeholder="Specific action or question"></label>
   <label>Why it matters<textarea id="f-why" rows="2"></textarea></label>
   <label>What I know so far<textarea id="f-know" rows="2"></textarea></label>
   <label>Questions / missing information<textarea id="f-q" rows="2"></textarea></label>
   <label>Next action<input id="f-next"></label>
   <div class="row2"><label>Owner (only if confirmed)<input id="f-owner"></label><label>Target date (only if known)<input id="f-date" type="date"></label></div>
   <label>Dependency / blocker<input id="f-block"></label>
   <label>Evidence / link<input id="f-ev" placeholder="OneNote, Confluence, repo, ticket, document"></label>
   <label>Done when<input id="f-done" placeholder="Concrete outcome"></label></form>
  <aside class="bside"><div class="panel"><div class="score"><span id="sc">0/9</span><div><b>Quality checks</b> ${tag("i")}${bar(0)}</div></div><ul class="review" id="ck"></ul></div>
   <div class="btnrow"><button class="btn pri" id="saveT" type="button">Save to board</button><button class="btn" id="copyT" type="button">Copy task text</button><button class="btn" type="button" data-agent="Critique this task against the tracker's rules and suggest a sharper title and Done when.">Ask the agent</button></div>
   <pre class="console light" id="pv"></pre></aside></section>
  <section class="wrap"><div class="sec-head"><h2>Task library</h2><span class="muted" id="libn"></span></div>
   <div class="filters"><select id="libB" aria-label="Bucket"><option>All</option>${M.map(m=>`<option value="${m.n}">${m.n}. ${esc(m.short)}</option>`).join("")}</select><input id="libQ" type="search" placeholder="Search your tasks" aria-label="Search your tasks"></div><div id="lib"></div></section>`;
}
const readForm=()=>{const o={bucket:$("#f-bucket").value,type:($("input[name=type]:checked")||{}).value||""};FIELDS.forEach(f=>{if(f[1])o[f[1]]=($("#f-"+f[1])||{value:""}).value.trim()});return o};
const taskText=o=>`Bucket: ${o.bucket}. ${M[o.bucket-1].name}\n`+FIELDS.map(([l,k])=>`${l}: ${k?o[k]:o.type||"Observed | Learning | Proposed | Assigned"}`).join("\n");
const VAGUE=/^(understand|learn|know|improve|look into|explore|done|finished)\b|\b(better|understand)\b/i, SECRET=/password|passwd|credential|api[ _-]?key|token|ssn|account number|client name/i;
const quality=o=>[[o.title.split(/\s+/).filter(Boolean).length>=4,"Title is a specific action or question (4+ words)"],[!!o.type,"Type is set"],[!!o.why,"Why it matters is filled"],[!!o.next,"Next action is one concrete step"],[o.type==="Assigned"?!!o.owner:!o.owner,o.type==="Assigned"?"Assigned work names its confirmed owner":"Owner stays blank unless the work is confirmed as assigned"],[!!o.ev,"Evidence link points to OneNote, Confluence, repo, or ticket"],[!!o.done&&!VAGUE.test(o.done),"Done when is observable, not 'understand' or 'better'"],[o.type!=="Proposed"||!!o.block||!!o.q,"A proposed change names its dependency or open question"],[!SECRET.test(Object.values(o).join(" ")),"No credentials, client details, or confidential data"]];
function mountBuilder(){
  const fill=o=>{$("#f-bucket").value=o.bucket||"1";FIELDS.forEach(f=>{if(f[1])$("#f-"+f[1]).value=o[f[1]]||""});$$("input[name=type]").forEach(r=>r.checked=r.value===o.type);draw()};
  const draw=()=>{const o=readForm();S.draft=o;save();$("#pv").textContent=taskText(o);const c=quality(o),ok=c.filter(x=>x[0]).length;$("#sc").textContent=`${ok}/${c.length}`;$(".bside .bar i").style.width=ok/c.length*100+"%";$("#ck").innerHTML=c.map(([g,t])=>`<li class="${g?"ok":"no"}"><span aria-hidden="true">${g?"✓":"!"}</span>${esc(t)}</li>`).join("");CTX.review=c.filter(x=>!x[0]).map(x=>"fails: "+x[1]).join("; ")};
  const lib=()=>{const l=S.tasks.filter(t=>(libF.b==="All"||t.bucket===libF.b)&&(!libF.q||JSON.stringify(t).toLowerCase().includes(libF.q.toLowerCase())));$("#libn").textContent=`${S.tasks.length} saved`;
    $("#lib").innerHTML=l.length?`<div class="tscroll"><table class="grid lib"><thead><tr><th>Task</th><th>Bucket</th><th>Type</th><th>Status</th><th></th></tr></thead><tbody>${l.map(t=>`<tr><td>${esc(t.title)}</td><td>${t.bucket}</td><td>${esc(t.type)}</td><td>${COLS.find(c=>c[0]===t.col)[1]}</td><td class="acts"><button class="link" type="button" data-edit="${t.id}">Edit</button><button class="link" type="button" data-dup="${t.id}">Duplicate</button><button class="link" type="button" data-del="${t.id}">Delete</button></td></tr>`).join("")}</tbody></table></div>`:`<div class="empty-state"><b>No saved tasks yet</b><p>Fill the form and press Save to board. Saved tasks appear here and on the board.</p></div>`};
  $("#tf").addEventListener("input",draw);$("#tf").addEventListener("change",draw);
  $$("[data-ex]").forEach(b=>b.onclick=()=>{editId=null;fill(FE.examples[+b.dataset.ex])});$("#clr").onclick=()=>{editId=null;fill({bucket:"1"})};
  $("#copyT").onclick=()=>{(navigator.clipboard?navigator.clipboard.writeText($("#pv").textContent):Promise.reject()).then(()=>toast("Copied"),()=>toast("Copy blocked: select the text instead"))};
  $("#saveT").onclick=()=>{const o=readForm();if(!o.title){toast("Add a title first");$("#f-title").focus();return}
    if(editId){const t=S.tasks.find(x=>x.id===editId);Object.assign(t,o);toast("Task updated")}else{S.tasks.push({...o,id:"t"+Date.now().toString(36),col:"todo",type:o.type||"Observed"});toast("Saved to board, Not started")}editId=null;save();lib()};
  $("#libB").onchange=e=>{libF.b=e.target.value;lib()};$("#libQ").oninput=e=>{libF.q=e.target.value;lib()};
  builder.fill=fill;
  const pend=builder.pending;builder.pending=null;
  if(pend){fill(pend)}else if(editId){fill(S.tasks.find(x=>x.id===editId)||{})}else fill(S.draft||FE.examples[0]);
  lib();
}

/* ---------- docs ---------- */
const DOCS=[["how","How to use"],["format","Task format"],["templates","Templates"],["weekly","Weekly review"],["schedule","Dec 19 to 31"],["skills","Skill priorities"],["glossary","Glossary"],["fits","How it fits"],["questions","Open questions"],["bounds","Boundaries"]];
function docs(sub){
  sub=DOCS.find(d=>d[0]===sub)?sub:"how";const name=DOCS.find(d=>d[0]===sub)[1];
  CTX={page:"Docs: "+name,detail:""};
  return `<section class="pagehead"><div class="wrap">${crumbs([["Docs","#docs"],[name]])}<h1>${name}</h1><div class="subnav scroll" role="navigation" aria-label="Docs pages">${DOCS.map(([k,t])=>`<a href="#docs-${k}" class="${k===sub?"on":""}">${t}</a>`).join("")}</div></div></section><section class="wrap doc">${docBody(sub)}</section>`;
}
function docBody(s){
  if(s==="how") return `<p class="lead">${tag("o")} Microsoft Planner (Basic plan) is the tracker. Detailed notes live in OneNote or Confluence and are linked from tasks. Code and tests live in VS Code and a Git repository.</p>
   <ol class="path big">${["Create the six sections as Planner buckets. Buckets describe workstreams, not status.","Add tasks gradually as real conversations and work reveal detail. Do not invent owners or deadlines.","Use task progress for Not started, In progress, Completed. Use priority for urgency.","Put discussion notes, model logic, and decisions in OneNote or Confluence. Paste the links into Planner.","Mark every task Observed, Learning, Proposed, or Assigned.","Record blockers and next actions. Do not assign work to teammates until responsibilities are confirmed.","Review weekly. Archive outdated items. Keep personal learning apart from production commitments."].map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol>
   <h2>Where each part lives in Planner</h2><div class="fgrid">${[["Bucket","One of the six workstreams"],["Progress","Not started, In progress, Completed"],["Priority","Urgency only"],["Notes","The task format, pasted in"],["Attachments","Links to OneNote, Confluence, repo, ticket"],["Label "+tag("i"),"One per type so the board filters by type"]].map(x=>`<div class="panel sm"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join("")}</div>`;
  if(s==="format") return `<p>${tag("o")} Every task uses these eleven fields. <a href="#builder">Open the task builder</a> to write one with live quality checks.</p>${codeBlock(FIELDS.map(([l])=>l+":").join("\n").replace("Type:","Type: Observed | Learning | Proposed | Assigned"),"text")}
   <h2>Types</h2><div class="fgrid">${[["Observed","Something you saw or were told. Not yet acted on."],["Learning","A skill or concept you are building."],["Proposed","An idea or change you would suggest. Not agreed."],["Assigned","Confirmed work with a confirmed owner."]].map(x=>`<div class="panel sm"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join("")}</div>`;
  if(s==="templates"){const mt="Topic / date:\nParticipants:\nContext / objective:\nWhat was explained:\nModeling assumptions / technical decisions:\nOpen questions:\nActions (owner only if confirmed, due date only if known):\nDependencies / risks:\nLinks / evidence:";
   return `<h2>Meeting note ${tag("o")}</h2>${codeBlock(mt,"text")}<h2>Model specification outline ${tag("o")}</h2>${codeBlock("Purpose:\nInputs:\nAssumptions:\nFormulas:\nTiming conventions:\nOutputs:\nLimitations:","text")}<h2>Runbook outline ${tag("o")}</h2>${codeBlock("Setup:\nExecution:\nMonitoring:\nFailure handling:\nValidation:\nSupport contacts:","text")}<h2>Weekly status ${tag("o")}</h2>${codeBlock("Completed:\nIn progress:\nBlockers:\nDecisions needed:\nNext steps:","text")}`}
  if(s==="weekly") return `<p>${tag("o")} Ask these every week. Tick them on the <a href="#board">board</a>.</p><ol class="path big">${["What did I learn about the firm's actual workflow this week?","Which items are confirmed assignments versus observations or ideas?","Which assumptions, owners, or interfaces remain unclear?","What modeling or engineering dependency could block progress?","What can I document now so I do not need to ask the same question twice?","What one Python, SQL, API, or testing skill should I practice next?"].map(x=>`<li><span>${esc(x)}</span></li>`).join("")}</ol>`;
  if(s==="schedule") return `<p>${tag("o")} Personal practice, not a commitment to deliver production changes.</p>${schedule()}<div class="panel callout"><h3>A sharper order ${tag("i")}</h3><p>Contracts first, then a stored baseline, then one thin vertical slice (one synthetic loan, one scenario, one endpoint, one chart). It surfaces integration questions earlier.</p></div>`;
  if(s==="skills") return `<p>${tag("o")} Each skill names the evidence that proves progress.</p>${["P0","P1","P2"].map(p=>`<h2>${p}</h2><div class="fgrid">${FE.skills.filter(x=>x[0]===p).map(x=>`<div class="panel sm"><h3>${esc(x[1])}</h3><p class="muted">${esc(x[2])}</p><p><b>Evidence:</b> ${esc(x[3])}</p></div>`).join("")}</div>`).join("")}`;
  if(s==="glossary") return `<p class="muted">Standard market definitions, not the firm's conventions. Kept light on purpose.</p><div class="tscroll"><table class="grid stack"><thead><tr><th>Term</th><th>Plain meaning</th><th>Engineering view</th></tr></thead><tbody>${FE.glossary.map(g=>`<tr><td><b>${g[0]}</b></td><td>${esc(g[1])}</td><td>${esc(g[2])}</td></tr>`).join("")}</tbody></table></div>`;
  if(s==="fits") return `<p>${tag("i")} The tracker's workflow chain read as a stack, with the modules that touch each layer. Nothing here describes how the firm actually works.</p><div class="stackd">${FE.layers.map(l=>`<div class="lay"><span class="n">${l[0]}</span><b>${l[1]}</b><span>${l[2]}</span><span class="muted">Modules ${l[3]}</span></div>`).join("")}<div class="lay cross"><span class="n">+</span><b>Across all layers</b><span>Testing and reconciliation, run tracking, access, documentation</span></div></div>
   <h2>Where the tracker is thin from an application view</h2><div class="fgrid">${[["No named consumer","Downstream consumers are never broken down."],["No run identity","Nothing ties code version, inputs, assumptions, and scenario set."],["No contract between layers","Inputs and outputs are topics, not versioned schemas."],["No job model","Nothing on how a caller starts a run or learns it finished."],["No access model","Who may see which results is open."],["No freshness expectation","How old a result may be before it is stale."]].map(x=>`<div class="panel sm"><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join("")}</div>`;
  if(s==="questions") return `<p class="muted">Status saves in this browser. Record answers in docs/02-assumptions-and-questions.md.</p><div class="tscroll"><table class="grid stack"><thead><tr><th>ID</th><th>Question</th><th>Layer</th><th>Origin</th><th>Status</th></tr></thead><tbody>${FE.questions.map(q=>`<tr><td><b>${q[0]}</b></td><td>${esc(q[2])}</td><td>${q[3]}</td><td>${q[1]==="Inference"?tag("i"):`<span class="badge">${q[1]}</span>`}</td><td><select data-q="${q[0]}" aria-label="Status of ${q[0]}">${["Open","Asked","Answered"].map(x=>`<option${(S.q[q[0]]||"Open")===x?" selected":""}>${x}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table></div>`;
  return `<ul class="tips">${[["o","The six buckets and tasks are a proposed personal structure, not verified firm processes or assignments."],["o","No confidential portfolio data, proprietary code, credentials, or client details in unapproved tools or external AI services."],["o","Fictional or synthetic data for personal exercises. Follow company policy for production data, code, and documentation."],["o","Confirm ownership, deadlines, and acceptance criteria before treating a task as committed."],["i","Cursor, Claude, Grok, and this site's agent panel are external AI services. Keep firm code and data out of them unless the firm approves."]].map(x=>`<li>${tag(x[0])} ${esc(x[1])}</li>`).join("")}</ul>`;
}
const notFound=()=>`<section class="wrap pagehead"><h1>Page not found</h1><p><a href="#home">Go home</a></p></section>`;

/* ---------- router ---------- */
function route(){
  const h=(location.hash||"#home").slice(1);runHook=null;let html,nav="home";
  if(h==="home"||!h) html=home();
  else if(h==="course") {html=course();nav="course"}
  else if(h.startsWith("module-")) {html=module(+h.slice(7));nav="course"}
  else if(h.startsWith("tool-")) {html=tool(h.slice(5));nav="course"}
  else if(h==="labs") {html=labs();nav="labs"}
  else if(h.startsWith("lab-")) {const id=h.slice(4);nav="labs";html=id==="sql"?labSql():id==="api"?labApi():id==="git"?labGit():E.py[id]?labPy(id):LB[id]&&LB[id].href?(location.hash=LB[id].href,""):notFound()}
  else if(h==="board") {html=board();nav="board"}
  else if(h==="builder") {html=builder();nav="builder"}
  else if(h==="docs"||h.startsWith("docs-")) {html=docs(h.slice(5));nav="docs"}
  else html=notFound();
  $("#main").innerHTML=html;
  $$(".topnav a").forEach(a=>a.classList.toggle("on",a.dataset.nav===nav));
  $("#agentCtx").textContent=CTX.page;
  window.scrollTo(0,0);$("#main").focus({preventScroll:true});
}
window.addEventListener("hashchange",route);

/* ---------- delegated events ---------- */
document.addEventListener("click",e=>{
  const t=e.target.closest("button,a");if(!t)return;
  if(t.dataset.mtab){modTab=t.dataset.mtab;const m=M[+location.hash.slice(8)-1];$("#mbody").innerHTML=modBody(m);$$(".tab").forEach(b=>{b.classList.toggle("on",b.dataset.mtab===modTab);b.setAttribute("aria-selected",b.dataset.mtab===modTab)})}
  else if(t.dataset.labf){labFilter=t.dataset.labf;route()}
  else if(t.dataset.sqlex){sqlI=+t.dataset.sqlex;route()}
  else if(t.dataset.bf){bf.b=t.dataset.bf;route()}
  else if(t.dataset.open){openTask(t.dataset.open)}
  else if(t.dataset.edit){editId=t.dataset.edit;closeModal();if(location.hash==="#builder"&&builder.fill){e.preventDefault();builder.fill(S.tasks.find(x=>x.id===editId));scrollTo(0,0)}}
  else if(t.dataset.dup){const o=S.tasks.find(x=>x.id===t.dataset.dup);S.tasks.push({...o,id:"t"+Date.now().toString(36),title:o.title+" (copy)",col:"todo"});save();route()}
  else if(t.dataset.del){if(t.dataset.confirm!=="1"){t.dataset.confirm="1";t.textContent="Confirm delete";return}S.tasks=S.tasks.filter(x=>x.id!==t.dataset.del);save();closeModal();route();toast("Task deleted")}
  else if(t.dataset.asbuild){const st=allTasks().find(x=>x.id===t.dataset.asbuild);builder.pending={bucket:st.bucket,title:st.title,type:"Learning"};editId=null;closeModal();location.hash="#builder";if(location.hash==="#builder")route()}
  else if(t.dataset.agent){openAgent();askAgent(t.dataset.agent)}
  else if(t.id==="tourBtn"){tour(0)}
  else if(t.id==="newWeek"){S.weekly={};save();route();toast("New week started")}
});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.dataset.task){setCol(t.dataset.task,t.checked?"done":"todo");route()}
  else if(t.dataset.move){setCol(t.dataset.move,t.value);route()}
  else if(t.dataset.q){S.q[t.dataset.q]=t.value;save()}
  else if(t.dataset.wk){S.weekly[t.dataset.wk]=t.checked;save()}
  else if(t.id==="bfType"){bf.type=t.value;route()}
});
document.addEventListener("input",e=>{if(e.target.id==="bfQ"){bf.q=e.target.value;clearTimeout(route.t);route.t=setTimeout(()=>{route();const i=$("#bfQ");i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)}});
let dragId=null;
document.addEventListener("dragstart",e=>{const c=e.target.closest&&e.target.closest(".kcard");if(c){dragId=c.dataset.id;c.classList.add("drag");e.dataTransfer.effectAllowed="move"}});
document.addEventListener("dragend",e=>{$$(".kcard.drag").forEach(c=>c.classList.remove("drag"));$$(".kbody.over").forEach(c=>c.classList.remove("over"))});
document.addEventListener("dragover",e=>{const z=e.target.closest&&e.target.closest("[data-drop]");if(z&&dragId){e.preventDefault();z.classList.add("over")}});
document.addEventListener("dragleave",e=>{const z=e.target.closest&&e.target.closest("[data-drop]");if(z)z.classList.remove("over")});
document.addEventListener("drop",e=>{const z=e.target.closest&&e.target.closest("[data-drop]");if(z&&dragId){e.preventDefault();setCol(dragId,z.dataset.drop);dragId=null;route()}});

/* ---------- modal ---------- */
function modal(html){$("#modalBody").innerHTML=html;$("#modal").hidden=false;$("#modal .x").focus()}
function closeModal(){$("#modal").hidden=true}
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal"||e.target.closest(".x"))closeModal()});

/* ---------- command palette ---------- */
const idx=()=>[["Home","Page","#home"],["Course","Page","#course"],["Practice labs","Page","#labs"],["Board","Page","#board"],["Task builder","Page","#builder"],
 ...DOCS.map(d=>[d[1],"Docs","#docs-"+d[0]]),...M.map(m=>[`Module ${m.n}: ${m.name}`,"Module","#module-"+m.n]),
 ...Object.entries(T).map(([k,t])=>[t.name,"Tool guide","#tool-"+k]),...Object.entries(LB).map(([k,l])=>[l.title,"Lab",l.href||"#lab-"+k]),
 ...FE.glossary.map(g=>[`${g[0]}: ${g[1]}`,"Glossary","#docs-glossary"]),...FE.questions.map(q=>[`${q[0]} ${q[2]}`,"Question","#docs-questions"]),
 ...allTasks().map(t=>[t.title,"Task "+t.bucket,t.starter?"#module-"+t.bucket:"#board"])];
let ksel=0,kres=[];
function openK(){$("#cmdk").hidden=false;const i=$("#kq");i.value="";kdraw();i.focus()}
function closeK(){$("#cmdk").hidden=true}
function kdraw(){const q=$("#kq").value.toLowerCase().trim();kres=idx().filter(x=>!q||x[0].toLowerCase().includes(q)||x[1].toLowerCase().includes(q)).slice(0,40);ksel=0;
 $("#kl").innerHTML=kres.map((x,i)=>`<li role="option" id="ko${i}" aria-selected="${i===ksel}"><a href="${x[2]}"><span>${esc(x[0])}</span><small>${esc(x[1])}</small></a></li>`).join("")||'<li class="muted">No matches</li>'}
$("#kq").addEventListener("input",kdraw);
$("#kq").addEventListener("keydown",e=>{if(e.key==="ArrowDown"||e.key==="ArrowUp"){e.preventDefault();ksel=(ksel+(e.key==="ArrowDown"?1:-1)+kres.length)%Math.max(kres.length,1);$$("#kl li").forEach((l,i)=>l.setAttribute("aria-selected",i===ksel));$("#ko"+ksel)&&$("#ko"+ksel).scrollIntoView({block:"nearest"})}if(e.key==="Enter"&&kres[ksel]){location.hash=kres[ksel][2];closeK()}});
$("#cmdk").addEventListener("click",e=>{if(e.target.id==="cmdk"||e.target.closest("a"))closeK()});
$("#searchBtn").onclick=openK;
document.addEventListener("keydown",e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();$("#cmdk").hidden?openK():closeK()}
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="j"){e.preventDefault();toggleAgent()}
  if(e.key==="Escape"){closeK();closeModal();endTour()}
  if((e.metaKey||e.ctrlKey)&&e.key==="Enter"&&runHook&&!e.target.closest(".CodeMirror,textarea")){e.preventDefault();runHook()}
});

/* ---------- guided tour ---------- */
const TOUR=[["#tourBtn","Welcome","This site teaches the FE work tracker as a course. A quick look at each part."],["[data-nav=course]","Course","Six modules, one per Planner bucket. Each has tools, labs, starter tasks, and tips."],["[data-nav=labs]","Practice labs","SQL, Python, API, and Git labs that run in your browser. Press Review to check your work."],["[data-nav=board]","Board","Every starter task is already here. Drag cards across Not started, In progress, Completed."],["[data-nav=builder]","Task builder","Write tasks in the reusable format and score them before they go into Planner."],["[data-nav=docs]","Docs","How to use, templates, glossary, open questions, and boundaries."],["#searchBtn","Search","Press Cmd K (Ctrl K) to jump to any page, tool, lab, term, or task."],["#agentBtn","Agent","Ask Claude or Grok about the page you are on. It sees your code in labs. Never paste firm data."],["#stats","Your progress","Ticks, lab passes, and answered questions save in this browser."]];
let tstep=-1;
function tour(i){if(location.hash&&location.hash!=="#home"){location.hash="#home";setTimeout(()=>tour(i),60);return}tstep=i;const s=TOUR[i];const el=$(s[0]);if(!el){endTour();return}
  el.scrollIntoView({block:"center",behavior:"instant"});const r=el.getBoundingClientRect();const hl=$("#tourHl"),pop=$("#tourPop");
  $("#tour").hidden=false;hl.style.cssText=`top:${r.top-6}px;left:${r.left-6}px;width:${r.width+12}px;height:${r.height+12}px`;
  pop.innerHTML=`<span class="muted">${i+1} of ${TOUR.length}</span><h3>${s[1]}</h3><p>${s[2]}</p><div class="btnrow"><button class="btn" type="button" id="tSkip">Skip</button>${i?'<button class="btn" type="button" id="tBack">Back</button>':""}<button class="btn pri" type="button" id="tNext">${i<TOUR.length-1?"Next":"Done"}</button></div>`;
  const pw=Math.min(320,innerWidth-32);let top=r.bottom+14,left=Math.min(Math.max(16,r.left),innerWidth-pw-16);if(top+200>innerHeight)top=Math.max(16,r.top-214);pop.style.cssText=`top:${top}px;left:${left}px;width:${pw}px`;
  $("#tNext").onclick=()=>i<TOUR.length-1?tour(i+1):endTour();$("#tSkip").onclick=endTour;if(i)$("#tBack").onclick=()=>tour(i-1);$("#tNext").focus()}
function endTour(){if(tstep<0)return;tstep=-1;$("#tour").hidden=true;S.toured=true;save()}
addEventListener("resize",()=>{if(tstep>=0)tour(tstep)});

/* ---------- agent panel ---------- */
let sampleFn=null,mode="offline";
const vercelOK=/^https?:$/.test(location.protocol)&&!/claude\.ai$|claudeusercontent|localhost$|127\.0\.0\.1$/.test(location.hostname);
if(window.claude&&window.claude.use){window.claude.use("sample").then(f=>{if(f){sampleFn=f;setMode()}}).catch(()=>{})}
function setMode(){const p=S.provider;mode=p==="claude"&&sampleFn?"claude.ai":vercelOK?"vercel":"offline";
  $("#agentMode").textContent=mode==="claude.ai"?"Connected: Claude in claude.ai":mode==="vercel"?`Connected: ${p==="grok"?"Grok":"Claude"} via /api/chat`:p==="grok"&&sampleFn?"Grok needs the Vercel deployment. Using built-in hints.":"Built-in hints. Deploy on Vercel or open in claude.ai for a live model."}
function openAgent(){document.body.classList.add("agent-open");$("#agentBtn").setAttribute("aria-expanded","true");setTimeout(()=>$("#agentIn").focus(),50)}
function toggleAgent(){document.body.classList.contains("agent-open")?(document.body.classList.remove("agent-open"),$("#agentBtn").setAttribute("aria-expanded","false")):openAgent()}
$("#agentBtn").onclick=toggleAgent;$("#agentClose").onclick=toggleAgent;
$("#provider").value=S.provider;$("#provider").onchange=e=>{S.provider=e.target.value;save();setMode()};
const chatEl=()=>$("#chat");
function addMsg(role,text){const d=document.createElement("div");d.className="msg "+role;d.textContent=text;chatEl().appendChild(d);chatEl().scrollTop=chatEl().scrollHeight;return d}
function renderChat(){chatEl().innerHTML="";if(!S.chat.length)addMsg("sys","Ask about the page you are on. In a lab, the agent sees your code and your last review.");S.chat.slice(-30).forEach(m=>addMsg(m.role,m.text))}
const SYS=()=>`You are a patient tutor inside a personal onboarding course for a financial engineering and quant technology role at "the firm" (never name or guess the real organization). The learner is a full stack engineer new to mortgage modeling. Rules: synthetic data only; never invent facts about the firm (owners, systems, deadlines); say plainly when something is a guess; explain finance terms in engineering language; be concise, lead with the answer, use short bullets and small code samples; when reviewing code, say what is right, what is wrong, and what a model owner or code reviewer would push back on.
Current page: ${CTX.page}. ${CTX.detail||""}${CTX.code?"\nLearner's current code or input:\n"+String(CTX.code()||"").slice(0,4000):""}${CTX.review?"\nLast review result: "+CTX.review:""}`;
function offline(q){
  const lab=Object.entries(LB).find(([k,l])=>CTX.page.includes(l.title)||CTX.page.toLowerCase().startsWith(k.split("-")[0]));
  let a=["Built-in hint (no model connected):"];
  if(CTX.page==="SQL lab"){const ex=E.sqlEx[sqlI];a.push(`Exercise ${sqlI+1}: ${ex.h}`,`Why it matters: ${ex.why}`,"Press Show solution to compare, then Review.")}
  else if(CTX.page.startsWith("Tool guide")){const t=Object.values(T).find(x=>CTX.page.endsWith(x.name));if(t)a.push(...t.start.map((s,i)=>`${i+1}. ${s}`))}
  else if(CTX.review)a.push("Your last review: "+CTX.review,"Fix the first failing item, run again, then review.");
  else if(lab)a.push(lab[1].intro);
  else a.push("Start with module 1 on the Course page, then the SQL lab. Use Cmd K to jump anywhere.");
  a.push("","For a live answer, open this site in claude.ai or deploy it on Vercel with /api/chat.");return a.join("\n")}
let busy=false;
async function askAgent(q){
  if(!q||busy)return;
  if(/password|credential|api[ _-]?key|client name|account number|confidential/i.test(q)){addMsg("sys","That looks like it might include sensitive data. Use synthetic examples only.");}
  busy=true;S.chat.push({role:"user",text:q});addMsg("user",q);const out=addMsg("bot","Thinking...");setMode();
  const hist=S.chat.slice(-10).map(m=>({role:m.role==="user"?"user":"assistant",content:m.text}));
  hist[hist.length-1]={role:"user",content:SYS()+"\n\nQuestion: "+q};
  let text="";
  try{
    if(mode==="claude.ai"){const r=await sampleFn(hist,{cache:false,modelTier:"default",onText:({text:t})=>{out.textContent=t;chatEl().scrollTop=chatEl().scrollHeight}});text=r.text}
    else if(mode==="vercel"){const r=await fetch("/api/chat",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({provider:S.provider,messages:hist})});if(!r.ok)throw new Error("HTTP "+r.status);text=(await r.json()).text}
    else text=offline(q);
  }catch(e){text=offline(q)+`\n\n(Live model unavailable: ${e.message||e.code||"error"})`}
  out.textContent=text;S.chat.push({role:"bot",text});S.chat=S.chat.slice(-40);save();busy=false;
}
$("#agentForm").onsubmit=e=>{e.preventDefault();const v=$("#agentIn").value.trim();$("#agentIn").value="";askAgent(v)};
$("#agentIn").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();$("#agentForm").requestSubmit()}});
$("#agentChips").onclick=e=>{const b=e.target.closest("[data-q]");if(b)askAgent(b.dataset.q)};
$("#agentClear").onclick=()=>{S.chat=[];save();renderChat()};
renderChat();setMode();

route();
if(!S.toured&&(!location.hash||location.hash==="#home"))setTimeout(()=>{if($("#tourBtn"))toast("New here? Take the 1 minute tour.")},800);
}
