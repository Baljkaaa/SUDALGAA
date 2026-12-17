export const COLS=[['participant','pid'],['cohort','cohort'],['session','n'],['date','date'],['composite','composite'],
 ['mem_score','scores.memory'],['mem_time_s','m.memory.timeS'],['mem_moves','m.memory.moves'],['mem_errors','m.memory.errors'],
 ['att_score','scores.attention'],['att_hits','m.attention.hits'],['att_misses','m.attention.misses'],['att_false_alarms','m.attention.falseAlarms'],['att_mean_rt_ms','m.attention.meanRT'],
 ['seq_score','scores.sequence'],['seq_span','m.sequence.span'],['seq_errors','m.sequence.errors'],['seq_mean_rt_ms','m.sequence.meanRT'],
 ['int_score','scores.interference'],['int_rt_congruent_ms','m.interference.meanRTcongruent'],['int_rt_incongruent_ms','m.interference.meanRTincongruent'],['int_effect_ms','m.interference.effect'],['int_errors','m.interference.errors'],
 ['spa_score','scores.spatial'],['spa_time_s','m.spatial.timeS']];
export const SHOW=['participant','cohort','session','date','composite','mem_errors','att_mean_rt_ms','seq_span','int_effect_ms','spa_score'];
export const get=(o,p)=>p.split('.').reduce((a,k)=>a==null?a:a[k],o);
const cell=v=>{v=v==null?'':String(v);return /^[=+\-@\t\r]/.test(v)?"'"+v:v};
export function download(sessions,headerLabels){
  const q=v=>'"'+cell(v).replace(/"/g,'""')+'"';
  const csv=[COLS.map(c=>headerLabels?.[c[0]]??c[0]).join(','),...sessions.slice().sort((a,b)=>(+a.ts||0)-(+b.ts||0)).map(s=>COLS.map(c=>q(get(s,c[1]))).join(','))].join('\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='cogplay-sessions.csv';a.click();
}
