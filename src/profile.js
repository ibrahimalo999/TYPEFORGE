// Profile, private timeline and public community views share one keyboard-accessible dialog.
const pfName=p=>tfFullName(p)||(p.handle?'@'+p.handle:pt('Misafir','Guest'));
const pfInitials=p=>[p.given,p.family].filter(Boolean).map(n=>[...n][0]).join('').toLocaleUpperCase(interfaceLang());
const pfXP=n=>pt('Seviye ','Level ')+(1+Math.floor(n/100));
const pfText=v=>escapeHTML(v).replaceAll('↗','&#8599;');
const pfActive=root=>root.isConnected&&v5El('v5Dialog').open;
const pfSignOut='<a class="pf-link" target="_top" href="/signout-with-chatgpt?return_to=%2F">';
function pfError(e){
  const tr=pt;
  return ({
    handle:tr('3–30 karakter kullan. Harf, rakam, alt çizgi ve arada tek nokta geçerli.','Use 3–30 letters, digits, underscores and single dots between characters.'),
    taken:tr('Bu kullanıcı adı alınmış. Başka bir ad dene.','This username is taken. Try another.'),
    refresh:tr('Hesap başka bir pencerede değişti. Sayfayı yenile.','Account changed in another window. Reload the page.'),
    missing:tr('Bu profil gizli veya bulunamadı.','This profile is private or unavailable.'),
    photo:tr('En fazla 8 MB boyutunda bir JPG, PNG veya WebP seç.','Choose a JPG, PNG or WebP up to 8 MB.'),
    storage:tr('Cihazda yeterli alan yok. Yedeğini indir.','Device storage is full. Download a backup.'),
    signin:tr('Oturum süren doldu. Tekrar giriş yap.','Session expired. Sign in again.'),
    private:tr('Takip etmek için önce profilini herkese aç.','Make your profile public to follow people.'),
    name:tr('Ad veya soyad alanını kontrol et.','Check the name fields.'),
  })[e.message]||tr('Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.','Could not connect. Check your connection and try again.');
}
function pfFace(p){
  if(p.photo)return `<img src="${pfText(p.photo)}" alt="">`;
  if(p.avatar!=='✦')return pfText(p.avatar);
  return pfText(pfInitials(p))||tfIcon('user');
}
function pfWaves(){
  return `<svg class="pf-waves" aria-hidden="true" viewBox="0 0 520 180" preserveAspectRatio="none">
    <defs><linearGradient id="pfGradient"><stop stop-color="var(--hot)" stop-opacity="0"/><stop offset=".55" stop-color="var(--hot)" stop-opacity=".7"/><stop offset="1" stop-color="var(--v5-purple)"/></linearGradient></defs>
    <g fill="none" stroke="url(#pfGradient)" stroke-width="1.1">${Array.from({length:33},(_,i)=>`<path d="M0 ${80+i*4} C190 ${195+i*2} 216 ${-90+i*8} 368 ${50+i*2} S480 ${200-i*5} 580 ${28-i*4}"/>`).join('')}</g></svg>`;
}
function pfHero(p,visitor=false){
  const subtitle=p.handle?'@'+p.handle:pt('Bu cihazdaki profil','On this device');
  const scope=visitor?'':p.handle?(p.listed?pt('Herkese açık','Public'):pt('Gizli','Private')):pt('Yerel','Local');
  return `<div class="pf-hero">${pfWaves()}
    <div class="pf-face" data-ring="${p.frame}">${pfFace(p)}</div>
    <div class="pf-identity"><h3 dir="auto">${pfText(pfName(p))}</h3>
      <div class="pf-muted">${pfText(subtitle)}${scope&&p.handle?' · '+scope:''}</div>
      <div class="pf-level"><b>${pfXP(p.xp)}</b><i><em style="width:${p.xp%100}%"></em></i><span>${p.xp} XP</span></div>
    </div>
  </div>`;
}
function pfScore(r){
  if(r.kind==='test'){const s=paceScore(r);return {wpm:s.net,acc:s.accuracy};}
  return r;
}
function pfMeta(){
  const all=tfTimeline(),tests=all.filter(r=>r.kind==='test'&&r.v===PACE_VERSION);
  const best=rows=>rows.length?paceNumber(Math.max(...rows.map(r=>pfScore(r).wpm))):'—';
  const stats=[[best(tests),pt('En iyi test','Best test'),' WPM'],
    [best(all.filter(r=>r.kind!=='test'&&r.metricsVersion===PRACTICE_VERSION)),pt('En iyi pratik','Best practice'),' WPM'],
    [all.length,pt('Kayıtlı tur','Saved rounds'),'']];
  return `<div class="pf-stats">${stats.map(([n,label,unit])=>`<div><small>${label}</small><strong>${n}<small>${n==='—'?'':unit}</small></strong></div>`).join('')}</div>`;
}
function pfPrompt(){
  if(!tfGateway)return `<section class="pf-note">${pt('Kullanıcı adı, arkadaşlar ve sıralama için çevrimiçi sürümü aç.','Open the website for a username, friends and rankings.')} <a class="pf-link" target="_blank" rel="noopener" href="${tfSite}?tf=profile">TypeForge</a></section>`;
  if(tfCommunity.offline)return `<section class="pf-note">${pt('Çevrimdışısın. Hesap özellikleri internete bağlanınca açılır.','Offline. Account features require a connection.')} <button class="pf-link" data-retry>${pt('Tekrar dene','Retry')}</button></section>`;
  if(tfCommunity.signed)return '';
  return `<div class="pf-note pf-connect"><div><b>${pt('Kullanıcı adını al','Claim your username')}</b>
    <small>${pt('Çevrimiçi profil için OpenAI hesabınla giriş yapabilirsin. Misafir olarak da çalışabilirsin.','Use your OpenAI account for an online profile or keep practicing as a guest.')}</small></div>
    <a class="tf-btn" href="/signin-with-chatgpt?return_to=%2F%3Ftf%3Dprofile" target="_top">${pt('Giriş yap','Sign in')}</a></div>`;
}
function pfNotice(node,text,error=false){
  node.textContent=text;node.classList.toggle('pf-error',error);
}
async function pfPhoto(file){
  if(!file||!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>8388608)throw Error('photo');
  // Re-encode pixels only. This also strips EXIF location and camera metadata.
  const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
  try{
    const size=Math.min(bitmap.width,bitmap.height),canvas=document.createElement('canvas');
    canvas.width=canvas.height=192;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#181b21';ctx.fillRect(0,0,192,192);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,192,192);
    for(const quality of [.85,.72,.52,.35]){
      const data=canvas.toDataURL('image/jpeg',quality);
      if(data.length<=32000)return data;
    }
    throw Error('photo');
  }finally{bitmap.close();}
}
function pfControls(p){
  const signed=tfCommunity.signed;
  const toggle=(id,on,title,caption)=>`<label class="pf-option"><input type="checkbox" id="${id}" ${on?'checked':''}>
    <span><b>${title}</b><small>${caption}</small></span></label>`;
  return `${pfMeta()}${pfPrompt()}
    <form id="pfForm" autocomplete="off">
      <div class="pf-names">
        <label>${pt('Ad','First name')}<input maxlength="24" type="text" id="v5Name" autocomplete="given-name" value="${pfText(p.given)}" placeholder="${pt('Adın','Your first name')}"></label>
        <label>${pt('Soyad','Last name')}<input maxlength="24" type="text" id="pfFamily" autocomplete="family-name" value="${pfText(p.family)}" placeholder="${pt('Soyadın','Your last name')}"></label>
      </div>
      ${signed?`<label class="pf-username">${pt('Kullanıcı adı','Username')}
        <span><i>@</i><input type="text" id="pfHandle" value="${pfText(p.handle)}" maxlength="31" placeholder="${pt('kullanici_adi','username')}" autocapitalize="off" spellcheck="false" required aria-describedby="pfCheck"></span></label>
        <small id="pfCheck" role="status">${pt('3–30 karakter. İngilizce harf, rakam, nokta veya alt çizgi.','3–30 characters. English letters, numbers, dots and underscores.')}</small>`:''}
      <div class="pf-row pf-photobar"><b>${pt('Profil fotoğrafı','Profile photo')}</b>
       <input hidden type="file" id="pfFile" accept="image/png,image/jpeg,image/webp">
       <button class="pf-link" type="button" id="pfUpload">${pt('Fotoğraf yükle','Upload photo')}</button>
       <button class="pf-link" type="button" id="pfRemove" ${p.photo?'':'hidden'}>${pt('Kaldır','Remove')}</button></div>
      <div class="pf-symbols">${V5_AVATARS.map((a,i)=>`<button type="button" data-avatar="${a}" aria-label="${i===0?pt('Baş harfler','Initials'):a}" aria-pressed="${!p.photo&&p.avatar===a}">${i===0?tfIcon('user'):a}</button>`).join('')}</div>
      <div class="pf-row"><b>${pt('Çerçeve','Frame')}</b><small>${pt('Sonraki seviyeye ','Next level in ')}${100-p.xp%100} XP</small></div>
      <div class="pf-frames">${[['plain',pt('Sade','Plain'),0],['spark',pt('Kıvılcım','Spark'),100],['nova','Nova',500]].map(([key,title,threshold])=>
        `<button type="button" data-frame="${key}" aria-pressed="${p.frame===key}" ${p.xp<threshold?'disabled':''}><i data-ring="${key}"></i>${title}${p.xp<threshold?`<small>${threshold} XP</small>`:''}</button>`).join('')}</div>
      <details class="pf-how"><summary>${pt('Nasıl XP kazanırım?','How do I earn XP?')}</summary>
        <small>${pt('En az 2 saniyelik bir pratik turunda 25 doğru karakter yaz. Doğruluk ve günlük hedefler ek XP kazandırır. Aynı gün aynı metin bir kez puan verir.','Type 25 correct characters in a practice round lasting at least two seconds. Earn more XP for accuracy and daily goals. Each text earns XP once per day.')}</small>
      </details>
      ${signed?`<div class="pf-options">
        ${toggle('pfListed',p.listed,pt('Herkese açık profil','Public profile'),pt('Adın, soyadın, fotoğrafın, kullanıcı adın, seviyen ve takipçi sayın görünür. Geçmişin gizli kalır.','Your name, photo, username, level and follower counts are visible. History stays private.'))}
        ${toggle('pfRanked',p.ranking,pt('Dünya sıralamasına katıl','Join world rankings'),pt('Herkese açık profil gerekir. Standart 60 saniyelik testlerdeki en iyi puanın paylaşılır.','Requires a public profile. Shares your best standard 60-second result.'))}
        <small>${pt('Kaydettiğinde profil ve yeni sonuç özetleri hesapla eşitlenir. Yazdığın metin ve kişisel hikâyelerin cihazında kalır.','Saving syncs your profile and new result summaries. Typed text and personal stories stay on this device.')}</small>
      </div>`:''}
      <div class="pf-save"><span role="status" id="pfMsg"></span><button class="tf-btn action" id="v5ProfileSave">${pt('Profili kaydet','Save profile')}</button></div>
    </form>
    ${signed?`<div class="pf-account">${p.listed?`<button id="pfShare" class="pf-link">${pt('Profil bağlantısını kopyala','Copy profile link')}</button>`:''}
      ${pfSignOut}${pt('Çıkış yap','Sign out')}</a>
      ${p.account?`<button id="pfDelete" class="pf-link">${pt('Profili sil','Delete profile')}</button>`:''}</div>`:''}`;
}
function pfEditor(root){
  const p={...tfCurrent()}, signed=tfCommunity.signed;
  root.innerHTML=pfControls(p);
  const msg=v5El('pfMsg'),form=v5El('pfForm'),check=v5El('pfCheck');
  const input=v5El('pfHandle'),listed=v5El('pfListed'),ranked=v5El('pfRanked');
  const file=v5El('pfFile'), save=v5El('v5ProfileSave');
  function preview(){
    const face=root.closest('.tf-person')?.querySelector('.pf-face');
    if(!face)return;
    p.given=v5El('v5Name').value.trim();p.family=v5El('pfFamily').value.trim();
    face.innerHTML=pfFace(p);
    face.dataset.ring=p.frame;
    face.nextElementSibling.querySelector('h3').textContent=pfName(p);
    v5El('pfRemove').hidden=!p.photo;
    for(const b of form.querySelectorAll('[data-avatar]'))b.setAttribute('aria-pressed',String(!p.photo&&b.dataset.avatar===p.avatar));
    for(const b of form.querySelectorAll('[data-frame]'))b.setAttribute('aria-pressed',String(b.dataset.frame===p.frame));
  }
  for(const b of form.querySelectorAll('[data-avatar]'))b.onclick=()=>{p.avatar=b.dataset.avatar;p.photo='';preview();};
  for(const b of form.querySelectorAll('[data-frame]'))b.onclick=()=>{p.frame=b.dataset.frame;preview();};
  v5El('v5Name').oninput=v5El('pfFamily').oninput=preview;
  v5El('pfUpload').onclick=()=>file.click();
  v5El('pfRemove').onclick=()=>{p.photo='';preview();};
  file.onchange=async()=>{
    if(!file.files[0])return;
    save.disabled=true;
    try{
      p.photo=await pfPhoto(file.files[0]);
      if(!pfActive(root))return;
      preview();pfNotice(msg,pt('Önizleme hazır','Preview ready'));
      root.closest('dialog').scrollTop=0;
    }catch{pfNotice(msg,pfError(Error('photo')),true);}
    finally{save.disabled=false;file.value='';}
  };
  if(signed){
    let timer;
    const privacy=()=>{ranked.disabled=!listed.checked;if(!listed.checked)ranked.checked=false;};
    privacy();listed.onchange=privacy;
    input.oninput=()=>{
      clearTimeout(timer);
      const name=tfHandle(input.value);
      if(!tfValidHandle(name))return pfNotice(check,pfError(Error('handle')),true);
      if(name===p.handle)return pfNotice(check,'@'+name+' · '+pt('Mevcut adın','Current username'));
      pfNotice(check,pt('Kontrol ediliyor…','Checking…'));
      timer=setTimeout(async()=>{
        try{
          const r=await tfRequest('available?handle='+encodeURIComponent(name));
          if(name===tfHandle(input.value))pfNotice(check,'@'+name+' · '+(r.available?pt('Kullanılabilir','Available'):pfError(Error('taken'))),!r.available);
        }catch(e){if(name===tfHandle(input.value))pfNotice(check,pfError(e),true);}
      },350);
    };
    input.onblur=()=>{input.value=tfHandle(input.value);};
    if(v5El('pfShare'))v5El('pfShare').onclick=()=>pfCopy(p.handle,v5El('pfShare'));
    if(v5El('pfDelete'))v5El('pfDelete').onclick=async()=>{
      if(!confirm(pt('TypeForge profilin, eşitlenen sonuçların ve tüm takiplerin silinecek. Cihazındaki kayıtlar kalacak. Devam edilsin mi?','Delete your TypeForge profile, synced results and connections? Device records will remain.')))return;
      try{
        await tfRequest('delete',{account:p.account,rev:p.rev});
        localStorage.removeItem(tfSyncKey(p));
        tfCommunity.profile=null;tfCommunity.rows=[];tfProfileNav();
        if(pfActive(root))v5Profile();
      }catch(e){pfNotice(msg,pfError(e),true);}
    };
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    preview();
    if(signed&&p.listed&&!listed.checked&&!confirm(pt('Gizli profile geçersen tüm takip bağlantıların kaldırılır. Devam edilsin mi?','Going private removes all follow connections. Continue?')))return;
    save.disabled=true;
    try{
      if(signed){
        if(p.account!==tfCommunity.profile?.account)throw Error('refresh');
        const handle=tfHandle(input.value);
        if(!tfValidHandle(handle)){input.focus();throw Error('handle');}
        const data=await tfRequest('save',{...p,account:p.account||null,handle,listed:listed.checked,ranking:ranked.checked});
        tfCommunity.profile=data.profile;
      }else{
        if(tfCommunity.signed)throw Error('refresh');
        const before=v5Snapshot();
        Object.assign(v5State,{name:p.given,family:p.family,photo:p.photo,frame:p.frame,avatar:p.avatar});
        if(!v5Save()){v5State=before;throw Error('storage');}
      }
      v5ApplyLook();v5RefreshHome();
      if(pfActive(root)){
        if(signed){v5Profile();pfNotice(v5El('pfMsg'),pt('Kaydedildi','Saved'));}
        else {v5Close();v5Toast(pt('Profilin bu cihaza kaydedildi.','Profile saved on this device.'));}
      }
    }catch(e){
      pfNotice(msg,pfError(e),true);
      if(e.message==='taken'){input.focus();pfNotice(check,pfError(e),true);}
    }finally{save.disabled=false;}
  };
}
const pfCaption=kind=>({
  test:pt('Hız testi','Speed test'),training:pt('Tuş antrenmanı','Key training'),story:pt('Hikâye','Story')
})[kind];
const pfWhen=date=>new Date(date).toLocaleString(pt('tr-TR','en-GB'),{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
function pfGroup(options,active,key){
  return `<div class="pf-filter">${options.map(([id,name])=>`<button data-${key}="${id}" aria-pressed="${id===active}">${name}</button>`).join('')}</div>`;
}
function pfEmpty(icon,title,desc=''){
  return `<div class="pf-empty">${tfIcon(icon)}<b>${title}</b>${desc?`<small>${desc}</small>`:''}</div>`;
}
function pfHistory(root,filter='all',count=12){
  const me=tfCommunity.profile,all=tfTimeline();
  const rows=all.filter(r=>filter==='all'||r.kind===filter);
  const sync=me?`<details class="pf-how pf-sync"><summary>${tfCommunity.historyError?pt('Eşitleme bekliyor','Sync pending'):pt('Hesapla eşitleme','Account sync')} · ${tfCommunity.rows.length} / 300</summary>
      <small>${pt('Bu liste cihaz ve hesap sonuçlarını birleştirir. Hesabında son 300 özet kalır. Eski cihaz sonuçlarını yalnızca sana aitse ekle.','This combines device and account results. The latest 300 summaries stay in your account. Only import device results if they are yours.')}</small>
      <button class="pf-link" id="pfRefresh">${pt('Şimdi eşitle','Sync now')}</button>
      <button class="pf-link" id="pfImport">${pt('Bu cihazdaki sonuçları ekle','Import results from this device')}</button><span role="status"></span></details>`:'';
  const labels=[['all',pt('Tümü','All')],['test',pfCaption('test')],['story',pfCaption('story')],['training',pfCaption('training')]];
  root.innerHTML=`${pfGroup(labels,filter,'kind')}${sync}
    <div class="pf-list">${rows.slice(0,count).map((r,i)=>{
      const s=pfScore(r),unit=pt(' sn',' s');
      const legacy=r.kind==='test'?r.v!==PACE_VERSION:r.metricsVersion!==PRACTICE_VERSION;
      return `<button class="pf-item" data-result="${i}"><i>${tfIcon(({training:'keyboard',test:'clock',story:'book'})[r.kind])}</i>
       <span><b>${pfCaption(r.kind)} · ${r.kind==='test'?paceSeconds(r):Math.round(r.elapsed)}${unit}</b>
       <small>${pfWhen(r.date)}${legacy?pt(' · Eski puanlama',' · Legacy score'):''} · ${r.lang==='en'?'EN':'TR'}${r.local?'':pt(' · Hesap',' · Account')}</small></span>
       <span class="pf-score">${paceNumber(s.wpm)} WPM<small>${pacePercent(s.acc)}</small></span></button>`;
    }).join('')||pfEmpty('history',pt('Henüz sonuç yok','No results yet'),pt('Tamamladığın turları burada görebilirsin.','Completed rounds appear here.'))}</div>
    ${rows.length>count?`<button id="pfMore" class="tf-btn">${pt('Daha fazla','Show more')}</button>`:''}`;
  for(const b of root.querySelectorAll('[data-kind]'))b.onclick=()=>pfHistory(root,b.dataset.kind);
  if(v5El('pfMore'))v5El('pfMore').onclick=()=>pfHistory(root,filter,count+12);
  for(const b of root.querySelectorAll('[data-result]'))b.onclick=()=>{
    const r=rows[+b.dataset.result];
    if(r.kind==='test')return paceResult(r.local||r,null);
    if(r.local){v5Close();openHistoryDetail(r.local);return;}
    root.innerHTML=`<button class="pf-link" id="pfReturn">${pt('Geçmişe dön','Back to history')}</button>
     <h3>${pfCaption(r.kind)}</h3><small>${pfWhen(r.date)}</small>
     <div class="pf-stats"><div>${pt('Hız','Speed')}<strong>${paceNumber(r.wpm)} WPM</strong></div>
     <div>${pt('Doğruluk','Accuracy')}<strong>${pacePercent(r.acc)}</strong></div>
     <div>${pt('Süre','Duration')}<strong>${paceNumber(r.elapsed)} ${pt('sn','s')}</strong></div></div>`;
    v5El('pfReturn').onclick=()=>pfHistory(root,filter,count);
  };
  if(me){
    for(const id of ['pfImport','pfRefresh'])v5El(id).onclick=async e=>{
      const note=root.querySelector('[role=status]'),button=e.currentTarget;
      button.disabled=true;
      try{
        if(id==='pfImport'){
          if(!confirm(pt('Kayıtlı sonuç özetlerini bu hesaba eklemek istiyor musun?','Add device result summaries to this account?')))return;
          const items=tfDeviceRows().filter(r=>r.v!==1&&r.date>0&&r.date<=Date.now()+300000&&
            (r.kind==='test'||(/^p-[a-z0-9_-]{1,72}$/i.test(r.id)&&r.wpm<=3000&&r.elapsed<=86400)));
          tfQueue(me,items.slice(0,300).map(({local,...r})=>r));
        }
        await tfFlush();
        if(pfActive(root)&&note.isConnected){pfHistory(root,filter,count);v5Toast(pt('Geçmiş eşitlendi.','History synced.'));}
      }catch(e){pfNotice(note,pfError(e),true);}
      finally{button.disabled=false;}
    };
  }
}
function pfPeople(rows,rank=false){
  return rows.map((p,i)=>`<button class="pf-item" data-visit="${pfText(p.handle)}">
    ${rank?`<b class="pf-rank">${i+1}</b>`:''}<div class="pf-mini" data-ring="${p.frame}">${pfFace(p)}</div>
    <span><b dir="auto">${pfText(pfName(p))}</b><small>@${pfText(p.handle)}</small></span>
    ${rank?`<span class="pf-score">${paceNumber(netTypingRate(p.total,p.total-p.correct,60))} WPM<small>${pacePercent(p.correct*100/p.total)}</small></span>`:`<small>${pfXP(p.xp)}</small>`}</button>`).join('');
}
function pfCopy(handle,b){
  const url=tfSite+'#@'+handle;
  navigator.clipboard?.writeText(url).then(()=>{b.textContent=pt('Kopyalandı','Copied');},()=>prompt(pt('Profil bağlantısı','Profile link'),url))
    ??prompt(pt('Profil bağlantısı','Profile link'),url);
}
async function pfVisit(root,handle,back){
  const view=document.createElement('div');
  root.replaceChildren(view);
  view.innerHTML=`<button class="pf-link" id="pfReturn">${pt('Geri dön','Back')}</button><div class="pf-visitor" role="status">${pt('Profil açılıyor…','Opening profile…')}</div>`;
  v5El('pfReturn').onclick=back;
  const target=view.querySelector('.pf-visitor');
  try{
    const {profile:p}=await tfRequest('profile?handle='+encodeURIComponent(handle));
    if(!pfActive(view))return;
    const me=tfCommunity.profile;
    target.innerHTML=`${pfHero(p,true)}
     <div class="pf-social-counts">
       <b>${p.followers} ${pt('takipçi','followers')}</b><b>${p.following} ${pt('takip','following')}</b>
       ${p.follows&&p.followed?`<b>${pt('Arkadaş','Friends')}</b>`:p.followed?`<b>${pt('Seni takip ediyor','Follows you')}</b>`:''}
     </div>
     <div class="pf-public-actions">
      ${p.self?'':`<button id="pfFollow" class="tf-btn action">${p.follows?pt('Takibi bırak','Unfollow'):pt('Takip et','Follow')}</button>`}
      <button class="tf-btn" id="pfCopy">${pt('Bağlantıyı kopyala','Copy link')}</button>
     </div><div id="pfVisitMsg" role="status"></div>`;
    v5El('pfCopy').onclick=e=>pfCopy(p.handle,e.currentTarget);
    if(!p.self)v5El('pfFollow').onclick=async e=>{
      if(!me?.listed){
        if(!tfCommunity.signed){v5El('pfVisitMsg').innerHTML=pfPrompt();return;}
        v5El('pfVisitMsg').textContent=pfError(Error('private'));
        return;
      }
      const b=e.currentTarget;b.disabled=true;
      try{
        const r=await tfRequest('follow',{account:me.account,handle:p.handle,follow:!p.follows});
        tfCommunity.profile=r.profile;
        if(pfActive(view))pfVisit(root,p.handle,back);
      }catch(err){if(pfActive(view))pfNotice(v5El('pfVisitMsg'),pfError(err),true);}
      finally{b.disabled=false;}
    };
  }catch(e){target.textContent=pfError(e);}
}
function pfFriends(root,mode='friends',search=''){
  if(!tfGateway){root.innerHTML=pfPrompt();return;}
  const p=tfCommunity.profile;
  const options=[['friends',pt('Arkadaşlar','Friends')],['followers',pt('Takipçi','Followers')+' '+(p?.followers||0)],
    ['following',pt('Takip','Following')+' '+(p?.following||0)]];
  root.innerHTML=`<label class="pf-search">${tfIcon('friends')}<input type="search" id="pfSearch" maxlength="31" autocomplete="off" autocapitalize="off" value="${pfText(search)}" placeholder="${pt('Kullanıcı adıyla ara','Search by username')}" aria-label="${pt('Kullanıcı adıyla ara','Search by username')}"></label>
    ${p?.listed?pfGroup(options,mode,'list'):''}
    <div class="pf-list" role="status"></div>`;
  const box=root.querySelector('.pf-list'),field=v5El('pfSearch');
  const buttons=root.querySelectorAll('[data-list]');
  let request=0,timer;
  async function load(after=''){
    const id=++request,term=tfHandle(field.value);
    for(const b of buttons)b.setAttribute('aria-pressed',String(!term&&mode===b.dataset.list));
    if(!term&&!p?.listed){
      box.innerHTML=pfPrompt() + (tfCommunity.signed?`<small>${pfError(Error('private'))}</small>`:'');
      return;
    }
    if(!after)box.textContent=pt('Yükleniyor…','Loading…');
    try{
      const data=await tfRequest(term?'search?handle='+encodeURIComponent(term):'connections?list='+mode+'&after='+encodeURIComponent(after));
      if(id!==request||!pfActive(box))return;
      if(!after)box.innerHTML='';
      const {rows,more}=data;
      box.insertAdjacentHTML('beforeend',pfPeople(rows)||pfEmpty('friends',pt('Sonuç yok','No results'),
        term?pt('Kullanıcı adını kontrol et. Yalnızca açık profiller görünür.','Check the username. Only public profiles appear.'):
        pt('Karşılıklı takip ettiğin kişiler arkadaş listende görünür.','People you follow who follow you back appear as friends.')));
      if(more){
        const b=document.createElement('button');b.className='tf-btn';b.textContent=pt('Daha fazla','More');
        b.onclick=()=>{b.remove();load(rows.at(-1).handle);};box.append(b);
      }
      for(const b of box.querySelectorAll('[data-visit]'))b.onclick=()=>pfVisit(root,b.dataset.visit,()=>pfFriends(root,mode,field.value));
    }catch(e){if(id===request)box.textContent=pfError(e);}
  }
  field.oninput=()=>{request++;clearTimeout(timer);timer=setTimeout(()=>load(),270);};
  for(const b of buttons)b.onclick=()=>{mode=b.dataset.list;field.value='';load();};
  load();
}
async function pfBoard(root,lang=LANG,scope='all'){
  if(!tfGateway){root.innerHTML=pfPrompt();return;}
  root.innerHTML=`${rankingNote()}<div class="pf-board-head"><div><b>${pt('Dünya sıralaması','World ranking')}</b><small>${pt('Standart · 60 sn · İlk 50','Standard · 60 s · Top 50')}</small></div>
    ${pfGroup([['tr','TR'],['en','EN']],lang,'boardlang')}</div>
    ${tfCommunity.profile?.listed?pfGroup([['all',pt('Herkes','Everyone')],['friends',pt('Arkadaşlarım','My friends')]],scope,'scope'):''}
    <small>${pt('Katılanların son 300 kaydındaki en iyi net WPM. Eşitlikte doğruluk belirleyici. Sonuçlar cihazda ölçülür ve doğrulanmaz.','Best net WPM in the last 300 synced rounds per participant. Accuracy breaks ties. Results are measured on device and unverified.')}</small>
    <div class="pf-list" role="status">${pt('Yükleniyor…','Loading…')}</div>`;
  for(const b of root.querySelectorAll('[data-boardlang]'))b.onclick=()=>pfBoard(root,b.dataset.boardlang,scope);
  for(const b of root.querySelectorAll('[data-scope]'))b.onclick=()=>pfBoard(root,lang,b.dataset.scope);
  const list=root.querySelector('.pf-list');
  try{
    const {rows}=await tfRequest('board?lang='+lang+'&scope='+scope);
    if(!pfActive(list))return;
    list.innerHTML=pfPeople(rows,true)||pfEmpty('cup',pt('Henüz puan yok','No scores yet'),
      pt('Profilinden sıralamayı açıp 60 saniyelik standart bir test tamamla.','Opt in from your profile and finish a standard 60-second test.'));
    for(const b of list.querySelectorAll('[data-visit]'))b.onclick=()=>pfVisit(root,b.dataset.visit,()=>pfBoard(root,lang,scope));
  }catch(e){list.textContent=pfError(e);}
}
function v5Profile(initial='edit'){
  if(!tfCommunity.ready){
    v5Open(pt('Profilim','My profile'),'<div id="pfLoading">'+pt('Profil açılıyor…','Opening profile…')+'</div>');
    const node=v5El('pfLoading');
    tfFirstLoad.then(()=>{if(pfActive(node))v5Profile(initial);});
    return;
  }
  const choices=[['edit','user',pt('Profil','Profile')],['history','history',pt('Geçmiş','History')],
    ['people','friends',pt('Arkadaşlar','Friends')],['board','cup',pt('Sıralama','Ranking')]];
  v5Open(pt('Profilim','My profile'),`<div class="tf-person">
    ${pfHero(tfCurrent())}
    <div class="pf-tabs" role="tablist" aria-label="${pt('Profil bölümleri','Profile sections')}">
      ${choices.map(([id,icon,label])=>`<button id="pf-tab-${id}" data-pftab="${id}" role="tab" aria-controls="pf-panel-${id}">${tfIcon(icon)}${label}</button>`).join('')}
    </div>
    ${choices.map(([id])=>`<section id="pf-panel-${id}" role="tabpanel" aria-labelledby="pf-tab-${id}" hidden></section>`).join('')}
  </div>`);
  const dialog=v5El('v5Dialog'),tabs=[...dialog.querySelectorAll('[data-pftab]')];
  function activate(id){
    dialog.scrollTop=0;
    for(const b of tabs){
      const selected=b.dataset.pftab===id;
      b.setAttribute('aria-selected',String(selected));
      b.tabIndex=selected?0:-1;
      const panel=v5El(b.getAttribute('aria-controls'));
      panel.hidden=!selected;
      if(!selected&&b.dataset.pftab!=='edit')panel.replaceChildren();
    }
    const root=v5El('pf-panel-'+id);
    if(id==='edit'){if(!root.firstChild)pfEditor(root);}
    else if(id==='history')pfHistory(root);
    else if(id==='people')pfFriends(root);
    else pfBoard(root);
  }
  tabs.forEach((b,i)=>{
    b.onclick=()=>activate(b.dataset.pftab);
    b.onkeydown=e=>{
      const next={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:3}[e.key];
      if(!Number.isInteger(next))return;
      e.preventDefault();
      const tab=tabs[(next+tabs.length)%tabs.length];tab.focus();tab.click();
    };
  });
  dialog.querySelector('.tf-person').onclick=async e=>{
    if(!e.target.closest('[data-retry]'))return;
    await tfLoadAccount();
    if(pfActive(tabs[0]))v5Profile();
  };
  activate(initial);
}
async function tfOpenPerson(){
  if(!tfGateway||!v5El('welcome')||v5El('welcome').hidden||v5El('v5Dialog').open)return;
  const profile=new URLSearchParams(location.search).get('tf')==='profile', hash=location.hash;
  if(!profile&&!hash.startsWith('#@'))return;
  if(getComputedStyle(v5El('langGate')).display!=='none')UI_LANG=navigator.language.startsWith('tr')?'tr':'en';
  if(profile){
    history.replaceState(history.state,'',location.pathname);
    return v5Profile();
  }
  const name=tfHandle(hash.slice(2));
  if(!tfValidHandle(name))return;
  v5Open(pt('Oyuncu profili','Player profile'),'<div class="tf-person" id="pfPublic"></div>');
  const root=v5El('pfPublic');
  const leave=()=>{
    if(location.hash===hash)history.replaceState(history.state,'',location.pathname+location.search);
  };
  v5El('v5Dialog').addEventListener('close',leave,{once:true});
  await tfFirstLoad;
  if(pfActive(root))pfVisit(root,name,()=>{leave();v5Close();});
}
window.addEventListener('hashchange',tfOpenPerson);
tfOpenPerson();
