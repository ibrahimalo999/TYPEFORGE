// TF6.1 recorded incorrect words, TF6.2 records incorrect characters.
// Never reinterpret or rank a historical score against a new scoring method.
const PACE_VERSION = 3;
const PRACTICE_VERSION = 4;
// Five retained characters make one standard word. Each remaining typo
// deducts one word BEFORE converting to minutes. Editing only costs time.
function netTypingRate(chars,bad,seconds){
  return seconds>0 ? Math.max(0,chars-5*bad)*12/seconds : 0;
}
const PACE_DURATION = 120;
const PACE_DURATIONS = [30,60,90,120];
// Older TF6 scores and invitations always ran for two minutes.
function paceSeconds(r){return r.duration===undefined ? PACE_DURATION : r.duration;}
const PACE_LIMIT = 40; // recent runs per language and ruleset, plus the best if older
function paceGroup(r) { return [r.v,r.lang,r.flags,paceSeconds(r)].join('.'); }
function paceScore(r, seconds = paceSeconds(r)) {
  const {v = PACE_VERSION, chars, bad}=r;
  const matches=Math.max(0,chars-(v===1?5:1)*bad);
  return {
    gross: chars * 12 / seconds, net: v===2 ? matches*12/seconds : netTypingRate(chars,bad,seconds),
    accuracy: chars ? matches * 100 / chars : 0
  };
}
function paceCompare(a,b) {
  const x=paceScore(a),y=paceScore(b);
  return x.net - y.net || x.accuracy - y.accuracy;
}
function paceBest(rows) {
  return rows.reduce((a,b)=>!a || paceCompare(a,b)<0?b:a, null);
}
function paceStore(r) {
  let saved=false;
  try{
    const rows=recentTests([...diskTests(),...v5State.tests,r]);
    calendarWrite(calendarSnapshot([r]));
    v5State.tests=rows;
    saved=v5Save();
    if(saved)reconcileTests(r);
  }catch{calendarNotice();}
  window.tfResult?.(r,true);
  return saved;
}
function paceValidateHistory(rows=[]) {
  const fail=()=>{throw Error('Test geçmişi geçersiz.');};
  if(!Array.isArray(rows)||rows.length>8*(1+2*PACE_DURATIONS.length)*(PACE_LIMIT+1))fail();
  const whole=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  return rows.map(r=>{
    if (!r || ![1,2,PACE_VERSION].includes(r.v) ||
        (r.v>=2 && (!whole(r.fixed,r.chars-r.bad)||r.fixed>r.edits)) || !['tr','en'].includes(r.lang) || !whole(r.flags,3) ||
        !whole(r.seed,0xffffffff) || !whole(r.chars,50000) || !whole(r.bad,r.chars) ||
        !whole(r.date,8640000000000000) || !whole(r.edits,100000) ||
        !Array.isArray(r.splits) || !PACE_DURATIONS.includes(paceSeconds(r)) ||
        (r.v===1 && paceSeconds(r)!==PACE_DURATION) || r.splits.length!==paceSeconds(r)/10 ||
        r.splits.some(n=>!Number.isFinite(n)||n<0||n>60000))fail();
    const {v,lang,flags,seed,chars,bad,date,edits,splits}=r;
    const row={v,lang,flags,seed,chars,bad,date,edits,splits:[...splits]};
    if(v>=2)row.fixed=r.fixed;
    if(['keyboard','touch','unknown'].includes(r.inputKind))row.inputKind=r.inputKind;
    if(r.repeated===true)row.repeated=true;
    if(r.duration!==undefined)row.duration=r.duration;
    if(r.keys!==undefined)row.keys=validatePaceKeys(r.keys,r.chars);
    if(r.day!==undefined){
      if(typeof r.day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.day)||r.duration!==60||r.flags!==3||
         r.seed!==parseInt(v5Hash('typeforge-daily|'+r.day+'|'+r.lang),36))fail();
      row.day=r.day;
    }
    return row;
  });
}
function paceTransform(text,{lang,flags}) {
  if(!(flags&2))text=text.toLocaleLowerCase(lang==='tr'?'tr-TR':'en-US');
  if(!(flags&1))text=text.replace(/[.,?']/g,'');
  return text;
}
function paceWords(r) {
  let state=r.seed, words=[];
  // Fisher-Yates, using a fixed 32-bit generator so a code works offline on any device.
  for(let round=0;round<3;round++){
    const bank=[...PACE_BANK[r.lang]];
    for(let i=bank.length-1;i>0;i--){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const j=Math.floor((state/4294967296)*(i+1));
      [bank[i],bank[j]]=[bank[j],bank[i]];
    }
    words.push(...paceTransform(bank.join(' '),r).split(' '));
  }
  return words;
}
// The checksum catches accidental edits. This is a friendly, unverified offline result.
function paceEncode(r) {
  const values=[r.v,r.lang,r.flags,r.seed,r.chars,r.bad];
  if(paceSeconds(r)!==PACE_DURATION)values.push(r.duration);
  const body=values.join('.');
  return 'TF6.'+body+'.'+v5Hash(body);
}
function paceDecode(code) {
  const parts=code.split('.');
  if([8,9].includes(parts.length) && parts.shift()==='TF6') {
    const check=parts.pop();
    const [version,lang,flags,seed,chars,bad,seconds]=parts;
    const duration=seconds===undefined?PACE_DURATION:Number(seconds);
    if((seconds===undefined || (version!=='1' && String(duration)===seconds && PACE_DURATIONS.includes(duration))) &&
      check===v5Hash(parts.join('.')) && (version==='1'||version==='2'||version===String(PACE_VERSION)) && ['tr','en'].includes(lang) &&
      [flags,seed,chars,bad].every(n=>/^(0|[1-9]\d{0,9})$/.test(n)) &&
      +flags<=3 && +seed<=0xffffffff && +chars>0 && +chars<=50000 && +bad<=+chars){
      return {v:+version,lang,flags:+flags,seed:+seed,chars:+chars,bad:+bad,...(seconds===undefined?{}:{duration})};
    }
  }
  throw Error(interfaceLang()==='en'?'Invalid test code. Copy the complete code.':'Test kodu geçersiz. Kodun tamamını kopyala.');
}
// Exactly one position per input, including word separators. Corrections
// are counted once per position that is now correct, even after several edits.
function paceCount(r) {
  const chars=r.typed.length;
  let bad=0, fixed=0;
  for(let i=0;i<chars;i++) {
    if(r.typed[i]!==r.target[i])bad++;
    else if(r.mistakes.has(i))fixed++;
  }
  return {chars,bad,fixed};
}

function paceBuffer(words) {
  return {words,target:words.join(' ')+' ',typed:'',index:0,offset:0,edits:0,mistakes:new Set()};
}

function paceType(r,key) {
  const pos=r.typed.length;
  if(key==='Backspace'){
    if(!pos)return;
    r.edits++;
    r.typed=r.typed.slice(0,-1);
    if(pos===r.offset){
      r.index--;
      r.offset-=r.words[r.index].length+1;
    }
    return;
  }
  if(key==='’')key="'";
  if(key!==r.target[pos])r.mistakes.add(pos);
  r.typed+=key;
  if(r.target[pos]===' '){
    r.index++;
    r.offset=pos+1;
    if(r.index===r.words.length){
      const more=r.repeatWords||paceWords(r.spec);
      r.words.push(...more);
      r.target+=more.join(' ')+' ';
    }
  }
}
