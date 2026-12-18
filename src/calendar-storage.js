// One immutable localStorage write per run. Tabs never overwrite one shared counter.
// The details cache is reconciled under a same-origin lock after concurrent saves.
function calendarRead(){
  const records={};
  for(const key of Object.keys(localStorage)){
    if(key.startsWith(CAL_PREFIX))records[key.slice(CAL_PREFIX.length)]=JSON.parse(localStorage.getItem(key));
  }
  return {records,since:localStorage.getItem(CAL_SINCE)||localDay(Date.now())};
}
function calendarWrite(data){
  const added=[];
  try{
    for(const [id,record] of Object.entries(data.records)){
      const key=CAL_PREFIX+id;
      if(localStorage.getItem(key)===null){
        localStorage.setItem(key,JSON.stringify(record));added.push(key);
      }
    }
    localStorage.setItem(CAL_SINCE,data.since);
  }catch(e){
    for(const key of added)localStorage.removeItem(key);
    throw e;
  }
  const cutoff=localDay(Date.now(),-34);
  for(const key of Object.keys(localStorage)){
    if(key.startsWith(CAL_PREFIX)&&localDay(+key.split('-')[1])<cutoff&&
       JSON.parse(localStorage.getItem(key)).day<cutoff)localStorage.removeItem(key);
  }
}
function calendarSnapshot(extra=[],source){
  return calendarMerge([calendarRead(),source],v5State.tests.concat(extra));
}
function calendarNotice(){
  v5Toast(pt('Takvim kaydı tamamlanamadı. Yedek al ve boş alanı kontrol et.','Calendar save failed. Back up and check free space.'));
}
function calendarSafe(){
  try{return calendarSnapshot();}
  catch{calendarNotice();return calendarMerge([],v5State.tests);}
}
function calendarReset(){
  const old=v5State.tests;
  v5State.tests=[];
  if(!v5Save()){v5State.tests=old;throw Error('storage');}
  localStorage.removeItem('tf_goal_v1');
  deleteTiming();
  for(const lang of ['tr','en'])localStorage.removeItem('tf_course_v1_'+lang);
  for(const key of Object.keys(localStorage))if(key.startsWith(CAL_PREFIX))localStorage.removeItem(key);
  localStorage.removeItem(CAL_SINCE);
  lastCompletedTest=null;
}
function diskTests(){
  return paceValidateHistory(JSON.parse(localStorage.getItem(V5_KEY))?.tests);
}
let lastCompletedTest=null;
function reconcileTests(row){
  lastCompletedTest=row;
  if(!navigator.locks)return;
  navigator.locks.request('typeforge-test-cache',()=>{
    if(!localStorage.getItem(CAL_PREFIX+testId(row)))return;
    const play=JSON.parse(localStorage.getItem(V5_KEY));
    if(!play)return;
    const merged=recentTests([...paceValidateHistory(play.tests),row]);
    if(!play.tests.some(r=>testId(r)===testId(row))&&merged.includes(row)){
      play.tests=merged;
      localStorage.setItem(V5_KEY,JSON.stringify(play));
      v5State.tests=merged;
    }
    // A no-op lock must not put back an entry removed since the synchronous save.
  }).catch(calendarNotice);
}
window.addEventListener('storage',e=>{
  if(e.key===V5_KEY){
    try{
      v5State.tests=diskTests();
      // A tab can finish its synchronous snapshot after our first lock was released.
      const own=lastCompletedTest;
      if(own&&v5State.tests.length&&localStorage.getItem(CAL_PREFIX+testId(own))&&
         !v5State.tests.some(r=>testId(r)===testId(own)))reconcileTests(own);
    }catch{calendarNotice();}
  }
});
