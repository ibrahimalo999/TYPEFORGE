const TIMING_KEY='tf_timing_v1';
function timingEnabled(){try{return localStorage.getItem('tf_time_opt')==='1';}catch{return false;}}
function timingRows(){
  try{
    const data=JSON.parse(localStorage.getItem(TIMING_KEY)||'[]');
    if(!Array.isArray(data)||data.length>TIMING.rows)throw Error();
    for(const d of data){
      if(!['tr','en'].includes(d.lang)||!['keyboard','touch','unknown'].includes(d.input)||
         !['speed','story','training','drill','control'].includes(d.task)||!Number.isInteger(d.excluded))throw Error();
      for(const [key,c] of Object.entries(d.cells)){
        if(!/^[a-zçğıöşü]{1,2}$/.test(key)||!Number.isInteger(c.n)||!Number.isInteger(c.err)||c.err<0||c.err>c.n||c.n>TIMING.cap)throw Error();
        for(const [n,v] of Object.entries(c.hist))if(!/^\d{1,4}$/.test(n)||+n<30||+n>2000||!Number.isInteger(v)||v<1||v> TIMING.cap)throw Error();
      }
    }
    return data;
  }catch{return [];}
}
function setTiming(on){
  try{localStorage.setItem('tf_time_opt',on?'1':'0');}
  catch{v5Toast(pt('Tercih kaydedilemedi.','Preference could not be saved.'));}
}
function deleteTiming(){localStorage.removeItem(TIMING_KEY);}
function storeTiming(run){
  if(!timingEnabled()||!run.timing||run.replay)return;
  const d=run.timing.data;
  if(!Object.keys(d.cells).length)return;
  // Canonical order avoids recording the order in which keys first appeared.
  d.cells=Object.fromEntries(Object.entries(d.cells).sort(([a],[b])=>a.localeCompare(b)));
  const rows=timingRows();rows.push(d);
  while(rows.length>TIMING.rows||JSON.stringify(rows).length>TIMING.bytes){rows.shift();d.capped=true;}
  try{localStorage.setItem(TIMING_KEY,JSON.stringify(rows));}
  catch{v5Toast(pt('Süre analizi için cihazda alan kalmadı.','No room for timing data.'));}
}
let typingSource={input:'unknown',clean:true};
function withTypingSource(input,clean,fn){
  const previous=typingSource;typingSource={input,clean};
  try{return fn();}finally{typingSource=previous;}
}
function observeTyping(run,lang,task,expected,actual,pos){
  const {input,clean}=typingSource;
  if(!run.inputKind)run.inputKind=input;
  if(input!==run.inputKind){run.inputKind='unknown';run.mixed=true;run.timing=null;}
  if(run.replay||run.mixed||!timingEnabled())return;
  run.timing??=timingRun(lang,task,input);
  timingMark(run.timing,expected,actual,pos,performance.now(),clean);
}
function breakTiming(){
  timingBreak(paceRun?.timing);timingBreak(state.timing);
}
window.addEventListener('blur',breakTiming,true);
window.addEventListener('focus',breakTiming,true);
document.addEventListener('visibilitychange',breakTiming);
function timingControls(){
  return `<section class="tf-local"><label><input type="checkbox" id="timingOpt" ${timingEnabled()?'checked':''}> ${pt('Tuş geçişlerini analiz et','Analyze key transitions')}</label>
  <small>${pt('Yalnız bu cihazda, son 40 turda tur başına en fazla 1.200 konum. Süre dağılımları ve sayılar saklanır. Metnin ve tuş sıran kaydedilmez. Kapatmak eski veriyi silmez.','Only on this device, up to 1,200 positions per round in the last 40 rounds. Stores counts and time distributions, never text or key order. Turning off keeps earlier data.')}</small>
  <button type="button" class="tf-link" id="timingClear">${pt('Süre verilerini sil','Delete timing data')}</button></section>`;
}
function bindTimingControls(){
  v5El('timingOpt').onchange=e=>{setTiming(e.target.checked);e.target.checked=timingEnabled();};
  v5El('timingClear').onclick=()=>{
    deleteTiming();openInsights();v5El('timingClear').focus();
    v5Toast(pt('Yerel süre verileri silindi.','Local timing data deleted.'));
  };
}
