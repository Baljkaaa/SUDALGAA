import {useEffect,useMemo,useRef,useState} from 'react';
import {TASKS,score,comp,num,mean} from './games.js';
import {saveSession,localSessions,loadRemote} from './storage.js';
import {COLS,SHOW,get,download} from './analysis.js';
import {translations} from './i18n.js';

const Bar=({l,v,c='var(--acc)'})=>(
  <div className="barrow"><span>{l}</span>
    <div className="bar"><i style={{width:Math.max(0,Math.min(100,v))+'%',background:c}}/></div>
    <span className="mut">{Math.round(v)}</span></div>);
const Bars=({sc,labels})=>Object.keys(labels).map(k=><Bar key={k} l={labels[k]} v={num(sc[k])}/>);

function Play({sessions,onSaved,t}){
  const [pid,setPid]=useState(''),[cohort,setCohort]=useState(''),[ok,setOk]=useState(false),[msg,setMsg]=useState('');
  const [phase,setPhase]=useState('setup'),[i,setI]=useState(0),[res,setRes]=useState(null);
  const stage=useRef(null),go=useRef(null);
  async function start(){
    const p=pid.trim().replace(/[^\w-]/g,'').slice(0,24);
    if(!p)return setMsg(t.play.participantRequired);
    if(!ok)return setMsg(t.play.consentRequired);
    const c=cohort.trim().replace(/[^\w -]/g,'').slice(0,24),m={};
    for(let k=0;k<TASKS.length;k++){
      setI(k);setPhase('intro');await new Promise(r=>{go.current=r});
      setPhase('play');await new Promise(r=>setTimeout(r,30));
      stage.current.replaceChildren();
      m[TASKS[k].k]=await TASKS[k].f(stage.current,t.game);
    }
    const sc=score(m),n=sessions.filter(x=>x.pid===p).length+1;
    const s={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),pid:p,cohort:c,n,ts:Date.now(),
      date:new Date().toISOString().slice(0,16).replace('T',' '),m,scores:sc,composite:comp(sc)};
    const where=await saveSession(s);onSaved(s);setRes({s,where});setPhase('done');
  }
  if(phase==='intro')return(<div className="panel"><div className="mut">{t.play.gameCount(i+1,TASKS.length)}</div><h2>{t.tasks[i].title}</h2><p>{t.tasks[i].description}</p>
    <button className="btn pri panel-action" onClick={()=>go.current()}>{t.play.start}</button></div>);
  if(phase==='play')return(<div className="panel"><h3>{i+1}/{TASKS.length} · {t.tasks[i].title}</h3><div ref={stage}/></div>);
  if(phase==='done')return(<div className="panel"><h2>{t.play.sessionComplete(res.s.n)} · {t.play.composite} {res.s.composite}/100</h2><Bars sc={res.s.scores} labels={t.labels}/>
    <p className="mut">{res.where==='server'?t.play.savedServer:t.play.savedLocal}</p>
    <button className="btn pri" onClick={()=>{setPhase('setup');setMsg('')}}>{t.play.back}</button></div>);
  return(<div className="panel"><h2>{t.play.newSession}</h2>
    <label>{t.play.participantCode}<input type="text" value={pid} onChange={e=>setPid(e.target.value)} placeholder={t.play.participantPlaceholder} maxLength={24} autoComplete="off"/></label>
    <label>{t.play.cohort}<input type="text" value={cohort} onChange={e=>setCohort(e.target.value)} placeholder={t.play.cohortPlaceholder} maxLength={24} autoComplete="off"/></label>
    <label className="chk"><input type="checkbox" checked={ok} onChange={e=>setOk(e.target.checked)}/><span>{t.play.consent}</span></label>
    <button className="btn pri panel-action" onClick={start}>{t.play.startGames}</button>
    <p className="mut">{msg}</p>
    <p className="mut">{t.play.sameCode}</p></div>);
}

function Chart({own,grp,maxN,t}){
  const W=600,H=210,X=n=>40+(n-1)*(W-60)/Math.max(1,maxN-1),Y=v=>H-30-(v/100)*(H-50);
  const Line=({pts,c})=>pts.length?(<g><path d={pts.map((p,i)=>`${i?'L':'M'}${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`).join(' ')} fill="none" stroke={c} strokeWidth="2.5"/>
    {pts.map(p=><circle key={p[0]} cx={X(p[0])} cy={Y(p[1])} r="4" fill={c}/>)}</g>):null;
  return(<svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={t.chart.aria}>
    {[0,50,100].map(v=><g key={v}><line x1="40" x2={W-20} y1={Y(v)} y2={Y(v)} stroke="var(--line)"/><text x="6" y={Y(v)+4}>{v}</text></g>)}
    {Array.from({length:maxN},(_,i)=><text key={i} x={X(i+1)-3} y={H-10}>{i+1}</text>)}
    <Line pts={grp} c="var(--c2)"/><Line pts={own} c="var(--acc)"/>
    <text x={W/2-40} y={H-1}>{t.chart.sessionNumber}</text></svg>);
}

