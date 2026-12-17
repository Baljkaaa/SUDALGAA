export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export const now=()=>performance.now();
export const num=x=>Number.isFinite(+x)?+x:0;
export const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:0;
export const sh=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(p=>p[1]);
/* ---------- Games ---------- */
function memory(st){return new Promise(res=>{
 const sym=['🍎','🚗','⭐','🐟','🔔','🌙','🎈','🍀'];const g=el('div','grid g4');st.append(g);
 let open=[],lock=false,moves=0,err=0,found=0,t0=now();const seen=new Set();
 sh([...sym,...sym]).forEach((s,i)=>{const b=el('button','card','?');g.append(b);
  b.onclick=async()=>{if(lock||b.classList.contains('up')||b.dataset.done)return;
   b.textContent=s;b.classList.add('up');open.push([b,s,i]);
   if(open.length==2){moves++;lock=true;const[[a,x,ia],[c,y,ic]]=open;
    if(x==y){a.dataset.done=1;c.dataset.done=1;found++;open=[];lock=false;
     if(found==8)res({timeS:+((now()-t0)/1000).toFixed(1),moves,errors:err})}
    else{if(seen.has(ia)||seen.has(ic))err++;seen.add(ia);seen.add(ic);await sleep(700);
     [a,c].forEach(z=>{z.textContent='?';z.classList.remove('up')});open=[];lock=false}}}})})}

async function attention(st,t){
 const box=el('div','arena'),btn=el('button','big',t.tap);
 st.append(el('p','hint',t.attentionHint),box,btn);
 let resp=null;const hit=()=>{if(resp===null)resp=now()};btn.onpointerdown=hit;
 const key=e=>{if(e.code==='Space'){e.preventDefault();hit()}};addEventListener('keydown',key);
 const non=[['#d6453d','50%'],['#3b6fd6','50%'],['#2e9d5b','12%']];
 const trials=sh([...Array(8).fill(1),...Array(16).fill(0)]);
 let hits=0,misses=0,fa=0,cr=0;const rts=[];await sleep(800);
 for(const T of trials){const s=el('div','stim');const[c,r]=T?['#2e9d5b','50%']:non[Math.floor(Math.random()*3)];
  s.style.background=c;s.style.borderRadius=r;s.style.left=(5+Math.random()*80)+'%';s.style.top=(5+Math.random()*70)+'%';
  resp=null;const t=now();box.append(s);await sleep(900);s.remove();
  if(resp!==null){if(T){hits++;rts.push(resp-t)}else fa++}else{T?misses++:cr++}
  await sleep(400+Math.random()*500)}
 removeEventListener('keydown',key);
 return{hits,misses,falseAlarms:fa,meanRT:Math.round(mean(rts)),accuracy:Math.round(100*(hits+cr)/24)}}

async function sequence(st,t){
 const cols=['#d6453d','#2e9d5b','#3b6fd6','#e0a82e'];const g=el('div','grid g2'),msg=el('p','hint','');st.append(msg,g);
 const pads=cols.map(c=>{const b=el('button','pad');b.style.background=c;g.append(b);return b});
 const lit=async(i,ms)=>{pads[i].classList.add('lit');await sleep(ms);pads[i].classList.remove('lit')};
 let len=3,span=0,strikes=0,errors=0;const rts=[];
 while(strikes<2&&len<=9){
  const s=Array.from({length:len},()=>Math.floor(Math.random()*4));
  msg.textContent=t.sequenceWatch(len);await sleep(700);
  for(const i of s){await lit(i,450);await sleep(180)}
  msg.textContent=t.sequenceTurn;let ok=true,last=now();
  for(let k=0;k<len;k++){
   const i=await new Promise(r=>pads.forEach((p,j)=>p.onpointerdown=()=>r(j)));
   rts.push(now()-last);lit(i,150);last=now();if(i!==s[k]){ok=false;errors++;break}}
  pads.forEach(p=>p.onpointerdown=null);
  if(ok){span=len;len++;msg.textContent=t.correct}else{strikes++;msg.textContent=t.incorrect}
  await sleep(700)}
 return{span,errors,meanRT:Math.round(mean(rts))}}

async function interference(st,t){
 const names=t.colors,ink=['#e03a3a','#2fa35f','#3b74e0','#e0b020'];
 const w=el('div','word','+'),row=el('div','row4');
 st.append(el('p','hint',t.interferenceHint),w,row);
 const btns=names.map(n=>{const b=el('button','btn',n);row.append(b);return b});
 const trials=sh(Array.from({length:16},(_,i)=>i%2));let errors=0;const cong=[],inc=[];await sleep(800);
 for(const C of trials){const wi=Math.floor(Math.random()*4);let ci=wi;if(!C){do{ci=Math.floor(Math.random()*4)}while(ci==wi)}
  w.textContent=names[wi];w.style.color=ink[ci];const t=now();
  const a=await new Promise(r=>btns.forEach((b,j)=>b.onpointerdown=()=>r(j)));const rt=now()-t;
  if(a!==ci)errors++;else (C?inc:cong).push(rt);
  w.textContent='+';w.style.color='';await sleep(400)}
 const mc=Math.round(mean(cong)),mi=Math.round(mean(inc));
 return{errors,accuracy:Math.round(100*(16-errors)/16),meanRTcongruent:mc,meanRTincongruent:mi,effect:mi-mc}}

async function spatial(st,t){
 const msg=el('p','hint',''),g=el('div','grid g4'),ok=el('button','btn pri','Submit');st.append(msg,g);
 ok.textContent=t.submit;
 const cells=Array.from({length:16},()=>{const b=el('button','cell');g.append(b);return b});
 const sizes=[4,5,6];let tot=0,good=0,tt=0;
 for(let r=0;r<3;r++){const pat=new Set(sh([...Array(16).keys()]).slice(0,sizes[r]));
  cells.forEach(c=>{c.className='cell';c.onclick=null});if(ok.isConnected)ok.remove();
  msg.textContent=t.spatialRound(r+1,sizes[r]);await sleep(600);
  cells.forEach((c,i)=>pat.has(i)&&c.classList.add('show'));await sleep(2500);
  cells.forEach(c=>c.classList.remove('show'));msg.textContent=t.spatialRebuild;
  const pick=new Set();cells.forEach((c,i)=>c.onclick=()=>{pick.has(i)?pick.delete(i):pick.add(i);c.classList.toggle('pick')});
  st.append(ok);const startedAt=now();await new Promise(x=>ok.onclick=x);tt+=now()-startedAt;
  let h=0,f=0;pick.forEach(i=>pat.has(i)?h++:f++);good+=Math.max(0,h-f);tot+=sizes[r]}
 return{accuracy:Math.round(100*good/tot),timeS:+(tt/1000).toFixed(1)}}

const TASKS=[
 {k:'memory',f:memory},
 {k:'attention',f:attention},
 {k:'sequence',f:sequence},
 {k:'interference',f:interference},
 {k:'spatial',f:spatial}];
const LABEL={memory:'Memory',attention:'Attention',sequence:'Sequence',interference:'Interference',spatial:'Spatial'};

function score(m){const s={
 memory:Math.max(0,Math.round(100*8/(8+m.memory.errors)-Math.max(0,m.memory.timeS-45)*.5)),
 attention:m.attention.accuracy,sequence:Math.round(100*m.sequence.span/9),
 interference:m.interference.accuracy,spatial:m.spatial.accuracy};return s}
const comp=s=>Math.round(mean(Object.values(s)));


export {TASKS,LABEL,score,comp};
