/* Lab engines: SQL (sql.js), Python (Pyodide), simulated API, simulated Git. All data is synthetic. */
(function(){
const L = FE.labEngines = {};

/* ---------- Synthetic loan book for the SQL lab ---------- */
const LOANS = [
 ["L-1001","30Y fixed",325000,6.50,360,"Active","TX"],
 ["L-1002","30Y fixed",412500,6.875,360,"Active","CA"],
 ["L-1003","15Y fixed",188000,5.75,180,"Active","OH"],
 ["L-1004","30Y fixed",276400,7.125,360,"Active","FL"],
 ["L-1005","ARM 5/1",515000,6.25,360,"Delinquent 30","WA"],
 ["L-1006","15Y fixed",142300,5.50,180,"Active","GA"],
 ["L-1007","30Y fixed",298900,null,360,"Active","NC"],
 ["L-1008","ARM 5/1",0,6.00,360,"Paid off","AZ"]];
const SCEN = [["BASE","Base case",8,1,35],["SLOW","Slow prepay",2,0.5,30],["FAST","Fast prepay",20,2,40]];
const PERIODS = 24;
function cashRows(){
  const rows=[];
  for(const l of LOANS){
    if(l[3]==null||l[2]<=0) continue;
    for(const s of SCEN){
      const r=l[3]/1200, smm=1-Math.pow(1-s[2]/100,1/12), mdr=1-Math.pow(1-s[3]/100,1/12);
      let bal=l[2];
      for(let t=1;t<=PERIODS;t++){
        const rem=l[4]-t+1, pmt=bal*r/(1-Math.pow(1+r,-rem)), int=bal*r, sch=pmt-int;
        const after=bal-sch, pre=after*smm, def=after*mdr, loss=def*s[4]/100;
        const R=x=>Math.round(x*100)/100;
        const b=R(bal),sc=R(sch),pr=R(pre),df=R(def);
        let endR=R(b-sc-pr-df);
        if(l[0]==="L-1004"&&s[0]==="BASE"&&t===7) endR=R(endR+125); /* planted reconciliation break */
        rows.push([l[0],s[0],t,b,R(int),sc,pr,df,R(loss),endR]);
        bal=endR;
      }
    }
  }
  return rows;
}
L.sqlSchema = `loans(loan_id TEXT, product_type TEXT, upb_usd REAL, coupon_annual_pct REAL, term_months INT, status TEXT, state TEXT)
scenarios(scenario_id TEXT, name TEXT, cpr_annual_pct REAL, cdr_annual_pct REAL, severity_pct REAL)
cashflows(loan_id TEXT, scenario_id TEXT, period INT, beg_balance REAL, interest REAL, sched_principal REAL, prepay REAL, default_amt REAL, loss REAL, end_balance REAL)`;

L.sqlEx = [
{t:"Filter: large active loans",p:"List every Active loan with a UPB above 300,000. Show loan_id, product_type, upb_usd.",
 s:"SELECT loan_id, product_type, upb_usd\nFROM loans\nWHERE ",
 a:"SELECT loan_id, product_type, upb_usd FROM loans WHERE status = 'Active' AND upb_usd > 300000",ord:false,
 h:"Two conditions joined with AND. Text values go in single quotes.",
 why:"Filtering inputs is the first step of tracing a loan (workstream 1, task 1)."},
{t:"Aggregate: UPB by product",p:"Total UPB by product_type, largest first. Two columns: product_type and total_upb.",
 s:"SELECT product_type, SUM(upb_usd) AS total_upb\nFROM loans\n",
 a:"SELECT product_type, SUM(upb_usd) AS total_upb FROM loans GROUP BY product_type ORDER BY total_upb DESC",ord:true,
 h:"GROUP BY the column you are not summing, then ORDER BY the alias DESC.",
 why:"Portfolio summaries are how risk users read a book."},
{t:"Join: interest and prepayment under fast prepay",p:"Using the scenario named 'Fast prepay' (join to scenarios by name, not by ID), total interest and prepay per loan. Columns: loan_id, interest, prepay.",
 s:"SELECT c.loan_id, SUM(c.interest) AS interest, SUM(c.prepay) AS prepay\nFROM cashflows c\nJOIN scenarios s ON ",
 a:"SELECT c.loan_id, SUM(c.interest), SUM(c.prepay) FROM cashflows c JOIN scenarios s ON s.scenario_id = c.scenario_id WHERE s.name = 'Fast prepay' GROUP BY c.loan_id",ord:false,
 h:"Join on scenario_id, filter on s.name, group by loan.",
 why:"Tracing a scenario through cash flows (workstream 2, task 4)."},
{t:"Data quality: missing inputs",p:"Find loans that cannot be modeled: coupon is missing or UPB is zero or less. Show loan_id, upb_usd, coupon_annual_pct.",
 s:"SELECT loan_id, upb_usd, coupon_annual_pct\nFROM loans\nWHERE ",
 a:"SELECT loan_id, upb_usd, coupon_annual_pct FROM loans WHERE coupon_annual_pct IS NULL OR upb_usd <= 0",ord:false,
 h:"Missing is NULL, and NULL needs IS NULL, never = NULL.",
 why:"Missing inputs are one of the risk output checks in workstream 6."},
{t:"Reconcile: find the balance break",p:"Every row should satisfy beg_balance - sched_principal - prepay - default_amt = end_balance, within 0.01. Return loan_id, scenario_id, period, and the difference as diff for any row that breaks.",
 s:"SELECT loan_id, scenario_id, period,\n       beg_balance - sched_principal - prepay - default_amt - end_balance AS diff\nFROM cashflows\nWHERE ",
 a:"SELECT loan_id, scenario_id, period, beg_balance - sched_principal - prepay - default_amt - end_balance AS diff FROM cashflows WHERE ABS(beg_balance - sched_principal - prepay - default_amt - end_balance) > 0.01",ord:false,
 h:"Use ABS(...) > 0.01. Never compare money with exact equality.",
 why:"Reconciliation within a tolerance is the gate for every refactor (workstream 3, key safeguard)."}];

let sqlDb=null, sqlLoading=null;
const loadScript=src=>new Promise((res,rej)=>{const s=document.createElement("script");s.src=src;s.onload=res;s.onerror=()=>rej(new Error("Could not load "+src));document.head.appendChild(s)});
L.sqlInit = async()=>{
  if(sqlDb) return sqlDb;
  if(!sqlLoading) sqlLoading=(async()=>{
    await loadScript("https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/sql-asm.js");
    const SQL=await window.initSqlJs();
    const db=new SQL.Database();
    db.run("CREATE TABLE loans(loan_id TEXT, product_type TEXT, upb_usd REAL, coupon_annual_pct REAL, term_months INT, status TEXT, state TEXT); CREATE TABLE scenarios(scenario_id TEXT, name TEXT, cpr_annual_pct REAL, cdr_annual_pct REAL, severity_pct REAL); CREATE TABLE cashflows(loan_id TEXT, scenario_id TEXT, period INT, beg_balance REAL, interest REAL, sched_principal REAL, prepay REAL, default_amt REAL, loss REAL, end_balance REAL);");
    const ins=(t,n,rows)=>{const st=db.prepare(`INSERT INTO ${t} VALUES (${Array(n).fill("?").join(",")})`);rows.forEach(r=>st.run(r));st.free()};
    ins("loans",7,LOANS);ins("scenarios",5,SCEN);ins("cashflows",10,cashRows());
    sqlDb=db;return db;})();
  return sqlLoading;
};
L.sqlRun = async q=>{const db=await L.sqlInit();return db.exec(q)};
const norm=v=>typeof v==="number"?Math.round(v*100)/100:v;
L.sqlCheck = async(q,i)=>{
  const ex=L.sqlEx[i];let mine,ref;
  try{mine=await L.sqlRun(q)}catch(e){return {ok:false,msg:"Your query has an error: "+e.message}}
  ref=await L.sqlRun(ex.a);
  const m=mine.length?mine[mine.length-1]:{columns:[],values:[]}, r=ref[0]||{columns:[],values:[]};
  const notes=[];
  if(/select\s+\*/i.test(q)) notes.push("Avoid SELECT *: name the columns so the output contract is explicit.");
  if(/=\s*null/i.test(q)) notes.push("= NULL is never true. Use IS NULL.");
  if(/\blimit\b/i.test(q)) notes.push("SQL Server uses TOP n instead of LIMIT n.");
  if(m.columns.length!==r.columns.length) return {ok:false,msg:`Expected ${r.columns.length} columns, got ${m.columns.length}.`,notes};
  const key=row=>JSON.stringify(row.map(norm));
  let a=m.values.map(key), b=r.values.map(key);
  if(!ex.ord){a=a.slice().sort();b=b.slice().sort()}
  if(a.length!==b.length) return {ok:false,msg:`Expected ${b.length} rows, got ${a.length}.`,notes};
  const same=a.every((x,j)=>x===b[j]);
  if(!same) return {ok:false,msg:ex.ord?"Rows or their order differ from the expected result.":"The rows differ from the expected result.",notes};
  return {ok:true,msg:"Matches the expected result.",notes};
};

/* ---------- Pyodide ---------- */
let py=null, pyLoading=null;
L.pyInit = async(onStatus)=>{
  if(py) return py;
  if(!pyLoading) pyLoading=(async()=>{
    onStatus&&onStatus("Loading Python runtime (first time only, about 10 MB)...");
    await loadScript("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");
    const p=await window.loadPyodide({indexURL:"https://cdn.jsdelivr.net/pyodide/v0.26.4/full/"});
    onStatus&&onStatus("Loading NumPy and pandas...");
    await p.loadPackage(["numpy","pandas"]);
    py=p;return p;})();
  try{return await pyLoading}catch(e){pyLoading=null;throw e}
};
L.pyRun = async(code,after,onStatus)=>{
  const p=await L.pyInit(onStatus);
  let out="";
  p.setStdout({batched:s=>out+=s+"\n"});p.setStderr({batched:s=>out+=s+"\n"});
  p.globals.set("SRC",code);
  let res=null,err=null;
  try{
    await p.runPythonAsync("__ns = {}\nexec(SRC, __ns)",{globals:p.globals});
    if(after){const r=await p.runPythonAsync(after,{globals:p.globals});res=r&&r.toJs?r.toJs():r}
  }catch(e){err=String(e.message||e).split("\n").filter(Boolean).slice(-6).join("\n")}
  return {out,res,err};
};

L.py = {
"py-amort":{
starter:`import numpy as np
import pandas as pd

def cpr_to_smm(cpr_annual: float) -> float:
    """Annual CPR as a decimal (0.08 = 8%) to a monthly SMM."""
    # TODO: SMM = 1 - (1 - CPR) ** (1 / 12)
    return 0.0

def project(upb: float, rate_annual: float, term_months: int, cpr_annual: float) -> pd.DataFrame:
    """Monthly cash flows. Period 1 is the first payment.
    Order within a month: interest, scheduled principal, then prepayment
    on the balance left after scheduled principal."""
    r = rate_annual / 12
    smm = cpr_to_smm(cpr_annual)
    rows, bal = [], upb
    for t in range(1, term_months + 1):
        remaining = term_months - t + 1
        pmt = bal * r / (1 - (1 + r) ** -remaining)
        interest = bal * r
        sched = pmt - interest
        prepay = 0.0  # TODO: apply smm to (bal - sched)
        end = bal - sched - prepay
        rows.append(dict(period=t, beg=bal, interest=interest, sched=sched, prepay=prepay, end=end))
        bal = end
    return pd.DataFrame(rows)

for cpr in (0.0, 0.08, 0.20):
    df = project(300_000, 0.065, 360, cpr)
    paid = df.sched + df.prepay
    wal = (df.period * paid).sum() / paid.sum() / 12
    print(f"CPR {cpr:>4.0%}   final balance {df.end.iloc[-1]:>9.2f}   WAL {wal:5.2f} years")
`,
solution:`    return 1 - (1 - cpr_annual) ** (1 / 12)
...
        prepay = (bal - sched) * smm`,
check:`import json
R=[]
def chk(ok,msg): R.append([bool(ok),msg])
project=__ns.get("project"); cpr_to_smm=__ns.get("cpr_to_smm")
try:
    s=cpr_to_smm(0.08); chk(abs(s-(1-(1-0.08)**(1/12)))<1e-9,"cpr_to_smm(0.08) equals 1 - 0.92^(1/12), about 0.006924")
except Exception as e: chk(False,f"cpr_to_smm raised {e!r}")
try:
    d0=project(300000,0.065,360,0.0)
    pmt=300000*(0.065/12)/(1-(1+0.065/12)**-360)
    chk(abs((d0.interest+d0.sched).iloc[0]-pmt)<0.01,f"Month 1 payment matches the annuity formula ({pmt:,.2f})")
    chk(abs(d0.end.iloc[-1])<0.01,"At 0% CPR the balance amortizes to zero at month 360")
    d2=project(300000,0.065,360,0.20)
    chk(d2.prepay.sum()>0,"At 20% CPR prepayments are positive")
    chk(abs(d2.sched.sum()+d2.prepay.sum()-300000)<0.01,"Scheduled principal plus prepayment returns the full UPB (reconciles)")
    chk((d2.end>=-0.01).all(),"Balance never goes negative")
    w=lambda d:(d.period*(d.sched+d.prepay)).sum()/(d.sched+d.prepay).sum()/12
    d1=project(300000,0.065,360,0.08)
    chk(w(d0)>w(d1)>w(d2),f"WAL falls as CPR rises ({w(d0):.2f} > {w(d1):.2f} > {w(d2):.2f} years)")
except Exception as e: chk(False,f"project raised {e!r}")
json.dumps(R)`},
"py-test":{
starter:`# Preloaded: project(upb, rate_annual, term_months, cpr_annual) -> DataFrame
#            with columns period, beg, interest, sched, prepay, end
#            cpr_to_smm(cpr_annual) -> float
# Write tests named test_*. Review runs them against the real engine
# and against three engines with planted bugs. Good tests catch all three.

def test_balance_never_negative():
    df = project(250_000, 0.06, 360, 0.10)
    assert (df.end >= -0.01).all()

def test_principal_returns_upb():
    # TODO: with no losses, sched + prepay sums to the starting UPB (tolerance 0.01)
    pass

def test_amortizes_to_zero():
    # TODO: the last end balance is zero within 0.01, and there are term_months rows
    pass

def test_cpr_unit_conversion():
    # TODO: 1 - (1 - smm) ** 12 gives back the annual CPR
    pass
`,
solution:`def test_principal_returns_upb():
    df = project(300_000, 0.065, 360, 0.08)
    assert abs(df.sched.sum() + df.prepay.sum() - 300_000) < 0.01

def test_amortizes_to_zero():
    df = project(300_000, 0.065, 360, 0.08)
    assert len(df) == 360 and abs(df.end.iloc[-1]) < 0.01

def test_cpr_unit_conversion():
    smm = cpr_to_smm(0.08)
    assert abs(1 - (1 - smm) ** 12 - 0.08) < 1e-12`,
check:`import json, pandas as pd
def make_engine(bug=None):
    def cpr_to_smm(c):
        return c/12 if bug=="units" else 1-(1-c)**(1/12)
    def project(upb, rate_annual, term_months, cpr_annual):
        r=rate_annual/12; smm=cpr_to_smm(cpr_annual); rows=[]; bal=upb
        last=term_months-1 if bug=="offbyone" else term_months
        for t in range(1,last+1):
            rem=term_months-t+1
            pmt=bal*r/(1-(1+r)**-rem)
            i=bal*r; s=pmt-i; p=(bal-s)*smm
            e=bal-s if bug=="noprepay" else bal-s-p
            rows.append(dict(period=t,beg=bal,interest=i,sched=s,prepay=p,end=e)); bal=e
        return pd.DataFrame(rows)
    return project, cpr_to_smm
def run(bug):
    pj,cs=make_engine(bug); ns={"project":pj,"cpr_to_smm":cs,"pd":pd}
    import numpy as np; ns["np"]=np
    exec(SRC, ns)
    res={}
    for k,v in list(ns.items()):
        if k.startswith("test_") and callable(v):
            try:
                v(); res[k]=[True,""]
            except AssertionError as e: res[k]=[False,"assertion failed"]
            except Exception as e: res[k]=[False,repr(e)]
    return res
json.dumps({"real":run(None),"units":run("units"),"noprepay":run("noprepay"),"offbyone":run("offbyone")})`},
"py-bench":{
starter:`import numpy as np

# loop_balances(upb, rate_annual, term, cprs) is preloaded: the slow,
# scenario by scenario reference. Make this version match it, faster.

def vector_balances(upb, rate_annual, term, cprs):
    """Month end balances shaped (n_scenarios, term)."""
    cprs = np.asarray(cprs, dtype=float)
    r = rate_annual / 12
    smm = cprs  # TODO: convert annual CPR to monthly SMM, elementwise
    bal = np.full(cprs.shape, float(upb))
    out = np.empty((cprs.size, term))
    for t in range(term):            # loop over months, not scenarios
        rem = term - t
        pmt = bal * r / (1 - (1 + r) ** -rem)
        sched = pmt - bal * r
        bal = bal - sched - (bal - sched) * smm
        out[:, t] = bal
    return out
`,
solution:`    smm = 1 - (1 - cprs) ** (1 / 12)`,
check:`import json, time, numpy as np
def loop_balances(upb, rate_annual, term, cprs):
    r=rate_annual/12; out=[]
    for c in cprs:
        smm=1-(1-c)**(1/12); bal=upb; path=[]
        for t in range(term):
            rem=term-t; pmt=bal*r/(1-(1+r)**-rem); s=pmt-bal*r
            bal=bal-s-(bal-s)*smm; path.append(bal)
        out.append(path)
    return np.array(out)
vb=__ns.get("vector_balances")
rng=np.random.default_rng(7); rows=[]
for n in (10,100,1000):
    c=rng.uniform(0,0.3,n)
    t0=time.perf_counter(); a=loop_balances(300000,0.065,360,c); t1=time.perf_counter()
    b=vb(300000,0.065,360,c); t2=time.perf_counter()
    diff=float(np.max(np.abs(a-b)))
    rows.append([n,round((t1-t0)*1000,1),round((t2-t1)*1000,1),diff,bool(diff<1e-6)])
json.dumps(rows)`}
};

/* ---------- Simulated run API ---------- */
const api={runs:{},n:0,done:{}};
L.api=api;
const J=(status,body)=>({status,body});
api.reset=()=>{api.runs={};api.n=0;api.done={}};
api.handle=(method,url,raw)=>{
  const u=new URL(url,"https://api.example.test"); const p=u.pathname.replace(/\/+$/,"");
  let m;
  if(p==="/v1/runs"){
    if(method!=="POST") return J(405,{detail:"Method not allowed. POST to submit a run."});
    let b; try{b=JSON.parse(raw||"{}")}catch(e){api.done.e400=1;return J(400,{detail:"Body is not valid JSON: "+e.message})}
    const errs=[];
    if(!Array.isArray(b.loan_ids)||!b.loan_ids.length) errs.push({loc:["body","loan_ids"],msg:"must be a non empty list"});
    else b.loan_ids.forEach((x,i)=>{if(!/^L-\d{4}$/.test(x)) errs.push({loc:["body","loan_ids",i],msg:"must look like L-1001"})});
    const ok=["BASE","SLOW","FAST"];
    if(!Array.isArray(b.scenario_ids)||!b.scenario_ids.length) errs.push({loc:["body","scenario_ids"],msg:"must be a non empty list"});
    else b.scenario_ids.forEach((x,i)=>{if(!ok.includes(x)) errs.push({loc:["body","scenario_ids",i],msg:"unknown scenario, use BASE, SLOW or FAST"})});
    if(typeof b.assumption_version!=="string"||!/^v\d+(\.\d+)*$/.test(b.assumption_version)) errs.push({loc:["body","assumption_version"],msg:"required, like v3 or v3.1"});
    if(errs.length){api.done.e422=1;return J(422,{detail:errs})}
    const id="run_"+String(++api.n).padStart(4,"0");
    api.runs[id]={run_id:id,status:"queued",polls:0,loan_ids:b.loan_ids,scenario_ids:b.scenario_ids,assumption_version:b.assumption_version};
    api.done.submit=1;
    return J(202,{run_id:id,status:"queued",links:{self:`/v1/runs/${id}`,results:`/v1/runs/${id}/results`}});
  }
  if((m=p.match(/^\/v1\/runs\/([^/]+)$/))){
    if(method!=="GET") return J(405,{detail:"Method not allowed"});
    const r=api.runs[m[1]]; if(!r){api.done.e404=1;return J(404,{detail:`Run ${m[1]} not found`})}
    r.polls++; r.status=r.polls>=2?"succeeded":"running";
    if(r.status==="succeeded") api.done.poll=1;
    return J(200,{run_id:r.run_id,status:r.status,progress:r.status==="succeeded"?1:0.5,loan_count:r.loan_ids.length,scenario_count:r.scenario_ids.length,assumption_version:r.assumption_version,code_version:"git:3f9c2ab (synthetic)"});
  }
  if((m=p.match(/^\/v1\/runs\/([^/]+)\/results$/))){
    if(method!=="GET") return J(405,{detail:"Method not allowed"});
    const r=api.runs[m[1]]; if(!r){api.done.e404=1;return J(404,{detail:`Run ${m[1]} not found`})}
    if(r.status!=="succeeded"){api.done.e409=1;return J(409,{detail:`Run is ${r.status}. Poll GET /v1/runs/${r.run_id} until it succeeds.`})}
    const page=+(u.searchParams.get("page")||1), size=+(u.searchParams.get("page_size")||25);
    if(!(size>=1&&size<=100)) {api.done.e422=1;return J(422,{detail:[{loc:["query","page_size"],msg:"must be between 1 and 100"}]})}
    const all=[];r.loan_ids.forEach(l=>r.scenario_ids.forEach(s=>{for(let t=1;t<=12;t++)all.push({loan_id:l,scenario_id:s,period:t,end_balance_usd:Math.round((300000-t*(s==="FAST"?3100:s==="BASE"?1700:900))*100)/100})}));
    const items=all.slice((page-1)*size,page*size);
    if(page>=2&&items.length) api.done.page2=1;
    return J(200,{run_id:r.run_id,page,page_size:size,total:all.length,next:page*size<all.length?`/v1/runs/${r.run_id}/results?page=${page+1}&page_size=${size}`:null,items});
  }
  api.done.e404=1;return J(404,{detail:"No such endpoint. Try POST /v1/runs"});
};
api.missions=[["submit","Submit a valid run and get 202 Accepted"],["e422","Send a bad request and read the 422 validation errors"],["e409","Ask for results before the run finishes and get 409"],["poll","Poll the run until its status is succeeded"],["page2","Fetch page 2 of the results"],["e404","Request a run ID that does not exist and get 404"]];

/* ---------- Simulated Git ---------- */
const g=L.git={};
g.reset=()=>{Object.assign(g,{branch:"main",branches:["main"],mod:new Set(),staged:new Set(),commits:[{h:"a1c9e03",m:"Initial synthetic loan model",b:"main"}],tested:true,pushed:false,warnMain:false,files:["README.md","cashflows.py","scenarios.py","tests/test_cashflows.py"]})};
g.reset();
const hash=()=>Math.random().toString(16).slice(2,9);
g.exec=line=>{
  const a=line.trim().match(/"[^"]*"|'[^']*'|\S+/g)||[]; const q=s=>s&&s.replace(/^["']|["']$/g,"");
  const c=a.join(" ");
  if(!a.length) return "";
  if(c==="help") return "Commands: ls, edit <file>, pytest, git status, git diff, git branch, git switch -c <name>, git checkout -b <name>, git switch <name>, git add <file|.>, git commit -m \"message\", git log --oneline, git push, clear";
  if(c==="ls") return g.files.join("\n");
  if(a[0]==="edit"){const f=a[1];if(!g.files.includes(f))return `edit: ${f||"(none)"}: no such file`;g.mod.add(f);g.tested=false;return `Opened ${f}, made a change, saved. (simulated)`}
  if(a[0]==="pytest"){g.tested=true;return "tests/test_cashflows.py ....... [100%]\n7 passed in 0.42s"}
  if(a[0]!=="git") return `${a[0]}: command not found. Type help.`;
  const sub=a[1];
  if(sub==="status"){const s=[`On branch ${g.branch}`];if(g.staged.size)s.push("Changes to be committed:\n"+[...g.staged].map(f=>"  modified: "+f).join("\n"));const un=[...g.mod].filter(f=>!g.staged.has(f));if(un.length)s.push("Changes not staged for commit:\n"+un.map(f=>"  modified: "+f).join("\n"));if(!g.mod.size)s.push("nothing to commit, working tree clean");return s.join("\n")}
  if(sub==="diff"){if(!g.mod.size)return "";return [...g.mod].map(f=>`diff --git a/${f} b/${f}\n@@ -12,7 +12,7 @@\n-    bal = bal - sched - prepay\n+    bal = apply_month(bal, sched, prepay)  # simulated`).join("\n")}
  if(sub==="branch") return g.branches.map(b=>(b===g.branch?"* ":"  ")+b).join("\n");
  if((sub==="switch"&&a[2]==="-c")||(sub==="checkout"&&a[2]==="-b")){const n=a[3];if(!n)return "fatal: branch name required";if(g.branches.includes(n))return `fatal: a branch named '${n}' already exists`;g.branches.push(n);g.branch=n;return `Switched to a new branch '${n}'`}
  if(sub==="switch"||sub==="checkout"){const n=a[2];if(!g.branches.includes(n))return `fatal: invalid reference: ${n}`;g.branch=n;return `Switched to branch '${n}'`}
  if(sub==="add"){const f=a[2];if(!f)return "Nothing specified, nothing added.";if(f==="."||f==="-A"){g.mod.forEach(x=>g.staged.add(x));return ""}if(!g.mod.has(f))return `No changes in ${f}`;g.staged.add(f);return ""}
  if(sub==="commit"){const i=a.indexOf("-m");const m=q(a[i+1]);if(i<0||!m)return "Aborting commit: use git commit -m \"message\"";if(!g.staged.size)return "nothing added to commit";const h=hash();g.commits.push({h,m,b:g.branch,tested:g.tested,files:[...g.staged]});g.staged.forEach(f=>g.mod.delete(f));const n=g.staged.size;g.staged.clear();if(g.branch==="main")g.warnMain=true;return `[${g.branch} ${h}] ${m}\n ${n} file${n>1?"s":""} changed`+(g.tested?"":"\nwarning (lab): you committed without running pytest after your last change")+(g.branch==="main"?"\nwarning (lab): you committed directly on main":"")}
  if(sub==="log") return g.commits.slice().reverse().map(x=>`${x.h} ${x.m}`).join("\n");
  if(sub==="push"){if(g.branch==="main")return "Rejected (lab): push a feature branch, not main.";if(!g.commits.some(x=>x.b===g.branch&&x.h!=="a1c9e03"))return "Nothing to push yet: commit on this branch first.";g.pushed=true;return `To origin\n * [new branch] ${g.branch} -> ${g.branch}\nOpen a pull request for '${g.branch}' and ask the model owner to review. (simulated)`}
  return `git: '${sub}' is not supported in this lab. Type help.`;
};
const bad=/^(fix|wip|update|changes?|stuff|misc|test)\.?$/i;
g.missions=()=>{const mine=g.commits.filter(x=>x.h!=="a1c9e03"&&x.b!=="main");return [
 [g.branch!=="main"&&mine.length>0,"Work on a feature branch, not main"],
 [mine.length>0&&mine.every(x=>x.tested),"Run pytest after every change, before each commit"],
 [mine.length>0&&mine.every(x=>x.m.length>=12&&!bad.test(x.m)),"Commit messages say what changed (12+ characters, not 'fix' or 'wip')"],
 [mine.length>=2,"Two separate commits: the refactor first, then the logic change"],
 [g.pushed,"Push the branch to open a pull request for review"],
 [!g.warnMain,"Never commit directly on main"]]};
})();
