// The hosted gateway supplies the signed-in identity. Never accept it from JSON or a query.
const route='/api/tf/';
const staticFiles=/*TYPEFORGE_FILES*/{};
const reply=(value,status=200)=>Response.json(value,{status,headers:{
  'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Resource-Policy':'same-origin'
}});
function check(valid,reason='invalid',status=400){
  if(!valid)throw Object.assign(new Error(reason),{reason,status});
}
const count=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
const handleOf=s=>String(s||'').trim().replace(/^@/,'').replaceAll('ı','i').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'');
const valid=s=>/^[a-z0-9_][a-z0-9._]{1,28}[a-z0-9_]$/.test(s)&&!s.includes('..');
function cleanName(s){
  check(typeof s==='string'&&s.trim().length<=24&&!/[\p{Cc}\p{Cf}]/u.test(s),'name');
  return s.trim();
}
async function bodyOf(request){
  check(request.headers.get('content-type')?.split(';')[0]==='application/json','type',415);
  const reader=request.body?.getReader();
  check(reader);
  const decoder=new TextDecoder();
  let size=0, json='';
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    check((size+=value.length)<=99000,'size',413);
    json+=decoder.decode(value,{stream:true});
  }
  try{const body=JSON.parse(json+decoder.decode());if(body&&typeof body==='object')return body;}catch{}
  check(false);
}
// Only aggregate metrics travel to the account. No typed text, settings or word lists.
function result(r){
  check(r&&['tr','en'].includes(r.lang)&&count(r.date,1,Date.now()+300000));
  const base={date:r.date,lang:r.lang,kind:r.kind};
  if(r.kind==='test'){
    check([30,60,90,120].includes(r.duration)&&count(r.flags,0,3)&&count(r.seed,0,4294967295));
    check(count(r.chars,1,50000)&&count(r.bad,0,r.chars)&&count(r.fixed,0,r.chars-r.bad));
    check(Array.isArray(r.splits)&&r.splits.length===r.duration/10&&r.splits.every(x=>Number.isFinite(x)&&x>=0&&x<=60000));
    const v=r.v===undefined?2:r.v;
    check(v===2||v===3);
    const net=Math.max(0,r.chars-(v===3?5:1)*r.bad)*12/r.duration;
    check(Math.abs(r.splits.at(-1)-net)<.051);
    return {...base,id:'t-'+r.date+'-'+r.seed,flags:r.flags,seed:r.seed,chars:r.chars,bad:r.bad,
      duration:r.duration,fixed:r.fixed,edits:count(r.edits,r.fixed,100000)?r.edits:r.fixed,
      splits:r.splits,v};
  }
  check(['training','story'].includes(r.kind)&&typeof r.id==='string'&&/^p-[a-zA-Z0-9_-]{1,72}$/.test(r.id));
  for(const key of ['wpm','acc','elapsed'])check(Number.isFinite(r[key])&&r[key]>=0);
  check(r.wpm<=3000&&r.acc<=100&&r.elapsed<=86400);
  return {...base,id:r.id,metricsVersion:r.metricsVersion===4?4:3,wpm:r.wpm,acc:r.acc,elapsed:r.elapsed};
}
const columns='p.handle,p.given,p.family,p.avatar,p.frame,p.xp,p.photo';
const counters=`(SELECT count(*) FROM tf_edges e JOIN tf_people q ON q.account=e.src WHERE e.dst=p.account AND q.listed=1) followers,
  (SELECT count(*) FROM tf_edges e JOIN tf_people q ON q.account=e.dst WHERE e.src=p.account AND q.listed=1) following`;
