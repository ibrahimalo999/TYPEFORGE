// Measured training rows. This source is embedded into the standalone HTML.
const trainingBatches=new Map(), trainingDictionaries=new Map();
function trainingShuffle(values){
  const a=[...values];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
function trainingSample(values,n){const out=[];for(let i=0;i<Math.min(n,values.length);i++)out.push(values[Math.floor(Math.random()*values.length)]);return out;}
function trainingSignature(){
  const el=document.getElementById('word-wrap'),s=getComputedStyle(el);
  return [el.clientWidth,s.font,s.letterSpacing,s.lineHeight].join('|');
}
function trainingError(message){
  clearInterval(state.timerInterval);state.trainingBlocked=true;state.status='blocked';
  const el=document.getElementById('trainingStatus');el.hidden=false;el.className='training-status error';el.textContent=message;
  document.getElementById('coverageStatus').hidden=true;
}
const TRAINING_MODERN_WORDS=['quiz','web','wifi','fax','max','wax','wiki','show','mix','box','fix','pixel','matrix','linux'];
function trainingDigits(m){return m.numberMode==='selected'?(m.digits||[]):m.numberMode==='random'||(m.numberMode===undefined&&m.numbers)?[...'0123456789']:[];}
function trainingContext(count,cover){
  const m=state.exerciseManual||exportManual(),base=new Set((m.letters.length?m.letters:[...ALPHA_SET]).map(charLower));
  const weights=state.exerciseWeights||cfg.weights;
  for(const [ch,n] of Object.entries(weights)){
    if(!Number.isInteger(n)||n<1||n>10)throw Error('Vurgu sayısı 1 ile 10 arasında olmalı.');
    if(LETTER_RE.test(ch)?!base.has(charLower(ch)):/[0-9]/.test(ch)?!trainingDigits(m).includes(ch):!m.symbols.includes(ch))
      throw Error('Vurguladığın “'+ch+'” karakterini önce harf, rakam veya sembol seçiminde etkinleştir.');
  }
  if(cover && Math.min(40,count)*m.lenMax<base.size)throw Error('Bu kadar kısa çalışmada seçilen harflerin tamamı kelime uzunluğu sınırına sığmıyor. Kelime sayısını veya uzunluğunu artır.');
  if(!trainingDictionaries.has(LANG)){
    const extra=LANG==='tr'?TF_STORY_PACK.flatMap(e=>aiCustomText(e.text).toLocaleLowerCase('tr-TR').replace(/([a-zçğıöşü]+)[’'][a-zçğıöşü]+/g,'$1').match(/[a-zçğıöşü]+/g)||[]):[];
    trainingDictionaries.set(LANG,[...new Set([...DICTIONARY,...extra,...(LANG==='tr'?[...TRAINING_MODERN_WORDS,'vav','velev','vaveyla','pipo','pop','popo','papağan']:[])])]);
  }
  if(base.size===1&&m.lenMin===m.lenMax&&!m.numbers&&!m.symbols.length)throw Error('Bu seçim yalnızca tek bir kelime biçimi üretiyor; 10 farklı çalışma için harf veya uzunluk aralığı ekle.');
  const pool=trainingDictionaries.get(LANG).filter(w=>w.length>=m.lenMin&&w.length<=m.lenMax&&[...w].every(c=>base.has(c)));
  const wrap=document.getElementById('word-wrap'),style=getComputedStyle(wrap),probe=document.createElement('span');
  probe.className='word training-word';probe.setAttribute('aria-hidden','true');
  Object.assign(probe.style,{position:'fixed',left:'-10000px',top:'0',visibility:'hidden',font:style.font,letterSpacing:style.letterSpacing,lineHeight:style.lineHeight,whiteSpace:'nowrap'});
  document.body.appendChild(probe);
  const widths=new Map();
  const measure=w=>{
    if(!widths.has(w)){
      probe.className=typingWordClass(w,true);
      probe.replaceChildren(...[...w].map(ch=>{const el=document.createElement('span');el.className='letter';el.textContent=ch;return el;}));
      widths.set(w,probe.getBoundingClientRect().width+parseFloat(getComputedStyle(probe).marginRight));
    }return widths.get(w);
  };
  return {m,base,weights,pool,candidateIndex:new Map(),frequencies:new Map(),width:wrap.clientWidth-2,measure,dispose:()=>probe.remove(),cover,count};
}
function trainingRow(ctx,n,coverage,rowIndex,attempt){
  const {m,base,weights,pool,measure,width}=ctx,need={};
  for(const [c,v] of Object.entries(weights))if(LETTER_RE.test(c))need[charLower(c)]=v;
  coverage.forEach(c=>need[c]=Math.max(1,need[c]||0));
  // Digits are independent tokens, never suffixes glued onto a word.
  const allowed=trainingDigits(m),digitChars=[];
  for(const [c,v] of Object.entries(weights))if(/^[0-9]$/.test(c))digitChars.push(...Array(v).fill(c));
  if(rowIndex===0&&m.numberMode==='selected')for(const c of allowed)if(!digitChars.includes(c))digitChars.push(c);
  if(allowed.length&&!digitChars.length&&(rowIndex===0||Math.random()<.35)){
    for(let i=0,len=1+Math.floor(Math.random()*3);i<len;i++)digitChars.push(pick(allowed));
  }
  const numbers=[],shuffledDigits=trainingShuffle(digitChars);
  while(shuffledDigits.length)numbers.push(shuffledDigits.splice(0,3).join(''));
  const lexicalCount=n-numbers.length;if(lexicalCount<1)return null;
  const decorate=raw=>{
    const words=trainingShuffle(raw).map(w=>m.caseMode==='upper'?wordUpper(w):m.caseMode==='mixed'&&Math.random()<.3?capFirst(w):w);
    for(const [ch,num] of Object.entries(weights))if(!LETTER_RE.test(ch)&&!/^\d$/.test(ch))for(let i=0;i<num;i++)words[(i+rowIndex)%words.length]+=ch;
    const optional=m.symbols.filter(c=>!weights[c]);if(optional.length)words[rowIndex%words.length]+=optional[rowIndex%optional.length];
    for(const number of numbers)words.splice(Math.floor(Math.random()*(words.length+1)),0,number);
    return words;
  };
  const fits=words=>words.reduce((sum,w)=>sum+measure(w),0)<=width;
  const candidates=[];
  // q/w/x vocabulary is chosen for coverage or explicit emphasis, not as filler.
  for(let pass=0;pass<(attempt<10||pool.length>=10?4:0);pass++){
    const missing={...need},words=[];
    const softMax=pass===3?m.lenMin:Math.max(m.lenMin,m.lenMax-pass);
    if(!ctx.candidateIndex.has(softMax)){
      const subset=pool.filter(w=>w.length<=softMax),byChar={};
      for(const w of subset){for(const c of new Set(w))(byChar[c]||=[]).push(w);
        if(!ctx.frequencies.has(w)){const counts={};for(const c of w)counts[c]=(counts[c]||0)+1;ctx.frequencies.set(w,counts);}}
      const elite={};for(const [c,ws] of Object.entries(byChar))elite[c]=ws.slice().sort((a,b)=>ctx.frequencies.get(b)[c]/Math.pow(b.length+.5,.7)-ctx.frequencies.get(a)[c]/Math.pow(a.length+.5,.7)).slice(0,4);
      ctx.candidateIndex.set(softMax,{subset,byChar,elite,filler:subset.filter(w=>LANG!=='tr'||!/[qwx]/.test(w))});
    }
    const {subset:short,byChar,elite,filler}=ctx.candidateIndex.get(softMax);
    if(!short.length)continue;
    for(let i=0;i<lexicalCount;i++){
      const pending=Object.keys(missing).filter(c=>missing[c]>0);
      let chosen;
      if(!pending.length)chosen=pick(filler.length?filler:short);
      else{
        const options=trainingSample(short,60);
        for(const c of pending)options.push(...(elite[c]||[]),...trainingSample(byChar[c]||[],8));
        const scored=options.filter(w=>LANG!=='tr'||!/[qwx]/.test(w)||[...w].some(c=>/[qwx]/.test(c)&&missing[c]>0)).map(w=>({w,s:pending.reduce((v,c)=>v+Math.min(missing[c],ctx.frequencies.get(w)[c]||0),0)/Math.pow(w.length+.5,.7)})).sort((a,b)=>b.s-a.s);
        if(!scored.length)break;
        const top=scored.filter(x=>x.s>=scored[0].s*.93).slice(0,5);chosen=pick(top).w;
      }
      words.push(chosen);for(const c of Object.keys(missing))missing[c]-=countOf(chosen,c);
    }
    if(words.length===lexicalCount){
      candidates.push(words);
      if(Object.values(missing).every(v=>v<=0)){const final=decorate(words);if(fits(final))return {words:final,syntheticCount:0};}
    }
  }
  // Retain the real words already selected; repair only the missing coverage.
  const maxSynthetic=base.size>=13?Math.min(2,lexicalCount):lexicalCount;
  if(!candidates.length)candidates.push([]);
  for(let k=1;k<=maxSynthetic;k++)for(const original of candidates){
    if(original.length<lexicalCount-k)continue;
    const kept=original.slice(0,lexicalCount-k),remaining={...need};
    for(const word of kept)for(const c of Object.keys(remaining))remaining[c]-=countOf(word,c);
    const chars=Object.entries(remaining).flatMap(([c,v])=>Array(Math.max(0,v)).fill(c));
    if(chars.length>k*m.lenMax)continue;
    const filler=[...base].filter(c=>!/[qwx]/.test(c)),alphabet=filler.length?filler:[...base];
    while(chars.length<k*m.lenMin)chars.push(pick(alphabet));
    const extra=Math.min(k*m.lenMax-chars.length,Math.floor(Math.random()*(k+1)));
    for(let i=0;i<extra;i++)chars.push(pick(alphabet));
    const shuffled=trainingShuffle(chars),synthetic=[];
    for(let i=0;i<k;i++){
      const left=k-i-1,lo=Math.max(m.lenMin,shuffled.length-left*m.lenMax),hi=Math.min(m.lenMax,shuffled.length-left*m.lenMin);
      const len=lo+Math.floor(Math.random()*(hi-lo+1));synthetic.push(shuffled.splice(0,len).join(''));
    }
    const final=decorate(kept.concat(synthetic));if(fits(final))return {words:final,syntheticCount:k};
  }
  return null;
}
// Without row emphasis, select a real-word coverage set first, then measure it.
function trainingNaturalPlan(ctx){
  const {m,pool,base,count,cover,measure,width}=ctx;
  if(Object.keys(ctx.weights).length||!pool.length)return null;
  const allowed=trainingDigits(m),digits=[];
  if(m.numberMode==='selected')digits.push(...trainingShuffle(allowed));
  else if(allowed.length){for(let i=0,n=1+Math.floor(Math.random()*Math.min(10,Math.max(1,count/4)));i<n;i++)digits.push(pick(allowed));}
  const numbers=[];while(digits.length)numbers.push(digits.splice(0,1+Math.floor(Math.random()*3)).join(''));
  const budget=count-numbers.length;if(budget<1)return null;
  const missing=new Set(cover?base:[]),prefix=[],common=pool.filter(w=>LANG!=='tr'||!/[qwx]/.test(w));
  while(missing.size&&prefix.length<Math.min(40,budget)){
    const scored=pool.filter(w=>LANG!=='tr'||!/[qwx]/.test(w)||[...w].some(c=>/[qwx]/.test(c)&&missing.has(c))).map(w=>({w,s:[...new Set(w)].filter(c=>missing.has(c)).length})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
    if(!scored.length)return null;
    const best=scored.filter(x=>x.s===scored[0].s),word=pick(best).w;prefix.push(word);for(const c of word)missing.delete(c);
  }
  if(missing.size)return null;
  const words=prefix.slice();
  while(words.length<budget)words.push(pick(common.length?common:pool));
  // Coverage is kept in the first forty tokens even when numbers are inserted.
  words.splice(Math.max(prefix.length,Math.min(40-numbers.length,words.length)),0,...numbers);
  const first=trainingShuffle(words.slice(0,40)),rest=trainingShuffle(words.slice(40));
  const final=first.concat(rest).map((w,i)=>{
    if(/^\d+$/.test(w))return w;
    let word=m.caseMode==='upper'?wordUpper(w):m.caseMode==='mixed'&&Math.random()<.3?capFirst(w):w;
    if(m.symbols.length&&i%4===0)word+=m.symbols[Math.floor(i/4)%m.symbols.length];return word;
  });
  if(cover&&[...base].some(c=>!lowerWord(final.slice(0,40).join('')).includes(c)))return null;
  const ends=[];let used=0;
  for(let i=0;i<final.length;i++){
    const size=measure(final[i]);if(size>width)return null;
    if(used+size>width){ends.push(i);used=0;}used+=size;
  }
  ends.push(final.length);return {words:final,ends,synthetic:false,syntheticCount:0};
}
function trainingPlan(ctx,attempt){
  const natural=attempt<10||ctx.pool.length>=10?trainingNaturalPlan(ctx):null;if(natural)return natural;
  const {count,cover,base,m,measure,width}=ctx;
  const chunks=cover&&count>40?[40,count-40]:[count];
  let missing=cover?trainingShuffle(base):[],words=[],ends=[],syntheticCount=0,rowIndex=0;
  const average=Math.floor((m.lenMin+m.lenMax)/2);
  const preferred=Math.max(1,Math.floor(width/measure('a'.repeat(average))));
  for(let chunkIndex=0;chunkIndex<chunks.length;chunkIndex++){
    const size=chunks[chunkIndex],target=Math.max(1,preferred+(attempt%11)-2),rows=Math.ceil(size/target);
    let left=size;
    for(let r=0;r<rows;r++){
      const n=Math.ceil(left/(rows-r));
      const quota=chunkIndex===0?Math.ceil(missing.length*n/left):0;
      const assigned=missing.slice(0,quota);
      const row=trainingRow(ctx,n,assigned,rowIndex++,attempt);
      if(!row)return null;
      const text=lowerWord(row.words.join(''));
      missing=missing.filter(c=>!text.includes(c));
      words.push(...row.words);ends.push(words.length);syntheticCount+=row.syntheticCount;left-=n;
    }
    if(chunkIndex===0&&missing.length)return null;
  }
  if(base.size>=13&&syntheticCount>Math.max(2,Math.ceil(count*.1)))return null;
  return {words,ends,synthetic:syntheticCount>0,syntheticCount};
}
function generateTraining(count,first){
  if(document.getElementById('word-wrap').clientWidth<20)return [];
  const ctx=trainingContext(count,!!first);
  try{
    const key=JSON.stringify([LANG,ctx.m,ctx.weights,trainingSignature(),count,!!first]);
    let batch=trainingBatches.get(key);
    if(!batch || !batch.remaining.length){
      const plans=[];
      for(let attempt=0;attempt<140&&plans.length<10;attempt++){
        const plan=trainingPlan(ctx,attempt);if(!plan)continue;
        if(plans.some(p=>p.words.filter((w,i)=>w!==plan.words[i]).length/count<.3))continue;
        plans.push(plan);
      }
      if(plans.length<10)throw Error('Bu seçimlerle satır hedeflerini, harf kapsamını ve en az 10 farklı çalışmayı birlikte sağlayamıyoruz. Vurgu sayılarını azaltabilir, kelime uzunluğu aralığını veya çalışma alanını genişletebilirsin.');
      batch={remaining:trainingShuffle(plans)};
      if(trainingBatches.size>=6)trainingBatches.delete(trainingBatches.keys().next().value);
      trainingBatches.set(key,batch);
    }
    const plan=batch.remaining.pop(),offset=first?0:state.words.length;
    state.trainingEnds=(first?[]:(state.trainingEnds||[])).concat(plan.ends.map(n=>n+offset));
    state.trainingSynthetic=!!state.trainingSynthetic||plan.synthetic;
    state.trainingSyntheticCount=(first?0:(state.trainingSyntheticCount||0))+plan.syntheticCount;
    state.trainingSignature=trainingSignature();state.trainingGenerated=true;
    state.trainingBlocked=false;state.customStory=false;aiSQ.active=false;
    return plan.words;
  }finally{ctx.dispose();}
}
function validateTrainingLayout(){
  if(!isTraining()||!state.trainingGenerated||!state.words.length||document.getElementById('appWorkspace').hidden)return true;
  const wrap=document.getElementById('word-wrap'),bounds=wrap.getBoundingClientRect(),rows=new Map();
  for(const el of wrap.querySelectorAll('.word')){
    const rect=el.getBoundingClientRect(),top=Math.round(el.offsetTop*2)/2;
    const letters=[...el.querySelectorAll('.letter:not(.extra)')];
    if(rect.right>bounds.right+1 || letters.some(l=>l.getBoundingClientRect().right>rect.right+1))return false;
    if(!rows.has(top))rows.set(top,[]);rows.get(top).push(state.words[+el.dataset.wi]);
  }
  if(rows.size!==(state.trainingEnds||[]).length)return false;
  for(const row of rows.values())for(const [c,n] of Object.entries(state.exerciseWeights||{}))if(countOf(lowerWord(row.join(' ')),charLower(c))<n)return false;
  const prefix=lowerWord(state.words.slice(0,40).join(' '));
  if(state.coverageLetters.some(c=>!prefix.includes(c)))return false;
  state.trainingVerifiedRows=rows.size;return true;
}
function showTrainingStatus(){
  const el=document.getElementById('trainingStatus');
  if(state.trainingBlocked){el.hidden=false;return;}
  el.hidden=!isTraining()||!state.trainingGenerated;if(el.hidden)return;
  el.className='training-status';
  el.textContent=state.trainingVerifiedRows+' gerçek satır doğrulandı · ilk '+Math.min(40,state.words.length)+' kelimede harf kapsamı tamam.'+(state.trainingSynthetic?' Kapsama için '+(state.trainingSyntheticCount||'bazı')+' yapay kelime kullanıldı.':' Gerçek kelime alıştırması.');
}
function checkTrainingResize(){
  if(!isTraining()||!state.trainingGenerated||state.trainingBlocked||state.status==='finished'||document.getElementById('appWorkspace').hidden)return;
  if(trainingSignature()===state.trainingSignature)return;
  if(validateTrainingLayout()){state.trainingSignature=trainingSignature();showTrainingStatus();}
  else trainingError('Yazı veya alan ölçüsü değişti; bu çalışma durduruldu. Satır hedeflerini yeniden ölçmek için Başlat düğmesine bas.');
}
