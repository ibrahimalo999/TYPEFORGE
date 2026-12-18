function practiceLimits(plan){
  if(plan.lang!==LANG)return null;
  const letters=manualState.letters;
  return letters.size?letters:null;
}
function beginPracticeStep(plan,allowFull=false){
  const limits=practiceLimits(plan);
  const material=practiceMaterial(plan,allowFull?null:limits);
  if(!material){
    const single=plan.key.length===2;
    v5Open(pt('Kelime havuzu','Word pool'),`<p>${pt('Bu seçimle yeterince farklı sözcük veya eşleşen ölçüm metni yok.','This selection lacks distinct words or matched passages.')}</p>
      <div class="tf-actions">${limits&&!allowFull?`<button id="useAlphabet" class="tf-btn">${pt('Bu adımda tüm harflere izin ver','Allow all letters for this step')}</button>`:''}
      ${single?`<button class="tf-btn" id="singleTarget">${pt('Tek harf','One letter')} · ${plan.key.at(-1)}</button>`:''}
      <button class="tf-btn" id="regularTraining">${pt('Normal antrenman','Regular training')}</button></div>`);
    if(v5El('useAlphabet'))v5El('useAlphabet').onclick=()=>beginPracticeStep(plan,true);
    if(single)v5El('singleTarget').onclick=()=>beginPracticeStep(newPracticePlan(plan.lang,plan.key.at(-1),'manual',0));
    v5El('regularTraining').onclick=()=>{v5Close();paceHome();enterSection('training');};
    return;
  }
  if(!v5El('appWorkspace').hidden)openHome();
  const words=material[plan.step];
  paceStart(null,{lang:plan.lang,flags:3,v:PACE_VERSION,duration:plan.durations[plan.step]},false,
    {words,plan,task:[0,3].includes(plan.step)?'control':'drill',
      title:practiceStep(plan.step)+' · '+practiceTarget(plan.key)});
}
function practiceFinish(run,row){
  const score=paceScore(row),plan=run.plan;
  const body=paceContainer();
  const finish=`<button class="tf-btn" id="courseHome">${pt('Ana sayfa','Home')}</button>`;
  let note='',next='';
  if(plan){
    const key=plan.key;
    const n=keyLower(run.target.slice(0,row.chars),plan.lang).split(key).length-1;
    plan.results.push({net:score.net,accuracy:score.accuracy,n,input:run.inputKind,day:localDay(Date.now())});plan.step++;
    try{localStorage.setItem('tf_course_v1_'+plan.lang,JSON.stringify(plan));}
    catch{note=pt('Cihazda yer yok. Ara vermeden devam edebilirsin.','Could not save. Continue without a break.');}
    if(plan.step<4){
      next=`<button id="courseNext" class="tf-btn action">${practiceStep(plan.step)} · ${plan.durations[plan.step]} ${pt('sn','s')}</button>`;
    }else{
      const a=plan.results[0],b=plan.results[3];
      const delta=v=>(v>0?'+':'')+paceNumber(v);
      note+=a.input===b.input?
        pt(`Bu ölçümde net hız farkı ${delta(b.net-a.net)} WPM, doğruluk farkı ${delta(b.accuracy-a.accuracy)} yüzde puan.`,
          `In this measurement, net speed changed by ${delta(b.net-a.net)} WPM and accuracy by ${delta(b.accuracy-a.accuracy)} percentage points.`):
        pt('Giriş türleri farklı. İki ölçüm karşılaştırılmadı.','Different input methods. Measurements were not compared.');
      note+=pt(' Birkaç gün sonra yeni bir metinle yeniden ölç.',' Try a new passage in a few days.');
      if(key.length===2)note+=Math.min(a.n,b.n)<8?pt(' Çift için örnek yetersiz.',' Insufficient pair samples.'):
        pt(` Hedef çifti ilk metinde ${a.n}, son metinde ${b.n} kez gördün.`,` Pair opportunities in the two passages were ${a.n} and ${b.n}.`);
    }
  }
  body.innerHTML=`<section class="pace-report"><div class="pace-eyebrow">${run.title}</div>
  <h1 tabindex="-1">${paceNumber(score.net)} WPM · ${pacePercent(score.accuracy)}</h1>
  <p>${pt('Özel çalışma · Sıralama dışı','Private practice · Unranked')}</p><p>${note}</p>
  <div class="tf-actions">${next}${finish}</div></section>`;
  showAppUpdate();
  if(next)v5El('courseNext').onclick=()=>beginPracticeStep(plan);
  v5El('courseHome').onclick=paceHome;body.querySelector('h1').focus();
}
function choosePractice(lang){
  v5Open(pt('Başka hedef seç','Choose another target'),`<form id="targetForm" class="tf-local">
    <label>${pt('Bir harf veya bitişik iki harf','One letter or an adjacent pair')}
    <input type="text" required id="targetKey" maxlength="4" autocomplete="off" placeholder="${lang==='tr'?'aş':'th'}"></label>
    <small>${practiceLanguage(lang)} · 60 + 90 + 90 + 60 ${pt('sn · Sıralama dışı','s · Unranked')}</small>
    <button class="tf-btn action">${pt('İlk ölçüme başla','Start baseline')}</button>
    <button type="button" class="tf-link" id="ownPassage">${pt('Kendi metnimle çalış','Use my own text')}</button></form>`);
  const field=v5El('targetKey');
  field.oninput=()=>field.setCustomValidity('');
  v5El('targetForm').onsubmit=e=>{
    e.preventDefault();
    const key=keyLower(field.value.trim(),lang);
    if(!(lang==='tr'?/^[a-zçğıöşü]{1,2}$/:/^[a-z]{1,2}$/).test(key)){
      field.setCustomValidity(pt('Metin dilinde bir veya iki harf yaz.','Enter one or two letters in the text language.'));field.reportValidity();return;
    }
    beginPracticeStep(newPracticePlan(lang,key,'manual',0));
  };
  v5El('ownPassage').onclick=()=>ownPassage(lang);field.focus();
}
function ownPassage(lang){
  v5Open(pt('Kendi metnim','My text'),`<form class="tf-local" id="ownForm">
    <label for="ownInput">${pt('60 sn · 10–4.000 karakter. Kaydedilmez, paylaşılmaz.','60 s · 10–4,000 characters. Never saved or shared.')}</label>
    <textarea id="ownInput" required maxlength="4000" rows="5" spellcheck="false" autocomplete="off"></textarea>
    <button type="button" class="tf-link" id="clearText">${pt('Metni temizle','Clear text')}</button>
    <small>${pt('Önizleme','Preview')}</small><p id="previewText" data-story-copy></p>
    <button class="tf-btn action">${pt('Çalışmaya başla','Start practice')}</button></form>`);
  const f=v5El('ownInput'),preview=v5El('previewText');
  f.oninput=()=>{
    preview.textContent=f.value.normalize('NFC').trim().replace(/\s+/g,' ');
    f.setCustomValidity(/^[\p{L}\p{N}\p{P} \p{Sc}+=%]{10,4000}$/u.test(preview.textContent)&&!/\S{41}/.test(preview.textContent)&&preview.textContent.length===[...preview.textContent].length?'':pt('Kısa kelimeler, harf, sayı ve noktalama kullan.','Use short words, letters, numbers and punctuation.'));
  };
  v5El('clearText').onclick=()=>{f.value='';f.oninput();f.focus();};
  v5El('ownForm').onsubmit=e=>{
    e.preventDefault();f.oninput();if(!f.reportValidity())return;
    const words=preview.textContent.replaceAll('’',"'").split(' ');
    f.value='';preview.textContent='';
    if(!v5El('appWorkspace').hidden)openHome();
    paceStart(null,{v:3,duration:60,flags:3,lang},false,{task:'own',words,title:pt('Kendi metnim','My text')});
  };
  f.focus();
}
// A suggestion is passive. Only a deliberate start creates a course.
function suggestPractice(root,lang,task='speed',input,row){
  const saved=readPracticePlan(lang),pending=saved&&saved.step<4?saved:null;
  const analysis=practiceAnalysis(lang,task,input);
  const k=practiceRecommendation(lang,task,input,analysis);
  const selected=pending?.key||k?.key;
  const useResult=k&&row?.v===3&&paceSeconds(row)===60&&row.flags===3&&!pending&&!row.repeated;
  const step=pending?.step??(useResult?1:0);
  const start=selected?practiceStep(step)+' · '+practiceTarget(selected):pt('Ölçüm testi','Measurement test');
  const time=[60,90,90,60][step];
  let why=timingEnabled()?pt('Daha fazla örnek gerekiyor. Aynı giriş türünde en az 3 tur ve 60 temiz geçiş topla.','More data needed. Collect at least 3 rounds and 60 clean transitions with the same input method.'):
    pt('Kişisel öneriler için Gelişimim bölümünde süre analizini açabilirsin.','Enable timing in My progress for personal suggestions.');
  if(analysis?.ready&&!k)why=pt('Belirgin bir zorluk görünmüyor. Yeni metinle ölçebilir veya hedefini seçebilirsin.','No clear difficulty yet. Measure on a new passage or choose a focus.');
  if(pending)why=pt('Tamamlanan adımlar bu cihazda. Kaldığın yerden devam et.','Completed steps are saved on this device. Continue where you stopped.');
  else if(k)why=k.reason==='error'?
    pt(`${k.n} konumda ${k.err} hata. Hızı artırmadan doğru yazmayı çalış.`,`${k.err} mistakes in ${k.n} positions. Focus on accuracy before speed.`):
    pt(`${k.rounds} turda ${k.samples} örnek. Ortanca ${k.ms} ms, genel ortancan ${k.base} ms.`,`${k.samples} samples in ${k.rounds} rounds. Median ${k.ms} ms, overall median ${k.base} ms.`);

  root.innerHTML=`<div class="tf-coach">
    <small>${pt('Önerilen çalışma','Suggested practice')} · ${practiceLanguage(lang)}</small>
    <strong data-step>${start} · ${time} ${pt('sn','s')}</strong><p>${why}</p>
    <div class="tf-actions">
      <button class="tf-btn action" data-begin>${pending?pt('Devam et','Resume'):pt('Çalışmaya başla','Start practice')}</button>
      <button class="tf-link" data-choose>${pt('Başka hedef seç','Choose another target')}</button>
      ${row?`<button class="tf-link" data-retry>${pt('Tekrar dene','Try again')}</button>`:''}
      <button class="tf-link" data-skip>${pt('Şimdi geç','Skip for now')}</button>
    </div>${k&&!pending?`<label><input type="checkbox" data-baseline ${useResult?'':'checked'}> ${pt('Önce 60 sn eşleştirilmiş ölçüm','Include a matched 60 s baseline')}</label>`:''}</div>`;
  if(saved?.step===4&&saved.key===k?.key)root.querySelector('[data-choose]').className='tf-btn';
  root.querySelector('[data-skip]').onclick=()=>{
    if(v5El('v5Dialog').open)return v5Close();
    root.replaceChildren();(v5El('paceAgain')||v5El('redoTest')).focus();
  };
  root.querySelector('[data-choose]').onclick=()=>choosePractice(lang);
  root.querySelector('[data-begin]').onclick=()=>{
    if(pending)return beginPracticeStep(pending);
    if(!k){
      if(!v5El('appWorkspace').hidden)openHome();
      paceStart(null,{lang,flags:3,duration:60,v:3});return;
    }
    const plan=newPracticePlan(lang,k.key,k.reason,k.weight);
    if(useResult&&!root.querySelector('[data-baseline]').checked){
      const score=paceScore(row);
      plan.results.push({net:score.net,accuracy:score.accuracy,n:0,input:input||'unknown',day:localDay(row.date)});
      plan.step=1;
    }
    beginPracticeStep(plan);
  };
  const retry=root.querySelector('[data-retry]');
  if(retry)retry.onclick=()=>v5El('paceAgain').click();
  const baseline=root.querySelector('[data-baseline]');
  if(baseline){
    if(!useResult)baseline.parentElement.remove();
    else baseline.onchange=()=>{
      const i=baseline.checked?0:1;
      root.querySelector('[data-step]').textContent=practiceStep(i)+' · '+practiceTarget(selected)+' · '+(i?90:60)+pt(' sn',' s');
    };
  }
}
function showPracticeMenu(){
  v5Open(pt('Önerilen çalışma','Suggested practice'),'<div id="menuCoach"></div>');
  suggestPractice(v5El('menuCoach'),LANG);
}
