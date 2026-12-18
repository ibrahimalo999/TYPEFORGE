// The speed test has its own clock, score, history and input.
// Practice settings and narrative progress never enter a comparison.
let paceRun=null;
function pt(tr,en){return interfaceLang()==='tr'?tr:en;}
function paceNumber(n){return n.toLocaleString(pt('tr-TR','en-US'),{maximumFractionDigits:1});}
function pacePercent(n){return pt('%'+paceNumber(n),paceNumber(n)+'%');}
function paceClock(n){return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}
function paceConfig(){
  const selected=Number(document.querySelector('[name="testDuration"]:checked')?.value);
  const duration=PACE_DURATIONS.includes(selected)?selected:PACE_DURATION;
  return {v:PACE_VERSION,lang:LANG,duration,flags:Number(v5El('testCase').checked)*2+Number(v5El('testPunctuation').checked)};
}
function paceLabel(r,showDuration=true){
  const modes=pt(['Yalın metin','Yalnız noktalama','Yalnız harf ayrımı','Standart'],['Plain text','Punctuation only','Capitals only','Standard']);
  return (r.lang==='tr'?pt('Türkçe','Turkish'):pt('İngilizce','English'))+' · '+modes[r.flags]+(showDuration?' · '+paceSeconds(r)+pt(' sn',' s'):'');
}
function paceRules(r){
  return (r.flags&2?pt('Doğal büyük harf','Natural capitals'):pt('Yalnızca küçük harf','Lowercase only'))+' · '+
    (r.flags&1?pt('Noktalama açık','Punctuation on'):pt('Noktalama kapalı','Punctuation off'));
}
function paceGroupRows(config){return v5State.tests.filter(t=>paceGroup(t)===paceGroup(config));}
function paceLine(points,title){
  if(points.length<2)return '';
  const low=Math.max(0,Math.min(...points)-5), high=Math.max(...points)+5;
  const paths=points.map((p,i)=>(i?'L':'M')+(1000*i/(points.length-1)).toFixed(2)+' '+(92-86*(p-low)/(high-low)).toFixed(2)).join(' ');
  return `<svg role="img" aria-label="${title}" preserveAspectRatio="none" viewBox="0 0 1000 100"><g class="tf-sweep"><path d="${paths}L1000 100H0Z" fill="currentColor" opacity=".085"/><path d="${paths}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" vector-effect="non-scaling-stroke" fill="none"/></g></svg>`;
}
function paceStats(){
  const config=paceConfig(), rows=paceGroupRows(config), last=rows.at(-1),best=paceBest(rows);
  const score=last&&paceScore(last);
  syncTextLanguage();
  dailyRefresh();
  const line=v5El('goalLine');
  line.textContent=goalMessage(config);line.hidden=!line.textContent;
  const metric=(label,n,unit='')=>`<div>${label}<strong>${n??'—'} <small>${unit}</small></strong></div>`;
  const recent=rows.slice(-12).map(r=>paceScore(r).net);
  const spark=paceLine(recent,pt('Son testlerde net hız','Recent net speeds'));
  v5El('testStats').innerHTML=
    metric(pt('Son hız','Last speed'),score?paceNumber(score.net):null,'WPM')+
    metric(pt('Doğruluk','Accuracy'),score?pacePercent(score.accuracy):null)+
    metric(pt('Bu cihazdaki kişisel rekor','Personal best on this device'),best?paceNumber(paceScore(best).net):null,'WPM')+
    `<div class="tf-trace">${spark|| (last?pt('İkinci testten sonra hız grafiğin burada görünecek.','Your speed chart will appear after two tests.'):pt('Bu ayarlarla ilk testini tamamladığında sonuçlarını burada göreceksin.','Finish a test with these settings to see your results here.'))}</div>`;
}
function paceInfo(){
  const r=paceConfig(), sample=paceTransform(PACE_BANK[r.lang][0].split('?')[0]+'?',r);
  v5Open(pt('Test kuralları','Test rules'),`
    <p>${pt('30, 60, 90 veya 120 saniye seç. İlk karakteri yazdığında sayaç başlar. Her tuş bir karakter ilerletir. Boşluk yerine harf yazarsan bir hata sayılır ve sonraki kelimeye geçersin. Backspace ile geri dönebilirsin.','Choose 30, 60, 90 or 120 seconds. The first character starts the timer. Each character advances one position. A letter in place of a space counts as one error and moves you to the next word. Use Backspace to go back.')}</p>
    <details><summary>${pt('Örnek metin ve puanlama','Sample text and scoring')}</summary>
    <p class="pace-rules">${paceLabel(r)} · ${paceRules(r)}</p>
    <blockquote class="pace-sample">${sample}</blockquote>
    <p>${pt('Satırlar kendiliğinden ilerler. Duraklatma ve yapıştırma kapalıdır.','Lines wrap automatically. Pausing and pasting are disabled.')}</p>
    <p>${pt('Cümle başları ve özel adlar doğal biçimde yazılır. Kullanılan işaretler nokta, virgül, soru işareti ve düz kesmedir. Her süre, yazım ayarı ve dil için ayrı rekor tutulur.','Sentences and proper names use natural capitalization. Texts may contain periods, commas, question marks and straight apostrophes. Each duration, language and rule combination has its own record.')}</p>
    <p>${pt('Boşluk ve noktalama dahil her beş karakter bir standart kelimedir. Yazdığın son kelimenin bir kısmı da sayılır. Net hız için düzeltilmemiş her hatada toplamdan bir kelime düşülür ve kalan sayı dakikaya bölünür.','Five characters, including spaces and punctuation, equal one standard word. A partial last word counts too. Deduct one word per uncorrected error and divide by the time in minutes to get net WPM.')}</p>
    <p>${pt('Doğruluk, doğru karakterlerin yazdığın karakterlere oranıdır. Örneğin ş yerine s yazarsan bir hata sayılır. Düzeltirsen ceza kalkar. Bir dakikada 250 karakter ve 10 hatayla brüt hız 50 WPM, net hız 40 WPM ve doğruluk %96 olur.','Accuracy is the percentage of characters that match. Typing s for ş counts as an error until corrected. With 250 characters and 10 errors in one minute you get 50 gross WPM, 40 net WPM and 96% accuracy.')}</p></details>`);
}
function rankingReason(r){
  if(r.v!==PACE_VERSION)return pt('Eski puanlama sıralamaya girmez.','Legacy scores are excluded.');
  if(paceSeconds(r)!==60||r.flags!==3)return pt('Sıralama için 60 saniye, büyük harf ve noktalama açık olmalı.','Choose 60 seconds with capitals and punctuation for rankings.');
  if(r.chars>1500)return pt('Sıralama sınırı 1.500 karakter.','Ranking limit is 1,500 characters.');
  if(r.chars<=r.bad)return pt('En az bir doğru karakter gerekli.','At least one correct character is required.');
  const me=tfCommunity.profile;
  if(!me)return pt('Test koşulları uygun. Sıralama için çevrimiçi profil gerekir.','Eligible settings. Rankings require an online profile.');
  if(!me.listed||!me.ranking)return pt('Test koşulları uygun. Profilin veya sıralama iznin kapalı.','Eligible settings. Public profile or ranking is off.');
  return pt('Test koşulları uygun. Yalnız eşitlenen sonuçlar değerlendirilir.','Eligible settings. Only synced results count.');
}
function rankingNote(){
  return `<details class="tf-explain"><summary>${pt('Sıralamaya uygun en iyi test','Best eligible ranked test')}</summary>
  <p>${pt('Hesabına eşitlenen son 300 oturum sayılır. Hikâyeler ve antrenmanlar da bu sayıya dahildir. Daha eski bir rekor cihazında kalabilir.','Your last 300 synced sessions include stories and training. An older personal best may remain on this device.')}</p>
  <p>${pt('Açık profil ve sıralama izni gerekir. Her dilde güncel standart 60 sn testleri arasından en fazla 1.500 karakter ve en az bir doğru karakter içerenler karşılaştırılır. Önce net hız, sonra doğruluk, ardından hesabındaki daha eski test seçilir. İlk 50 gösterilir. Sonuçlar cihazda ölçülür ve doğrulanmaz.','Requires a public profile and opt-in. Current standard 60 s tests in each language need at least one correct character and at most 1,500 characters. Net speed wins, then accuracy, then your earlier test. Only the top 50 are shown. Device scores are unverified.')}</p></details>`;
}
function scoreExplanation(r){
  const clean=r.bad===0?pt('Son metinde hata kalmadı.','No errors remain.'):pt(`${r.bad} hata kaldı.`,`${r.bad} errors remain.`);
  return `<p>${pt(`${r.fixed} konumu düzelttin. ${r.edits} kez sildin.`,`${r.fixed} positions corrected. ${r.edits} deletions.`)} ${clean}</p>
    <p>${pt('Düzeltme süre alır. Aynı konumu tekrar silmek ek puan kaybettirmez. Grafikte her 10 saniyede bir, başlangıçtan o ana kadarki net hız gösterilir.','Corrections cost time. Editing the same position again adds no penalty. Each 10-second point shows net speed since the start.')}</p>
    <p>${pt('Brüt','Gross')} = ${r.chars} × 12 / ${paceSeconds(r)} · Net = max(0, ${r.chars} − 5 × ${r.bad}) × 12 / ${paceSeconds(r)} · ${pt('Doğruluk','Accuracy')} = 100 × ${r.chars-r.bad} / ${r.chars}</p>
    <p>${pt('Antrenman ve hikâyede ham hız ve doğruluk, silinen girişleri de içerir.','In training and stories, raw speed and accuracy also include deleted keystrokes.')}</p>`;
}
function paceHistory(){
  const rows=v5State.tests.slice().reverse();
  v5Open(pt('Test geçmişi','Speed test history'),`
    <p>${pt('Her süre, dil ve yazım ayarı için son 40 test ve kişisel rekor saklanır. Eski puanlamayla alınan sonuçlar ayrı tutulur. Bir sonucu seçerek ayrıntılarını görebilirsin.','The last 40 tests and best score are kept for each duration, language and rule set. Legacy scores are kept separately. Select a result to inspect it.')}</p>
    ${rankingNote()}
    <div class="v5-list">${rows.map((r,i)=>{
      const s=paceScore(r);
      return `<button class="v5-pick" data-pace-row="${i}"><span>${paceLabel(r)}<small>${r.day?pt('Günün testi · ','Daily test · '):''}${fmtHistDate(r.date)}${r.v!==PACE_VERSION?pt(' · Eski puanlama',' · Legacy score'):''}</small></span><span class="pace-history-score">${paceNumber(s.net)} WPM<small>${pacePercent(s.accuracy)}</small></span></button>`;
    }).join('') || pt('Henüz bir hız testi tamamlamadın.','No completed speed tests yet.')}</div>`);
  for(const el of v5El('v5DialogBody').querySelectorAll('[data-pace-row]')){
    el.onclick=()=>{v5Close();paceResult(rows[+el.dataset.paceRow],null);};
  }
}
function paceInvite(){
  const latest=v5State.tests.filter(r=>r.v===PACE_VERSION).at(-1);
  const el=v5El('paceInvite');
  el.innerHTML=`<button class="v5-button primary">${latest?pt('Son hız testimi paylaş','Share my latest speed test'):pt('Hız testine başla','Start speed test')}</button>`;
  el.firstChild.onclick=()=>latest?paceShareCode(latest):paceStart();
}
function paceShareCode(r){
  const code=paceEncode(r);
  v5Open(pt('Aynı metinde yarışın','Race on the same text'),`
    <p>${paceLabel(r)} · <strong class="pace-code-score">${paceNumber(paceScore(r).net)} WPM</strong></p>
    <p>${pt('Bağlantıyı açan kişi aynı metin ve süreyle yarışır. Sonuç ve hız grafiği paylaşılır. Adın ve yazdıkların gizli kalır. Sonuçlar doğrulanmaz.','Anyone with this link can race on the same text and timer. It shares your score and speed chart. Your name and typing stay private. Scores are unverified.')}</p>
    <input id="raceURL" readonly aria-label="${pt('Yarış bağlantısı','Challenge link')}">
    <div class="race-share"><button class="tf-btn action" id="copyRaceLink">${pt('Bağlantıyı kopyala','Copy link')}</button>
      <a class="tf-btn" id="raceWhatsApp" rel="noreferrer noopener" target="_blank">WhatsApp</a>
      <button class="tf-btn" id="raceNative">${pt('Paylaş','Share')}</button></div>
    <details class="race-offline"><summary>${pt('Çevrimdışı yarış kodu','Offline challenge code')}</summary>
    <textarea id="v5Outgoing" rows="2" readonly aria-label="${pt('Yarış kodu','Race code')}">${code}</textarea>
    <div class="v5-row"><button id="v5CopyCode" class="v5-button primary">${pt('Kodu kopyala','Copy code')}</button>
    <button class="v5-button" id="v5DownloadCode">${pt('Kod dosyasını indir','Download code file')}</button></div></details>`);
  bindRaceShare(r);
  v5El('v5CopyCode').onclick=async()=>{
    try{await navigator.clipboard.writeText(code);v5Toast('Kod kopyalandı.');}
    catch{v5El('v5Outgoing').select();v5Toast(pt('Kod seçildi. Kopyalamak için Ctrl+C kullan.','Code selected. Press Ctrl+C to copy.'));}
  };
  v5El('v5DownloadCode').onclick=()=>v5Download(new Blob([code],{type:'text/plain'}),'TypeForge-TF6.txt');
}
function paceJoin(code){
  const opponent=raceDecode(code);
  if(opponent.v!==PACE_VERSION){
    v5Open(pt('Eski yarış kodu','Legacy challenge code'),`
      <p>${pt('Bu kod önceki puanlama yöntemiyle oluşturuldu. Aynı metni yeni kurallarla yazıp yeni bir kod paylaşabilirsin. İki farklı puan karşılaştırılmayacak.','This code uses an older scoring method. You can type the same text under the new rules and share a new code. The two scoring methods are kept separate.')}</p>
      <button class="v5-button primary" id="paceLegacyPlay">${pt('Aynı metni yaz','Type the same text')}</button>`);
    v5El('paceLegacyPlay').onclick=()=>paceStart(null,opponent);
    return;
  }
  paceStart(opponent);
}
function paceHome(){
  if(paceRun)clearInterval(paceRun.timer);
  if(v5El('updateApp'))v5El('goalLine').after(v5El('updateApp'));
  paceRun=null;
  const node=v5El('pace');
  node.hidden=true;
  node.replaceChildren();
  v5El('welcome').hidden=false;
  if(location.hash.startsWith('#race='))history.replaceState(history.state,'',location.pathname+location.search);
  const gate=v5El('langGate');
  if(gate.dataset.afterRace){delete gate.dataset.afterRace;gate.style.display='';}
  paceStats();showAppUpdate();
  v5El('enterTest').focus({preventScroll:true});
}
function paceLeave(){
  if(!paceRun?.start)return paceHome();
  if(confirm(pt('Bu tur henüz bitmedi. Sonuç kaydedilmeden çıkılsın mı?','Leave without saving this unfinished test?')))paceHome();
  else{paceTick();v5El('paceInput')?.focus();}
}
function paceContainer(){
  if(v5El('updateApp'))v5El('goalLine').after(v5El('updateApp'));
  const node=v5El('pace');
  if(v5El('v5Dialog').open)v5Close();
  v5El('welcome').hidden=true;
  node.hidden=false;
  node.innerHTML=`<div class="pace-shell">
    <header class="v5-nav"><button class="tf-link" id="paceExit">${tfIcon('back')} ${pt('Ana sayfa','Home')}</button>
     <span class="tf-brand"><i data-icon="brand">${tfIcon('brand')}</i>TypeForge</span></header>
    <div id="paceBody"></div></div>`;
  node.scrollTop=0;
  v5El('paceExit').onclick=paceLeave;
  return v5El('paceBody');
}
// Show one locked test. Copy all options at the start, including the duration from an incoming code.
function paceStart(opponent=null,config=paceConfig(),personal=false,exercise=null){
  const {lang,flags}=opponent||config;
  const seed=opponent?.seed??(config.v!==PACE_VERSION||config.day?config.seed:undefined)??crypto.getRandomValues(new Uint32Array(1))[0];
  const duration=paceSeconds(opponent||config);
  if(!PACE_DURATIONS.includes(duration))return;
  const spec={v:PACE_VERSION,lang,flags,seed,duration};
  if(!opponent&&config.day)spec.day=config.day;
  const r=paceRun={spec,opponent,personal,start:0,splits:[],...paceBuffer(exercise?[...exercise.words]:paceWords(spec))};
  if(exercise)Object.assign(r,{task:exercise.task,repeatWords:exercise.words,title:exercise.title,plan:exercise.plan});
  const body=paceContainer();
  body.innerHTML=`<section class="pace-round">
    <div class="pace-eyebrow">${exercise?practiceLanguage(lang):spec.day?pt('GÜNÜN TESTİ','DAILY TEST'):opponent?personal?pt('KİŞİSEL REKOR','PERSONAL BEST'):pt('ARKADAŞ YARIŞI','FRIEND CHALLENGE'):pt('HIZ TESTİ','SPEED TEST')}</div>
    <h1>${exercise?exercise.title:paceLabel(spec)}</h1>
    <p>${exercise?pt("Özel çalışma · Sıralama dışı","Private practice · Unranked"):paceRules(spec)}${opponent?' · '+pt('Ayarlar kilitli','Rules locked'):''}</p>
    <div class="pace-monitor"><b id="paceTime" role="timer">${paceClock(duration)}</b>
     <span><b id="paceLive">0</b> WPM</span>
     <span><b id="paceAcc">—</b> ${pt('doğruluk','accuracy')}</span>
     ${opponent?`<span>${personal?pt('Rekor','Best'):pt('Rakip','Opponent')} <b>${paceNumber(paceScore(opponent).net)}</b> WPM</span>`:''}
    </div>
    <div class="pace-rail"><i id="paceProgress"></i></div>
    <div id="paceView" lang="${lang}">
      <div id="paceTrack"><div id="paceWords"></div><i id="paceCaret" aria-hidden="true"></i></div>
      <textarea rows="1" id="paceInput" lang="${lang}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-describedby="paceWords" aria-label="${pt('Hız testi yazma alanı','Speed test input')}"></textarea>
    </div>
    <div class="pace-hint"><span id="paceHelp" role="status"></span><button class="tf-link" id="paceStop">Esc · ${pt('Çık','Leave')}</button></div>
  </section>`;
  const field=v5El('paceInput');
  function hint(){
    if(paceRun!==r)return;
    v5El('paceHelp').textContent=document.activeElement!==field?pt('Devam etmek için metne dokun.','Tap the text to focus.'):r.start?pt('Backspace ile düzeltebilirsin.','Use Backspace to correct mistakes.'):pt('İlk harfi yazınca süre başlar.','Type the first letter to start.');
  }
  field.onfocus=field.onblur=hint;
  v5El('paceLive').onanimationend=e=>e.target.classList.remove('pace-boost');
  v5El('paceStop').onclick=paceLeave;
  v5El('paceView').onclick=()=>field.focus({preventScroll:true});
  bindTypingInput(field,paceKey,paceLeave);
  pacePaint();
  field.focus({preventScroll:true});
  r.timer=setInterval(paceTick,100);
}
// Completed words stay in place. Only the previous and active word need
// repainting when the cursor crosses a space, in either direction.
function pacePaintWord(node,word,start,active){
  const r=paceRun, length=r.typed.length-start;
  const frag=document.createDocumentFragment();
  for(let i=0;i<word.length;i++){
    if(active && i===length)frag.append(document.createElement('b'));
    const ch=document.createElement('span');
    ch.textContent=word[i];
    if(i<length)ch.className=word[i]===r.typed[start+i]?'hit':'miss';
    frag.append(ch);
  }
  if(active && length>0 && length<=word.length && r.typed.length>r.lastLength)
    frag.lastChild.classList.add('fresh');
  if(active && length===word.length)frag.append(document.createElement('b'));
  if(!active && r.typed[start+word.length]!==' '){
    const space=document.createElement('i');
    space.className='pace-space-error';
    space.setAttribute('aria-label',pt('Hatalı boşluk','Incorrect space'));
    frag.append(space);
  }
  node.replaceChildren(frag);
}

