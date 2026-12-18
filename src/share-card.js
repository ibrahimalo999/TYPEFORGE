// Draw the same composition for preview and export, entirely offline.
const cardLooks = [
  {tr:'Kutup',en:'Polar',accent:'#65ffe1',glow:'#4873ff',base:'#081323'},
  {tr:'Füzyon',en:'Fusion',accent:'#ffadde',glow:'#9441ff',base:'#180b27'},
  {tr:'Alev',en:'Flare',accent:'#ffdb76',glow:'#ff5226',base:'#200e13'}
];

function v5DrawCard(canvas, result, cardName = '', look = cardLooks[0]) {
  const c=canvas.getContext('2d'), {accent,glow,base}=look;
  const r=result.pace, score=r && paceScore(r);
  const speed=r?paceNumber(score.net):paceNumber(result.wpm);
  const accuracy=pacePercent(r?score.accuracy:result.acc);
  const raw=r?score.gross:result.rawWpm;
  const samples=r?r.splits:result.wpmSamples;
  const white='#f9fcff',muted='#c4ccdc';
  c.save();
  const label=(value,x,y,size,color=white,weight=600,width=1080,align='left')=>{
    c.fillStyle=color;
    c.font=`${weight} ${size}px Inter, sans-serif`;
    c.textAlign=align;
    c.fillText(String(value),x,y,width);
  };
  c.fillStyle=base;
  c.fillRect(0,0,1200,750);
  // Layer a fine wire ribbon over a soft halo, behind the type.
  const halo=c.createRadialGradient(962,104,0,962,104,586);
  halo.addColorStop(0,glow+'9c');halo.addColorStop(1,glow+'00');
  c.fillStyle=halo;c.fillRect(0,0,1200,750);
  const silk=c.createLinearGradient(325,0,1240,0);
  silk.addColorStop(0,glow+'00');silk.addColorStop(.46,glow);
  silk.addColorStop(.74,accent);silk.addColorStop(1,white);
  c.save();
  c.strokeStyle=silk;
  for(let i=0;i<54;i++){
    const t=i/53;
    c.lineWidth=i%9===0?2.5:1.15;
    c.globalAlpha=.3+.62*t;
    c.beginPath();
    c.moveTo(295,-40+194*t);
    c.bezierCurveTo(630,375-384*t,827,-168+510*t,1240,149-255*t);
    c.stroke();
  }
  c.restore();
  c.save();c.translate(58,48);c.scale(1.95,1.95);c.fillStyle=accent;
  c.fill(new Path2D(tfIcons.brand));c.restore();
  label('TypeForge',118,85,36,white,740);
  const heading=r?pt('HIZ TESTİ','SPEED TEST'):pt('YAZMA ÇALIŞMASI','TYPING PRACTICE');
  label(heading,60,154,21,accent,730);
  label('NET WPM',60,231,34,white,730);
  label(pt('DOĞRULUK ORANI','ACCURACY'),630,231,34,white,730);
  // Fit both columns together so one score never shrinks relative to the other.
  c.letterSpacing='-5px';
  c.font='760 158px Inter, sans-serif';
  const widest=Math.max(c.measureText(speed).width,c.measureText(accuracy).width);
  const size=Math.floor(158*Math.min(1,510/widest));
  label(speed,53,388,size,white,760);
  label(accuracy,623,388,size,accent,760);
  c.letterSpacing='0px';
  if(Array.isArray(samples)&&samples.length>1&&samples.every(Number.isFinite)){
    const high=Math.max(...samples)+2, low=Math.max(0,Math.min(...samples)-2);
    const plot=new Path2D();
    let lastY;
    samples.forEach((v,i)=>{
      const x=60+1080*i/(samples.length-1);
      lastY=538-88*(v-low)/(high-low);
      if(i)plot.lineTo(x,lastY);else plot.moveTo(x,lastY);
    });
    const under=new Path2D(plot);
    under.lineTo(1140,558);under.lineTo(60,558);under.closePath();
    const fill=c.createLinearGradient(0,447,0,558);
    fill.addColorStop(0,accent+'54');fill.addColorStop(1,accent+'00');
    c.fillStyle=fill;c.fill(under);
    c.save();c.strokeStyle=accent;c.lineJoin='round';c.lineWidth=4;
    c.shadowColor=glow;c.shadowBlur=18;c.stroke(plot);
    c.beginPath();c.arc(1140,lastY,8,0,Math.PI*2);c.fillStyle=accent;c.fill();
    c.restore();
  }
  const duration=r?paceSeconds(r):result.elapsed;
  const status=result.completed==null?pt('Geçmiş tur','Past session'):
    result.completed?pt('Tamamlandı','Completed'):pt('Erken bitirildi','Ended early');
  const mode=r?paceLabel(r,false):status;
  const hasRaw=Number.isFinite(raw);
  label(hasRaw?pt('Ham WPM','Raw WPM')+'  '+paceNumber(raw):mode,60,608,29,white,630,442);
  if(Number.isFinite(duration))
    label(paceNumber(duration)+pt(' sn',' sec'),600,608,28,white,630,210,'center');
  if(r){
    const errors=r.v===1?pt('hatalı kelime','incorrect words'):pt('hatalı karakter','incorrect characters');
    label(r.bad+' '+errors,1140,608,28,white,630,390,'right');
  }else{
    label(result.correctChars??'—',856,608,28,white,630,110,'right');
    label(pt('doğru karakter','correct characters'),868,608,26,white,630,272);
  }
  c.fillStyle='#ffffff36';c.fillRect(60,644,1080,1);
  const stamp=new Date((r||result).date??Date.now()).toLocaleDateString(pt('tr-TR','en-GB'));
  label(stamp,60,703,23,muted);
  if(hasRaw)label(mode,242,703,23,muted,600,355);
  if(cardName)label(cardName,1140,703,27,accent,680,515,'right');
  else {
    c.fillStyle=accent;
    c.translate(1056,681);c.transform(1,0,-.46,1,0,0);
    for(let i=0;i<5;i++){c.globalAlpha=.22+i*.195;c.fillRect(i*18,0,11,23);}
  }
  c.restore();
  if(v5State.frame!=='plain'){
    c.strokeStyle=v5State.frame==='nova'?'#ac8dff':'#ffcf7f';
    c.lineWidth=6;c.strokeRect(12,12,1176,726);
  }
}

