/** Most recent comparable scores, never a mixture of practice, replays or keyboards. */
function goalProgress(tests,g){
  const eligible=tests.filter(t=>!t.repeated&&paceGroup(t)===g.group&&(t.inputKind||'unknown')===g.input);
  const rows=eligible.slice(-5),count=rows.length;
  if(count<5)return {count};
  const net=rows.map(r=>paceScore(r).net).sort((a,b)=>a-b)[2];
  const chars=rows.reduce((s,r)=>s+r.chars,0);
  const accuracy=100*rows.reduce((s,r)=>s+r.chars-r.bad,0)/chars;
  return {count,net,accuracy,speedGap:Math.max(0,g.net-net),accGap:Math.max(0,g.acc-accuracy)};
}
function inputLabel(input){
  if(input==='keyboard')return pt('Fiziksel klavye','Physical keyboard');
  if(input==='touch')return pt('Dokunmatik','Touch');
  return pt('Belirsiz','Unknown');
}
function localGoal(config){
  try{
    const g=JSON.parse(localStorage.getItem('tf_goal_v1'));
    if(g?.group===paceGroup(config)&&['keyboard','touch','unknown'].includes(g.input)&&
       Number.isFinite(g.net)&&Number.isFinite(g.acc))return g;
  }catch{}
  return null;
}
function goalMessage(config,remember=false){
  const g=localGoal(config);if(!g)return '';
  const prefix=`${inputLabel(g.input)} · ${g.net} WPM / ${pacePercent(g.acc)} · `;
  const s=goalProgress(v5State.tests,g);
  if(s.count<5)return prefix+s.count+pt('/5 uygun test','/5 comparable tests');
  if(remember&&!Number.isFinite(g.first)){
    g.first=s.net;
    try{localStorage.setItem('tf_goal_v1',JSON.stringify(g));}catch{}
  }
  const diff=s.net-g.first;
  const change=Number.isFinite(diff)&&diff?' ('+(diff>0?'+':'')+paceNumber(diff)+')':'';
  const next=[];
  if(s.accGap)next.push(pt(`Önce doğruluğu ${paceNumber(s.accGap)} yüzde puan artır.`,`Improve accuracy by ${paceNumber(s.accGap)} percentage points first.`));
  if(s.speedGap)next.push(pt(`${paceNumber(s.speedGap)} WPM kaldı.`,`${paceNumber(s.speedGap)} WPM to go.`));
  if(!next.length)next.push(pt('İki hedefe de ulaştın.','Both targets met.'));
  return prefix+pt('Son 5 testin ortancası ','Median of last 5 tests ')+paceNumber(s.net)+' WPM'+change+' · '+pacePercent(s.accuracy)+' · '+next.join(' ');
}
function goalEditor(){
  const config=paceConfig(),g=localGoal(config);
  const initial=g?.input||paceGroupRows(config).at(-1)?.inputKind||'keyboard';
  const inputs=['keyboard','touch','unknown'];
  return `<details class="tf-explain"><summary>${pt('Hız ve doğruluk hedefim','Speed and accuracy goal')}</summary>
  <form class="tf-local" id="goalForm">
    <small>${paceLabel(config)} · ${pt('Ana ekrandaki ayarlarla tek bir cihaz hedefi saklanır. Son beş uygun testin ortanca hızı ve karakter ağırlıklı doğruluğu izlenir.','One local goal uses the home screen settings. Track median speed and character-weighted accuracy in the last five eligible tests.')}</small>
    <label>${pt('Giriş','Input')}<select id="goalInput">${inputs.map(v=>`<option value="${v}" ${v===initial?'selected':''}>${inputLabel(v)}</option>`).join('')}</select></label>
    <label>Net WPM <input type="number" required min="1" max="500" id="goalNet" value="${g?.net??60}"></label>
    <label>${pt('Doğruluk (%)','Accuracy (%)')}<input type="number" required min="1" max="100" step="0.1" id="goalAcc" value="${g?.acc??97}"></label>
    <button type="submit" class="tf-btn action">${pt('Hedefi kaydet','Save goal')}</button>
    <button type="button" class="tf-link" id="goalDelete">${pt('Hedefi kaldır','Remove goal')}</button>
    <small role="status" id="goalStatus">${goalMessage(config)}</small>
  </form></details>`;
}
function bindGoal(){
  v5El('goalForm').onsubmit=e=>{
    e.preventDefault();
    const cfg=paceConfig();
    try{
      localStorage.setItem('tf_goal_v1',JSON.stringify({group:paceGroup(cfg),input:v5El('goalInput').value,
        net:v5El('goalNet').valueAsNumber,acc:v5El('goalAcc').valueAsNumber}));
      v5El('goalStatus').textContent=goalMessage(cfg,true);paceStats();
    }catch{v5El('goalStatus').textContent=pt('Hedef kaydedilemedi.','Could not save goal.');}
  };
  v5El('goalDelete').onclick=()=>{
    localStorage.removeItem('tf_goal_v1');
    v5El('goalStatus').textContent=pt('Hedef kaldırıldı.','Goal removed.');paceStats();
  };
}
function fingerEnabled(){try{return localStorage.getItem('tf_finger')==='1';}catch{return false;}}
function showFingerHint(){
  const hint=document.getElementById('fingerHint');
  if(!hint)return;
  hint.hidden=true;
  if(!fingerEnabled()||!isTraining()||state.status==='finished'||!v5El('pace').hidden)return;
  const ch=state.words[state.currentIndex]?.[state.currentInput.length];
  if(!ch)return;
  const c=keyLower(ch,LANG),row=insightRows(LANG).find(line=>line.includes(c));
  if(!row)return;
  const idx=fingerIndex(row.indexOf(c));
  hint.innerHTML=`${pt('Önerilen parmak','Suggested finger')} <b>${c.toLocaleUpperCase(LANG)}</b> ${fingerNames()[idx]}`;
  hint.hidden=false;
}
function fingerIndex(i){return [0,1,2,3,3,4,4,5,6][i]??7;}
function fingerNames(){
  return pt(['Sol serçe','Sol yüzük','Sol orta','Sol işaret','Sağ işaret','Sağ orta','Sağ yüzük','Sağ serçe'],
    ['Left pinky','Left ring','Left middle','Left index','Right index','Right middle','Right ring','Right pinky']);
}
function timingMap(){
  const rows=timingRows().filter(d=>d.lang===LANG);
  const groups=rows.slice().reverse().filter((d,i,a)=>a.findIndex(x=>sameTimingGroup(d,x))===i);
  const labels={speed:pt('Hız testi','Speed test'),story:pt('Hikâye','Story'),training:pt('Antrenman','Training'),drill:pt('Hedefli çalışma','Focused practice'),control:pt('Ölçüm','Control')};
  const root=v5El('timeMap');
  if(!groups.length){root.textContent=pt('Süre analizi açıkken üç tur tamamla. En az 60 temiz geçiş gerekiyor.','Complete three rounds with timing enabled. At least 60 clean transitions are needed.');return;}
  root.innerHTML=`<label>${pt('Ölçüm grubu','Measurement group')} <select id="timeGroup">${groups.map((g,i)=>`<option value="${i}">${labels[g.task]} · ${inputLabel(g.input)}</option>`).join('')}</select></label><div id="timeData"></div>`;
  const picker=v5El('timeGroup');
  picker.onchange=()=>{
    const s=timingSummary(rows,groups[picker.value]);
    const cells=s.cells.filter(k=>k.ms!==null).sort((a,b)=>b.ms-a.ms);
    const status=k=>!s.ready||!k.enough?pt('Az veri','Limited'):k.slow?pt('Yavaş','Slow'):pt('Olağan','Typical');
    const heat=k=>!k||!s.ready||!k.enough?'off':k.slow?'hot':'clear';
    v5El('timeData').innerHTML=`<p>${s.rounds} ${pt('tur','rounds')} · ${s.count} ${pt('geçiş','transitions')} · ${s.base??'—'} ms · ${s.excluded} ${pt('hariç','excluded')}</p>
      <small>${s.capped?pt('Örnek sınırına ulaşıldı. ','Sample limit reached. '):''}${s.low?pt('Çok sayıda kesinti var. Güven düşük.','Many interruptions. Low confidence.'):s.ready?pt('Süreler ortancayı gösterir.','Times show medians.'):pt('En az 3 tur ve 60 temiz geçiş gerekiyor.','At least 3 rounds and 60 clean transitions needed.')}</small>
      <div class="heatboard">${insightRows(LANG).map(line=>`<div>${[...line].map(c=>{
        const k=cells.find(v=>v.key===c);
        return `<span data-heat="${heat(k)}" title="${k?status(k):'—'}">${c.toLocaleUpperCase(LANG)}</span>`;
      }).join('')}</div>`).join('')}</div>
      <table><caption>${pt('Harf ve çift süreleri','Letter and pair timing')}</caption>
      <thead><tr><th>${pt('Tuş','Key')}</th><th>ms</th><th>${pt('Örnek','Samples')}</th><th>${pt('Durum','Status')}</th></tr></thead>
      <tbody>${cells.map(k=>`<tr><th>${practiceTarget(k.key)}</th><td>${k.ms}</td><td>${k.samples}</td><td>${status(k)}</td></tr>`).join('')}</tbody></table>`;
  };
  picker.onchange();
}
function bindMaps(){
  bindGoal();
  const show=time=>{
    v5El('errorMap').hidden=time;v5El('timeMap').hidden=!time;
    v5El('errorTab').setAttribute('aria-pressed',String(!time));
    v5El('timeTab').setAttribute('aria-pressed',String(time));
    if(time)timingMap();
  };
  v5El('timeTab').onclick=()=>show(true);
  v5El('errorTab').onclick=()=>show(false);
  v5El('fingerOpt').onchange=e=>{
    try{localStorage.setItem('tf_finger',e.target.checked?'1':'0');}
    catch{e.target.checked=fingerEnabled();}
    showFingerHint();
  };
}
