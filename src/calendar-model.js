// Local civil days survive a DST change. Preserve the recorded day when travelling.
const CAL_PREFIX='tf_calendar_v1:', CAL_SINCE='tf_calendar_since_v1', CAL_LIMIT=10000;
function localDay(date,offset=0){
  const d=new Date(date);
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),... [d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0'))].join('-');
}
function testId(r){return 't-'+r.date+'-'+r.seed;}
function calendarError(){throw Error(pt('Takvim kaydı geçersiz veya çakışıyor. Başka bir yedek seç.','Invalid or conflicting calendar entry. Choose another backup.'));}
function calendarEntry(id,c){
  const [v,lang,flags,duration]=String(c?.group).split('.');
  const seed=Number(id.split('-')[2]);
  const r={v:+v,lang,flags:+flags,duration:+duration,seed,date:c?.time};
  const day=c?.day;
  if(!Number.isInteger(r.date)||r.date<0||r.date>8640000000000000||testId(r)!==id||
     !Number.isInteger(seed)||seed<0||seed>0xffffffff||![1,2,3].includes(r.v)||!['tr','en'].includes(lang)||
     ![0,1,2,3].includes(r.flags)||!PACE_DURATIONS.includes(r.duration)||(r.v===1&&r.duration!==120)||
     paceGroup(r)!==c.group||typeof day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(day)||
     localDay(day+'T12:00:00')!==day||Math.abs(Date.parse(day+'T12:00:00Z')-r.date)>26*3600000||
     !Number.isInteger(c.chars)||c.chars<0||c.chars>50000||!Number.isInteger(c.bad)||c.bad<0||c.bad>c.chars)calendarError();
  const item={day,time:c.time,group:c.group,chars:c.chars,bad:c.bad};
  if(c.dailyTag!==undefined){
    if(typeof c.dailyTag!=='string'||!/^\d{4}-\d\d-\d\d$/.test(c.dailyTag)||r.duration!==60||r.flags!==3||
       seed!==parseInt(v5Hash('typeforge-daily|'+c.dailyTag+'|'+lang),36))calendarError();
    item.dailyTag=c.dailyTag;
  }
  return item;
}
function calendarMerge(sources,rows,now=Date.now()){
  const start=localDay(now,-34), records={};
  let since=localDay(now);
  function put(id,raw){
    const c=calendarEntry(id,raw);
    if(c.day<start)return;
    if(records[id]&&JSON.stringify(c)!==JSON.stringify(records[id]))calendarError();
    records[id]=c;
  }
  for(const s of sources){
    if(s===undefined)continue;
    if(!s||typeof s.records!=='object'||!s.records||Array.isArray(s.records)||
       typeof s.since!=='string'||!/^\d{4}-\d\d-\d\d$/.test(s.since)||localDay(s.since+'T12:00:00')!==s.since)calendarError();
    if(s.since<since)since=s.since;
    for(const [id,c] of Object.entries(s.records))put(id,c);
  }
  for(const row of rows){
    const id=testId(row),day=records[id]?.day||localDay(row.date);
    if(day>=start)put(id,{day,time:row.date,group:paceGroup(row),chars:row.chars,bad:row.bad,dailyTag:row.day});
  }
  if(Object.keys(records).length>CAL_LIMIT)throw Error(pt('Takvim sınırı doldu. Yedek indir.','Calendar full. Download a backup.'));
  return {since,records};
}
function recentTests(rows){
  const unique=new Map(),groups=new Map(),keep=new Set();
  for(const r of rows){
    const old=unique.get(testId(r));
    if(old&&(paceGroup(old)!==paceGroup(r)||old.chars!==r.chars||old.bad!==r.bad||old.day!==r.day))calendarError();
    unique.set(testId(r),r);
  }
  const sorted=[...unique.values()].sort((a,b)=>a.date-b.date);
  for(const r of sorted){
    const group=paceGroup(r);
    if(!groups.has(group))groups.set(group,[]);
    groups.get(group).push(r);
  }
  for(const g of groups.values()){
    for(const row of g.slice(-PACE_LIMIT))keep.add(row);
    keep.add(paceBest(g));
  }
  return sorted.filter(r=>keep.has(r));
}
/** @param {object} config @param {number} days @param {Date} today @param {object} records */
function calendarBins(config,days,today,records){
  const start=new Date(today);
  start.setHours(0,0,0,0);
  start.setDate(start.getDate()-days+1);
  const bins=Array.from({length:days},(_,i)=>{
    const d=new Date(start);d.setDate(d.getDate()+i);
    return {stamp:d.getTime(),date:d,count:0,speed:0,total:0,correct:0};
  });
  const buckets=new Map(bins.map(day=>[localDay(day.date),day]));
  for(const row of Object.values(records)){
    const bucket=buckets.get(row.day);
    if(!bucket||row.group!==paceGroup(config)||row.time>today.getTime())continue;
    bucket.count++;bucket.speed+=paceScore({...config,chars:row.chars,bad:row.bad}).net;
    bucket.total+=row.chars;bucket.correct+=row.chars-row.bad;
  }
  return bins.map(b=>({...b,net:b.count?b.speed/b.count:null,acc:b.total?100*b.correct/b.total:null}));
}
