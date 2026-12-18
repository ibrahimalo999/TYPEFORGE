// Both typing surfaces use a real input for mobile keyboards. One zero-width
// anchor lets keyboards emit Backspace even after the last character was read.
function bindTypingInput(field,send,escape){
  const anchor='\u200b';
  const reset=()=>{
    field.value=anchor;
    field.setSelectionRange(1,1);
  };
  reset();
  const textInput=(key,clean)=>withTypingSource(navigator.maxTouchPoints?'touch':'unknown',clean,()=>send(key));
  field.onpaste=field.ondrop=e=>{e.preventDefault();breakTiming();};
  field.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){e.stopPropagation();e.preventDefault();escape();return;}
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key.length===1||e.key==='Backspace'){
      e.preventDefault();
      if(!e.repeat||e.key==='Backspace')withTypingSource(e.code?'keyboard':'unknown',!e.repeat,()=>send(e.key));
      else breakTiming();
    }
  };
  field.onbeforeinput=e=>{
    if(e.isComposing)return;
    if(e.inputType==='deleteContentBackward'&&e.cancelable){
      e.preventDefault();send('Backspace');reset();
    }else if(!['insertText','insertCompositionText','insertFromComposition','deleteContentBackward'].includes(e.inputType)){
      e.preventDefault();
    }
  };
  let composing=false;
  // Composition updates are drafts. Commit once, never emulate corrections for IME.
  let committed=null;
  field.addEventListener('compositionstart',()=>{composing=true;committed=null;breakTiming();});
  field.addEventListener('compositionend',e=>{
    if(!composing)return;
    const value=(e.data??field.value.replace(anchor,'')).normalize('NFC');
    composing=false;committed=value;reset();
    for(const ch of value)if(ch.length===1)textInput(ch,false);
    setTimeout(()=>{committed=null;},0);
  });
  field.oninput=e=>{
    if(composing||e.isComposing){breakTiming();return;}
    const data=field.value.replace(anchor,'').normalize('NFC');
    reset();
    if(committed!==null&&data===committed){committed=null;return;}
    if(e.inputType==='deleteContentBackward')send('Backspace');
    else if(data.length===1&&['insertText','insertCompositionText','insertFromComposition'].includes(e.inputType))
      textInput(data,e.inputType==='insertText');
    else breakTiming();
  };
}
(function mobilePractice(){
  const field=v5El('practiceInput');
  const stop=()=>{if(state.status==='running')finishTest();field.blur();};
  const active=()=>!v5El('appWorkspace').inert&&!v5El('appWorkspace').hidden&&state.status!=='finished'&&!v5El('v5Dialog').open;
  bindTypingInput(field,key=>{
    if(!active())return;
    if(key==='Backspace')handleBackspace();
    else if(key===' ')handleSpace();
    else handleChar(key);
  },stop);
  function align(){
    if(document.activeElement===field){
      const area=wordWrap.getBoundingClientRect();
      const viewport=window.visualViewport;
      const top=viewport?.offsetTop||0;
      const height=viewport?.height||innerHeight;
      if(area.top<top+55||area.bottom>top+height-65)
        v5El('appWorkspace').scrollBy(0,area.top+area.height/2-top-height/2);
    }
  }
  function start(){
    if(!active())return;
    field.lang=LANG;
    field.focus({preventScroll:true});
    requestAnimationFrame(align);
  }
  v5El('openKeyboard').onclick=start;
  const finish=v5El('stopPractice');
  finish.onclick=stop;
  // A touch can blur the input and move the button before the synthesized
  // mouse click. Finish on an actual tap, never at the start of a scroll.
  let tap;
  finish.addEventListener('touchstart',e=>{
    tap=e.touches.length===1?e.touches[0]:null;
  },{passive:true});
  finish.addEventListener('touchcancel',()=>{tap=null;});
  finish.addEventListener('touchend',e=>{
    const end=e.changedTouches[0],from=tap;
    tap=null;
    if(!from||e.touches.length||!end||from.identifier!==end.identifier||
       Math.hypot(end.clientX-from.clientX,end.clientY-from.clientY)>12)return;
    if(e.cancelable)e.preventDefault();
    stop();
  },{passive:false});
  wordWrap.addEventListener('click',()=>{
    if(matchMedia('(pointer:coarse)').matches || navigator.maxTouchPoints>0)start();
  });
  v5El('mkStart').addEventListener('click',()=>{
    if(matchMedia('(pointer:coarse)').matches&&!state.trainingBlocked)start();
  });
  window.visualViewport?.addEventListener('resize',align);
})();
let pendingWorker=null;
function showAppUpdate(){
  const b=v5El('updateApp');
  if(!b||!pendingWorker)return;
  const busy=paceRun||state.status==='running';
  b.hidden=!!busy;
  if(busy)return;
  b.textContent=pt('Yeni sürüm hazır · Şimdi yenile','Update ready · Reload now');
  b.onclick=()=>{
    if(paceRun||state.status==='running')return;
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      if(!paceRun&&state.status!=='running')location.reload();
    },{once:true});
    pendingWorker.postMessage('ACTIVATE_UPDATE');
  };
  const host=!v5El('pace').hidden?v5El('paceBody'):v5El('welcome').hidden?v5El('results'):v5El('goalLine').parentElement;
  host.append(b);
}
(function installTypeForge(){
  const manifest=document.querySelector('link[rel="manifest"]');
  if(!manifest||!location.protocol.startsWith('http'))return;
  const button=v5El('installApp');
  let prompt=null,ready=false;
  const installed=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
  button.hidden=!!installed();
  window.addEventListener('beforeinstallprompt',e=>{
    e.preventDefault();
    prompt=e;
    button.hidden=false;
  });
  window.addEventListener('appinstalled',()=>{button.hidden=true;prompt=null;});
  button.onclick=async()=>{
    if(prompt){
      const request=prompt;
      prompt=null;
      try{await request.prompt();await request.userChoice;return;}catch{}
    }
    v5Open(pt('TypeForge’u yükle','Install TypeForge'),`
      <p>${pt('Android’de Chrome menüsünden “Ana ekrana ekle” veya “Uygulamayı yükle” seçeneğini kullan.','On Android, open Chrome’s menu and choose Add to Home screen or Install app.')}</p>
      <p>${pt('iPhone ve iPad’de Safari’de Paylaş düğmesine dokun, sonra “Ana Ekrana Ekle”yi seç.','In Safari on iPhone or iPad, tap Share, then Add to Home Screen.')}</p>
      <p>${pt('Bilgisayarda Chrome veya Edge adres çubuğundaki yükleme simgesini kullanabilirsin.','On desktop, look for the install icon in the Chrome or Edge address bar.')}</p>
      <strong id="offlineState"></strong>`);
    showState();
  };
  function showState(){
    if(v5El('offlineState'))v5El('offlineState').textContent=ready?
      pt('Bu tarayıcıda çevrimdışı kullanıma hazır.','Ready offline in this browser.'):
      pt('Çevrimdışı kopya henüz hazır değil.','An offline copy is not ready yet.');
  }
  if('serviceWorker' in navigator && isSecureContext){
    navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
      .then(reg=>{
        const notify=()=>{
          if(!navigator.serviceWorker.controller||!reg.waiting)return;
          pendingWorker=reg.waiting;showAppUpdate();
        };
        notify();
        reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',notify));
        return navigator.serviceWorker.ready;
      }).then(()=>{ready=true;showState();})
      .catch(()=>{ready=false;showState();});
  }
})();
