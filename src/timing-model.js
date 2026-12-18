// Milliseconds. These are pilot thresholds, independent of the scoring clock.
const TIMING={min:30,max:2000,step:5,cap:1200,rows:40,bytes:800000,
  minimum:60,rounds:3,letter:12,pair:8,ratio:1.35,gap:60};
/** Only data crosses the storage boundary. The previous position lives for one run. */
function timingRun(lang,task,input){
  return {data:{lang,task,input,cells:{},excluded:0,count:0,capped:false},seen:new Map(),prev:null};
}
function timingBreak(m){if(m)m.prev=null;}
/** @param {number} now Monotonic time supplied at the accepted character, in ms. */
function timingMark(m,expected,actual,position,now,clean=true){
  if(!m)return;
  const d=m.data,p=m.prev;
  timingBreak(m);
  if(!clean){d.excluded++;return;}
  if(!expected||!/^\p{L}$/u.test(expected))return;
  if(m.seen.size>=TIMING.cap){d.capped=true;return;}
  const c=keyLower(expected,d.lang);
  if(!/^[a-zçğıöşü]$/.test(c))return;
  const cell=k=>d.cells[k]??={hist:{},n:0,err:0};
  const old=m.seen.get(position);
  const wrong=expected!==actual;
  if(old){
    if(wrong&&!old.wrong){for(const k of old.keys)cell(k).err++;old.wrong=true;}
    return;
  }
  const keys=p?[c,p.c+c]:[c];
  for(const k of keys){cell(k).n++;if(wrong)cell(k).err++;}
  m.seen.set(position,{keys,wrong});
  if(wrong)return;
  m.prev={c,now};
  if(!p)return;
  const dt=now-p.now;
  if(dt<TIMING.min||dt>TIMING.max){d.excluded++;return;}
  d.count++;
  const bucket=TIMING.step*Math.round(dt/TIMING.step);
  for(const k of keys){
    const h=cell(k).hist;
    h[bucket]=(h[bucket]||0)+1;
  }
}
function histMedian(hist={}){
  const bins=Object.keys(hist).map(Number).sort((a,b)=>a-b);
  const n=bins.reduce((s,b)=>s+hist[b],0);
  if(!n)return null;
  function at(index){for(const b of bins){index-=hist[b];if(index<0)return b;}}
  return (at(Math.floor((n-1)/2))+at(Math.floor(n/2)))/2;
}
function sameTimingGroup(a,b){
  return a.lang===b.lang&&a.task===b.task&&a.input===b.input;
}
/** Summarize like-for-like rounds. Count each transition once in the baseline. */
function timingSummary(rows,group){
  const pool=rows.filter(d=>sameTimingGroup(d,group));
  const totals={},all={};
  let count=0,excluded=0,rounds=0;
  for(const d of pool){
    excluded+=d.excluded;
    let used=false;
    for(const [key,v] of Object.entries(d.cells)){
      const item=totals[key]??={key,hist:{},samples:0,n:0,err:0,runs:0,observed:0};
      item.n+=v.n||0;item.err+=v.err||0;if(v.n)item.observed++;
      if(Object.keys(v.hist).length)item.runs++;
      for(const [ms,n] of Object.entries(v.hist)){
        item.hist[ms]=(item.hist[ms]||0)+n;item.samples+=n;
        if(key.length===2){all[ms]=(all[ms]||0)+n;count+=n;used=true;}
      }
    }
    if(used)rounds++;
  }
  const base=histMedian(all);
  const low=excluded>count/2;
  const ready=count>=TIMING.minimum&&rounds>=TIMING.rounds&&!low;
  const cells=Object.values(totals);
  for(const k of cells){
    k.ms=histMedian(k.hist);
    k.enough=k.runs>=2&&k.samples>=(k.key.length===1?TIMING.letter:TIMING.pair);
    k.error=k.n>=20&&k.err>=3&&k.err/k.n>=.1&&k.observed>=2;
    k.slow=k.enough&&k.ms>=TIMING.ratio*base&&k.ms-base>=TIMING.gap;
  }
  const candidates=[];
  for(const k of cells){
    if(!ready)continue;
    if(k.error)candidates.push({...k,reason:'error',weight:k.n});
    else if(k.slow){
      const end=totals[k.key.at(-1)];
      if(k.key.length===2&&end?.slow&&k.ms-end.ms<TIMING.gap)continue;
      if(k.key.length===1&&cells.some(t=>t.key.length===2&&t.key.endsWith(k.key)&&t.slow&&t.ms-k.ms>=TIMING.gap))continue;
      candidates.push({...k,reason:'rhythm',weight:k.samples});
    }
  }
  candidates.sort((a,b)=>(b.reason==='error')-(a.reason==='error')||b.weight-a.weight||a.key.localeCompare(b.key,group.lang));
  return {ready,count,excluded,rounds,base,low,candidates,cells,capped:pool.some(d=>d.capped)};
}
