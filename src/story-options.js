// Story options are separate from training. Adaptations do not add source stories.
const STORY_BASIC=['.',',',';',':','!','?',"'",'"','(',')','-'];
const STORY_PAIRS=[['(',')'],['[',']'],['{','}'],['<','>']];
const STORY_NUMBER_WORDS={sıfır:'0',bir:'1',iki:'2',üç:'3',dört:'4',beş:'5',altı:'6',yedi:'7',sekiz:'8',dokuz:'9',on:'10',yirmi:'20',otuz:'30',kırk:'40',elli:'50',altmış:'60',yetmiş:'70',seksen:'80',doksan:'90',yüz:'100',bin:'1000'};
const STORY_UNITS=new Set(['adım','saat','dakika','gün','hafta','ay','yıl','metre','kilometre','lira','kuruş','sayfa','bilet','kişi','sandalye','kutu','şişe','dilim','gram','bardak','yaşında']);
let storyPanelDraft=null,storyStartAction='resume',storyAnchorEntry=null;
function migrateStoryOptions(raw){
  if(!Object.hasOwn(raw,'storyCase')||!['lower','normal','mixed'].includes(raw.storyCase))cfg.storyCase='lower';
  if(!Object.hasOwn(raw,'storyPunctuation'))cfg.storyPunctuation=raw.punctuation?'basic':'off';
  if(!Object.hasOwn(raw,'storyNumberMode'))cfg.storyNumberMode=raw.numbers?'random':'off';
  if(!Array.isArray(cfg.storySymbols))cfg.storySymbols=[];
  if(!Array.isArray(cfg.storyDigits))cfg.storyDigits=[];
}
function storyOptions(){return {punctuation:cfg.storyPunctuation,symbols:[...cfg.storySymbols],numbers:cfg.storyNumberMode,digits:[...cfg.storyDigits],caseMode:cfg.storyCase};}
function storyProfile(){const o=storyOptions();return JSON.stringify([o.punctuation,o.symbols.slice().sort(),o.numbers,o.digits.slice().sort(),o.caseMode]);}
function storyAllowed(o){return new Set(o.punctuation==='basic'?STORY_BASIC:o.punctuation==='manual'?o.symbols:[]);}
function storyNumberText(value){
  const ones=['sıfır','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],tens=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
  if(value.length>6||/^0\d/.test(value))return [...value].map(d=>ones[+d]).join(' ');
  const n=Number(value);if(!n)return ones[0];
  if(n>=1000){const k=Math.floor(n/1000);return (k===1?'bin':storyNumberText(String(k))+' bin')+(n%1000?' '+storyNumberText(String(n%1000)):'');}
  const words=[];if(n>=100)words.push((Math.floor(n/100)===1?'':ones[Math.floor(n/100)]+' ')+'yüz');
  if(Math.floor(n%100/10))words.push(tens[Math.floor(n%100/10)]);if(n%10)words.push(ones[n%10]);return words.join(' ');
}
function storyNormalize(text){
  return String(text).replace(/[“”«»]/g,'"').replace(/[‘’´]/g,"'").replace(/[–—]/g,'-').replace(/…/g,'...').replace(/\s+/g,' ').trim();
}
function storyProject(text,o){
  const allowed=storyAllowed(o);
  let out=[...storyNormalize(text)].map(c=>/[\p{L}\p{N}\s]/u.test(c)||allowed.has(c)?c:/'/.test(c)?'':['-','/','\\','_','|'].includes(c)?' ':'').join('');
  return out.replace(/\s+/g,' ').trim();
}
function storyCleanSpacing(text){
  // Preserve punctuation inside addresses and decimal/date expressions.
  const protectedText=[];
  let out=text.replace(/[\p{L}\d_]+@[\p{L}\d_-]+(?:\.[\p{L}]+)*|\d+(?:[.,:/-]\d+)+/gu,x=>{protectedText.push(x);return '\uE000'+(protectedText.length-1)+'\uE001';});
  out=out.replace(/\s+([.,;:!?])/g,'$1').replace(/([.,;:!?])(?=\p{L})/gu,'$1 ').replace(/([([{<])\s+/g,'$1').replace(/\s+([)\]}>])/g,'$1');
  return out.replace(/\uE000(\d+)\uE001/g,(_,i)=>protectedText[+i]).replace(/\s+/g,' ').trim();
}
function storySymbolNotes(allowed){
  return [
    ['.', 'Belge aslıyla karşılaştırıldı.'],
    [',', 'Belgeler, fotoğraflar ve tanıklıklar aynı dosyada toplandı.'],
    [';', 'Notlar eksikti; yine de olayın sırası anlaşılıyordu.'],
    [':', 'Son satırda bir uyarı vardı: Asıl nüshayı koruyun.'],
    ['!', 'Asıl nüshayı sakın kaybetmeyin!'],
    ['?', 'Bu tanıklık neden yıllarca saklanmıştı?'],
    ["'", "İstanbul'daki arşivde aynı kaydın bir kopyası bulundu."],
    ['"', 'Görevli "Bu nüshayı koruyun" diye not düştü.'],
    ['-', 'Türkçe-İngilizce dizin sayesinde kaydın çevirisi de bulundu.'],
    ['/', 'Belge arşiv/öyküler yolunda saklanıyordu.'],
    ['(', 'Asıl belge (ilk nüsha) ayrı bir zarfa kondu.'],
    ['[', 'Katalogdaki [asıl] etiketi belgenin özgün olduğunu gösteriyordu.'],
    ['{', 'Dizin şablonunda {başlık} alanına anlatının adı yazıldı.'],
    ['<', 'Sayfanın <başlık> etiketi anlatının adını taşıyordu.'],
    ['@', 'Arşiv görevlisinin iletişim adresi '+(allowed.has('.')?'arsiv@kent.org':'arsiv@kent')+' olarak kayıtlıydı.'],
    ['#', 'Katalogdaki #tanıklık etiketi bu kaydı benzer belgelerle birleştiriyordu.'],
    ['$', 'Bağış çizelgesinde $ simgesi dolar hesabını gösteriyordu.'],
    ['%', 'Çizelgenin % sütununda koruma çalışmasının tamamlanma oranı tutuluyordu.'],
    ['^', 'Sayısal çözümleme notunda a^b ifadesinin üs alma anlamına geldiği açıklanmıştı.'],
    ['&', 'Işık & İz adlı yayınevi belgenin bir kopyasını istedi.'],
    ['*', 'Katalogdaki önemli bir açıklamanın yanına * konmuştu.'],
    ['+', 'Arşiv programındaki + düğmesi yeni belge eklemek içindi.'],
    ['=', 'Kayıt formundaki durum=korundu alanı işlemin tamamlandığını gösteriyordu.'],
    ['_', 'Belgenin dosya adı eski_iz olarak kaydedilmişti.'],
    ['\\', 'Yerel bilgisayarda kayıtlar\\iz yolu bu belgeye ayrılmıştı.'],
    ['|', 'Arama sisteminde kent|kıyı ifadesi iki başlıktan birini içeren kayıtları buluyordu.'],
    ['~', 'Çizelgede ~ simgesiyle işaretlenen değerlerin yaklaşık olduğu açıklanıyordu.'],
    ['`', 'Arşiv yazılımının yardımında `başlık` biçiminin bir alan adını belirttiği yazıyordu.'],
    ['€', 'Koruma fonunun € simgesi taşıyan hesabı avro üzerinden tutuluyordu.'],
    ['£', 'Fon çizelgesinde £ simgesi sterlin hesabının başında yer alıyordu.'],
    ['₺', 'Yerli bağışlar ₺ simgesi taşıyan hesapta toplanıyordu.']
  ];
}
// These details belong to an authored scene; they never count as extra stories.
const STORY_CONTEXTS={
  message:{owner:'İletinin',label:'İleti',tag:'ileti'},
  ledger:{owner:'Çizelgenin',label:'Çizelge',tag:'hesap'},
  map:{owner:'Harita açıklamasının',label:'Harita notu',tag:'yol'},
  form:{owner:'Formun',label:'Form',tag:'başvuru'},
  terminal:{owner:'Ekrandaki kaydın',label:'Ekran kaydı',tag:'işlem'},
  notebook:{owner:'Defterdeki notun',label:'Defter notu',tag:'not'},
  exhibit:{owner:'Etiketin',label:'Sergi etiketi',tag:'eser'},
  workshop:{owner:'İş kartının',label:'İş kartı',tag:'bakım'},
  research:{owner:'Araştırma notunun',label:'Araştırma notu',tag:'gözlem'},
  registry:{owner:'Kaydın',label:'Kayıt',tag:'kayıt'}
};
function storyContextNotes(allowed,context){
  const c=STORY_CONTEXTS[context],owner=c.owner,label=c.label;
  return [
    ['.',label+' aslıyla karşılaştırılmıştı.'],
    [',',owner+' ekinde açıklamalar, görseller ve kaynaklar bulunuyordu.'],
    [';',owner+' ilk satırı silikti; son açıklama ise okunabiliyordu.'],
    [':',owner+' altında bir uyarı vardı: Kaynağı kontrol edin.'],
    ['!',owner+' kenarına Dikkat! yazılmıştı.'],
    ['?',owner+' son sorusu açıktı: Bu bilgi doğrulandı mı?'],
    ["'",owner+" bir kopyası İstanbul'daki görevliye iletilmişti."],
    ['"',owner+' başında "Önce açıklamayı okuyun" deniyordu.'],
    ['-',owner+' Türkçe-İngilizce sözcük dizini de vardı.'],
    ['/',owner+' eki dosyalar/ekler yolunda saklanıyordu.'],
    ['(',label+' (asıl kopya) işaretiyle diğer örneklerden ayrılıyordu.'],
    ['[',owner+' üzerindeki [onaylı] etiketi kontrolün yapıldığını belirtiyordu.'],
    ['{',owner+' şablonunda {açıklama} alanı doldurulmuştu.'],
    ['<',owner+' sayfa düzeninde <başlık> etiketi kullanılıyordu.'],
    ['@',owner+' iletişim bölümünde '+(allowed.has('.')?'bilgi@example.org adresi':'bilgi@yerel adlı yerel posta kutusu')+' belirtilmişti.'],
    ['#',owner+' #'+c.tag+' etiketi ilgili belgeleri bir araya getiriyordu.'],
    ['$',owner+' para birimi açıklamasında $ simgesinin doları belirttiği yazıyordu.'],
    ['%',owner+' % ile işaretlenen alanı tamamlanma oranını gösteriyordu.'],
    ['^',owner+' hesaplama örneğinde a^b ifadesi üs alma işlemini anlatıyordu.'],
    ['&',owner+' tasarımını yapan Işık & İz ekibinin adı kenarda yer alıyordu.'],
    ['*',owner+' yanındaki * işareti ek açıklamaya yönlendiriyordu.'],
    ['+',owner+' düzenleme alanındaki + düğmesi yeni bilgi eklemek içindi.'],
    ['=',owner+' durum=onaylı alanı incelemenin tamamlandığını belirtiyordu.'],
    ['_',owner+' dijital kopyası ortak_not adıyla kaydedilmişti.'],
    ['\\',owner+' yerel kopyasına belgeler\\ekler yolundan ulaşılıyordu.'],
    ['|',owner+' arama yardımında başlık|açıklama ifadesi bu alanlardan birinde arama yapıyordu.'],
    ['~',owner+' yanında ~ bulunan değerleri yaklaşık olarak okumak gerekiyordu.'],
    ['`',owner+' yardım satırında `başlık` biçimi bir alan adını gösteriyordu.'],
    ['€',owner+' birim açıklaması € işaretinin avroyu belirttiğini söylüyordu.'],
    ['£',owner+' birim açıklamasında £ işareti sterlini gösteriyordu.'],
    ['₺',owner+' yerel para birimi ₺ işaretiyle belirtiliyordu.']
  ];
}
function storyApplyCase(words,mode,id){
  if(mode==='lower')return words.map(lowerWord);
  if(mode!=='mixed')return words;
  // Stable per source and token: resume/replay never shuffle the letter case.
  let seed=2166136261;for(const c of String(id))seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;
  return words.map((word,index)=>{
    const value=(Math.imul(seed^(index+1),2654435761)>>>0)%100;
    if(value<35)return wordUpper(word);
    if(value<65)return word.replace(/\p{L}/u,c=>wordUpper(c));
    return word;
  });
}
function storyRender(e){
  if(e.language==='en')return storyRenderEnglish(e);
  const o=storyOptions(),allowed=storyAllowed(o),digits=new Set(o.numbers==='selected'?o.digits:o.numbers==='random'?[...'0123456789']:[]);
  const src=storyNormalize(e.k!=='h'?aiCapitalize(e.t):e.t),source=src.split(' '),w=[],tok=[];
  const marker=source.indexOf('{{details}}'),context=marker>=0&&STORY_CONTEXTS[e.context]?e.context:null;
  const bare=s=>lowerWord(s||'').replace(/[^a-zçğıöşü]/g,'');
  source.forEach((word,index)=>{
    if(word==='{{details}}')return;
    const numeric=STORY_NUMBER_WORDS[bare(word)],previous=STORY_NUMBER_WORDS[bare(source[index-1])];
    if(o.numbers==='random'&&numeric&&previous===undefined&&STORY_UNITS.has(bare(source[index+1])))word=word.replace(/[a-zçğıöşü]+/i,numeric);
    const date=word.match(/^(\d{1,2})([.\/-])(\d{1,2})\2(\d{4})([.,;!?]?)$/);
    if(date&&+date[3]>=1&&+date[3]<=12&&+date[1]>=1&&+date[1]<=31&&(!allowed.has(date[2])||[...date[1]+date[3]+date[4]].some(c=>!digits.has(c)))){
      const months=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
      word=storyNumberText(String(+date[1]))+' '+months[+date[3]-1]+' '+storyNumberText(date[4])+date[5];
    }
    word=word.replace(/(\d+)([,./:-])(\d+)/g,(whole,a,separator,b)=>{
      if(allowed.has(separator)&&[...a+b].every(c=>digits.has(c)))return whole;
      const join=separator===','||separator==='.'?'virgül':separator==='-'?'ile':separator===':'&&bare(source[index-1])==='saat'?'':'bölü';
      return storyNumberText(a)+' '+join+' '+storyNumberText(b);
    });
    word=word.replace(/\d+/g,n=>[...n].every(c=>digits.has(c))?n:storyNumberText(n));
    const projected=storyProject(storyCleanSpacing(word),o);if(projected)for(const part of projected.split(' ')){w.push(part);tok.push(index);}
  });
  let rendered=w.join(' '),notes=[];
  if(o.punctuation==='manual')for(const [mark,sentence] of (context?storyContextNotes(allowed,context):storySymbolNotes(allowed)))if(allowed.has(mark)&&!rendered.includes(mark)){
    notes.push(sentence);rendered+=' '+storyProject(sentence,o);
  }
  if(o.numbers==='selected'&&o.digits.some(d=>!rendered.includes(d)))notes.push((context?STORY_CONTEXTS[context].label+' için ':'Kataloğa bu anlatı için ')+o.digits.slice().sort().join('')+' kayıt numarası verildi.');
  if(o.numbers==='random'&&!/\d/.test(rendered)){
    let hash=0;for(const c of aiId(e))hash=(hash*31+c.charCodeAt(0))>>>0;
    notes.push((context?STORY_CONTEXTS[context].label+' için ':'Kataloğa bu anlatı için ')+(11+hash%89)+' kayıt numarası verildi.');
  }
  let mappedTotal=source.length;
  if(context){
    const detail=storyProject(storyCleanSpacing(notes.join(' ')),o),extra=detail?detail.split(' '):[];
    let at=tok.findIndex(n=>n>marker);if(at<0)at=w.length;
    for(let i=at;i<tok.length;i++)tok[i]+=extra.length-1;
    w.splice(at,0,...extra);tok.splice(at,0,...extra.map((_,i)=>marker+i));mappedTotal+=extra.length-1;
  }else if(notes.length){
    const kind=e.g==='tarih'?'tarihî anlatı':e.g==='yemek tarifi'?'tarif':e.g==='masal/fabl'?'masal':'anlatı';
    const extra=storyProject(storyCleanSpacing('Bu '+kind+' günümüzde bir arşiv kaydına dönüştürüldü. '+notes.join(' ')),o).split(' ');
    extra.forEach((word,i)=>{w.push(word);tok.push(source.length+i);});
  }
  // Each source token retains its original position, even after number expansion.
  const final=[],mapped=[];
  for(let i=0;i<w.length;i++){
    if(final.length&&/^[.,;:!?]+$/.test(w[i]))final[final.length-1]+=w[i];
    else if(final.length&&/^[([{<]$/.test(final.at(-1)))final[final.length-1]+=w[i];
    else if(final.length&&/^[)\]}>]$/.test(w[i]))final[final.length-1]+=w[i];
    else {final.push(w[i]);mapped.push(tok[i]);}
  }
  const displayed=storyApplyCase(final,o.caseMode,aiId(e));
  const result={w:displayed,text:exerciseText(displayed),tok:mapped,total:Math.max(mappedTotal,...mapped.map(n=>n+1)),adapted:notes.length>0,profile:storyProfile()};
  const visible=displayed.join(' ');
  if([...visible].some(c=>!/[\p{L}\p{N}\s]/u.test(c)&&!allowed.has(c)))throw Error('Hikâyedeki işaretler seçiminle eşleşmedi.');
  if(o.punctuation==='manual'&&o.symbols.some(c=>!visible.includes(c)))throw Error('Seçili işaretlerin tamamı hikâyeye yerleştirilemedi.');
  if([...visible].some(c=>/\d/.test(c)&&!digits.has(c))||(o.numbers==='selected'&&o.digits.some(d=>!visible.includes(d))))throw Error('Hikâyedeki rakamlar seçiminle eşleşmedi.');
  return result;
}
function storyOptionSummary(){
  const o=storyOptions(),punct=o.punctuation==='off'?'Noktalamasız alıştırma':o.punctuation==='basic'?'Temel noktalama':'Seçili işaretlerle alıştırma';
  return punct+' · '+({lower:'küçük harf',normal:'normal harf biçimi',mixed:'karışık harf biçimi'}[o.caseMode]);
}
function closeStoryOptions(){
  document.getElementById('storyOptionsPanel').hidden=true;document.querySelector('[data-punct]').setAttribute('aria-expanded','false');document.querySelector('[data-numbers]').setAttribute('aria-expanded','false');storyPanelDraft=null;document.getElementById('storyOptionsToggle').setAttribute('aria-expanded','false');
}
function openStoryOptions(kind){
  const panel=document.getElementById('storyOptionsPanel');
  if(!panel.hidden&&panel.dataset.kind===kind){closeStoryOptions();return;}
  storyPanelDraft=storyOptions();panel.dataset.kind=kind;panel.hidden=false;document.getElementById('storyOptionsToggle').setAttribute('aria-expanded','true');
  document.getElementById('storyPunctuationFields').hidden=kind==='numbers';document.getElementById('storyNumberFields').hidden=kind==='punctuation';
  document.getElementById('storyOptionError').textContent='';
  document.querySelector('[data-punct]').setAttribute('aria-expanded',String(kind==='punctuation'));document.querySelector('[data-numbers]').setAttribute('aria-expanded',String(kind==='numbers'));
  renderStoryOptions();document.getElementById(kind==='punctuation'?'storyPunctuationFields':'storyNumberFields').querySelector('input,button').focus();
}
function renderStoryOptions(){
  const o=storyPanelDraft;if(!o)return;
  document.getElementById('storyCase').value=o.caseMode;
  document.querySelectorAll('[name="storyPunctuation"]').forEach(b=>b.checked=b.value===o.punctuation);
  document.getElementById('storySymbolFields').hidden=o.punctuation!=='manual';
  document.querySelectorAll('[data-story-symbol]').forEach(b=>{const on=[...b.dataset.storySymbol].every(c=>o.symbols.includes(c));b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
  document.querySelectorAll('[name="storyNumbers"]').forEach(b=>b.checked=b.value===o.numbers);
  document.getElementById('storyDigitChips').hidden=o.numbers!=='selected';
  document.querySelectorAll('[data-story-digit]').forEach(b=>{const on=o.digits.includes(b.dataset.storyDigit);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});
}

function applyReadingComfort(){
  const size = localStorage.getItem('tf_reading_size') || 'normal';
  const line = localStorage.getItem('tf_reading_line') || 'normal';
  const wrap = document.getElementById('word-wrap');
  wrap.dataset.readingSize = ['small','normal','large'].includes(size) ? size : 'normal';
  wrap.dataset.readingLine = ['normal','wide'].includes(line) ? line : 'normal';
  document.getElementById('readingSize').value = wrap.dataset.readingSize;
  document.getElementById('readingLine').value = wrap.dataset.readingLine;
}
function initStoryOptions(){
  for(const [id,key] of [['readingSize','tf_reading_size'],['readingLine','tf_reading_line']])document.getElementById(id).addEventListener('change',e=>{localStorage.setItem(key,e.target.value);applyReadingComfort();});
  document.getElementById('storyOptionsToggle').addEventListener('click',()=>openStoryOptions('all'));
  document.getElementById('storyCase').addEventListener('change',e=>{
    if(storyPanelDraft){storyPanelDraft.caseMode=e.target.value;return;}
    if(state.status==='running')finishTest();
    cfg.storyCase=e.target.value;
    if(storyPanelDraft)storyPanelDraft.caseMode=cfg.storyCase;
    saveCfg();syncUIFromCfg();storyStartAction='resume';startNewTest();
  });
  const pairChars=new Set(STORY_PAIRS.flat());
  const choices=SYMBOLS_LIST.filter(c=>!pairChars.has(c)).concat(STORY_PAIRS.map(p=>p.join('')));
  for(const chars of choices){const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.storySymbol=chars;b.textContent=chars;b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{const selected=new Set(storyPanelDraft.symbols),remove=[...chars].every(c=>selected.has(c));for(const c of chars)if(remove)selected.delete(c);else selected.add(c);storyPanelDraft.symbols=[...selected];renderStoryOptions();});
    document.getElementById([...chars].every(c=>STORY_BASIC.includes(c))||chars==='/'?'storyBasicChips':'storySpecialChips').appendChild(b);
  }
  for(const d of '0123456789'){const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.storyDigit=d;b.textContent=d;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{const s=new Set(storyPanelDraft.digits);if(s.has(d))s.delete(d);else s.add(d);storyPanelDraft.digits=[...s];renderStoryOptions();});document.getElementById('storyDigitChips').appendChild(b);}
  document.querySelectorAll('[name="storyPunctuation"]').forEach(b=>b.addEventListener('click',()=>{storyPanelDraft.punctuation=b.value;renderStoryOptions();}));
  document.querySelectorAll('[name="storyNumbers"]').forEach(b=>b.addEventListener('change',()=>{storyPanelDraft.numbers=b.value;renderStoryOptions();}));
  document.getElementById('storyOptionsCancel').addEventListener('click',closeStoryOptions);
  document.getElementById('storyOptionsApply').addEventListener('click',()=>{
    const o=storyPanelDraft;
    if((o.punctuation==='manual'&&!o.symbols.length)||(o.numbers==='selected'&&!o.digits.length)){document.getElementById('storyOptionError').textContent='Manuel kullanım için en az bir işaret veya rakam seç.';return;}
    if(state.status==='running')finishTest();
    cfg.storyCase=o.caseMode;cfg.storyPunctuation=o.punctuation;cfg.storySymbols=o.symbols.slice();cfg.storyNumberMode=o.numbers;cfg.storyDigits=o.digits.slice();cfg.punctuation=o.punctuation!=='off';cfg.numbers=o.numbers!=='off';
    closeStoryOptions();saveCfg();syncUIFromCfg();storyStartAction='resume';startNewTest();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.getElementById('storyOptionsPanel').hidden&&!document.getElementById('overlay').classList.contains('show')&&!document.getElementById('v5Dialog').open){closeStoryOptions();e.preventDefault();e.stopImmediatePropagation();}},true);
  document.getElementById('storyNew').addEventListener('click',()=>{if(v5IsNarrative())v5PickNarrative();else newTextAction();});
  document.getElementById('storyResume').addEventListener('click',()=>{if(state.status==='running')finishTest();storyStartAction='resume';startNewTest();});
}
function newTextAction(){
  if(typeof v5IsNarrative==='function'&&v5IsNarrative()){if(state.status==='running')finishTest();storyStartAction='restart';startNewTest();return;}
  if(!isTraining()){if(state.status==='running')finishTest();storyStartAction='new';}startNewTest();
}
function validateStorySettings(c){
  if(c.storyCase!==undefined&&!['lower','normal','mixed'].includes(c.storyCase))throw Error('Hikâye harf biçimi geçersiz.');
  if(c.storyPunctuation!==undefined&&!['off','basic','manual'].includes(c.storyPunctuation))throw Error('Hikâye noktalama modu geçersiz.');
  if(c.storyNumberMode!==undefined&&!['off','random','selected'].includes(c.storyNumberMode))throw Error('Hikâye rakam modu geçersiz.');
  if(c.storySymbols!==undefined&&(!Array.isArray(c.storySymbols)||c.storySymbols.some(x=>!SYMBOLS_LIST.includes(x))))throw Error('Hikâye işaret seçimi geçersiz.');
  for(const [a,b] of STORY_PAIRS)if(c.storySymbols&&c.storySymbols.includes(a)!==c.storySymbols.includes(b))throw Error('Parantezleri çift olarak seç.');
  if(c.storyPunctuation==='manual'&&(!Array.isArray(c.storySymbols)||!c.storySymbols.length))throw Error('En az bir hikâye işareti seç.');
  if(c.storyNumberMode==='selected'&&(!Array.isArray(c.storyDigits)||!c.storyDigits.length))throw Error('En az bir hikâye rakamı seç.');
  if(c.storyDigits!==undefined&&(!Array.isArray(c.storyDigits)||c.storyDigits.some(x=>typeof x!=='string'||!/^\d$/.test(x))))throw Error('Hikâye rakam seçimi geçersiz.');
}