async function api(request,env,url){
  const path=url.pathname.slice(route.length), params=url.searchParams;
  const owner=request.headers.get('oai-authenticated-user-id')||'';
  const get=request.method==='GET';
  const db=env.DB;
  const query=(sql,...args)=>args.length?db.prepare(sql).bind(...args):db.prepare(sql);
  const list=async(sql,...args)=>(await query(sql,...args).all()).results;
  const mine=()=>query(`SELECT ${columns},p.account,p.listed,p.ranking,p.rev,${counters} FROM tf_people p WHERE owner=?`,owner).first();
  if(get&&path==='me')return reply({signed:!!owner,profile:owner?await mine():null});
  const handle=handleOf(params.get('handle'));
  if(get&&path==='profile'){
    check(valid(handle),'missing',404);
    const profile=await query(`SELECT ${columns},${counters},p.owner=? AS self,
      EXISTS(SELECT 1 FROM tf_edges e JOIN tf_people a ON a.account=e.src WHERE a.owner=? AND e.dst=p.account) AS follows,
      EXISTS(SELECT 1 FROM tf_edges e JOIN tf_people a ON a.account=e.dst WHERE a.owner=? AND e.src=p.account) AS followed
      FROM tf_people p WHERE p.listed=1 AND p.handle=?`,owner,owner,owner,handle).first();
    check(profile,'missing',404);
    return reply({profile});
  }
  if(get&&path==='board'){
    const lang=params.get('lang'),friends=params.get('scope')==='friends';
    check(['tr','en'].includes(lang));
    if(friends)check(owner,'signin',401);
    const filter=friends?`AND (p.owner=? OR EXISTS(SELECT 1 FROM tf_people a JOIN tf_edges e ON e.src=a.account
      JOIN tf_edges b ON b.dst=a.account AND b.src=e.dst WHERE a.owner=? AND e.dst=p.account))`:'';
    // Rank a single best standard 60 s result per person. Ties use accuracy.
    const rows=await list(`WITH scores AS (
      SELECT account,correct,total,stamp,max(0,5*correct-4*total) AS net,1.0*correct/total AS accuracy
      FROM tf_results WHERE lang=? AND correct IS NOT NULL AND json_extract(summary,'$.v')=3),
      ranks AS (
      SELECT *,row_number() OVER(PARTITION BY account ORDER BY net DESC,accuracy DESC,stamp ASC) AS n
      FROM scores)
      SELECT ${columns},r.correct,r.total FROM ranks r JOIN tf_people p USING(account)
      WHERE p.ranking=1 AND p.listed=1 AND r.n=1 ${filter}
      ORDER BY r.net DESC,r.accuracy DESC,p.handle LIMIT 50`,lang,...(friends?[owner,owner]:[]));
    return reply({rows});
  }
  if(get&&path==='search'){
    check(/^[a-z0-9._]{1,30}$/.test(handle),'handle');
    return reply({rows:await list(`SELECT ${columns} FROM tf_people p WHERE listed=1
      AND handle LIKE ? ESCAPE '!' ORDER BY handle LIMIT 20`,handle.replaceAll('_','!_')+'%')});
  }
  check(owner,'signin',401);
  if(get&&path==='available'){
    check(valid(handle),'handle');
    const taken=await query('SELECT 1 AS used FROM tf_people WHERE handle=? AND owner<>?',handle,owner).first();
    return reply({available:!taken});
  }
  const me=await mine();
  if(get&&path==='connections'){
    check(me,'setup',409);
    const edge=({friends:'outgoing AND incoming',following:'outgoing',followers:'incoming'})[params.get('list')];
    check(typeof edge==='string');
    const cursor=handleOf(params.get('after'));
    const rows=await list(`WITH people AS (SELECT ${columns},
      EXISTS(SELECT 1 FROM tf_edges WHERE src=? AND dst=p.account) outgoing,
      EXISTS(SELECT 1 FROM tf_edges WHERE dst=? AND src=p.account) incoming
      FROM tf_people p WHERE p.listed=1 AND p.handle>?)
      SELECT * FROM people WHERE ${edge} ORDER BY handle LIMIT 31`,me.account,me.account,cursor);
    return reply({rows:rows.slice(0,30),more:rows.length>30});
  }
  if(get&&path==='history'){
    check(me,'setup',409);
    const data=await list('SELECT summary FROM tf_results WHERE account=? ORDER BY stamp DESC,rid DESC LIMIT 300',me.account);
    return reply({account:me.account,rows:data.map(row=>JSON.parse(row.summary))});
  }
  check(request.method==='POST','method',405);
  check(request.headers.get('origin')===url.origin&&request.headers.get('x-tf-client')==='profile','origin',403);
  const input=await bodyOf(request);
  // Protect an open tab if another account has since signed in on this browser.
  check(input.account===(me?.account||null),'refresh',409);
  if(path==='save'){
    const name=handleOf(input.handle),given=cleanName(input.given),family=cleanName(input.family);
    check(valid(name),'handle');
    const {photo,avatar,frame}=input;
    check(typeof photo==='string'&&photo.length<=32000&&(!photo||/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(photo)),'photo');
    check(['✦','✿','⚡','☾','◈','☻'].includes(avatar));
    check(count(input.xp,0,100000000));
    const xp=Math.max(input.xp,me?.xp||0);
    check(frame==='plain'||frame==='spark'&&xp>=100||frame==='nova'&&xp>=500);
    const listed=input.listed===true?1:0,ranking=listed&&input.ranking===true?1:0;
    const args=[name,given,family,avatar,photo,frame,xp,listed,ranking];
    try{
      if(me){
        check(input.rev===me.rev,'refresh',409);
        const update=query(`UPDATE tf_people SET handle=?,given=?,family=?,avatar=?,photo=?,frame=?,xp=max(xp,?),listed=?,ranking=?,rev=rev+1
          WHERE owner=? AND rev=? RETURNING rev`,...args,owner,me.rev);
        const jobs=[update];
        if(!listed)jobs.push(query(`DELETE FROM tf_edges WHERE (src=? OR dst=?) AND
          EXISTS(SELECT 1 FROM tf_people WHERE account=? AND listed=0)`,me.account,me.account,me.account));
        const [res]=await db.batch(jobs);
        check(res.results.length,'refresh',409);
      }else{
        await query(`INSERT INTO tf_people(owner,account,handle,given,family,avatar,photo,frame,xp,listed,ranking)
          VALUES(?,?,?,?,?,?,?,?,?,?,?)`,owner,crypto.randomUUID(),...args).run();
      }
    }catch(e){
      if(/UNIQUE constraint failed.*handle/i.test(e.message))check(false,'taken',409);
      if(/UNIQUE constraint failed/i.test(e.message))check(false,'refresh',409);
      throw e;
    }
    return reply({profile:await mine()});
  }
  check(me,'setup',409);
  if(path==='follow'){
    const name=handleOf(input.handle);
    check(valid(name)&&name!==me.handle&&typeof input.follow==='boolean');
    check(me.listed,'private',409);
    if(input.follow){
      const ok=await query(`INSERT OR IGNORE INTO tf_edges(src,dst)
        SELECT a.account,b.account FROM tf_people a, tf_people b WHERE a.account=? AND a.listed=1
        AND b.handle=? AND b.listed=1 AND a.account<>b.account`,me.account,name).run();
      if(!ok.meta.changes)check(await query('SELECT 1 FROM tf_people WHERE handle=? AND listed=1',name).first(),'missing',404);
    }else await query('DELETE FROM tf_edges WHERE src=? AND dst=(SELECT account FROM tf_people WHERE handle=?)',me.account,name).run();
    return reply({profile:await mine()});
  }
  if(path==='sync'){
    check(Array.isArray(input.rows)&&input.rows.length<=24&&count(input.xp,0,100000000));
    const jobs=input.rows.map(result).map(r=>{
      const eligible=r.kind==='test'&&r.duration===60&&r.flags===3&&r.chars<=1500&&r.bad<r.chars;
      return query(`INSERT OR IGNORE INTO tf_results(account,rid,stamp,lang,correct,total,summary)
        VALUES(?,?,?,?,?,?,?)`,me.account,r.id,r.date,r.lang,eligible?r.chars-r.bad:null,eligible?r.chars:null,JSON.stringify(r));
    });
    jobs.push(query('UPDATE tf_people SET xp=max(xp,?) WHERE account=?',input.xp,me.account));
    jobs.push(query(`DELETE FROM tf_results WHERE account=? AND rid NOT IN
       (SELECT rid FROM tf_results WHERE account=? ORDER BY stamp DESC,rid DESC LIMIT 300)`,me.account,me.account));
    await db.batch(jobs);
    return reply({ok:true});
  }
  if(path==='delete'){
    check(input.rev===me.rev,'refresh',409);
    const response=await query('DELETE FROM tf_people WHERE owner=? AND rev=?',owner,me.rev).run();
    check(response.meta.changes,'refresh',409);
    return reply({ok:true});
  }
  return reply({error:'missing'},404);
}
export default {
  async fetch(request,env){
    const url=new URL(request.url);
    if(url.pathname.startsWith(route)){
      try{return await api(request,env,url);}
      catch(e){return reply({error:e.reason||'service'},e.status||503);}
    }
    const file=staticFiles[url.pathname==='/'?'/index.html':url.pathname];
    if(!file||!['GET','HEAD'].includes(request.method))return new Response('Not found',{status:404});
    const [type,content]=file;
    const bytes=type==='image/png'?Uint8Array.from(atob(content),c=>c.charCodeAt(0)):content;
    return new Response(request.method==='HEAD'?null:bytes,{headers:{
      'Content-Type':type,'Cache-Control':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff',
      'Referrer-Policy':'strict-origin-when-cross-origin'
    }});
  }
};