function v5ShareCard(result = v5LastResult) {
  if (!result) return;
  result = JSON.parse(JSON.stringify(result));
  v5Open(
    'Sonuç kartın',
    `
    <p>Yazma çalışmanı paylaş. Görsel cihazında hazırlanır.</p>
    <div class="tf-print"><canvas id="v5CardCanvas" width="1200" height="750" aria-label="Sonuç kartı önizlemesi"></canvas></div>
    <div class="tf-looks" role="group" aria-label="${pt('Kart rengi','Card color')}">
      ${cardLooks.map((l,i)=>`<button type="button" aria-pressed="${i===0}" style="--swatch:linear-gradient(125deg,${l.accent},${l.glow})">${pt(l.tr,l.en)}</button>`).join('')}
    </div>
    <div class="v5-card-options">
      <div class="tf-card-identity">
        <label><input id="v5CardName" type="checkbox" aria-controls="v5CardEditor"> ${tfCardName() ? pt('Profil adımı ekle','Include my profile name') : pt('Karta adımı ekle','Add my name to the card')}</label>
        <form id="v5CardEditor" hidden>
          <input type="text" id="v5CardAlias" autocomplete="off" spellcheck="false" maxlength="49" enterkeyhint="done"
            placeholder="${pt('Adın veya takma adın','Name or nickname')}" aria-label="${pt('Kartta görünecek ad','Name on the card')}" aria-describedby="v5CardHint">
          <small id="v5CardHint">${pt('Yalnızca bu kartta görünür. En fazla 49 karakter.','Only shown on this card. Up to 49 characters.')}</small>
        </form>
      </div>
      <button class="v5-button primary" id="v5PNG">PNG olarak indir</button>
    </div>`
  );
  const canvas=v5El('v5CardCanvas'), toggle=v5El('v5CardName');
  const editor=v5El('v5CardEditor'), alias=v5El('v5CardAlias');
  // Keep the draft inside this dialog. The saved profile is never modified.
  alias.value=tfCardName();
  let look=cardLooks[0];
  const cardName=()=>toggle.checked ? alias.value.trim() : '';
  const draw=()=>v5DrawCard(canvas,result,cardName(),look);
  const buttons=v5El('v5DialogBody').querySelectorAll('.tf-looks button');
  buttons.forEach((button,i)=>button.onclick=()=>{
    look=cardLooks[i];
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    draw();
  });
  const fonts = v5CardFonts();
  draw();
  fonts.then(() => {
    if (canvas.isConnected) draw();
  });
  toggle.onchange=()=>{
    editor.hidden=!toggle.checked;
    alias.setCustomValidity('');
    if(toggle.checked && !alias.value.trim())alias.focus();
    draw();
  };
  alias.oninput=()=>{
    alias.setCustomValidity('');
    draw();
  };
  editor.onsubmit=e=>{
    e.preventDefault();
    alias.blur();
  };
  v5El('v5PNG').onclick = async () => {
    if(toggle.checked && !cardName()){
      alias.setCustomValidity(pt('Bir ad yaz veya kutunun işaretini kaldır.','Enter a name or uncheck the box.'));
      alias.reportValidity();
      return;
    }
    await fonts;
    draw();
    canvas.toBlob((blob) => {
      if (blob) v5Download(blob, 'TypeForge-sonuc.png');
      else v5Toast('Görsel oluşturulamadı. Yeniden dene.');
    }, 'image/png');
  };
}

function v5HistoryCard(entry) {
  v5El('hdShareCard').onclick = () => v5ShareCard({
    wpm: entry.wpm,
    rawWpm: entry.raw,
    acc: entry.acc,
    wpmSamples: entry.wpmSamples,
    elapsed: entry.elapsed,
    correctChars: entry.correctChars,
    completed: typeof entry.completed === 'boolean' ? entry.completed : null,
    date: entry.date,
  });
}

function v5CardFonts() {
  return Promise.all([
    document.fonts.load('700 146px Inter', '0123456789'),
    document.fonts.load('600 30px Inter', 'Türkçe doğruluk çalışma'),
    document.fonts.load('500 18px Inter', v5State.name || 'TypeForge'),
  ]);
}