function pacePaint(){
  const r=paceRun, index=r.index;
  const area=v5El('paceWords');
  if(area.children.length<index+65){
    const frag=document.createDocumentFragment();
    for(let i=area.children.length;i<Math.min(index+150,r.words.length);i++){
      const el=document.createElement('span');
      el.textContent=r.words[i];
      frag.append(el,' ');
    }
    area.append(frag);
  }
  if(r.pageIndex!==index){
    const old=v5El('paceCurrent');
    if(old){
      const i=r.pageIndex;
      old.removeAttribute('id');
      if(i<index)pacePaintWord(old,r.words[i],r.offset-r.words[i].length-1,false);
      else old.textContent=r.words[i];
    }
    r.pageIndex=index;
    area.children[index].id='paceCurrent';
  }
  const curr=v5El('paceCurrent');
  pacePaintWord(curr,r.words[index],r.offset,true);
  r.lastLength=r.typed.length;
  const line=parseFloat(getComputedStyle(area).lineHeight);
  const anchor=curr.querySelector('b'), caret=v5El('paceCaret');
  const y=anchor.offsetTop, x=anchor.offsetLeft;
  const shift=Math.max(0,Math.floor(y/line)-1)*line;
  // Slide a single line, but snap on resize or rapid multi-line input.
  const sameLine=r.lastY===y;
  if(!sameLine || r.shift!==shift){
    const track=v5El('paceTrack');
    track.classList.toggle('glide',Math.abs(shift-r.shift)<=line+1);
    track.style.transform='translateY('+(-shift)+'px)';
    r.shift=shift;
    r.lastY=y;
  }
  caret.classList.toggle('slide',sameLine && cfg.smoothCaret);
  caret.style.transform='translate('+x+'px,'+y+'px)';
}
function paceTick(){
  const r=paceRun;
  if(!r?.start)return;
  const elapsed=Math.max(0,Math.min(r.spec.duration,(Date.now()-r.start)/1000));
  const counts=paceCount(r),s=paceScore(counts,Math.max(1,elapsed));
  while(r.splits.length<Math.floor(elapsed/10))r.splits.push(paceScore(counts,(r.splits.length+1)*10).net);
  if(elapsed>=r.spec.duration){
    clearInterval(r.timer);
    paceRun=null;
    const row={...r.spec,...counts,inputKind:r.inputKind||'unknown',date:Date.now(),edits:r.edits,splits:r.splits};
    if(r.task==='own'){
      if(!row.chars)return paceHome();
      return practiceFinish(r,row);
    }
    row.keys=paceKeys(r);
    if(!row.chars){paceHome();v5Toast(pt('Yazılan karakter kalmadı. Test kaydedilmedi.','No characters left. Test not saved.'));return;}
    if(r.opponent||v5State.tests.some(t=>t.lang===row.lang&&t.seed===row.seed))row.repeated=true;
    if(!row.repeated)storeTiming(r);
    if(r.task)return practiceFinish(r,row);
    const best=paceBest(paceGroupRows(row)),record=!best||paceCompare(row,best)>0;
    const saved=paceStore(row);
    paceResult(row,r.opponent,record,r.personal,saved);
    return;
  }
  const remain=Math.ceil(r.spec.duration-elapsed);
  v5El('paceTime').textContent=paceClock(remain);
  v5El('paceProgress').style.width=(100-elapsed*100/r.spec.duration)+'%';
  const speed=v5El('paceLive'), accuracy=v5El('paceAcc');
  const next=paceNumber(s.net), percent=counts.chars?pacePercent(s.accuracy):'—';
  if(speed.textContent!==next){
    const band=Math.floor(s.net/10);
    if(band>r.band && elapsed>=3 && v5State.motion==='lively')speed.classList.add('pace-boost');
    r.band=band;
    speed.textContent=next;
  }
  if(accuracy.textContent!==percent)accuracy.textContent=percent;
}
function paceKey(key){
  const r=paceRun;
  if(!r)return;
  if(r.start&&Date.now()-r.start>=r.spec.duration*1000){paceTick();return;}
  if(!r.start){
    if(key===' '||key==='Backspace')return;
    r.start=Date.now();
    v5El('paceBody').classList.add('typing');
    v5El('paceHelp').textContent=pt('Backspace ile düzeltebilirsin.','Use Backspace to correct mistakes.');
  }
  if(key==='Backspace')timingBreak(r.timing);
  else if(r.task!=='own')observeTyping(r,r.spec.lang,r.task||'speed',r.target[r.typed.length],key,r.typed.length);
  paceType(r,key);
  pacePaint();
  paceTick();
}
window.addEventListener('resize',()=>{if(paceRun)pacePaint();});
window.visualViewport?.addEventListener('resize',()=>{
  if(paceRun&&document.activeElement===v5El('paceInput')&&window.visualViewport.height<innerHeight*.8){
    v5El('paceView').scrollIntoView({block:'center'});
  }
});
document.addEventListener('visibilitychange',paceTick);

