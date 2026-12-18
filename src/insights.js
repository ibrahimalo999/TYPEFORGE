// A position counts once. A correction still tells the learner which key was hard.
function paceKeys(run){
  const counts=new Map();
  for(let i=0;i<run.typed.length;i++){
    const key=run.target[i].toLocaleLowerCase(run.spec.lang);
    if(!/^[a-zçğıöşü]$/.test(key))continue;
    const value=counts.get(key)||[0,0];
    value[0]++;
    if(run.mistakes.has(i))value[1]++;
    counts.set(key,value);
  }
  return [...counts].map(([c,[n,err]])=>[c,n,err]);
}
function validatePaceKeys(keys,chars){
  if(!Array.isArray(keys)||keys.length>32)throw Error('Invalid key totals');
  const seen=new Set();
  let total=0;
  return keys.map(a=>{
    if(!Array.isArray(a)||a.length!==3)throw Error('Invalid key totals');
    const [c,n,err]=a;
    if(typeof c!=='string'||!/^[a-zçğıöşü]$/.test(c)||seen.has(c)||
       !Number.isInteger(n)||n<1||!Number.isInteger(err)||err<0||err>n||(total+=n)>chars)
      throw Error('Invalid key totals');
    seen.add(c);
    return [c,n,err];
  });
}
function insightRows(lang){
  // Physical Q layouts, ordered from left pinky to right pinky. Middle two
  // fingers own two columns apiece. This is a recommendation, not a sensor.
  return lang==='tr'
    ? ['qwertyuıopğü','asdfghjklşi','zxcvbnmöç']
    : ['qwertyuiop','asdfghjkl','zxcvbnm'];
}
function keyInsights(lang=LANG){
  const {keys,weak,samples}=summarizeKeys(loadHistory(),v5State.tests,{lang,allowed:insightRows(lang).join('')});
  const names=fingerNames();
  const fingers=names.map(name=>({name,n:0,err:0}));
  for(const row of insightRows(lang)){
    [...row].forEach((c,i)=>{
      const k=keys.get(c);
      k.finger=fingers[fingerIndex(i)];
      k.finger.n+=k.n;k.finger.err+=k.err;
    });
  }
  return {keys,weak:weak.slice(0,3),fingers,samples};
}
try{calendarWrite(calendarSnapshot());}catch{calendarNotice();}
function insightCalendar(config,days,today=new Date()){
  return calendarBins(config,days,today,calendarSafe().records);
}
function drawInsights(days,metric){
  const cfg=paceConfig();
  const bins=insightCalendar(cfg,days);
  const used=bins.filter(d=>d.count);
  const sum=used.reduce((n,d)=>n+d.count,0);
  const fmt=v=>metric==='acc'?pacePercent(v):paceNumber(v)+' WPM';
  const date=d=>d.date.toLocaleDateString(pt('tr-TR','en-US'),{day:'numeric',month:'short'});
  const average=metric==='net'?used.reduce((n,d)=>n+d.speed,0)/sum:
    used.reduce((n,d)=>n+d.correct,0)*100/used.reduce((n,d)=>n+d.total,0);
  const high=metric==='acc'?100:Math.max(1,...used.map(d=>d.net));
  v5El('insightSummary').textContent=sum?fmt(average)+' · '+sum+pt(' test',' tests'):pt('Henüz test yok','No tests yet');
  if(calendarSafe().since>localDay(bins[0].date))v5El('insightSummary').textContent+=pt(' · Kısmi geçmiş',' · Partial history');
  v5El('insightChart').innerHTML=`<div class="insight-bars">${bins.map((b,i)=>{
    const label=date(b)+' · '+(b.count?fmt(b[metric]):pt('Test yok','No tests'));
    return `<button type="button" data-bin="${i}" aria-label="${label}" title="${label}" ${b.count?'':'disabled'}><i style="height:${b.count?Math.max(3,100*b[metric]/high):2}%"></i></button>`;
  }).join('')}</div><div class="tf-row"><span>${date(bins[0])}</span><span>${date(bins.at(-1))}</span></div>`;
  const detail=v5El('insightDay');
  detail.textContent=used.length?pt('Günlük ortalamayı görmek için bir çubuğa dokun.','Tap a bar to inspect that day’s average.'):pt('Bu ayarlarla bir hız testi tamamla.','Finish a speed test with these settings.');
  for(const b of v5El('insightChart').querySelectorAll('[data-bin]:enabled')){
    b.onclick=b.onfocus=()=>{
      const bin=bins[Number(b.dataset.bin)];
      detail.textContent=date(bin)+' · '+paceNumber(bin.net)+' WPM · '+pacePercent(bin.acc)+' · '+bin.count+pt(' test',' tests');
    };
  }
}
function openInsights(){
  const {keys,weak,samples}=keyInsights();
  const upper=c=>c.toLocaleUpperCase(LANG);
  const errorText=k=>k.n?`${k.err}/${k.n} · ${pacePercent(k.err*100/k.n)} ${pt('hata','errors')}${k.n<10?pt(' · az veri',' · limited data'):''}`:pt('Veri yok','No data');
  const keyButton=c=>{
    const k=keys.get(c);
    const heat=!k.n?'off':!k.err?'clear':k.err/k.n<.1?'mid':'hot';
    return `<button data-heat="${heat}" data-letter="${c}" aria-pressed="false" aria-label="${upper(c)} · ${k.finger.name} · ${errorText(k)}">${upper(c)}</button>`;
  };
  v5Open(pt('Gelişimim','My progress'),`<div class="insights">
    <div class="insight-tools">
      <div class="insight-tabs"><button data-range="7" aria-pressed="true">${pt('7 gün','7 days')}</button><button data-range="30" aria-pressed="false">${pt('30 gün','30 days')}</button></div>
      <div class="insight-tabs"><button data-metric="net" aria-pressed="true">WPM</button><button data-metric="acc" aria-pressed="false">${pt('Doğruluk','Accuracy')}</button></div>
    </div>
    <div class="insight-panel"><small>${pt('Hız testi','Speed test')} · ${paceLabel(paceConfig())}</small>
      <strong id="insightSummary"></strong><div id="insightChart"></div><small id="insightDay" role="status"></small>
    </div>
    ${goalEditor()}
    ${timingControls()}
    <label class="finger-toggle"><input id="fingerOpt" type="checkbox" ${fingerEnabled()?'checked':''}> ${pt('Antrenmanda önerilen parmağı göster · Q','Show suggested finger in training · Q')}</label>
    <div class="insight-tabs" id="mapTypes">
      <button id="errorTab" aria-pressed="true">${pt('Hata','Errors')}</button>
      <button id="timeTab" aria-pressed="false">${pt('Süre','Timing')}</button>
    </div>
    <div id="timeMap" hidden></div>
    <div id="errorMap">
    <h3>${pt('Tuş haritası','Key map')}</h3>
    <small>${pt('Tüm turlar','All rounds')} · ${pt('Bu dilde harf verisi olan son','Recent rounds with letter data in this language ·')} ${samples} ${pt('tur. Düzeltilen hatalar da sayılır.','rounds. Corrected errors count too.')}</small>
    <div class="heatboard">${insightRows(LANG).map(row=>`<div>${[...row].map(keyButton).join('')}</div>`).join('')}</div>
    <div class="heat-legend"><span data-heat="off">${pt('Veri yok','No data')}</span><span data-heat="clear">${pt('Hatasız','No errors')}</span><span data-heat="mid">${pt('%10 altı','Below 10%')}</span><span data-heat="hot">${pt('%10 ve üstü','10% or more')}</span></div>
    <div id="fingerDetail" role="status"></div>
    <small>${pt('Bir tuşa dokun. Parmak önerileri standart on parmak Q düzenine dayanır. Hangi parmağı kullandığını ölçmüyoruz.','Tap a key. Finger assignments follow touch typing on a Q keyboard. Your actual fingers are not tracked.')}</small>
    ${weak.length?`<button class="tf-btn action" id="autoPractice">${tfIcon('keyboard')}${pt('Çalış','Practice')} · ${weak.map(k=>upper(k.c)).join(' / ')} · 30 ${pt('sn','s')}</button>
    <small>${pt('Tuş antrenmanını bu harflere ağırlık verecek şekilde ayarlar.','Sets up key training to emphasize these letters.')}</small>`:`<small class="heat-empty">${pt('Harf hatası yaptığında burada sana özel bir çalışma açılacak.','A focused practice round will appear here after your first letter error.')}</small>`}
    <details class="tf-explain"><summary>${pt('Hata sayıları','Error counts')}</summary>
    <table><thead><tr><th>${pt('Tuş','Key')}</th><th>${pt('Hata / Toplam','Errors / Total')}</th></tr></thead>
    <tbody>${[...keys.values()].map(k=>`<tr><th>${upper(k.c)}</th><td>${errorText(k)}</td></tr>`).join('')}</tbody></table></details>
    </div>
  </div>`);
  bindTimingControls();bindMaps();
  let days=7,metric='net';
  const root=v5El('v5DialogBody');
  drawInsights(days,metric);
  for(const b of root.querySelectorAll('.insight-tools button')){
    b.onclick=()=>{
      for(const other of b.parentNode.children)other.setAttribute('aria-pressed',String(other===b));
      if(b.dataset.range)days=Number(b.dataset.range);else metric=b.dataset.metric;
      drawInsights(days,metric);
    };
  }
  const buttons=root.querySelectorAll('[data-letter]');
  for(const b of buttons){
    b.onclick=()=>{
      for(const other of buttons)other.setAttribute('aria-pressed',String(other===b));
      const k=keys.get(b.dataset.letter);
      v5El('fingerDetail').innerHTML=`<strong>${upper(k.c)} · ${errorText(k)}</strong><small>${k.finger.name} · ${errorText(k.finger)}</small>`;
    };
  }
  const first=weak[0]||[...keys.values()].find(k=>k.n);
  if(first)root.querySelector('[data-letter="'+first.c+'"]').click();
  const practice=v5El('autoPractice');
  if(practice)practice.onclick=()=>{
    v5Close();
    startTargetedTraining(weak.map(k=>k.c));
    v5El('mkStart').click();
  };
}
v5El('openInsights').onclick=openInsights;
