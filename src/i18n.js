// Text-only UI localization: target words, identifiers, user input and event handlers are untouched.
let UI_LANG=LANG,tfHoldLocale=0;
const tfOriginalTitle=document.title;
const tfTextSources=new WeakMap(),tfAttributeSources=new WeakMap();
const tfUiExcluded='script,style,#word-wrap,#manualKeyboard,#keymap,#langGate,#pace';
const tfUiTextExcluded=tfUiExcluded+',#v5Name,#v5Code,#v5Outgoing';
function interfaceLang(){try{return UI_LANG;}catch(e){return LANG;}}
function tfText(value){
 const raw=String(value);if(interfaceLang()!=='en')return raw;
 const s=raw.trim(),pad=raw.match(/^(\s*)/)[0],tail=raw.match(/(\s*)$/)[0];let out=I18N_EN[s];
 if(out===undefined){let m;
  if((m=s.match(/^Seviye (\d+)$/)))out='Level '+m[1];
  else if((m=s.match(/^Sonraki seviyeye (\d+) XP$/)))out=m[1]+' XP to the next level';
  else if((m=s.match(/^(.*), bugün senin ritmin nasıl\? Bir hikâyeye dal ya da kendi rekorunun peşine düş\.$/)))out=m[1]+", what's your rhythm today? Dive into a story or chase your own best.";
  else if((m=s.match(/^%([\d.]+) doğruluk$/)))out=m[1]+'% accuracy';
  else if((m=s.match(/^(\d+) WPM · %(\d+) doğruluk\. Sıradaki hamle senin\.$/)))out=m[1]+' WPM · '+m[2]+'% accuracy. Your move next.';
  else if((m=s.match(/^Seçili: (.*?)\. XP için turu en az 25 doğru karakter ve 2 saniyeyle tamamla\.(.*)$/)))out='Selected: '+tfText(m[1])+'. Finish a round with at least 25 correct characters and 2 seconds to earn XP. Accuracy and daily quests add more XP. Repeating the same text on the same day gives no extra XP.';
  else if((m=s.match(/^(\d+)\/4 son keşfedildi · kaldığın bölümü aç$/)))out=m[1]+'/4 endings discovered · resume your chapter';
  else if((m=s.match(/^(\d+)\/4 farklı son keşfedildi\. Başka bir karar, başka bir hikâye\.$/)))out=m[1]+'/4 different endings discovered. A different choice, a different story.';
  else if((m=s.match(/^(\d+) (hikâye|mesaj|kelime|saniye)$/)))out=m[1]+' '+({hikâye:'stories',mesaj:'messages',kelime:'words',saniye:'seconds'}[m[2]]);
  else if((m=s.match(/^(\d+)dk$/)))out=m[1]+'m';
  else if((m=s.match(/^(\d+)sn$/)))out=m[1]+'s';
  else if((m=s.match(/^tür: (.*?) ▾$/)))out='genre: '+tfText(m[1])+' ▾';
  else if((m=s.match(/^Tuş sesi: (açık|kapalı)$/)))out='Key sound: '+tfText(m[1]);
  else if((m=s.match(/^(.*?) profil işareti$/)))out=m[1]+' profile symbol';
  else if((m=s.match(/^Akış · (\d+)$/)))out='Flow · '+m[1];
  else if((m=s.match(/^(\d+) karakter (öndesin|geridesin)$/)))out=m[1]+' characters '+(m[2]==='öndesin'?'ahead':'behind');
  else if((m=s.match(/^(.*?) ile meydan okuma$/)))out='Challenge with '+m[1];
  else if((m=s.match(/^Sen: (\d+) WPM · %(\d+) doğruluk\. (.*?): (\d+) WPM · %(\d+) doğruluk\.\s*(.*)$/)))out='You: '+m[1]+' WPM · '+m[2]+'% accuracy. '+tfText(m[3])+': '+m[4]+' WPM · '+m[5]+'% accuracy.'+(m[6]?' This round ended early; the durations may differ.':'');
  else if((m=s.match(/^(\d+) gerçek satır doğrulandı · ilk (\d+) kelimede harf kapsamı tamam\.(.*)$/)))out=m[1]+' displayed lines verified · all selected letters appear in the first '+m[2]+' words.'+tfText(m[3]);
  else if((m=s.match(/^Kapsama için (\d+|bazı) yapay kelime kullanıldı\.$/)))out=(m[1]==='bazı'?'Some':m[1])+' synthetic words were needed for coverage.';
  else if((m=s.match(/^İlk 40 kelimede kapsama: (\d+\/\d+) harf · doğru yazdığın (\d+\/\d+)$/)))out='First 40 words: '+m[1]+' letters covered · correctly typed '+m[2];
  else if((m=s.match(/^(\d+) harf seçili(.*)$/)))out=m[1]+' letters selected'+(m[2].includes('hiç seçmezsen')?' — no selection uses the full alphabet':tfText(m[2]));
  else if((m=s.match(/^(.) · %(\d+) hata · (\d+) karşılaşmada (\d+) yanlış(.*)$/u)))out=m[1]+' · '+m[2]+'% errors · '+m[4]+' errors in '+m[3]+' encounters'+(m[5]?' · limited data':'');
  else if((m=s.match(/^Vurguladığın “(.*?)” karakterini önce harf, rakam veya sembol seçiminde etkinleştir\.$/)))out='Enable “'+m[1]+'” in the letter, digit or symbol selection before emphasizing it.';
  else if((m=s.match(/^Yeni kişisel rekor: (.*)$/)))out='New personal best: '+m[1];
  else if((m=s.match(/^(\d+) yeni kayıt eklendi \(toplam (\d+)\)\.$/)))out=m[1]+' new records added ('+m[2]+' total).';
  else if((m=s.match(/^(\d+)\. oyun — (.*)$/)))out='Round '+m[1]+' — '+m[2];
  else if((m=s.match(/^bölüm (.*)$/)))out='chapter '+m[1];
  else if((m=s.match(/^(?:rakamlar:|rakam:) (.*)$/)))out='digits: '+m[1];
  else if((m=s.match(/^Yedek yüklenemedi: (.*)$/)))out='Could not restore backup: '+tfText(m[1]);
  else if((m=s.match(/^(bağlı|yazıldı|kaydedildi)(:? )(.*)$/)))out=({bağlı:'connected',yazıldı:'written',kaydedildi:'saved'}[m[1]])+m[2]+m[3];
  else if((m=s.match(/^son istek başarılı \(\+(\d+)\)$/)))out='last request succeeded (+'+m[1]+')';
  else if((m=s.match(/^sunucu meşgul \(HTTP (\d+)\)(.*)$/)))out='server busy (HTTP '+m[1]+') · offline stories are ready';
  else if((m=s.match(/^hata: anahtar\/model\/adres kontrol et \(HTTP (\d+)\)$/)))out='error: check your key, model and endpoint (HTTP '+m[1]+')';
  else if((m=s.match(/^(\d+) ek metin$/)))out=m[1]+' additional texts';
  else if((m=s.match(/^(.+) geçersiz\.$/)))out='Invalid '+tfText(m[1]).toLowerCase()+'.';
  else if(s.includes(' · '))out=s.split(' · ').map(tfText).join(' · ');
  else if(s.includes(' • '))out=s.split(' • ').map(tfText).join(' • ');
  else if(s.startsWith('⚑ ')&&I18N_EN[s.slice(2)])out='⚑ '+I18N_EN[s.slice(2)];
  else if(s.startsWith('↗ ')&&I18N_EN[s.slice(2)])out='↗ '+I18N_EN[s.slice(2)];
 }
 return out===undefined?raw:pad+out+tail;
}
function tfTranslateNode(node){
 const current=node.nodeValue;if(!current?.trim()||!node.parentElement||node.parentElement.closest(tfUiTextExcluded))return;
 const old=tfTextSources.get(node),source=old&&current===old.output?old.source:current;
 const output=tfText(source);tfTextSources.set(node,{source,output});if(current!==output)node.nodeValue=output;
}
function tfTranslateElement(el){
 if(!(el instanceof Element)||el.closest('script,style,#langGate'))return;
 let records=tfAttributeSources.get(el);if(!records){records={};tfAttributeSources.set(el,records);}
 for(const key of ['title','placeholder','aria-label']){const current=el.getAttribute(key);if(!current)continue;const old=records[key],source=old&&current===old.output?old.source:current,output=tfText(source);records[key]={source,output};if(current!==output)el.setAttribute(key,output);}
}
function tfLocalize(root=document.body){
 if(root.nodeType===Node.TEXT_NODE){tfTranslateNode(root);return;}
 if(!(root instanceof Element)||root.closest(tfUiExcluded))return;
 tfTranslateElement(root);for(const el of root.querySelectorAll('[title],[placeholder],[aria-label]'))tfTranslateElement(el);const walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode(n){return n.nodeType===1&&n.matches(tfUiExcluded)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});let node;while(node=walk.nextNode()){if(node.nodeType===3)tfTranslateNode(node);else tfTranslateElement(node);}
 const lang=interfaceLang();
 if(document.documentElement.lang!==lang)document.documentElement.lang=lang;
 const title=lang==='en'?tfOriginalTitle.replace('Hız Testi, Hikâye ve Harf Antrenmanı','Speed Test, Stories and Letter Training'):tfOriginalTitle;
 if(document.title!==title)document.title=title;
}
const tfObserver=new MutationObserver(records=>{const roots=new Set();for(const r of records){const n=r.target,el=n.nodeType===1?n:n.parentElement;if(el&&!el.closest(tfUiExcluded))roots.add(n);}for(const root of roots)tfLocalize(root);});
tfObserver.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
const tfOriginalLanguage=applyLanguage;applyLanguage=function(lang,preserveManual=false,persist=true){
 const changeUI=persist&&!v5Starting&&!tfHoldLocale;tfOriginalLanguage(lang,preserveManual,persist);if(changeUI)UI_LANG=LANG;else if(persist&&!settingsDirty&&!restoringSnapshot){try{localStorage.setItem('tf_lang',UI_LANG);}catch(e){}}
 aiGenreSig='';aiRefreshGenreUI();v5RefreshHome();tfLocalize();
};
const tfOriginalEnter=enterSection;enterSection=function(section){if(!v5Starting&&LANG!==UI_LANG)applyLanguage(UI_LANG,false,false);return tfOriginalEnter(section);};
function tfRestorePracticeLanguage(){if(!v5Run&&LANG!==UI_LANG)applyLanguage(UI_LANG,false,false);}
const tfOriginalHome=openHome;openHome=function(){tfOriginalHome();tfRestorePracticeLanguage();};v5El('homeBtn').addEventListener('click',tfRestorePracticeLanguage);
const tfOriginalStart=startNewTest;startNewTest=function(replay){tfHoldLocale++;try{return tfOriginalStart(replay);}finally{tfHoldLocale--;tfLocalize();}};
const tfOriginalRestore=applySnapshot;applySnapshot=function(raw){const before=UI_LANG;try{const result=tfOriginalRestore(raw);tfLocalize();return result;}catch(e){UI_LANG=before;tfLocalize();throw e;}};
const tfOriginalV5Open=v5Open;v5Open=function(title,body){tfOriginalV5Open(title,body);tfLocalize(v5El('v5Dialog'));};
const tfOriginalV5Refresh=v5RefreshHome;v5RefreshHome=function(){tfOriginalV5Refresh();if(typeof paceStats==='function')paceStats();v5El('v5QuestDate').textContent=new Date().toLocaleDateString(interfaceLang()==='en'?'en-US':'tr-TR',{day:'numeric',month:'long'});tfLocalize(v5El('welcome'));};
const tfOriginalDownload=v5Download;v5Download=function(blob,name){if(interfaceLang()==='en')name=name.replace('sonuc','result').replace('yedek','backup').replace('meydan-okuma','challenge');return tfOriginalDownload(blob,name);};
const tfOriginalSettingsValues=settingsValues;settingsValues=function(){return {...tfOriginalSettingsValues(),play:v5Snapshot()};};
const tfOriginalSnapshot=buildSnapshot;buildSnapshot=function(){const s=tfOriginalSnapshot();if(!settingsDirty||!settingsBaseline)s.lang=interfaceLang();if(settingsDirty&&settingsBaseline?.play){s.play.skin=settingsBaseline.play.skin;s.play.motion=settingsBaseline.play.motion;};return s;};
const tfOriginalConfirm=window.confirm.bind(window);window.confirm=message=>tfOriginalConfirm(tfText(message));
const tfOriginalAlert=window.alert.bind(window);window.alert=message=>tfOriginalAlert(tfText(message));
fmtHistDate=function(d){return new Date(d).toLocaleString(interfaceLang()==='en'?'en-US':'tr-TR',{day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});};
setSaveBadge(settingsDirty||aiDirty?'dirty':'saved');v5RefreshHome();tfLocalize();