function paceResult(row,opponent,record=false,personal=false,saved=true){
  const body=paceContainer();
  const legacy=row.v!==PACE_VERSION, s=paceScore(row), best=paceBest(paceGroupRows(row));
  const metric=(name,unit='')=>`<div><small>${name}</small><strong><span class="pace-value"></span><em>${unit}</em></strong></div>`;
  const other=opponent&&paceScore(opponent);
  let compare='';
  if(opponent){
    const delta=paceCompare(row,opponent);
    const status=delta===0?pt('Berabere','Draw'):delta>0?pt('Öndesin','You lead'):pt('Geridesin','Behind');
    const side=(label,data)=>`<div><span>${label}</span><strong>${paceNumber(data.net)} WPM</strong><span>${pacePercent(data.accuracy)}</span></div>`;
    compare=`<div class="pace-duel"><h2>${status}</h2>${side(pt('Sen','You'),s)}${side(personal?pt('Önceki rekor','Previous best'):pt('Arkadaşın','Friend'),other)}</div>`;
  }
  body.innerHTML=`<section class="pace-report">
    <div class="pace-eyebrow">${row.day?pt('Günün testi · ','Daily test · '):''}${paceLabel(row)}</div>
    <div class="tf-row"><h1>${pt('Test sonucu','Test result')}</h1>${record?`<span class="pace-new">${tfIcon('cup')} ${pt('Kişisel rekor','Personal best')}</span>`:fmtHistDate(row.date)}</div>
    <p>${paceRules(row)}${legacy?pt(' · Eski puanlama',' · Legacy score'):''}</p>
    ${saved?'':`<p class="miss">${pt('Depolama alanı dolu. Bu sonucu kaydetmek için kartını indir.','Storage full. Download a card to keep this result.')}</p>`}
    ${compare}
    <div class="pace-numbers">
      ${metric(pt('Net hız','Net speed'),'WPM')}
      ${metric(pt('Doğruluk','Accuracy'))}
      <details class="tf-explain tf-formula"><summary>${pt('Nasıl hesaplandı?','How is this calculated?')}</summary>
      ${metric(pt('Brüt hız','Gross speed'),'WPM')}
      ${legacy?pt('Bu kayıt özgün puanlamasını korur.','This record retains its original scoring.'):scoreExplanation(row)}</details>
      ${metric(row.v===1?pt('Hatalı kelime','Incorrect words'):pt('Hatalı karakter','Incorrect characters'))}
    </div>
    <div id="resultCoach"></div>
    <p class="tf-goal">${goalMessage(row,true)}</p>
    <div class="pace-plot">
     <div class="tf-row"><h2>${tfIcon('trend')} ${pt('Net hız','Net speed')} · WPM</h2><span>${pt('En yüksek','Peak')} ${paceNumber(Math.max(...row.splits))}</span></div>
     ${racePlot(row,opponent)}
     <div class="pace-axis">${row.splits.map((_,i)=>{
       const sec=(i+1)*10;
       if(i && sec%(paceSeconds(row)<=60?20:30) && sec!==paceSeconds(row))return '';
       return `<span style="left:${100*i/(row.splits.length-1)}%">${sec}${pt(' sn','s')}</span>`;
     }).join('')}</div>
    </div>
    <div class="pace-details">
      <span>${paceNumber(row.chars*60/paceSeconds(row))} ${pt('karakter/dk','chars/min')}</span>
      ${row.v===1?'':`<span>${row.chars-row.bad} / ${row.chars} ${pt('doğru karakter','correct characters')}</span>
      <span>${row.fixed} ${pt('düzeltilen hata','corrected errors')}</span>`}
      <span>${row.edits} ${pt('silme','deletions')}</span>
      <span>${pt('Bu cihazdaki kişisel rekor','Personal best on this device')} ${best?paceNumber(paceScore(best).net):'—'} WPM</span>
    </div>
    <p class="rank-reason">${rankingReason(row)}</p>
    ${rankingNote()}
    <div class="tf-actions">
     <button class="tf-btn action" id="paceAgain" >${tfIcon('repeat')}${row.day?pt('Tekrar dene','Try again'):legacy?pt('Yeni kurallarla yaz','Try new rules'):opponent?pt('Tekrar yarış','Race again'):pt('Yeni test','New test')}</button>
     ${legacy?'':`<button class="tf-btn" id="paceChallenge">${tfIcon('friends')}${pt('Arkadaşına meydan oku','Challenge a friend')}</button>`}
    </div>
    <div class="pace-links">
      ${best&&!legacy?`<button class="tf-link" id="paceBest">${tfIcon('cup')}${pt('Rekorunla yarış','Race your best')}</button>`:''}
      <button class="tf-link" id="pacePast">${tfIcon('history')}${pt('Test geçmişi','Test history')}</button>
    </div>
    <button class="tf-btn" id="paceCard" aria-haspopup="dialog">${tfIcon('card')}${pt('Sonuç kartını aç','Open result card')}</button>
   </section>`;
  const values=body.querySelectorAll('.pace-value');
  const formats=[paceNumber,pacePercent,paceNumber,n=>String(Math.round(n))];
  [s.net,s.accuracy,s.gross,row.bad].forEach((n,i)=>{
    const format=formats[i];
    values[i].parentElement.setAttribute('aria-label',format(n)+(i===0||i===2?' WPM':''));
    animateNumber(values[i],n,'',720,format);
  });
  showAppUpdate();
  if(!legacy)suggestPractice(v5El('resultCoach'),row.lang,'speed',row.inputKind,row);
  if(record)v5Celebrate();
  v5El('paceAgain').onclick=()=>paceStart(opponent,row.day?dailyConfig(row.lang):row,personal);
  v5El('paceCard').onclick=()=>v5ShareCard({pace:row});
  if(!legacy)v5El('paceChallenge').onclick=()=>paceShareCode(row);
  if(best&&!legacy)v5El('paceBest').onclick=()=>paceStart(best,row,true);
  v5El('pacePast').onclick=()=>{paceHome();paceHistory();};
  const heading=body.querySelector('h1');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
}
v5El('practiceMenu').onclick=showPracticeMenu;
v5El('enterTest').onclick=()=>paceStart();
v5El('testHistory').onclick=paceHistory;
v5El('historyTests').onclick=()=>{
  closeHistory();
  v5El('testHistory').focus({preventScroll:true});
  paceHistory();
};
function rememberTest(){
  const {duration,flags}=paceConfig();
  try{localStorage.setItem('tf_test_options',JSON.stringify({duration,flags}));}catch{}
  paceStats();
}
try{
  const saved=JSON.parse(localStorage.getItem('tf_test_options'));
  if(PACE_DURATIONS.includes(saved?.duration)&&[0,1,2,3].includes(saved.flags)){
    document.querySelector(`[name="testDuration"][value="${saved.duration}"]`).checked=true;
    v5El('testCase').checked=!!(saved.flags&2);
    v5El('testPunctuation').checked=!!(saved.flags&1);
  }
}catch{}
for(const input of document.querySelectorAll('[name="testDuration"],#testCase,#testPunctuation'))input.onchange=rememberTest;
paceStats();
