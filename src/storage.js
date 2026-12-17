const LS='cog_sessions';
export const localSessions=()=>{try{const a=JSON.parse(localStorage.getItem(LS)||'[]');return Array.isArray(a)?a:[]}catch{return[]}};
export async function saveSession(s){
  try{localStorage.setItem(LS,JSON.stringify([...localSessions(),s]))}catch{}
  try{const r=await fetch('/api/sessions',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(s)});return r.ok?'server':'local'}catch{return'local'}
}
export async function loadRemote(key){
  const r=await fetch('/api/sessions',{headers:{'x-admin-key':key}});
  if(!r.ok)throw new Error('denied');
  return r.json();
}
