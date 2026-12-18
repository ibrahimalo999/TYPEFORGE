/** @param {string} value @param {'en'|'tr'} lang */
function keyLower(value,lang){return value.normalize('NFC').toLocaleLowerCase(lang);}
/** Filter before windowing. Callers choose their mode, alphabet and presentation limit. */
function summarizeKeys(history,tests,{lang,mode='all',limit=40,allowed}){
  const samples=[];
  for(const h of history){
    const training=(h.section||h.settings?.section|| (h.settings?.mode==='custom'?'training':''))==='training';
    if(h.replay||h.language!==lang||h.characterStatsVersion!==1||!h.characterStats||
       (mode==='training'&&!training))continue;
    const keys=Object.entries(h.characterStats).map(([c,v])=>[c,v.encounters,v.errors]);
    if(keys.length)samples.push({date:Date.parse(h.date),keys});
  }
  if(mode==='all')for(const t of tests)if(t.lang===lang&&t.keys?.length&&!t.replay)samples.push(t);
  const recent=samples.sort((a,b)=>a.date-b.date).slice(-limit);
  const keys=new Map([...allowed].map(c=>[c,{c,n:0,err:0}]));
  for(const sample of recent)for(const [c,n,err] of sample.keys){
    const k=keys.get(keyLower(c,lang));
    if(k&&n>0&&err>=0&&err<=n){k.n+=n;k.err+=err;}
  }
  const weak=[...keys.values()].filter(k=>k.err>0)
    .sort((a,b)=>(b.n>=10)-(a.n>=10)||b.err/(b.n+5)-a.err/(a.n+5)||b.err-a.err||b.n-a.n||a.c.localeCompare(b.c,lang));
  return {keys,weak,samples:recent.length};
}
