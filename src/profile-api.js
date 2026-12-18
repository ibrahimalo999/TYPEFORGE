// A downloaded copy stays entirely local. Only the web build declares this gateway.
const tfGateway=document.querySelector('meta[name="typeforge-api"]')?.content;
// A guest choice is confined to this tab. A slow account response or a
// reconnection must never attach the visitor's new results to another account.
let tfGuestOnly=false;
try{
  if(tfGateway){
    if(new URLSearchParams(location.search).get('tf')==='profile')sessionStorage.removeItem('tf_guest');
    else tfGuestOnly=sessionStorage.getItem('tf_guest')==='1';
  }
}catch{}
const tfCommunity={
  signed:false,profile:null,rows:[],ready:!tfGateway||tfGuestOnly,offline:false,historyError:false
};
const tfSite='https://typeforge.kendi-m-3436.chatgpt.site/';
const tfHandle=s=>s.trim().replace(/^@/,'').replaceAll('ı','i').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const tfValidHandle=s=>/^[a-z0-9_][a-z0-9._]{1,28}[a-z0-9_]$/.test(s)&&!s.includes('..');
const tfGuest=()=>({given:v5State.name,family:v5State.family,avatar:v5State.avatar,photo:v5State.photo,
  xp:v5State.xp,frame:v5State.frame,handle:'',followers:0,following:0});
const tfCurrent=()=>tfCommunity.profile||tfGuest();
const tfFullName=p=>[p.given,p.family].filter(Boolean).join(' ');
function tfCardName(){
  const p=tfCurrent();
  return p.handle?'@'+p.handle:tfFullName(p);
}
window.tfProfileNav=function(){
  const p=tfCurrent(),slot=v5El('v5Avatar');
  slot.hidden=false;
  if(p.photo){
    const image=new Image();
    image.src=p.photo;image.alt='';slot.replaceChildren(image);
  }else{
    slot.textContent=p.avatar;
    slot.hidden=p.avatar==='✦';
  }
  document.body.dataset.v5Frame=p.frame;
  v5El('v5Greeting').textContent=tfFullName(p)||(p.handle?'@'+p.handle:pt('Günlük hedefler','Daily goals'));
  v5El('v5Level').textContent=pt('Seviye ','Level ')+(1+Math.floor(p.xp/100));
  v5El('v5XP').textContent=p.xp+' XP';
  v5El('v5XPBar').style.width=(p.xp%100)+'%';
  v5El('v5NextLevel').textContent=pt('Sonraki seviyeye '+(100-p.xp%100)+' XP',(100-p.xp%100)+' XP to the next level');
}
async function tfRequest(path,data){
  if(!tfGateway)throw Error('offline');
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),9000);
  try{
    const options={cache:'no-store',credentials:tfGuestOnly?'omit':'same-origin',signal:controller.signal,redirect:'error'};
    if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json','X-TF-Client':'profile'},
      body:JSON.stringify({account:tfCommunity.profile?.account||null,...data})});
    const response=await fetch(tfGateway+path,options);
    if(!response.headers.get('content-type')?.includes('application/json'))throw Error('offline');
    const result=await response.json();
    if(!response.ok)throw Error(result.error);
    return result;
  }finally{clearTimeout(timer);}
}
function tfSummary(r,test){
  if(test)return {id:'t-'+r.date+'-'+r.seed,kind:'test',v:r.v,date:r.date,lang:r.lang,seed:r.seed,
    flags:r.flags,duration:paceSeconds(r),chars:r.chars,bad:r.bad,fixed:r.fixed,edits:r.edits,splits:r.splits};
  return {id:'p-'+r.id,kind:r.section==='training'?'training':'story',date:Date.parse(r.date),
    lang:r.language||LANG,metricsVersion:r.metricsVersion,wpm:r.wpm,acc:r.acc,elapsed:r.elapsed||0};
}
function tfDeviceRows(){
  return [...loadHistory().filter(h=>!h.replay).map(h=>({...tfSummary(h,false),local:h})),
    ...v5State.tests.map(t=>({...tfSummary(t,true),local:t}))].sort((a,b)=>b.date-a.date);
}
function tfTimeline(){
  const map=new Map(tfCommunity.rows.map(r=>[r.id,r]));
  for(const r of tfDeviceRows())map.set(r.id,r);
  return [...map.values()].sort((a,b)=>b.date-a.date);
}
const tfSyncKey=p=>'tf_profile_pending_'+p.account;
function tfPending(p){
  try{return JSON.parse(localStorage.getItem(tfSyncKey(p)))||[];}catch{return [];}
}
function tfQueue(p,rows){
  const next=[...new Map([...tfPending(p),...rows].map(r=>[r.id,r])).values()].sort((a,b)=>b.date-a.date).slice(0,300);
  try{localStorage.setItem(tfSyncKey(p),JSON.stringify(next));}catch{throw Error('storage');}
}
async function tfReadHistory(){
  const data=await tfRequest('history');
  if(data.account===tfCommunity.profile?.account){
    tfCommunity.rows=data.rows;
    tfCommunity.historyError=false;
  }
}
let tfInFlight=null;
async function tfFlush(){
  const p=tfCommunity.profile;
  if(!p)return;
  if(tfInFlight){
    await tfInFlight;
    if(tfPending(p).length&&tfCommunity.profile?.account===p.account)return tfFlush();
    return;
  }
  tfInFlight=(async()=>{
    try{
      let rows;
      while(tfCommunity.profile?.account===p.account && (rows=tfPending(p)).length){
        const chunk=rows.slice(0,24);
        await tfRequest('sync',{account:p.account,rows:chunk,xp:tfCommunity.profile.xp});
        const sent=new Set(chunk.map(r=>r.id));
        localStorage.setItem(tfSyncKey(p),JSON.stringify(tfPending(p).filter(r=>!sent.has(r.id))));
      }
      await tfReadHistory();
    }catch(e){tfCommunity.historyError=true;throw e;}
    finally{tfInFlight=null;}
  })();
  return tfInFlight;
}
function tfGainXP(n){if(tfCommunity.profile)tfCommunity.profile.xp+=n;}
function tfResult(r,test){
  const p=tfCommunity.profile;
  if(!p)return;
  try{
    tfQueue(p,[tfSummary(r,test)]);
    tfFlush().catch(()=>{});
  }catch{tfCommunity.historyError=true;}
}
async function tfLoadAccount(){
  if(!tfGateway||tfGuestOnly)return;
  try{
    const data=await tfRequest('me');
    if(tfGuestOnly)return;
    if(data.profile?.account!==tfCommunity.profile?.account){
      tfCommunity.rows=[];tfCommunity.historyError=false;
      if(v5El('pfForm')&&v5El('v5Dialog').open)v5Close();
    }
    Object.assign(tfCommunity,data,{offline:false});
    tfProfileNav();
    if(data.profile)await tfFlush().catch(()=>{});
  }catch{tfCommunity.offline=!tfGuestOnly;}
  finally{tfCommunity.ready=true;}
}
const tfFirstLoad=tfLoadAccount();
window.addEventListener('online',()=>tfLoadAccount());
window.addEventListener('pageshow',e=>{if(e.persisted)tfLoadAccount();});
tfProfileNav();