function Compare({sessions,t}){
  const pids=useMemo(()=>[...new Set(sessions.map(s=>String(s.pid)))].sort(),[sessions]);
  const [sel,setSel]=useState('');
  if(!sessions.length)return <div className="panel"><p className="mut">{t.compare.noSessions}</p></div>;
  const pid=pids.includes(sel)?sel:pids[0];
  const mine=sessions.filter(s=>String(s.pid)===pid).sort((a,b)=>num(a.n)-num(b.n));
  const maxN=Math.max(2,...sessions.map(s=>num(s.n)));
  const own=mine.map(s=>[num(s.n),num(s.composite)]);
  const grp=[];for(let n=1;n<=maxN;n++){const v=sessions.filter(s=>num(s.n)===n).map(s=>num(s.composite));if(v.length)grp.push([n,mean(v)])}
  const first=mine[0],last=mine[mine.length-1];
  const by={};sessions.forEach(s=>{const c=String(s.cohort||t.compare.none);(by[c]=by[c]||[]).push(s)});
  const avg=(a,p)=>Math.round(mean(a.map(s=>num(get(s,p)))));
  return(<>
    <div className="panel"><h2>{t.compare.trend}</h2>
      <select value={pid} onChange={e=>setSel(e.target.value)}>{pids.map(p=><option key={p}>{p}</option>)}</select>
      <Chart own={own} grp={grp} maxN={maxN} t={t}/>
      <div className="key"><span><i style={{background:'var(--acc)'}}/>{t.chart.selected}</span><span><i style={{background:'var(--c2)'}}/>{t.chart.groupMean}</span></div></div>
    <div className="panel"><h2>{t.compare.firstLatestGroup}</h2>
      {Object.keys(t.labels).map(k=>(<div key={k} style={{margin:'10px 0'}}><div className="mut">{t.labels[k]}</div>
        <Bar l={t.compare.first} v={num(first.scores?.[k])} c="var(--mut)"/>
        <Bar l={t.compare.latest} v={num(last.scores?.[k])}/>
        <Bar l={t.compare.mean} v={mean(sessions.map(s=>num(s.scores?.[k])))} c="var(--c2)"/></div>))}
      <p className="mut">{t.compare.scoreDescription}</p></div>
    <div className="panel scroll"><h2>{t.compare.cohortSummary}</h2><table><thead><tr>
      {t.compare.headers.map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{Object.keys(by).sort().map(c=>(<tr key={c}><td>{c}</td><td>{new Set(by[c].map(s=>s.pid)).size}</td><td>{by[c].length}</td>
        <td>{avg(by[c],'composite')}</td><td>{avg(by[c],'m.attention.meanRT')}</td><td>{avg(by[c],'m.interference.effect')}</td></tr>))}</tbody></table></div>
  </>);
}

function Data({sessions,t}){
  const cols=SHOW.map(k=>COLS.find(c=>c[0]===k));
  return(<div className="panel scroll"><h2>{t.data.allSessions(sessions.length)}</h2>
    <button className="btn pri" onClick={()=>download(sessions,t.data.csvHeaders)}>{t.data.export}</button>
    <p className="mut">{t.data.privacy}</p>
    {sessions.length>0&&<table><thead><tr>{SHOW.map(k=><th key={k}>{t.data.csvHeaders[k]}</th>)}</tr></thead>
      <tbody>{sessions.slice().sort((a,b)=>num(b.ts)-num(a.ts)).slice(0,200).map(s=>(<tr key={s.id}>{cols.map(c=><td key={c[0]}>{String(get(s,c[1])??'')}</td>)}</tr>))}</tbody></table>}</div>);
}

export default function App(){
  const [tab,setTab]=useState('play'),[sessions,setSessions]=useState(localSessions),[remote,setRemote]=useState(false),[tried,setTried]=useState(false);
  const [lang,setLang]=useState(()=>{try{return localStorage.getItem('cog_language')==='mn'?'mn':'en'}catch{return'en'}});
  const t=translations[lang];
  useEffect(()=>{document.documentElement.lang=lang;document.title=t.tabTitle},[lang,t.tabTitle]);
  function changeLanguage(next){
    setLang(next);
    try{localStorage.setItem('cog_language',next)}catch{}
  }
  async function open(t){
    setTab(t);
    if(t==='play'||tried)return;
    setTried(true);
    let k=null;try{k=sessionStorage.getItem('ak')}catch{}
    if(!k)k=window.prompt(translations[lang].researcherPrompt);
    if(!k)return;
    try{setSessions(await loadRemote(k));setRemote(true);try{sessionStorage.setItem('ak',k)}catch{}}
    catch{try{sessionStorage.removeItem('ak')}catch{}alert(translations[lang].keyError)}
  }
  return(<main>
    <header className="topbar">
      <div className="brand"><h1>{t.title} <span className="badge">{remote?t.badgeRemote:t.badgeLocal}</span></h1>
        <div className="mut">{t.subtitle}</div></div>
      <div className="language-switch" role="group" aria-label={t.language}>
        <button type="button" className={lang==='mn'?'selected':''} aria-pressed={lang==='mn'} onClick={()=>changeLanguage('mn')}>MN</button>
        <button type="button" className={lang==='en'?'selected':''} aria-pressed={lang==='en'} onClick={()=>changeLanguage('en')}>ENG</button>
      </div>
    </header>
    <nav>{[['play',t.tabs.play],['cmp',t.tabs.compare],['data',t.tabs.data]].map(([k,l])=><button key={k} className={tab===k?'on':''} onClick={()=>open(k)}>{l}</button>)}</nav>
    <div style={{display:tab==='play'?'block':'none'}}><Play sessions={sessions} onSaved={s=>setSessions(x=>[...x,s])} t={t}/></div>
    {tab==='cmp'&&<Compare sessions={sessions} t={t}/>}
    {tab==='data'&&<Data sessions={sessions} t={t}/>}
  </main>);
}
