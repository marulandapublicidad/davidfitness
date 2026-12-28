// Public Supabase configuration; row-level security is enforced in Supabase.
const SUPABASE_URL='https://cvcgptpdxmwvtylrjzcv.supabase.co', SUPABASE_KEY='sb_publishable_wQHQekGSbOC8Lp-mbzZeiw_z1Oz89TL';
const LOCAL='davidFitnessV1', META='davidFitnessSyncV7';
let client,user,busy=false,timer,installPrompt,blocked=false,generation=0;
const clone=x=>JSON.parse(JSON.stringify(x));
const canonical=x=>x===undefined?'undefined':Array.isArray(x)?'['+x.map(canonical).join(',')+']':x!==null&&typeof x==='object'?'{' + Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
const equal=(a,b)=>canonical(a)===canonical(b);
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const defaults=['Completar 6 días de entrenamiento','Registrar peso y cintura semanalmente','Priorizar sueño y recuperación'];
function clean(s){let t=clone(s);t.phase=1;for(const [d,v] of Object.entries(t.sessions||{})){for(const [n,x] of Object.entries(v.items||{}))if(!Object.keys(x).length)delete v.items[n];if(!Object.keys(v.items||{}).length&&!v.finished&&v.attended===undefined&&!v.cardio&&!v.notes&&!v.duration)delete t.sessions[d];}return t;}
function hasData(s){return s.goal!==85||s.measure.length>0||Object.keys(s.sessions).length>0||!equal(s.challenges.map(x=>[x.name,!!x.done]),defaults.map(n=>[n,false]));}
function meta(){try{return JSON.parse(localStorage.getItem(META))}catch{return null}}
function storeMeta(row){localStorage.setItem(META,JSON.stringify({uid:user.id,base:clean(row.payload),revision:row.revision,at:new Date().toISOString()}));}
function status(t,kind='pending'){$('cloudstatus').textContent=t;const b=$('syncBadge');if(b){b.textContent=t;b.dataset.state=kind;}}
function good(){let m=meta();status('Sincronizado · '+new Date(m.at).toLocaleTimeString('es-CO',{hour:'2-digit',minute:'2-digit'}),'ok');}
function merge(base,local,remote,path='',conflicts=[]){if(equal(local,remote))return local;if(equal(local,base))return remote;if(equal(remote,base))return local;
 if(path==='measure'&&Array.isArray(local)&&Array.isArray(remote)){const map=a=>Object.fromEntries((a||[]).map(x=>[x.date,x]));return Object.values(merge(map(base),map(local),map(remote),'measureByDate',conflicts)).sort((a,b)=>a.date.localeCompare(b.date));}
 if(obj(local)&&obj(remote)&&(obj(base)||base===undefined)){let out={};for(const k of new Set([...Object.keys(base||{}),...Object.keys(local),...Object.keys(remote)])){if(['__proto__','constructor','prototype'].includes(k))continue;let v=merge(base?.[k],local[k],remote[k],path?path+'.'+k:k,conflicts);if(v!==undefined)out[k]=v;}return out;}
 conflicts.push(path||'datos');return local;
}
function apply(s){S=clone(s);S.phase=1;localStorage.setItem(LOCAL,JSON.stringify(S));$('target').value=S.goal;render();measures();challenges();}
async function readCloud(uid){const {data,error}=await client.from('fitness_state').select('payload,revision').eq('user_id',uid).maybeSingle();if(error)throw error;return data;}
async function writeCloud(uid,payload,row){let q=row?client.from('fitness_state').update({payload,revision:row.revision+1}).eq('user_id',uid).eq('revision',row.revision).select('payload,revision').maybeSingle():client.from('fitness_state').insert({user_id:uid,payload,revision:1}).select('payload,revision').single();let {data,error}=await q;if(error){if(error.code==='23505')return null;throw error;}return data;}
function conflict(msg){blocked=true;status(msg+' Ve a Perfil y exporta tu copia antes de elegir qué respaldo conservar.','error');$('syncConflict').hidden=false;}
function queue(delay=850){clearTimeout(timer);timer=setTimeout(sync,delay);}
function editing(){let e=document.activeElement;return e&&e.matches('input:not([type=checkbox]):not([type=file]),textarea,select');}
async function sync(){if(!user||busy||blocked)return;if(!navigator.onLine){status('Sin conexión · guardado en este dispositivo');return;}if(editing()){queue(1500);return;}busy=true;const uid=user.id,g=generation;try{status('Sincronizando…');let row=await readCloud(uid);if(g!==generation)return;let local=clean(S),m=meta(),base=m?.uid===uid?m.base:undefined;
 if(m?.uid&&m.uid!==uid){conflict('Esta copia local pertenece a otra cuenta.');return;}
 if(!row&&base){conflict('No se encontró el respaldo anterior en la nube.');return;}
 let result=local;
 if(row){let remote=clean(row.payload);if(!base){if(!hasData(local)||equal(local,remote))result=remote;else if(!hasData(remote))result=local;else{conflict('Hay avances distintos en este dispositivo y en la nube.');return;}}else{let conflicts=[];result=merge(base,local,remote,'',conflicts);if(conflicts.length){conflict('Hay cambios simultáneos en '+conflicts.slice(0,3).join(', ')+'.');return;}}}
 if(row&&equal(result,clean(row.payload))){if(!equal(clean(S),local)){queue(50);return;}storeMeta(row);if(!equal(local,result))apply(result);good();return;}
 let saved=await writeCloud(uid,result,row);if(g!==generation)return;if(!saved){queue(300);return;}storeMeta(saved);
 // Preserve any edits made while the network request was in flight.
 let current=clean(S);if(!equal(current,local)){let conflicts=[];let next=merge(local,current,result,'',conflicts);if(conflicts.length){conflict('Hay cambios simultáneos durante el guardado.');return;}if(!equal(current,next))apply(next);queue(100);status('Cambios pendientes');}else{if(!equal(current,result))apply(result);good();}
 }catch(e){status('Sin sincronizar · '+(e.message||'error de conexión')+'. Tus datos locales se conservan.','error');}finally{busy=false;}}
