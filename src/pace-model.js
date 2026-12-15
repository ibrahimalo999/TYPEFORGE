// Version 1 fixes the corpus, shuffle, scoring and duration for TF6 challenges.
const PACE_DURATION = 120;
const PACE_LIMIT = 40; // recent runs per language and ruleset, plus the best if older
function paceGroup(r) { return r.lang + r.flags; }
function paceScore({chars, bad}, seconds = PACE_DURATION) {
  const net = Math.max(0, chars - 5 * bad);
  return {
    gross: chars * 12 / seconds, net: net * 12 / seconds,
    accuracy: chars ? net * 100 / chars : 0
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
  const rows = v5State.tests;
  rows.push(r);
  const matches=rows.filter(row=>paceGroup(row)===paceGroup(r));
  if(matches.length>PACE_LIMIT){
    const keep=new Set(matches.slice(-PACE_LIMIT));
    keep.add(paceBest(matches));
    v5State.tests=rows.filter(row=>paceGroup(row)!==paceGroup(r)||keep.has(row));
  }
  return v5Save();
}
function paceValidateHistory(rows=[]) {
  const fail=()=>{throw Error('Test geçmişi geçersiz.');};
  if(!Array.isArray(rows)||rows.length>8*(PACE_LIMIT+1))fail();
  const whole=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
  return rows.map(r=>{
    if (!r || r.v!==1 || !['tr','en'].includes(r.lang) || !whole(r.flags,3) ||
        !whole(r.seed,0xffffffff) || !whole(r.chars,50000) || !whole(r.bad,r.chars) ||
        !whole(r.date,8640000000000000) || !whole(r.edits,100000) ||
        !Array.isArray(r.splits) || r.splits.length!==12 ||
        r.splits.some(n=>!Number.isFinite(n)||n<0||n>60000))fail();
    const {v,lang,flags,seed,chars,bad,date,edits,splits}=r;
    return {v,lang,flags,seed,chars,bad,date,edits,splits:[...splits]};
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
  const body=[r.v,r.lang,r.flags,r.seed,r.chars,r.bad].join('.');
  return 'TF6.'+body+'.'+v5Hash(body);
}
function paceDecode(code) {
  const parts=code.split('.');
  if(parts.length===8 && parts.shift()==='TF6') {
    const check=parts.pop();
    const [version,lang,flags,seed,chars,bad]=parts;
    if(check===v5Hash(parts.join('.')) && version==='1' && ['tr','en'].includes(lang) &&
      [flags,seed,chars,bad].every(n=>/^(0|[1-9]\d{0,9})$/.test(n)) &&
      +flags<=3 && +seed<=0xffffffff && +chars>0 && +chars<=50000 && +bad<=+chars){
      return {v:1,lang,flags:+flags,seed:+seed,chars:+chars,bad:+bad};
    }
  }
  throw Error(interfaceLang()==='en'?'Invalid test code. Copy the complete code.':'Test kodu geçersiz. Kodun tamamını kopyala.');
}
function paceCount(r) {
  // A space commits a word. At timeout, omit the final fragment, not a complete final word.
  let chars=0,bad=0;
  for(let i=0;i<r.done.length;i++){
    chars+=Math.min(r.done[i].length,r.words[i].length)+1;
    bad+=Number(r.done[i]!==r.words[i]);
  }
  const target=r.words[r.done.length];
  if(r.input.length>=target.length){
    chars+=target.length;
    bad+=Number(r.input!==target);
  }
  return {chars,bad};
}
