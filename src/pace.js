// The two-minute test has its own clock, score, history and input.
// Practice settings and narrative progress never enter a comparison.
let paceRun=null;
function pt(tr,en){return interfaceLang()==='tr'?tr:en;}
function paceNumber(n){return n.toLocaleString(pt('tr-TR','en-US'),{maximumFractionDigits:1});}
function pacePercent(n){return pt('%'+paceNumber(n),paceNumber(n)+'%');}
function paceConfig(){
  return {v:1,lang:interfaceLang(),flags:Number(v5El('testCase').checked)*2+Number(v5El('testPunctuation').checked)};
}
function paceLabel(r){
  const modes=pt(['Yalın metin','Yalnız noktalama','Yalnız harf ayrımı','Standart'],['Plain text','Punctuation only','Capitals only','Standard']);
  return (r.lang==='tr'?pt('Türkçe','Turkish'):pt('İngilizce','English'))+' · '+modes[r.flags];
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
  return `<svg role="img" aria-label="${title}" preserveAspectRatio="none" viewBox="0 0 1000 100"><path d="${paths}L1000 100H0Z" fill="currentColor" opacity=".085"/><path d="${paths}" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.3" vector-effect="non-scaling-stroke" fill="none"/></svg>`;
}
function paceStats(){
  const config=paceConfig(), rows=paceGroupRows(config), last=rows.at(-1),best=paceBest(rows);
  const score=last&&paceScore(last);
  v5El('testLanguage').textContent=pt('TÜRKÇE','ENGLISH');
  const metric=(label,n,unit='')=>`<div>${label}<strong>${n??'—'} <small>${unit}</small></strong></div>`;
  const recent=rows.slice(-12).map(r=>paceScore(r).net);
  const spark=paceLine(recent,pt('Son testlerde net hız','Recent net speeds'));
  v5El('testStats').innerHTML=
    metric(pt('Son hız','Last speed'),score?paceNumber(score.net):null,'WPM')+
    metric(pt('Doğruluk','Accuracy'),score?pacePercent(score.accuracy):null)+
    metric(pt('Kişisel rekor','Personal best'),best?paceNumber(paceScore(best).net):null,'WPM')+
    `<div class="tf-trace">${spark|| (last?pt('İkinci testten sonra hız grafiğin burada görünecek.','Your speed chart will appear after two tests.'):pt('Bu ayarlarla ilk testini tamamladığında sonuçlarını burada göreceksin.','Finish a test with these settings to see your results here.'))}</div>`;
}
function paceInfo(){
  const r=paceConfig(), sample=paceTransform(PACE_BANK[r.lang][0].split('?')[0]+'?',r);
  v5Open(pt('Test kuralları','Test rules'),`
    <p>${pt('İlk karakteri yazınca iki dakika başlar. Kelimeler arasında bir boşluk bırak. Yanlışlarını Backspace ile düzeltebilirsin.','The first character starts the two-minute timer. Leave one space between words. Use Backspace to correct mistakes.')}</p>
    <details><summary>${pt('Örnek metin ve puanlama','Sample text and scoring')}</summary>
    <p class="pace-rules">${paceLabel(r)} · ${paceRules(r)}</p>
    <blockquote class="pace-sample">${sample}</blockquote>
    <p>${pt('Satırlar kendiliğinden ilerler. Duraklatma ve yapıştırma kapalıdır.','Lines wrap automatically. Pausing and pasting are disabled.')}</p>
    <p>${pt('Cümle başları ve özel adlar doğal biçimde yazılır. Kullanılan işaretler nokta, virgül, soru işareti ve düz kesmedir. Her ayar ve dil için ayrı rekor tutulur.','Sentences and proper names use natural capitalization. Texts may contain periods, commas, question marks and straight apostrophes. Each language and rule combination has its own record.')}</p>
    <p>${pt('Boşluk ve noktalama dahil beş karakter bir standart kelimedir. Yanlış kalan her kelime için beş karakter düşülür. Fazladan karakterler hız kazandırmaz. Son yarım kelime hesaba katılmaz. Doğruluk, net hızın brüt hıza oranıdır.','Five characters including spaces and punctuation equal one standard word. Each incorrect word costs five characters. Extra characters earn no credit. The last unfinished word is ignored. Accuracy is net speed divided by gross speed.')}</p></details>`);
}
function paceHistory(){
  const rows=v5State.tests.slice().reverse();
  v5Open(pt('Test geçmişi','Speed test history'),`
    <p>${pt('Her dil ve yazım ayarı için son 40 test ve kişisel rekor saklanır. Bir sonucu seçerek ayrıntılarını görebilirsin.','The last 40 tests and best score are kept for each language and rule set. Select a result to inspect it.')}</p>
    <div class="v5-list">${rows.map((r,i)=>{
      const s=paceScore(r);
      return `<button class="v5-pick" data-pace-row="${i}"><span>${paceLabel(r)}<small>${fmtHistDate(r.date)}</small></span><span>${paceNumber(s.net)} WPM<small>${pacePercent(s.accuracy)}</small></span></button>`;
    }).join('') || pt('Henüz bir hız testi tamamlamadın.','No completed speed tests yet.')}</div>`);
  for(const el of v5El('v5DialogBody').querySelectorAll('[data-pace-row]')){
    el.onclick=()=>{v5Close();paceResult(rows[+el.dataset.paceRow],null);};
  }
}
function paceInvite(){
  const latest=v5State.tests.at(-1);
  const el=v5El('paceInvite');
  el.innerHTML=`<button class="v5-button primary">${latest?pt('Son hız testimin kodunu al','Get my latest test code'):pt('Hız testine başla','Start speed test')}</button>`;
  el.firstChild.onclick=()=>latest?paceShareCode(latest):paceStart();
}
function paceShareCode(r){
  const code=paceEncode(r);
  v5Open(pt('Aynı metinde yarışın','Race on the same text'),`
    <p>${paceLabel(r)} · ${paceNumber(paceScore(r).net)} WPM</p>
    <p>${pt('Arkadaşın ana sayfada “Arkadaşla yarış” bölümüne bu kodu yapıştırsın. Kod yalnızca metin numarası, test kuralları ve puan bilgisi içerir. Çevrimdışı yarış sonuçları doğrulanmaz.','Your friend can paste this under “Challenge a friend” on the home screen. The code contains only the text ID, rules and score data. Offline results are unverified.')}</p>
    <textarea id="v5Outgoing" rows="2" readonly aria-label="${pt('Yarış kodu','Race code')}">${code}</textarea>
    <div class="v5-row"><button id="v5CopyCode" class="v5-button primary">${pt('Kodu kopyala','Copy code')}</button>
    <button class="v5-button" id="v5DownloadCode">${pt('Kod dosyasını indir','Download code file')}</button></div>`);
  v5El('v5CopyCode').onclick=async()=>{
    try{await navigator.clipboard.writeText(code);v5Toast('Kod kopyalandı.');}
    catch{v5El('v5Outgoing').select();v5Toast(pt('Kod seçildi. Kopyalamak için Ctrl+C kullan.','Code selected. Press Ctrl+C to copy.'));}
  };
  v5El('v5DownloadCode').onclick=()=>v5Download(new Blob([code],{type:'text/plain'}),'TypeForge-TF6.txt');
}
function paceJoin(code){
  const opponent=paceDecode(code);
  paceStart(opponent);
}
function paceHome(){
  if(paceRun)clearInterval(paceRun.timer);
  paceRun=null;
  const node=v5El('pace');
  node.hidden=true;
  node.replaceChildren();
  v5El('welcome').hidden=false;
  paceStats();
  v5El('enterTest').focus({preventScroll:true});
}
function paceLeave(){
  if(!paceRun?.start)return paceHome();
  if(confirm(pt('Bu tur henüz bitmedi. Sonuç kaydedilmeden çıkılsın mı?','Leave without saving this unfinished test?')))paceHome();
  else{paceTick();v5El('paceInput')?.focus();}
}
function paceContainer(){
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
// Show one locked test. Only the two switches on the home screen can change a solo ruleset.
function paceStart(opponent=null,config=paceConfig(),personal=false){
  const {lang,flags}=opponent||config;
  const spec={v:1,lang,flags,seed:opponent?.seed??crypto.getRandomValues(new Uint32Array(1))[0]};
  const r=paceRun={spec,opponent,personal,start:0,done:[],input:'',edits:0,splits:[],words:paceWords(spec)};
  const body=paceContainer();
  body.innerHTML=`<section class="pace-round">
    <div class="pace-eyebrow">${opponent?personal?pt('KİŞİSEL REKOR','PERSONAL BEST'):pt('ARKADAŞ YARIŞI','FRIEND CHALLENGE'):pt('HIZ TESTİ','SPEED TEST')}</div>
    <h1>${paceLabel(spec)}</h1>
    <p>${paceRules(spec)}${opponent?' · '+pt('Ayarlar kilitli','Rules locked'):''}</p>
    <div class="pace-monitor"><b id="paceTime" role="timer">02:00</b>
     <span><b id="paceLive">0</b> WPM</span>
     <span><b id="paceAcc">—</b> ${pt('doğruluk','accuracy')}</span>
     ${opponent?`<span>${personal?pt('Rekor','Best'):pt('Rakip','Opponent')} <b>${paceNumber(paceScore(opponent).net)}</b> WPM</span>`:''}
    </div>
    <div class="pace-rail"><i id="paceProgress"></i></div>
    <div id="paceView" lang="${lang}">
      <div id="paceWords"></div>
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
  v5El('paceStop').onclick=paceLeave;
  v5El('paceView').onclick=()=>field.focus({preventScroll:true});
  field.onpaste=field.ondrop=e=>e.preventDefault();
  field.onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();paceLeave();return;}
    if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;
    if(e.key.length===1||e.key==='Backspace'){
      e.preventDefault();
      if(!e.repeat||e.key==='Backspace')paceKey(e.key);
    }
  };
  field.onbeforeinput=e=>{
    if(e.inputType==='deleteContentBackward'){e.preventDefault();paceKey('Backspace');}
    else if(!['insertText','insertCompositionText','insertFromComposition'].includes(e.inputType))e.preventDefault();
  };
  field.oninput=e=>{
    if(e.isComposing)return;
    const data=field.value.normalize('NFC');
    field.value='';
    if(data.length===1)paceKey(data);
  };
  field.oncompositionend=()=>{
    const data=field.value.normalize('NFC');
    field.value='';
    if(data.length===1)paceKey(data);
  };
  pacePaint();
  field.focus({preventScroll:true});
  r.timer=setInterval(paceTick,100);
}
function pacePaint(){
  const r=paceRun, index=r.done.length;
  const area=v5El('paceWords');
  // Append in batches without shifting previously laid-out words between lines.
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
      old.textContent=r.words[i];
      old.className=i>=index?'':r.done[i]===r.words[i]?'hit':'miss';
    }
    r.pageIndex=index;
    const current=area.children[index];
    current.id='paceCurrent';
    current.className='';
  }
  const word=r.words[index],curr=v5El('paceCurrent');
  const chars=document.createDocumentFragment();
  for(let i=0;i<Math.max(r.input.length,word.length);i++){
    const c=document.createElement('span');
    c.textContent=word[i]||r.input[i];
    if(i<r.input.length)c.className=word[i]===r.input[i]?'hit':'miss';
    chars.appendChild(c);
    if(i===r.input.length-1)c.after(document.createElement('b'));
  }
  if(!r.input.length)chars.prepend(document.createElement('b'));
  curr.replaceChildren(chars);
  const line=parseFloat(getComputedStyle(area).lineHeight);
  const y=curr.querySelector('b').offsetTop;
  area.style.transform='translateY('+(-Math.max(0,Math.floor(y/line)-1)*line)+'px)';
}
function paceTick(){
  const r=paceRun;
  if(!r?.start)return;
  const elapsed=Math.max(0,Math.min(PACE_DURATION,(Date.now()-r.start)/1000));
  const counts=paceCount(r),s=paceScore(counts,Math.max(1,elapsed));
  while(r.splits.length<Math.floor(elapsed/10))r.splits.push(paceScore(counts,(r.splits.length+1)*10).net);
  if(elapsed>=PACE_DURATION){
    clearInterval(r.timer);
    paceRun=null;
    const row={...r.spec,...counts,date:Date.now(),edits:r.edits,splits:r.splits};
    if(!row.chars){paceHome();v5Toast(pt('Tamamlanmış kelime yok. Test kaydedilmedi.','No completed words. Test not saved.'));return;}
    const best=paceBest(paceGroupRows(row)),record=!best||paceCompare(row,best)>0;
    const saved=paceStore(row);
    paceResult(row,r.opponent,record,r.personal,saved);
    return;
  }
  const remain=Math.ceil(PACE_DURATION-elapsed);
  v5El('paceTime').textContent=String(Math.floor(remain/60)).padStart(2,'0')+':'+String(remain%60).padStart(2,'0');
  v5El('paceProgress').style.width=(100-elapsed*100/PACE_DURATION)+'%';
  v5El('paceLive').textContent=Math.round(s.net);
  v5El('paceAcc').textContent=counts.chars?pacePercent(s.accuracy):'—';
}
function paceKey(key){
  const r=paceRun;
  if(!r)return;
  if(r.start&&Date.now()-r.start>=PACE_DURATION*1000){paceTick();return;}
  if(key==='Backspace'){
    if(!r.input&&!r.done.length)return;
    r.input=r.input?r.input.slice(0,-1):r.done.pop();
    r.edits++;
  }else if(key===' '){
    if(!r.input)return;
    r.done.push(r.input);
    r.input='';
    if(r.done.length===r.words.length)r.words.push(...paceWords(r.spec));
  }else{
    if(!r.start){
      r.start=Date.now();
      v5El('paceHelp').textContent=pt('Backspace ile düzeltebilirsin.','Use Backspace to correct mistakes.');
    }
    if(r.input.length>=r.words[r.done.length].length+5)return;
    r.input+=key==='’'?"'":key;
  }
  pacePaint();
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
  const s=paceScore(row), best=paceBest(paceGroupRows(row));
  const metric=(name,value,unit='')=>`<div><small>${name}</small><strong>${value}<em>${unit}</em></strong></div>`;
  const other=opponent&&paceScore(opponent);
  let compare='';
  if(opponent){
    const delta=paceCompare(row,opponent);
    const status=delta===0?pt('Berabere','Draw'):delta>0?pt('Öndesin','You lead'):pt('Geridesin','Behind');
    const side=(label,data)=>`<div><span>${label}</span><strong>${paceNumber(data.net)} WPM</strong><span>${pacePercent(data.accuracy)}</span></div>`;
    compare=`<div class="pace-duel"><h2>${status}</h2>${side(pt('Sen','You'),s)}${side(personal?pt('Önceki rekor','Previous best'):pt('Arkadaşın','Friend'),other)}</div>`;
  }
  body.innerHTML=`<section class="pace-report">
    <div class="pace-eyebrow">${paceLabel(row)} · 120 ${pt('sn','s')}</div>
    <div class="tf-row"><h1>${pt('Test sonucu','Test result')}</h1>${record?`<span class="pace-new">${tfIcon('cup')} ${pt('Kişisel rekor','Personal best')}</span>`:fmtHistDate(row.date)}</div>
    <p>${paceRules(row)}</p>
    ${saved?'':`<p class="miss">${pt('Depolama alanı dolu. Bu sonucu kaydetmek için kartını indir.','Storage full. Download a card to keep this result.')}</p>`}
    ${compare}
    <div class="pace-numbers">
      ${metric(pt('Net hız','Net speed'),paceNumber(s.net),'WPM')}
      ${metric(pt('Doğruluk','Accuracy'),pacePercent(s.accuracy))}
      ${metric(pt('Brüt hız','Gross speed'),paceNumber(s.gross),'WPM')}
      ${metric(pt('Hatalı kelime','Incorrect words'),row.bad)}
    </div>
    <div class="pace-plot">
     <div class="tf-row"><h2>${tfIcon('trend')} ${pt('Net hız','Net speed')} · WPM</h2><span>${pt('En yüksek','Peak')} ${paceNumber(Math.max(...row.splits))}</span></div>
     ${paceLine(row.splits,pt('On saniye aralıklarla birikimli net hız','Cumulative net speed at ten second intervals'))}
     <div class="tf-row"><span>10s</span><span>30s</span><span>60s</span><span>90s</span><span>120s</span></div>
    </div>
    <div class="pace-details">
      <span>${paceNumber(row.chars/2)} ${pt('karakter/dk','chars/min')}</span>
      <span>${row.edits} ${pt('silme','deletions')}</span>
      <span>${pt('Rekor','Best')} ${paceNumber(paceScore(best||row).net)} WPM</span>
    </div>
    <div class="tf-actions">
     <button class="tf-btn action" id="paceAgain">${tfIcon('repeat')}${opponent?pt('Tekrar yarış','Race again'):pt('Yeni test','New test')}</button>
     <button class="tf-btn" id="paceCard">${tfIcon('download')}${pt('Sonuç kartı','Result card')}</button>
     <button class="tf-btn" id="paceChallenge">${tfIcon('friends')}${pt('Arkadaşına meydan oku','Challenge a friend')}</button>
    </div>
    <div class="pace-links">
      ${best?`<button class="tf-link" id="paceBest">${tfIcon('cup')}${pt('Rekorunla yarış','Race your best')}</button>`:''}
      <button class="tf-link" id="pacePast">${tfIcon('history')}${pt('Test geçmişi','Test history')}</button>
    </div>
   </section>`;
  v5El('paceAgain').onclick=()=>paceStart(opponent,row,personal);
  v5El('paceCard').onclick=()=>v5ShareCard({pace:row});
  v5El('paceChallenge').onclick=()=>paceShareCode(row);
  if(best)v5El('paceBest').onclick=()=>paceStart(best,row,true);
  v5El('pacePast').onclick=()=>{paceHome();paceHistory();};
  const heading=body.querySelector('h1');
  heading.tabIndex=-1;
  heading.focus({preventScroll:true});
}
function paceDrawCard(canvas,r,includeName){
  const c=canvas.getContext('2d'),s=paceScore(r);
  const white='#f7f8fa',accent='#ff7846',dim='#b6b7bd';
  const label=(str,x,y,size,color=white,weight=550,max=1080)=>{
    c.font=`${weight} ${size}px Inter, sans-serif`;
    c.fillStyle=color;c.fillText(String(str),x,y,max);
  };
  c.fillStyle='#131416';c.fillRect(0,0,1200,750);
  c.save();c.translate(60,53);c.scale(1.95,1.95);c.fillStyle=accent;
  c.fill(new Path2D(tfIcons.brand));c.restore();
  label('TypeForge',118,90,36,white,700);
  c.textAlign='right';label(pt('HIZ TESTİ','SPEED TEST')+'    /    120 '+pt('SN','SEC'),1138,86,20,dim,630);
  c.textAlign='left';label(paceLabel(r),60,184,27,accent,620);
  label(pt('Net hız','Net speed'),58,264,22,dim);
  label(paceNumber(s.net),50,403,145,white,650,460);
  label('WPM',61,458,28,dim);
  label(pt('Doğruluk','Accuracy'),692,264,22,dim);
  label(pacePercent(s.accuracy),685,400,104,accent,650,448);
  label(r.bad+' '+pt('hatalı kelime','incorrect words'),695,458,25,dim);
  const max=Math.max(...r.splits,1);
  r.splits.forEach((n,i)=>{
    const h=4+91*n/max;
    c.fillStyle=i===11?accent:'#43474e';
    c.beginPath();c.roundRect(60+i*91,604-h,79,h,4);c.fill();
  });
  label(paceRules(r),60,662,23,white);
  label(new Date(r.date).toLocaleDateString(pt('tr-TR','en-GB'))+'    /    TF6',60,704,18,dim);
  c.textAlign='right';
  if(includeName&&v5State.name)label(v5State.name,1140,701,24,white,600,570);
  c.textAlign='left';
}
v5El('enterTest').onclick=()=>paceStart();
v5El('testHistory').onclick=paceHistory;
v5El('historyTests').onclick=()=>{
  closeHistory();
  v5El('testHistory').focus({preventScroll:true});
  paceHistory();
};
for(const id of ['testCase','testPunctuation']){
  v5El(id).checked=true;
  v5El(id).onchange=paceStats;
}
paceStats();
