(() => {
  'use strict';
  const advisor = window.CentxAdvisor;
  const voice = window.CentxVoice;
  if (!advisor) return;
  const $ = selector => document.querySelector(selector);
  const glyphs = {
    rail:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M6 7h12m-12 5h12m-6-5v5m-4 8 2-2m6 2-2-2m-5 3h6"/><circle cx="8.5" cy="15" r=".7"/><circle cx="15.5" cy="15" r=".7"/>',
    bus:'<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 6h16M4 12h16M7 19v2m10-2v2"/><circle cx="7.8" cy="15.6" r=".8"/><circle cx="16.2" cy="15.6" r=".8"/>',
    grid:'<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    plane:'<path d="m21 3-6 17-3-7-8-3Z"/><path d="m12 13 9-10"/>',
    ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/><path d="M15 7v2m0 3v1m0 3v1"/>',
    keyboard:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 9h.5m3.5 0h.5m3.5 0h.5m3.5 0h.5M6 12h.5m3.5 0h.5m3.5 0h.5m3.5 0h.5M8 15h8"/>',
    bookmark:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4Z"/>',
    play:'<path d="m6 3 14 9-14 9Z" fill="currentColor" stroke="none"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="1.5" fill="currentColor" stroke="none"/>',
    up:'<path d="m5 14 7-7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',left:'<path d="m15 5-7 7 7 7"/>',
    x:'<path d="m6 6 12 12m0-12L6 18"/>',send:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
    arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',external:'<path d="M5 19 19 5M8 5h11v11"/>',
    check:'<path d="m4 12 5 5L20 6"/>',wave:'<path d="M3 10v4m4-7v10m5-14v18m5-14v10m4-7v4"/>',
    on:'<path d="M4 9h4l5-4v14l-5-4H4Zm12 0a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12"/>',
    off:'<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 5 6m0-6-5 6"/>',
    info:'<circle cx="12" cy="12" r="9"/><path d="M12 10.5V16m0-9h.02"/>',
    swap:'<path d="M3 7h16l-4-4m6 14H5l4 4"/>'
  };
  const icon = id => '<i data-icon="'+id+'" aria-hidden="true"><svg viewBox="0 0 24 24">' + (glyphs[id]||'') + '</svg></i>';
  document.querySelectorAll('[data-icon]').forEach(node => {
    node.setAttribute('aria-hidden','true');
    node.innerHTML='<svg viewBox="0 0 24 24">'+(glyphs[node.dataset.icon]||'')+'</svg>';
  });
  const themes = {
    outing:{title:'休日のおでかけ',mark:'sun',poster:['名古屋から、','半日の小旅行。'],location:'愛知県 犬山市',detail:'犬山・栄・長久手から、行きたい場所を探す。',fallback:'../assets/castle.webp',label:'犬山城と木曽川',example:'行き先を選んで、午後の行程をつくる'},
    airport:{title:'旅行・空港',mark:'plane',poster:['セントレアへ、','どう行こう。'],location:'中部国際空港 セントレア',detail:'荷物や座席の希望に合わせて、電車とバスを比べる。',fallback:'../assets/airport.webp',label:'セントレアを離陸する旅客機',example:'空港への乗り方を選び、今日の予定も相談する'},
    commute:{title:'通勤・通学',mark:'ticket',poster:['通う日数で、','きっぷを選ぶ。'],location:'愛知県・岐阜県 犬山橋',detail:'名鉄一宮から名鉄名古屋へ。通う回数から買い方を比べる。',fallback:'../assets/commute.webp',label:'犬山橋を渡る名鉄電車。名鉄沿線のイメージ写真',example:'研修の日数を変えて、きっぷを比べる'}
  };
  const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const external = value => {
    try { const parsed=new URL(value); return parsed.protocol==='https:'?esc(parsed.href):''; } catch { return ''; }
  };
  const assets = value => typeof value==='string' && /^(\.\.\/assets\/|media\/)[A-Za-z0-9_-]+\.webp$/.test(value)?value:'';
  const heroFor = theme => 'media/hero-'+theme+'.webp';
  const validTheme = value => Object.hasOwn(themes,value);
  const makeId = () => Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
  const stashKey='centx-native-saved-v1';
  const token='centx-native-1';
  let saved=[];
  try { const value=JSON.parse(sessionStorage.getItem(stashKey)||'[]'); saved=Array.isArray(value)?value.filter(item=>item?.id && validTheme(item.origin) && validTheme(item.state?.scene) && typeof item.state.route==='string'):[]; } catch {}
  const entryTheme = new URLSearchParams(location.search).get('scene');
  let origin=validTheme(entryTheme)?entryTheme:'outing';
  let state=advisor.create(origin);
  let shell='ai';
  let savedId='';
  let overlay=null;
  let lastLayout='';
  let playing=false;
  let epoch=0;
  let sound=false;
  let soundPreference=null;
  let sampleIndex=0;
  let sampleScene=origin;
  let latest={speaker:'',text:''};
  let previousFocus=null;
  const focus = element => element?.focus({preventScroll:true});
  const replaceGiven = (name,detail) => document.dispatchEvent(new CustomEvent('studio:'+name,{detail}));
  const currentView=()=>advisor.view(state);
  function address() {
    const url=new URL(location.href);
    if(origin==='outing')url.searchParams.delete('scene');else url.searchParams.set('scene',origin);
    url.hash='';
    return url;
  }
  function remember(replace=false) {
    const details={token,origin,state,shell,savedId,overlay,latest};
    history[replace?'replaceState':'pushState'](details,'',address());
  }
  function restore(snapshot) {
    if(snapshot?.token!==token || !validTheme(snapshot.origin) || !validTheme(snapshot.state?.scene))return false;
    ({origin,state,shell,savedId,overlay,latest}=snapshot);
    if(overlay?.automatic)overlay=null;
    if(overlay?.kind==='preview' && /^trips[1-5]$/.test(overlay.id)){
      state=advisor.apply(state,{type:'choose',id:overlay.id});overlay=null;
    }
    return true;
  }
  function status(kind) {
    const labels={idle:'声で相談',listening:'聞いています',thinking:'考えています',speaking:'回答中',example:'相談例の発話'};
    $('#dock').dataset.state=kind;
    $('#voice-state').textContent=labels[kind] || labels.idle;
    $('#voice').setAttribute('aria-label',kind==='listening'?'聞き取りを止める':'声で相談する');
  }
  function caption(who,words,announce=true) {
    latest={speaker:who,text:words};
    $('#transcript').hidden=!words || shell!=='ai';
    $('#speaker').textContent={user:'あなた',assistant:'AI',notice:'ご案内'}[who]||'';
    $('#caption').textContent=words;
    $('#caption-expand').hidden=!words || words.length<37;
    if(announce && words)replaceGiven('utterance',{speaker:who,text:words,scene:state.scene,automatic:playing});
  }
  function setSound() {
    $('#sound').innerHTML=icon(sound?'on':'off');
    $('#sound').setAttribute('aria-pressed',String(sound));
    $('#sound').setAttribute('aria-label',sound?'読み上げをオフにする':'読み上げをオンにする');
  }
  const delay=ms=>new Promise(resolve=>window.setTimeout(resolve,ms));
  function cancelTasks() {
    epoch+=1;playing=false;
    voice?.stop();
    $('#playback').hidden=true;
    status('idle');
  }
  async function sayOutLoud(words,job,minimum) {
    if(!sound || !voice?.canSpeak()) { await delay(minimum);return; }
    let timeout;
    const spoken=new Promise(resolve=>{
      timeout=window.setTimeout(resolve,Math.min(18000,Math.max(minimum+1500,words.length*240)));
      voice.speak(words,{onEnd:resolve,onError:resolve});
    });
    await Promise.all([spoken,delay(minimum)]);
    clearTimeout(timeout);
    if(job===epoch)voice.stop();
  }
  async function playExampleLine(who,words,job,minimum) {
    if(!sound){await delay(minimum);return;}
    if(!voice?.playExample){await sayOutLoud(words,job,minimum);return;}
    const began=performance.now();
    let timer;
    const timeout=new Promise(resolve=>{
      timer=window.setTimeout(()=>resolve(false),Math.max(10000,Math.min(26000,words.length*300)));
    });
    let completed=false;
    try{completed=await Promise.race([voice.playExample(sampleScene,sampleIndex,who,{onStart:()=>{
        const actual=voice.exampleCaption?.(sampleScene,sampleIndex,who);
        if(actual && job===epoch && latest.text!==actual)caption(who,actual,false);
      }}),timeout]);}catch{}
    clearTimeout(timer);
    if(job!==epoch)return;
    if(!completed)voice.stop();
    const remaining=(completed?Math.min(minimum,850):minimum)-(performance.now()-began);
    if(remaining>0)await delay(remaining);
  }
  function themeRow(k) {
    const item=themes[k];return '<button class="topic" type="button" data-topic="'+k+'">'+icon(item.mark)+'<span>'+esc(item.title)+'</span>'+icon('right')+'</button>';
  }
  // Decode offscreen and display only the requested photo. A delayed request can
  // never overwrite a newer theme, even on a cold link or a rapid theme switch.
  const decodedPhotos=new Map();
  function decodePhoto(src) {
    if(!src)return Promise.resolve(null);
    if(!decodedPhotos.has(src)){
      const image=new Image();
      image.decoding='async';
      const ready=new Promise(resolve=>{
        image.onload=async()=>{
          try { if(image.decode)await image.decode(); } catch {}
          resolve(image.naturalWidth?image:null);
        };
        image.onerror=()=>{decodedPhotos.delete(src);resolve(null);};
      });
      decodedPhotos.set(src,ready);
      image.src=src;
    }
    return decodedPhotos.get(src);
  }
  function picture(src,alt) {
    return '<img data-photo="'+esc(src)+'" alt="'+esc(alt)+'">';
  }
  function showPhotos(container) {
    container.querySelectorAll('img[data-photo]:not([data-loading])').forEach(node=>{
      const src=node.dataset.photo;
      node.dataset.loading='true';
      decodePhoto(src).then(async image=>{
        if(!node.isConnected || node.dataset.photo!==src)return;
        if(!image){delete node.dataset.loading;return;}
        node.src=image.src;
        try { if(node.decode)await node.decode(); } catch {}
        if(node.isConnected && node.naturalWidth && node.dataset.photo===src)node.dataset.ready='true';
      });
    });
  }
  let requestedBackdrop='';
  function paintBackdrop() {
    $('#stage').dataset.scene=origin;
    if(requestedBackdrop===origin)return;
    const next=origin,theme=themes[next];
    requestedBackdrop=next;
    $('#side-nav').innerHTML=Object.entries(themes).map(([k,item])=>'<button type="button" data-theme="'+k+'" aria-pressed="'+(next===k)+'">'+icon(item.mark)+esc(item.title)+'</button>').join('');
    const finish=image=>{
      if(requestedBackdrop!==next)return;
      const backdrop=$('#scenery');
      if(image){
        image.id='scenery';image.alt='';image.hidden=false;image.dataset.theme=next;
        if(image!==backdrop)backdrop.replaceWith(image);
      }else {backdrop.hidden=true;backdrop.removeAttribute('src');}
      $('#poster-title').innerHTML=theme.poster.map(esc).join('<br>');
      $('#poster-place').innerHTML=icon('pin')+'<span>'+esc(theme.location)+'</span>';
      $('#poster-detail').textContent=theme.detail;
      $('#editorial').hidden=false;
    };
    decodePhoto(heroFor(next)).then(finish);
  }
  function home(view) {
    const meta=themes[origin];
    const coverTitle=esc(view.title).split('、').map((part,i,arr)=>'<span>'+part+(i<arr.length-1?'、':'')+'</span>').join('');
    return '<div class="reveal"><div class="cover">'+picture(heroFor(origin),meta.label)+'<div class="cover-copy"><small>'+icon('rail')+'名鉄沿線のおでかけ相談</small><strong>'+coverTitle+'</strong></div></div>'+
      '<button class="showcase" id="demo-play" data-act="demo" type="button"><i class="play">'+icon('play')+'</i><span><strong>'+(soundPreference===false?'字幕で相談例を再生':'音声付きで相談例を再生')+'</strong><small>'+esc(meta.example)+'</small></span>'+icon('right')+'</button>'+
      '<div class="film-shortcut"><a href="films/'+origin+'.mp4?v=20261201b" target="_blank" rel="noopener">'+icon('play')+'操作例を動画で見る</a></div><div class="welcome-head"><h2>どんなご相談ですか？</h2></div><div class="topic-list">'+Object.keys(themes).map(themeRow).join('')+'</div></div>';
  }
  function facts(view) {
    return view.facts?.length?'<div class="facts">'+view.facts.map(f=>'<span class="fact"><span>'+esc(f.label)+'</span><strong>'+esc(f.value)+'</strong></span>').join('')+'</div>':'';
  }
  const isSchoolBus = choice => choice.id==='busSchool' || choice.id==='childBus';
  function schoolBusGraphic() {
    return '<span class="school-bus-graphic" aria-hidden="true"><span class="bus-line"><b></b><b></b><b></b></span><span class="bus-emblem">'+icon('bus')+'</span></span>';
  }
  function carousel(view) {
    if(!view.choices?.length)return '';
    const byCount=view.choices.every(item=>/^trips[1-5]$/.test(item.id));
    if(byCount)return '<div class="choice-header"><h3>研修の往復回数</h3></div><div id="choices" class="count-choices">'+view.choices.map(item=>{
      const count=Number(item.id.slice(5));
      return '<button type="button" class="count-choice" data-choice="'+esc(item.id)+'"><strong>'+count+'<small>往復</small></strong><span>片道'+(count*2)+'回</span></button>';
    }).join('')+'</div>';
    const label={outing:'行き先の候補',airport:'乗り方の候補',commute:'通い方の候補'}[view.scene];
    return '<div class="choice-header"><h3>'+label+'</h3><div class="carousel-controls"><button type="button" data-shift="-1" aria-label="前の候補">'+icon('left')+'</button><button type="button" data-shift="1" aria-label="次の候補">'+icon('right')+'</button></div></div>'+
      '<div class="choice-strip" id="choices" aria-label="'+label+'">'+view.choices.map(item=>{
        const img=assets(item.image);
        const art=img?'<span class="choice-img">'+picture(img,item.alt)+icon('external')+'</span>':isSchoolBus(item)?schoolBusGraphic():'';
        return '<button type="button" class="choice" data-choice="'+esc(item.id)+'">'+art+
          '<span class="choice-body"><strong>'+esc(item.title)+'</strong>'+(item.subtitle?'<small>'+esc(item.subtitle)+'</small>':'')+'</span></button>';
      }).join('')+'</div>';
  }
  function productTitle(name) {
    const parts=String(name).match(/^(.*?)(（[^（）]+）|\s+片道QRきっぷ)$/);
    return parts?esc(parts[1])+'<span class="product-suffix">'+esc(parts[2])+'</span>':esc(name);
  }
  function ticketPart(view,{purchase=false}={}) {
    const t=view.ticket;
    if(!t || !external(t.url))return '';
    const lines=purchase && view.rows?.length?'<dl class="purchase-lines">'+view.rows.map(row=>'<div><dt>'+esc(row.label==='この予定なら'?'利用枚数':row.label)+'</dt><dd><strong>'+esc(row.value)+'</strong>'+(row.detail?'<small>'+esc(row.detail)+'</small>':'')+'</dd></div>').join('')+'</dl>':'';
    const hasSeatRow=view.rows?.some(row=>row.label==='指定席');
    const extra=lines?(t.condition || '').split('。').filter(phrase=>/中学生以下|までの移動費|除外日/.test(phrase) || (!hasSeatRow && /特別車/.test(phrase))).map(phrase=>phrase+'。').join(''):t.condition;
    const label=t.deferred?'CentXで乗車後の買い方を見る':purchase?'CentXで購入に進む':'CentX公式で商品を見る';
    return '<section class="ticket'+(purchase?' purchase-ticket':'')+'"><div class="ticket-kicker">'+icon('ticket')+(purchase?'CentX Webチケット':'この条件で使えるきっぷ')+'</div><div class="ticket-title">'+
      (purchase?'<h2>'+productTitle(t.name)+'</h2>':'<strong>'+esc(t.name)+'</strong>')+'<b>'+esc(t.price)+'</b></div>'+
      lines+(!lines && extra?'<p>'+esc(extra)+'</p>':'')+
      '<a data-product-link target="_blank" rel="noopener noreferrer" href="'+external(t.url)+'">'+label+icon('external')+'</a>'+
      (lines && extra?'<p class="additional-terms">'+esc(extra)+'</p>':'')+'</section>';
  }
  function purchaseResult(view) {
    return '<div class="view-body purchase-view">'+ticketPart(view,{purchase:true})+facts(view)+links(view)+
      '<button class="save-cta" data-act="save" type="button">'+icon('bookmark')+'この相談をトークに残す</button>'+responses(view)+'</div>';
  }
  function rows(view) {
    if(!view.rows?.length)return '';
    return '<dl class="itinerary" data-kind="'+esc(view.kind)+'">'+view.rows.map(row=>'<div class="leg"><dt>'+esc(row.label)+'</dt><dd>'+(assets(row.image)?picture(assets(row.image),''):'')+'<strong>'+esc(row.value)+'</strong>'+(row.detail?'<small>'+esc(row.detail)+'</small>':'')+'</dd></div>').join('')+'</dl>';
  }
  function fareChart(view) {
    const f=view.fare;
    const highest=Math.max(f.ordinary,f.bundle);
    return '<section class="fare-graphic" aria-label="普通運賃と10枚セットの比較"><div class="trip-stepper"><span>往復回数</span><div><button type="button" data-trips="'+(f.count-1)+'" '+(f.count<=1?'disabled':'')+' aria-label="1往復減らす">−</button><strong>'+f.count+'<small>往復</small></strong><button type="button" data-trips="'+(f.count+1)+'" '+(f.count>=5?'disabled':'')+' aria-label="1往復増やす">＋</button></div></div>'+
      '<p class="fare-verdict">'+(f.winner==='bundle'?'10枚セット':'普通運賃')+'の方が '+Math.abs(f.ordinary-f.bundle).toLocaleString('ja-JP')+'円 安くなります。</p>'+
      view.rows.map((r,i)=>'<div class="fare-bar '+((i?'bundle':'ordinary')===f.winner?'winner':'')+'"><div><b>'+esc(r.label)+'</b><strong>'+esc(r.value)+'</strong></div><span><i style="width:'+Math.round((i?f.bundle:f.ordinary)/highest*100)+'%"></i></span><small>'+esc(r.detail)+'</small></div>').join('')+
      '<div class="punch"><span>セット券の利用枚数</span><div aria-label="10枚のうち'+f.used+'枚を利用">'+Array.from({length:10},(_,i)=>'<i class="'+(i<f.used?'used':'')+'"></i>').join('')+'</div><small>'+f.used+'枚使用・'+f.remaining+'枚残り</small></div></section>';
  }
  function links(view) {
    if(!view.links?.length)return '';
    return '<div class="resource-links">'+view.links.filter(l=>external(l.url)).map(l=>'<a target="_blank" rel="noopener noreferrer" href="'+external(l.url)+'">'+esc(l.label)+' ↗</a>').join('')+'</div>';
  }
  function responses(view) {
    const actions=view.suggestions || [];
    if(!actions.length)return '';
    return '<div class="suggest-block"><p class="suggest-label">続けて相談</p><div class="suggestions">'+actions.map((txt,i)=>'<button type="button" data-suggestion="'+i+'">'+esc(txt)+'</button>').join('')+'</div></div>';
  }
  function result(view) {
    if(view.kind==='purchase' && view.ticket)return purchaseResult(view);
    const isPlan=view.stage==='plan';
    // Choosing a different stop order in the same town should change the itinerary,
    // not interrupt it with another landmark photograph.
    const isInuyama=view.kind==='itinerary' && view.facts?.some(f=>f.label==='行き先' && f.value==='犬山');
    const hero=isInuyama?{src:'../assets/castle-town.webp',alt:'犬山城下町の本町通り',label:'犬山城下町・本町通り'}:view.hero;
    const image=assets(hero?.src);
    const type={itinerary:'午後の行程',journey:'空港アクセス',comparison:'乗り方の比較',fare:'運賃比較',school:'通学の手続き',guidance:'乗車案内'}[view.kind] || themes[view.scene].title;
    const change=view.changed && view.stage==='plan'?'<p class="change">'+icon('check')+esc(view.changed)+'</p>':'';
    const backdrop=isPlan && image && !view.fare?'<figure class="plan-photo">'+picture(image,hero.alt)+(hero.label?'<figcaption>'+esc(hero.label)+'</figcaption>':'')+'</figure>':'';
    return '<div class="reveal"><div class="result-head"><div class="overline">'+icon(themes[view.scene].mark)+esc(type)+'</div><h2>'+esc(view.title)+'</h2>'+
      (view.subtitle?'<p>'+esc(view.subtitle)+'</p>':'')+change+'</div>'+facts(view)+(view.fare?'':ticketPart(view))+backdrop+carousel(view)+
      (view.fare?fareChart(view)+ticketPart(view):rows(view))+links(view)+
      (isPlan?'<button class="save-cta" data-act="save" type="button">'+icon('bookmark')+'この相談をトークに残す</button>':'')+responses(view)+'</div>';
  }
  function savedMarkup(item,type) {
    const v=advisor.view(item.state);
    const img=assets(v.hero?.src);
    const action='<button type="button" data-resume="'+esc(item.id)+'">この相談を続ける'+icon('arrow')+'</button>';
    const product=v.ticket && external(v.ticket.url)?'<a href="'+external(v.ticket.url)+'" target="_blank" rel="noopener noreferrer">'+esc(v.ticket.name)+'　'+esc(v.ticket.price)+icon('external')+'</a>':'';
    return '<article class="'+type+'">'+(type==='account-card' && img && v.kind!=='fare'?picture(img,v.hero.alt):'')+'<strong>'+esc(v.title)+'</strong><p>'+esc(v.summary || v.speech)+'</p>'+product+action+'</article>';
  }
  function paintAccount() {
    $('#account-stream').innerHTML=saved.length?saved.slice().reverse().map(s=>savedMarkup(s,'account-card')).join(''):
      '<article class="account-card">'+picture(heroFor(origin),themes[origin].label)+'<strong>どこへ出かけますか？</strong><p>行き先や乗り方をAIモードで一緒に考えましょう。</p><button type="button" data-act="open">おでかけを相談する'+icon('arrow')+'</button></article>';
  }
  function showPopup() {
    const wrap=$('#overlay');wrap.hidden=!overlay;
    $('#studio').inert=Boolean(overlay) || shell!=='ai';
    $('#account').inert=Boolean(overlay) || shell==='ai';
    if(!overlay){if(wrap.childElementCount)wrap.replaceChildren();return;}
    const close='<button class="round" type="button" data-act="close" aria-label="閉じる">'+icon('x')+'</button>';
    const selection=overlay.kind==='preview' && currentView().choices?.find(item=>item.id===overlay.id);
    if(selection){
      const image=assets(selection.image);
      const schoolBus=isSchoolBus(selection);
      const art=image?'<figure class="preview-photo">'+picture(image,selection.alt)+'</figure>':schoolBus?schoolBusGraphic():'';
      const title=schoolBus?'<span>らんらんバスで</span><span>'+(selection.id==='childBus'?'小学校へ':'高校へ')+'</span>':esc(selection.title);
      const subtitle=selection.id==='busSchool'?'高校生の運賃・定期券':selection.subtitle;
      wrap.innerHTML='<div role="dialog" aria-modal="true" aria-labelledby="popup-title" class="preview-box'+(image?'':' transit-preview')+'">'+art+'<button type="button" data-act="close" class="round preview-close" aria-label="候補に戻る">'+icon('left')+'</button><div class="preview-content"><span class="overline">'+(schoolBus?'東海市循環バス':'選択する候補')+'</span><h2 id="popup-title">'+title+'</h2><p>'+esc(subtitle)+'</p><button type="button" class="primary" data-act="confirm-choice" data-id="'+esc(selection.id)+'">この候補で相談する'+icon('arrow')+'</button></div></div>';
    }else{
      let title,body;
      if(overlay.kind==='scenes'){
        title='相談のテーマ';body=Object.entries(themes).map(([k,t])=>'<button class="topic" type="button" data-theme="'+k+'">'+icon(t.mark)+'<span>'+esc(t.title)+'</span>'+icon('right')+'</button>').join('')+'<button class="topic" type="button" data-act="about">'+icon('info')+'このデモについて'+icon('right')+'</button>';
      }else if(overlay.kind==='full-caption'){
        title=latest.speaker==='assistant'?'AIの回答':'相談の字幕';
        body='<p class="full-caption">'+esc(latest.text)+'</p>';
      }else if(overlay.kind==='about'){
        title='このデモについて';body='<p>名鉄沿線へのおでかけ、空港への移動、通勤・通学を題材にした提案用の体験です。用意した相談の例と商品情報をもとに、入力した希望に合わせて画面が変わります。</p><p>トークへの保存先はこのブラウザのタブです。運賃・商品は2026年11月26日時点の例です。動画でご案内する3商品は、12月1日にCentXの販売ページで確認しました。購入条件と運行情報は各公式ページでご確認ください。</p><p>音声入力や読み上げの対応状況は端末により異なります。音声入力を選ぶと、ブラウザの音声認識サービスが音声を処理することがあります。</p><p><a href="../credits.html" target="_blank" rel="noopener">写真のクレジット</a>　<a href="studio-credits.html" target="_blank" rel="noopener">写真・映像・音声のクレジット</a></p>';
      }else{
        title='保存した相談';body=saved.length?saved.slice().reverse().map(s=>savedMarkup(s,'saved-row')).join(''):'<p>行程やきっぷが表示されたら、「この相談をトークに残す」で保存できます。</p>';
      }
      wrap.innerHTML='<section class="popup" role="dialog" aria-modal="true" aria-labelledby="popup-title"><div class="popup-head"><h2 id="popup-title">'+title+'</h2>'+close+'</div>'+body+'</section>';
    }
  }
  const sectionMarkup=new WeakMap();
  function renderSections(workspace,markup,keepLayout) {
    const template=document.createElement('template');
    template.innerHTML=markup;
    const next=template.content.firstElementChild;
    const oldBody=workspace.firstElementChild;
    if(!keepLayout || !oldBody){
      next.classList.remove('reveal');
      for(const part of next.children)sectionMarkup.set(part,part.outerHTML);
      workspace.replaceChildren(next);
      return;
    }
    const existing=new Map([...oldBody.children].map(part=>[part.classList[0],part]));
    let position=oldBody.firstElementChild;
    for(const candidate of [...next.children]){
      const key=candidate.classList[0],html=candidate.outerHTML,old=existing.get(key);
      existing.delete(key);
      const part=old && sectionMarkup.get(old)===html?old:candidate;
      if(part===candidate)sectionMarkup.set(part,html);
      if(part!==position)oldBody.insertBefore(part,position);
      if(old && old!==part){
        if(old===position)position=old.nextElementSibling;
        old.remove();
      }
      position=part.nextElementSibling;
    }
    for(const unused of existing.values())unused.remove();
  }
  function render({resetScroll=null}={}) {
    const v=currentView(),scroll=$('#scroll'),top=scroll.scrollTop;
    const scope=v.kind==='itinerary'?v.facts?.find(f=>f.label==='行き先')?.value || '':v.kind==='journey'?state.route.split('/')[1] || '':'';
    const layout=[v.scene,v.stage,v.kind || '',scope,shell].join('/');
    const keepLayout=layout===lastLayout;
    const animate=keepLayout && v.stage==='plan' && Boolean(Element.prototype.animate) && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const previousStops=animate?new Map([...$('#workspace').querySelectorAll('.itinerary .leg')].map(row=>[row.querySelector('dd strong').textContent,row.getBoundingClientRect().top])):null;
    const previousBars=animate?[...$('#workspace').querySelectorAll('.fare-bar>span>i')].map(bar=>bar.style.width):[];
    const activeStepper=document.activeElement?.closest('.trip-stepper button')?.getAttribute('aria-label');
    paintBackdrop();
    $('#studio').hidden=shell!=='ai';
    $('#account').hidden=shell==='ai';
    renderSections($('#workspace'),v.stage==='welcome'?home(v):result(v),keepLayout);
    lastLayout=layout;
    if(resetScroll===true || (!keepLayout && resetScroll!==false))scroll.scrollTop=0;
    else scroll.scrollTop=top;
    if(animate){
      $('#workspace').querySelectorAll('.itinerary .leg').forEach(row=>{
        const previous=previousStops.get(row.querySelector('dd strong').textContent);
        const shift=previous-row.getBoundingClientRect().top;
        if(Math.abs(shift)>3 && Math.abs(shift)<150)row.animate([{transform:'translateY('+shift+'px)'},{transform:'none'}],{duration:270,easing:'ease-out'});
      });
      $('#workspace').querySelectorAll('.fare-bar>span>i').forEach((bar,i)=>{
        if(previousBars[i] && previousBars[i]!==bar.style.width)bar.animate([{width:previousBars[i]},{width:bar.style.width}],{duration:320,easing:'ease-out'});
      });
    }
    if(activeStepper && document.activeElement===document.body){
      const next=[...$('#workspace').querySelectorAll('.trip-stepper button')].find(button=>button.getAttribute('aria-label')===activeStepper && !button.disabled);
      focus(next);
    }
    if(shell==='account')paintAccount();
    showPopup();
    showPhotos($('#device'));
    $('#stage').dataset.view=v.stage;
    $('#stage').dataset.kind=v.kind || '';
    replaceGiven('render',{scene:v.scene,view:v,automatic:playing});
  }
  async function popLayer(kind,id=null,{automatic=false}={}) {
    if(!automatic)cancelTasks();
    const job=epoch;
    if(kind==='preview'){
      const item=currentView().choices?.find(choice=>choice.id===id);
      if(!item)return;
      if(assets(item.image))await Promise.race([decodePhoto(item.image),delay(1800)]);
      if(job!==epoch)return;
    }
    closeText();
    previousFocus=document.activeElement;
    const had=Boolean(overlay);
    overlay={kind,id,automatic};
    showPopup();showPhotos($('#overlay'));
    if(!automatic)remember(had);
    focus($('#overlay [data-act="close"]'));
  }
  function closeLayer() {
    if(!overlay)return;
    const pushed=!overlay.automatic;
    if(overlay.automatic)cancelTasks();
    overlay=null;showPopup();
    if(pushed && history.state?.overlay)history.back();
    else {remember(true);focus(previousFocus);}
  }
  function closeText() {$('#type-form').hidden=true;$('#keyboard').setAttribute('aria-expanded','false');}
  async function startTheme(key,{run=false}={}) {
    if(!validTheme(key))return;
    const had=Boolean(overlay);
    cancelTasks();
    const job=epoch;
    if(!run && key!==origin)await Promise.race([decodePhoto(heroFor(key)),delay(1800)]);
    if(job!==epoch)return;
    closeText();overlay=null;
    origin=key;state=advisor.create(key);savedId='';shell='ai';latest={speaker:'',text:''};
    if(run){
      caption('','',false);
      perform(advisor.examples(key)[0],{instant:true});
      return;
    }
    render();caption('','',false);remember(had);
  }
  function savePlan() {
    const v=currentView();if(v.stage!=='plan')return;
    savedId=savedId || makeId();
    const entry={id:savedId,origin:v.scene===state.scene && state.carry?origin:v.scene,state};
    saved=saved.filter(s=>s.id!==savedId);saved.push(entry);
    try{sessionStorage.setItem(stashKey,JSON.stringify(saved));}catch{}
    openAccount();$('#live').textContent='この相談をデモのトークに残しました。';
    focus($('#account-stream button'));
  }
  function openAccount() {
    cancelTasks();closeText();overlay=null;shell='account';
    caption('','',false);render();remember();
  }
  function openStudio() {
    cancelTasks();shell='ai';overlay=null;render();remember();caption('','',false);
    $('#studio').classList.remove('entering');void $('#studio').offsetWidth;$('#studio').classList.add('entering');
  }
  function resume(id) {
    const it=saved.find(item=>item.id===id);if(!it)return;
    const had=Boolean(overlay);cancelTasks();closeText();overlay=null;shell='ai';origin=it.origin;savedId=it.id;
    state=structuredClone(it.state);render();caption('assistant',currentView().speech);remember(had);
  }
  function showType() {
    cancelTasks();$('#type-form').hidden=false;$('#keyboard').setAttribute('aria-expanded','true');focus($('#request'));
  }
  async function perform(action,{automatic=false,job=null,instant=false}={}) {
    if(!action)return false;
    const active=automatic?job:(cancelTasks(),epoch);
    const chosen=action.type==='choose' && currentView().choices?.find(c=>c.id===action.id);
    const text=(automatic && sound && voice?.exampleCaption?.(sampleScene,sampleIndex,'user')) || action.text || chosen?.title || '';
    const replace=Boolean(overlay) && !overlay.automatic;
    // Keep the selected photograph in place until its plan can replace it.
    const confirm=$('#overlay [data-act="confirm-choice"]');
    if(confirm)confirm.disabled=true;
    closeText();
    status(automatic?'example':'thinking');caption('user',text);
    if(automatic)await playExampleLine('user',text,active,Math.min(1900,880+text.length*35));
    else if(!instant)await delay(250);
    if(active!==epoch)return false;
    status('thinking');
    if(automatic)await delay(380);
    if(active!==epoch)return false;
    const previous=state.scene;
    state=advisor.apply(state,action);
    if(previous!==state.scene && !state.carry)origin=state.scene;
    overlay=null;
    const view=currentView();render();
    const spoken=(automatic && sound && voice?.exampleCaption?.(sampleScene,sampleIndex,'assistant')) || view.speech;
    status('speaking');caption('assistant',spoken);remember(replace || automatic);
    const ms=automatic?Math.min(4200,1250+(view.speech || '').length*51):Math.min(3500,900+(view.speech || '').length*37);
    if(automatic)await playExampleLine('assistant',spoken,active,ms);
    else await sayOutLoud(view.speech,active,ms);
    if(active!==epoch)return false;
    status('idle');return true;
  }
  async function startDemo() {
    cancelTasks();closeText();overlay=null;state=advisor.create(origin);shell='ai';savedId='';
    const job=epoch,steps=advisor.examples(origin);
    sampleScene=origin;
    const ready=soundPreference!==false && voice?.prepareExample?.(sampleScene);
    if(soundPreference!==false){sound=true;setSound();}
    playing=true;render();remember();
    $('#playback').hidden=false;
    if(ready)await Promise.race([ready,delay(1200)]);
    for(let i=0;i<steps.length;i+=1){
      const action=steps[i];
      if(job!==epoch)return;
      sampleIndex=i;
      $('#demo-count').textContent=(i+1)+' / '+steps.length;
      if(action.type==='choose'){
        const card=[...document.querySelectorAll('[data-choice]')].find(n=>n.dataset.choice===action.id);
        const list=$('#choices');
        if(card && list){
          const offset=card.getBoundingClientRect().left-list.getBoundingClientRect().left;
          if(list.scrollWidth>list.clientWidth)list.scrollTo({left:list.scrollLeft+offset-17,behavior:'instant'});
          card.classList.add('selected-example');
        }
      }
      if(!(await perform(action,{automatic:true,job})))return;
      await delay(380);
    }
    if(job!==epoch)return;
    playing=false;$('#playback').hidden=true;status('idle');
    $('#live').textContent='相談例の再生が終わりました。このまま条件を変更したり相談をトークに残したりできます。';
    if(currentView().kind==='purchase')$('#live').textContent='相談例の再生が終わりました。CentXの公式サイトで商品を確認できます。';
  }
  function listen() {
    if($('#dock').dataset.state==='listening'){cancelTasks();return;}
    cancelTasks();closeText();
    if(!voice?.canListen()){showType();caption('notice','このブラウザでは文字で相談できます。');return;}
    const job=epoch;status('listening');caption('notice','お話しください。');
    let sent=false;
    voice.listen({
      onStart:()=>{if(job===epoch)status('listening');},
      onText:(words,final)=>{if(job!==epoch || sent)return;if(final){sent=true;perform({type:'say',text:words});}else caption('user',words,false);},
      onEnd:()=>{if(job===epoch && !sent)status('idle');},
      onError:message=>{if(job!==epoch)return;showType();caption('notice',message);}
    });
  }
  document.addEventListener('click',async event=>{
    const b=event.target.closest('button');
    if(!b){if(event.target===$('#overlay'))closeLayer();return;}
    if(b.disabled)return;
    if(b.dataset.theme){startTheme(b.dataset.theme);return;}
    if(b.dataset.topic){startTheme(b.dataset.topic,{run:true});return;}
    if(b.dataset.choice){
      if(/^trips[1-5]$/.test(b.dataset.choice))perform({type:'choose',id:b.dataset.choice},{instant:true});
      else popLayer('preview',b.dataset.choice);
      return;
    }
    if(b.dataset.resume){resume(b.dataset.resume);return;}
    if(b.dataset.suggestion!==undefined){const s=currentView().suggestions[Number(b.dataset.suggestion)];if(s)perform({type:'say',text:s});return;}
    if(b.dataset.trips){perform({type:'say',text:'研修を'+b.dataset.trips+'往復に変更'});return;}
    if(b.dataset.shift){const list=$('#choices');if(list)list.scrollBy({left:Number(b.dataset.shift)*(list.querySelector('.choice').offsetWidth+10),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return;}
    switch(b.dataset.act){
      case 'demo': startDemo();break;
      case 'stop-demo': cancelTasks();caption('notice','このまま自分の希望を伝えられます。');break;
      case 'scenes':case 'saved':case 'about':case 'full-caption':popLayer(b.dataset.act);break;
      case 'close':closeLayer();break;
      case 'confirm-choice':perform({type:'choose',id:b.dataset.id});break;
      case 'save':savePlan();break;
      case 'exit':openAccount();break;
      case 'open':openStudio();break;
      case 'voice':listen();break;
      case 'type':showType();break;
      case 'close-input':closeText();focus($('#keyboard'));break;
      case 'sound':
        sound=!sound;soundPreference=sound;setSound();
        if(!sound)voice?.stop();
        else if(playing)voice?.prepareExample?.(sampleScene);
        else if(voice?.canSpeak())voice.speak(currentView().speech,{onError:()=>{caption('notice','字幕で引き続きご覧いただけます。');}});
        else caption('notice','会話例の音声をオンにしました。通常の相談は字幕でご覧ください。');
        if(currentView().stage==='welcome' && !playing)render({resetScroll:false});
        break;
    }
  });
  $('#type-form').addEventListener('submit',event=>{
    event.preventDefault();const input=$('#request');const text=input.value.trim();if(!text){focus(input);return;}
    input.value='';perform({type:'say',text});
  });
  $('#request').addEventListener('keydown',event=>{if(event.isComposing && event.key==='Enter')event.stopPropagation();});
  window.addEventListener('popstate',event=>{
    cancelTasks();closeText();
    if(!restore(event.state)){origin=validTheme(entryTheme)?entryTheme:'outing';state=advisor.create(origin);savedId='';overlay=null;shell='ai';latest={speaker:'',text:''};}
    render();caption(latest?.speaker || '',latest?.text || '',false);if(overlay)focus($('#overlay [data-act="close"]'));else if(previousFocus?.isConnected)focus(previousFocus);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){if(overlay)closeLayer();else if(!$('#type-form').hidden){closeText();focus($('#keyboard'));}else if(playing)cancelTasks();return;}
    if(event.key==='Tab' && overlay){
      const nodes=[...$('#overlay').querySelectorAll('button:not(:disabled),a[href],input')];if(!nodes.length)return;
      if(event.shiftKey && document.activeElement===nodes[0]){event.preventDefault();focus(nodes.at(-1));}
      else if(!event.shiftKey && document.activeElement===nodes.at(-1)){event.preventDefault();focus(nodes[0]);}
    }
  });
  window.addEventListener('pagehide',cancelTasks);
  restore(history.state);remember(true);setSound();status('idle');render();caption(latest?.speaker || '',latest?.text || '',false);
})();
