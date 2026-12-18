/** @param {string} word @param {string} key @param {'tr'|'en'} lang */
function hasTarget(word,key,lang){return keyLower(word,lang).includes(keyLower(key,lang));}
function practiceShuffle(items,seed){
  const result=[...items];
  for(let i=result.length-1;i>0;i--){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const j=Math.floor(seed/4294967296*(i+1));
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
const practiceExtra={
  tr:'Sabah ışığı sığ gölün üstüne düştü. Çığlık dağın yamacında yankılandı. Küçük kutuya sığan bir avuç taş getirdi. Yığının altında eski bir defter vardı. Bardağın buğusuna bir yıldız çizdi. Dar sığınağın önüne iki sandalye taşıdık. Işığın altında yavaş adımlarla yürüdük. Başarı bazen kısa bir mola ile başlar. Arkadaşım kıyıya yaklaşmak için küreklere asıldı. Taşımak istediğin eşyaları kapıya bırak.',
  en:'They thought the path went through the trees. Think about the other side of the river. The weather changed before the boat reached the shore.'
};
/** Build disjoint comparison passages with matched target frequency, length and punctuation.
 * Shuffle copies only. No changes to the speed bank, stories or saved manual settings.
 */
function practiceMaterial({lang,key,seed,emphasis=1},allowed=null){
  const allowedWord=w=>!allowed||[...keyLower(w,lang)].every(c=>!/\p{L}/u.test(c)||allowed.has(c));
  const texts=lang==='tr'?TF_STORY_EXPANSION.map(e=>e.text):TF_EN_STORIES.map(e=>e.t);
  const sentences=[...new Set([practiceExtra[lang],...texts].flatMap(t=>
    t.normalize('NFC').match(/[^.!?]+[.!?]/g)||[]).map(t=>t.trim().replace(/\s+/g,' ')))]
    .filter(t=>t.length>=18&&t.length<=130&&/^[a-zA-ZçÇğĞıİöÖşŞüÜ ,.'?!-]+$/.test(t)&&allowedWord(t));
  const hit=s=>hasTarget(s,key,lang);
  const shuffled=practiceShuffle(sentences,seed);
  const positive=shuffled.filter(hit);
  if(!positive.length)return null;
  const context=positive.slice(0,Math.max(2,Math.floor(positive.length/3)));
  const groups=new Map(),pairs=[],reserved=new Set(context);
  for(const t of shuffled){
    if(reserved.has(t))continue;
    const signature=[Math.floor(t.length/12),Math.floor(t.split(' ').length/3),
      t.replace(/[^,.?!']/g,'').length,keyLower(t,lang).split(key).length-1].join('/');
    const match=groups.get(signature);
    if(match){pairs.push([match,t]);groups.delete(signature);}
    else groups.set(signature,t);
  }
  // Start with the same density in both controls. Swap sides for the next attempt.
  const targeted=pairs.filter(([t])=>hit(t)),neutral=pairs.filter(([t])=>!hit(t));
  const controls=[];
  while(controls.length<50&&(targeted.length||neutral.length)){
    controls.push((targeted.length&&(controls.length%2===0||!neutral.length)?targeted:neutral).pop());
  }
  if(controls.length<5)return null;
  for(const pair of controls)for(const t of pair)reserved.add(t);
  const rest=shuffled.filter(t=>!reserved.has(t));
  const vocabulary=[...new Map([...rest,...context].flatMap(t=>t.match(/\p{L}+/gu)||[])
    .filter(w=>w.length>=2&&w.length<=15).map(w=>[keyLower(w,lang),w])).values()];
  const targets=vocabulary.filter(hit);
  if(targets.length<5||vocabulary.length<20)return null;
  const words=[];
  for(let i=0;i<30;i++){
    const weight=key.length===1?Math.max(1,Math.min(10,Number(emphasis)||1)):1;
    const focus=practiceShuffle(targets,seed+i).slice(0,Math.max(5,weight));
    const fill=practiceShuffle(vocabulary,seed+i+13).filter(w=>!focus.includes(w)).slice(0,15);
    const block=practiceShuffle([...focus,...fill],seed+i+43);
    if(words.at(-1)===block[0])block.reverse();
    words.push(...block);
  }
  const natural=[];
  const supporting=rest.filter(t=>!hit(t));
  for(let i=0;i<64;i++){
    if(context.length&&i%2===0)natural.push(context[(i/2)%context.length]);
    else if(supporting.length)natural.push(supporting[Math.floor(i/2)%supporting.length]);
  }
  const side=seed&1;
  const control=i=>controls.map(pair=>pair[i]).join(' ').split(' ');
  return [control(side),words,natural.join(' ').split(' '),control(1-side)];
}
function practiceLanguage(lang){return lang==='tr'?pt('Türkçe','Turkish'):pt('İngilizce','English');}
function practiceTarget(key){return [...key].join(' → ');}
function practiceStep(i){
  return pt(['İlk ölçüm','Hedefli kelimeler','Cümleler','Yeni metin'],['Baseline','Focused words','Sentences','Fresh passage'])[i];
}
function newPracticePlan(lang,key,reason,n){
  const last=readPracticePlan(lang);
  const random=crypto.getRandomValues(new Uint32Array(1))[0];
  return {lang,key,reason,n,emphasis:cfg.weights?.[key]||1,seed:last?((random&0xfffffffe)|((last.seed&1)^1))>>>0:random,
    step:0,durations:[60,90,90,60],results:[]};
}
function readPracticePlan(lang){
  try{
    const p=JSON.parse(localStorage.getItem('tf_course_v1_'+lang));
    if(p&&p.lang===lang&&/^[a-zçğıöşü]{1,2}$/.test(p.key)&&Number.isInteger(p.seed)&&
       Number.isInteger(p.step)&&p.step>=0&&p.step<=4&&Array.isArray(p.results)&&p.results.length===p.step&&
       p.results.every(r=>Number.isFinite(r.net)&&Number.isFinite(r.accuracy)&&Number.isFinite(r.n))&&
       JSON.stringify(p.durations)==='[60,90,90,60]')return p;
  }catch{}
  return null;
}
function practiceAnalysis(lang,task='speed',input){
  const rows=timingEnabled()?timingRows():[];
  const last=rows.filter(d=>d.lang===lang&&d.task===task&&(!input||d.input===input)).at(-1);
  if(!last)return null;
  return timingSummary(rows,last);
}
function practiceRecommendation(lang,task='speed',input,s=practiceAnalysis(lang,task,input)){
  const best=s?.candidates[0];
  if(!best)return null;
  return {...best,base:s.base,rounds:s.rounds};
}
