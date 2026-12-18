// Istanbul midnight is the single reset boundary, even on devices abroad.
function dailyConfig(lang=LANG, time=Date.now()) {
  const day = new Date(time+3*3600000).toISOString().slice(0,10);
  const seed = parseInt(v5Hash('typeforge-daily|'+day+'|'+lang),36);
  return {day,seed,lang,flags:3,v:PACE_VERSION,duration:60};
}
function dailyRefresh(){
  const spec=dailyConfig();
  const rows=Object.values(calendarSafe().records).filter(r=>r.dailyTag===spec.day&&r.group===paceGroup(spec)).map(r=>({...spec,...r}));
  const best=paceBest(rows);
  const meta=v5El('dailyDetail');
  meta.textContent=paceLabel(spec);
  v5El('dailyScore').textContent=best
    ? pt('Bugün ','Today ')+paceNumber(paceScore(best).net)+' WPM'
    : pt('Her gün yeni metin','New text every day');
  v5El('playDaily').title=pt('Herkes aynı dilde aynı metni yazar. Türkiye saatiyle gece yarısı yenilenir.','Same text for everyone in each language. Resets at midnight in Istanbul.');
}
// Links retain the original offline score code. Only rounded, cumulative
// ten-second speeds are added, never a display name, input or key history.
const RACE_URL='https://typeforge.kendi-m-3436.chatgpt.site/#race=';
function raceLink(row){
  const trace=row.splits.map(n=>Math.round(n*10).toString(36)).join('.');
  const body=paceEncode(row)+'~'+trace;
  return RACE_URL+body+'~'+v5Hash(body);
}
function raceDecode(input){
  const fail=()=>{throw Error(pt('Yarış bağlantısı geçersiz.','Invalid challenge link.'));};
  if(input.length>320)fail();
  const raw=input.startsWith(RACE_URL)?input.slice(RACE_URL.length):input;
  if(!raw.includes('~'))return paceDecode(raw);
  const [code,trace,check,...extra]=raw.split('~');
  if(extra.length||!trace||check!==v5Hash(code+'~'+trace))fail();
  const row=paceDecode(code), parts=trace.split('.');
  if(row.v===1||parts.length!==paceSeconds(row)/10||
    parts.some(s=>!/^[a-z0-9]{1,4}$/.test(s)||parseInt(s,36)>600000))fail();
  row.splits=parts.map(s=>parseInt(s,36)/10);
  if(Math.round(row.splits.at(-1)*10)!==Math.round(paceScore(row).net*10))fail();
  return row;
}
function bindRaceShare(row){
  const link=raceLink(row),s=paceScore(row);
  const text=pt(
    `TypeForge’da ${paceSeconds(row)} saniyede ${paceNumber(s.net)} WPM ve ${pacePercent(s.accuracy)} doğruluk yaptım. Beni geçebilir misin?`,
    `I got ${paceNumber(s.net)} WPM with ${pacePercent(s.accuracy)} accuracy in ${paceSeconds(row)} seconds on TypeForge. Can you beat me?`
  );
  const input=v5El('raceURL');
  input.value=link;
  input.onclick=()=>input.select();
  v5El('copyRaceLink').onclick=async()=>{
    try{
      await navigator.clipboard.writeText(link);
      v5El('copyRaceLink').textContent=pt('Kopyalandı','Copied');
    }catch{
      input.focus();input.select();
      v5Toast(pt('Bağlantıyı seçtim. Kopyala seçeneğini kullan.','Link selected. Use Copy.'));
    }
  };
  v5El('raceWhatsApp').href='https://wa.me/?text='+encodeURIComponent(text+'\n'+link);
  const native=v5El('raceNative');
  if(!navigator.share)native.remove();
  else native.onclick=async()=>{
    try{await navigator.share({title:'TypeForge',text,url:link});}
    catch(e){if(e.name!=='AbortError')v5Toast(pt('Bağlantıyı kopyalayarak paylaşabilirsin.','Copy the link to share it.'));}
  };
}
function racePlot(row,opponent){
  const speeds=row.splits;
  const compare=opponent?.splits;
  if(!compare)return paceLine(speeds,pt('On saniye aralıklarla birikimli net hız','Cumulative net speed at ten second intervals'));
  const low=Math.max(0,Math.min(...speeds,...compare)-5),high=Math.max(...speeds,...compare)+5;
  const path=(data,other)=>`<polyline points="${data.map((v,i)=>[(1000*i/(data.length-1)).toFixed(2),(94-88*(v-low)/(high-low)).toFixed(2)].join(',')).join(' ')}"
    fill="none" stroke="${other?'var(--fg)':'var(--hot)'}" stroke-width="2.6" ${other?'stroke-dasharray="6 5"':''}
    stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
  const label=pt('İki yarışmacının on saniyelik net hızları','Both racers’ cumulative speeds every ten seconds');
  return `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" role="img" aria-label="${label}"><g class="tf-sweep">${path(compare,true)}${path(speeds,false)}</g></svg>
    <div class="race-legend"><b>${pt('Sen','You')}</b><span>${pt('Rakip','Opponent')}</span></div>`;
}
function openIncomingChallenge(){
  if(!location.hash.startsWith('#race=')||!v5El('pace').hidden||v5El('welcome').hidden||v5El('v5Dialog').open)return;
  const input=location.hash.slice(6);
  try{
    const opponent=raceDecode(input);
    if(opponent.v!==PACE_VERSION)return paceJoin(input);
    const gate=v5El('langGate');
    if(getComputedStyle(gate).display!=='none'){
      // A new visitor can race immediately. Keep onboarding for the first visit home.
      UI_LANG=navigator.language.toLowerCase().startsWith('tr')?'tr':'en';
      gate.style.display='none';
      gate.dataset.afterRace='1';
      tfLocalize();
    }
    paceStart(opponent);
  }catch(e){
    v5Open(pt('Bağlantı açılamadı','Cannot open this link'),`<p>${pt('Bağlantıyı eksiksiz kopyala veya yeni bir yarış iste.','Copy the entire link or ask for a new invitation.')}</p>`);
  }
}
v5El('playDaily').onclick=()=>paceStart(null,dailyConfig());
window.addEventListener('hashchange',openIncomingChallenge);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)dailyRefresh();});
setInterval(()=>{if(!document.hidden&&!v5El('welcome').hidden)dailyRefresh();},60000);
openIncomingChallenge();