window.fitnessChanged=()=>{if(user&&!blocked){status('Cambios pendientes');queue();}};
async function connect(u){generation++;user=u;blocked=false;$('cloudlogin').hidden=true;$('cloudcontrols').hidden=false;$('syncConflict').hidden=true;await sync();}
async function manual(upload){if(!user||busy)return;if(!confirm(upload?'¿Reemplazar el respaldo de la nube con los datos de este dispositivo?':'¿Reemplazar los datos de este dispositivo con el respaldo de la nube?'))return;busy=true;let g=generation,uid=user.id;try{let row=await readCloud(uid);if(g!==generation)return;if(upload){let m=meta();if(m?.uid&&m.uid!==uid)throw Error('No se permite subir datos de otra cuenta');let snapshot=clean(S);let saved=await writeCloud(uid,snapshot,row);if(g!==generation)return;if(!saved)throw Error('La nube cambió; vuelve a intentarlo');storeMeta(saved);if(!equal(clean(S),snapshot))queue(100);}else{if(!row)throw Error('No hay respaldo en la nube');storeMeta(row);apply(row.payload);}blocked=false;$('syncConflict').hidden=true;good();}catch(e){status(e.message,'error')}finally{busy=false;}}
$('uploadcloud').onclick=()=>manual(true);$('downloadcloud').onclick=()=>manual(false);$('retrySync').onclick=()=>{if(!blocked)queue(0);else status('Resuelve primero el conflicto con los respaldos.','error');};
$('signout').onclick=async()=>{if(busy){status('Espera a que termine el guardado.');return;}if(!equal(clean(S),meta()?.base)&&!confirm('Hay cambios sin confirmar en la nube. ¿Cerrar sesión?'))return;clearTimeout(timer);generation++;await client.auth.signOut();user=null;blocked=false;$('cloudlogin').hidden=false;$('cloudcontrols').hidden=true;status('Sesión cerrada · copia local conservada');};
async function auth(signup){if(!client){status('Nube no disponible. Comprueba Internet.','error');return;}const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<8){status('Introduce correo y contraseña de al menos 8 caracteres.');return;}try{let {data,error}=await(signup?client.auth.signUp({email,password,options:{emailRedirectTo:location.origin}}):client.auth.signInWithPassword({email,password}));if(error)throw error;$('password').value='';if(data.session)await connect(data.user);else status('Revisa tu correo para confirmar la cuenta.');}catch(e){status(e.message,'error');}}
$('signin').onclick=()=>auth(false);$('signup').onclick=()=>auth(true);
window.addEventListener('online',()=>queue(0));window.addEventListener('offline',()=>status('Sin conexión · guardado local'));window.addEventListener('focus',()=>queue(0));document.addEventListener('visibilitychange',()=>{if(!document.hidden)queue(0)});setInterval(()=>{if(!document.hidden&&!editing())sync()},20000);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}};if('serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(console.warn);
(async()=>{try{const {createClient}=await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');client=createClient(SUPABASE_URL,SUPABASE_KEY);const {data,error}=await client.auth.getSession();if(error)throw error;if(data.session)await connect(data.session.user);else status('Modo local · inicia sesión en Perfil');}catch(e){status('Nube no disponible · datos locales conservados','error');}})();
