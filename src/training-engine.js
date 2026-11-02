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
function trainingContext(count,cover){
  const m=state.exerciseManual||exportManual(),base=new Set((m.letters.length?m.letters:[...ALPHA_SET]).map(charLower));
  const weights=state.exerciseWeights||cfg.weights;
  for(const [ch,n] of Object.entries(weights)){
    if(!Number.isInteger(n)||n<1||n>10)throw Error('Vurgu sayısı 1 ile 10 arasında olmalı.');
    if(LETTER_RE.test(ch)?!base.has(charLower(ch)):/[0-9]/.test(ch)?!m.numbers:!m.symbols.includes(ch))
      throw Error('Vurguladığın “'+ch+'” karakterini önce harf, rakam veya sembol seçiminde etkinleştir.');
  }
  if(cover && Math.min(40,count)*m.lenMax<base.size)throw Error('Bu kadar kısa çalışmada seçilen harflerin tamamı kelime uzunluğu sınırına sığmıyor. Kelime sayısını veya uzunluğunu artır.');
  if(!trainingDictionaries.has(LANG)){
    const extra=LANG==='tr'?TF_STORY_PACK.flatMap(e=>aiCustomText(e.text).toLocaleLowerCase('tr-TR').match(/[a-zçğıöşü]+/g)||[]):[];
    trainingDictionaries.set(LANG,[...new Set([...DICTIONARY,...extra])]);
  }
  if(base.size===1&&m.lenMin===m.lenMax&&!m.numbers&&!m.symbols.length)throw Error('Bu seçim yalnızca tek bir kelime biçimi üretiyor; 10 farklı çalışma için harf veya uzunluk aralığı ekle.');
  const pool=trainingDictionaries.get(LANG).filter(w=>w.length>=m.lenMin&&w.length<=m.lenMax&&[...w].every(c=>base.has(c)));
  const wrap=document.getElementById('word-wrap'),style=getComputedStyle(wrap),probe=document.createElement('span');
  probe.className='word';probe.setAttribute('aria-hidden','true');
  Object.assign(probe.style,{position:'fixed',left:'-10000px',top:'0',visibility:'hidden',font:style.font,letterSpacing:style.letterSpacing,lineHeight:style.lineHeight,whiteSpace:'nowrap'});
  document.body.appendChild(probe);
  const widths=new Map();
  const measure=w=>{
    if(!widths.has(w)){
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
  const decorate=raw=>{
    const words=raw.map(w=>m.caseMode==='upper'?wordUpper(w):m.caseMode==='mixed'&&Math.random()<.3?capFirst(w):w);
    for(const [ch,num] of Object.entries(weights))if(!LETTER_RE.test(ch))for(let i=0;i<num;i++)words[(i+rowIndex)%n]+=ch;
    const optional=m.symbols.filter(c=>!weights[c]);if(optional.length)words[rowIndex%n]+=optional[rowIndex%optional.length];
    if(m.numbers&&!Object.keys(weights).some(c=>/^[0-9]$/.test(c))&&rowIndex%3===0)words[rowIndex%n]+=String(Math.floor(Math.random()*90)+10);
    return words;
  };
  const fits=words=>words.reduce((sum,w)=>sum+measure(w),0)<=width;
  // Prefer independently meaningful words, including the existing story vocabulary.
  for(let pass=0;pass<(attempt<10||pool.length>=10?4:0);pass++){
    const missing={...need},words=[];
    const softMax=pass===3?m.lenMin:Math.max(m.lenMin,m.lenMax-pass);
    if(!ctx.candidateIndex.has(softMax)){
      const subset=pool.filter(w=>w.length<=softMax),byChar={};
      for(const w of subset){for(const c of new Set(w))(byChar[c]||=[]).push(w);
        if(!ctx.frequencies.has(w)){const counts={};for(const c of w)counts[c]=(counts[c]||0)+1;ctx.frequencies.set(w,counts);}}
      ctx.candidateIndex.set(softMax,{subset,byChar});
    }
    const {subset:short,byChar}=ctx.candidateIndex.get(softMax);
    if(!short.length)continue;
    for(let i=0;i<n;i++){
      const pending=Object.keys(missing).filter(c=>missing[c]>0);
      let chosen;
      if(!pending.length)chosen=pick(short);
      else{
        const candidates=trainingSample(short,60);
        for(const c of pending)candidates.push(...trainingSample(byChar[c]||[],8));
        const scored=candidates.map(w=>({w,s:pending.reduce((v,c)=>v+Math.min(missing[c],ctx.frequencies.get(w)[c]||0),0)/Math.pow(w.length+.5,.7)})).sort((a,b)=>b.s-a.s);
        if(!scored.length)break;
        const top=scored.filter(x=>x.s>=scored[0].s*.93).slice(0,5);chosen=pick(top).w;
      }
      words.push(chosen);for(const c of Object.keys(missing))missing[c]-=countOf(chosen,c);
    }
    if(words.length===n&&Object.values(missing).every(v=>v<=0)){
      const final=decorate(words);if(fits(final))return {words:final,synthetic:false};
    }
  }
  // Dense emphasis or scarce alphabets may require transparent synthetic practice.
  const chars=Object.entries(need).flatMap(([c,num])=>Array(num).fill(c));
  if(chars.length>n*m.lenMax)return null;
  const length=Math.max(chars.length,n*m.lenMin);
  while(chars.length<length)chars.push(pick([...base]));
  // Add a little variation only when it fits the selected length range.
  const extra=Math.min(n*m.lenMax-chars.length,Math.floor(Math.random()*((n===1?m.lenMax-m.lenMin:n)+1)));
  for(let i=0;i<extra;i++)chars.push(pick([...base]));
  const shuffled=trainingShuffle(chars),words=[];
  for(let i=0;i<n;i++){
    const remain=n-i-1,lo=Math.max(m.lenMin,shuffled.length-remain*m.lenMax),hi=Math.min(m.lenMax,shuffled.length-remain*m.lenMin);
    const len=lo+Math.floor(Math.random()*(hi-lo+1));words.push(shuffled.splice(0,len).join(''));
  }
  const final=decorate(words);return fits(final)?{words:final,synthetic:true}:null;
}
function trainingPlan(ctx,attempt){
  const {count,cover,base,m,measure,width}=ctx;
  const chunks=cover&&count>40?[40,count-40]:[count];
  let missing=cover?trainingShuffle(base):[],words=[],ends=[],synthetic=false,rowIndex=0;
  const average=Math.floor((m.lenMin+m.lenMax)/2);
  const preferred=Math.max(1,Math.floor(width/measure('a'.repeat(average))));
  for(let chunkIndex=0;chunkIndex<chunks.length;chunkIndex++){
    const size=chunks[chunkIndex],target=Math.max(1,preferred+(attempt%5)-2),rows=Math.ceil(size/target);
    let left=size;
    for(let r=0;r<rows;r++){
      const n=Math.ceil(left/(rows-r));
      const quota=chunkIndex===0?Math.ceil(missing.length*n/left):0;
      const assigned=missing.slice(0,quota);
      const row=trainingRow(ctx,n,assigned,rowIndex++,attempt);
      if(!row)return null;
      const text=lowerWord(row.words.join(''));
      missing=missing.filter(c=>!text.includes(c));
      words.push(...row.words);ends.push(words.length);synthetic ||= row.synthetic;left-=n;
    }
    if(chunkIndex===0&&missing.length)return null;
  }
  return {words,ends,synthetic};
}
function generateTraining(count,first){
  if(document.getElementById('word-wrap').clientWidth<20)return [];
  const ctx=trainingContext(count,!!first);
  try{
    const key=JSON.stringify([LANG,ctx.m,ctx.weights,trainingSignature(),count,!!first]);
    let batch=trainingBatches.get(key);
    if(!batch || !batch.remaining.length){
      const plans=[];
      for(let attempt=0;attempt<70&&plans.length<10;attempt++){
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
  el.textContent=state.trainingVerifiedRows+' gerçek satır doğrulandı · ilk '+Math.min(40,state.words.length)+' kelimede harf kapsamı tamam.'+(state.trainingSynthetic?' Seçimin nedeniyle bazı kelimeler hece/yapay alıştırmadır.':' Gerçek kelime alıştırması.');
}
function checkTrainingResize(){
  if(!isTraining()||!state.trainingGenerated||state.trainingBlocked||state.status==='finished'||document.getElementById('appWorkspace').hidden)return;
  if(trainingSignature()===state.trainingSignature)return;
  if(validateTrainingLayout()){state.trainingSignature=trainingSignature();showTrainingStatus();}
  else trainingError('Yazı veya alan ölçüsü değişti; bu çalışma durduruldu. Satır hedeflerini yeniden ölçmek için Başlat düğmesine bas.');
}
