'use strict';

const scenes = {
  outing:{
    tab:'休日', icon:'sun', title:'休日のおでかけ', places:'犬山・栄・長久手',
    message:'名古屋から半日のおでかけ。気になる景色から、今日の行き先を探してみませんか？',
    headline:'名古屋から、\n午後の小旅', cover:'castle-town', alt:'昔ながらの家並みが続く犬山城下町と天守',
    open:'動画で行き先を選ぶ', prompt:'どこで午後を過ごしますか？', choiceType:'行き先',
    choices:[
      {label:'犬山の城下町',place:'犬山',image:'castle-town',route:'outing'},
      {label:'栄のタワー',place:'名古屋・栄',image:'city',route:'outing/sakae-plan'},
      {label:'長久手の公園',place:'長久手',image:'park',route:'outing/park'}
    ]
  },
  airport:{
    tab:'旅行・空港',icon:'plane',title:'セントレアへの行き方',places:'栄・名駅・セントレア',
    message:'帰りはセントレアから。荷物や座席の希望に合わせて、空港までの行き方を選べます。',
    headline:'空港までの乗り方',cover:'airport',alt:'セントレアの駐機場と飛行機',
    open:'動画で乗り方を選ぶ',prompt:'どうやって空港へ行きますか？',choiceType:'乗り方',
    choices:[
      {label:'栄から直通バス',place:'伏見・栄 → セントレア',image:'bus',route:'airport/sakae'},
      {label:'名駅から電車',place:'名鉄名古屋 → 中部国際空港',image:'rail',route:'airport/nagoya'},
      {label:'特別車の指定席',place:'名鉄名古屋 → 中部国際空港',image:'reserved-seat',route:'airport/nagoya/ready'}
    ]
  },
  commute:{
    tab:'通勤・通学',icon:'ticket',title:'通勤・通学のきっぷ',places:'名鉄一宮・名鉄名古屋',
    message:'数日だけ研修に通うときも、高校へ通い始めるときも。通い方に合うきっぷを一緒に探します。',
    headline:'通う日のきっぷ選び',cover:'commute',alt:'沿線を走る赤い名鉄の電車',
    open:'動画で通い方を選ぶ',prompt:'どんな予定で通いますか？',choiceType:'通い方',
    choices:[
      {label:'研修で4往復',place:'名鉄一宮 ⇄ 名鉄名古屋',image:'station',route:'commute/work/4'},
      {label:'高校へ電車で',place:'名鉄電車の通学定期',image:'commute',route:'commute/school/train'},
      {label:'期限をまたぐ研修',place:'4往復のうち、最後は有効期限後',image:'station',route:'commute/work/4?from=4&after=1'}
    ]
  }
};

const icons = {
  train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 8h14M5 12h14M12 8v4M9 18l-3 3m9-3 3 3M8 20h8"/><path d="M8.5 15h.2m6.6 0h.2"/>',
  sun:'<circle cx="12" cy="12" r="3.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
  plane:'<path d="m21 3-7 8-1 8-2 2-1-8-5 2-2-1 5-4-5-4 2-1 7 3 6-5c2-1 4-1 3 0Z"/>',
  ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4z"/><path d="M15 7v2m0 2v2m0 2v2"/>',
  more:'<circle cx="4.5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19.5" cy="12" r="1" fill="currentColor"/>',
  back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',
  play:'<path d="m7 4 13 8-13 8Z" fill="currentColor" stroke="none"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  send:'<path d="m21 4-7 16-3-7-8-3Z"/><path d="m11 13 10-9"/>',
  reset:'<path d="M4 6v5h5"/><path d="M4.5 11a8 8 0 1 1 1 6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.1"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>'
};
const svg = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + (icons[name] || '') + '</svg>';
const $ = selector => document.querySelector(selector);
const esc = text => String(text ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const photo = key => '../assets/'+key+'.webp';
const photoLabels={'castle-town':'犬山の城下町',castle:'犬山城の天守',city:'栄のタワー',park:'愛・地球博記念公園',bus:'空港バスの車両例',rail:'中部国際空港駅のホーム','reserved-seat':'特別車の座席例'};
const isScene = key => Object.hasOwn(scenes,key);
const sceneFromRoute = route => (route || '').split(/[/?]/)[0];
const validSnapshot = snapshot => snapshot && typeof snapshot.title==='string' && Array.isArray(snapshot.lines) && typeof snapshot.route==='string' && /^(outing|airport|commute|home)(?:[/?]|$)/.test(snapshot.route) && Array.isArray(snapshot.record?.turns);
const savedKey='centx-experience-saved-v1';
let saved=[];
try {
  const raw=JSON.parse(sessionStorage.getItem(savedKey)||'[]');
  if (Array.isArray(raw)) saved=raw.filter(item=>typeof item.id==='string' && isScene(item.scene) && validSnapshot(item.snapshot));
} catch {}
function persistSaved() {
  try { sessionStorage.setItem(savedKey,JSON.stringify(saved)); } catch {}
}
const initial = new URLSearchParams(location.search).get('scene');
let scene = isScene(initial) ? initial : 'outing';
const drafts = new Map();
const filmsVisited = new Set();
const latestSaved = key => saved.filter(item=>item.scene===key).at(-1);
const latestDraft = key => [...drafts.values()].filter(item=>item.scene===key).at(-1);
let restoringHistory=false;
const historyGroup=history.state?.centx?.group || uidForHistory();
function uidForHistory() { return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7); }
function trackView(kind,extra={},replace=false) {
  if (restoringHistory) return;
  const state={group:historyGroup,scene,kind,...extra};
  const url=new URL(location.href);
  if(scene==='outing') url.searchParams.delete('scene');
  else url.searchParams.set('scene',scene);
  if(!replace && JSON.stringify(history.state?.centx)===JSON.stringify(state))return;
  history[replace?'replaceState':'pushState']({centx:state},'',url);
}
let view='talk';
let showSaved=false;
let editingId='';
let frame=null;
let bridge=null;
let currentSnapshot=null;
let readyToUse=false;
let shot=0;
let stillOnly=false;
let manualPoster=false;
const film=$('#film');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const uid=uidForHistory;
const focusWithoutScroll=element=>element?.focus({preventScroll:true});

function renderTabs() {
  $('#scene-tabs').innerHTML=Object.entries(scenes).map(([key,item]) =>
    '<button type="button" data-scene="'+key+'" aria-pressed="'+(scene===key)+'">'+svg(item.icon)+esc(item.tab)+'</button>').join('');
}
function sender() {
  return '<span class="sender-mark" aria-hidden="true">'+svg('train')+'</span>';
}
function savedCard(item) {
  const snapshot=item.snapshot;
  const product=snapshot.product;
  const link=product && typeof product.href==='string' && /^https:\/\/webticket\.meitetsu\.co\.jp\/webticket-user\/Product\/Detail\/[ST]\d+$/.test(product.href)
    ? '<a class="saved-product" href="'+esc(product.href)+'" target="_blank" rel="noopener noreferrer">'+esc(product.label)+'</a>':'';
  const image=Object.hasOwn(photoLabels,snapshot.picture)?'<img class="saved-photo" src="'+photo(snapshot.picture)+'" alt="'+esc(photoLabels[snapshot.picture])+'">':'';
  return '<article class="delivery saved-message">'+sender()+'<div class="delivery-body saved-card"><div class="saved-heading"><div><small>トークに残した相談</small><h3>'+esc(snapshot.title)+'</h3></div>'+image+'</div>'+
    snapshot.lines.map(line=>'<p>'+esc(line)+'</p>').join('')+link+
    '<button type="button" data-edit="'+esc(item.id)+'">この相談を続ける'+svg('arrow')+'</button></div></article>';
}
function renderTalk(scrollTo) {
  renderTabs();
  const data=scenes[scene];
  const visibleSaved=saved.filter(item=>item.scene===scene);
  const pending=[...drafts.values()].filter(draft=>draft.scene===scene &&
    !visibleSaved.some(item=>item.id===draft.id && JSON.stringify(item.snapshot)===JSON.stringify(draft.snapshot)));
  const resume=pending.map(draft=>'<button type="button" class="resume-button" data-resume="'+esc(draft.id)+'">'+
    (pending.length===1?'途中の相談に戻る':'途中の相談　'+esc(draft.snapshot.title))+svg('arrow')+'</button>').join('');
  $('#messages').innerHTML='<article class="delivery">'+sender()+'<div class="delivery-body"><p class="bubble">'+esc(data.message)+'</p>'+
    '<button type="button" class="postcard" data-action="film" aria-label="'+esc(data.open)+'"><span class="hero"><img class="hero-photo" src="'+photo(data.cover)+'" alt="'+esc(data.alt)+'"><span class="hero-caption"><small>'+esc(data.places)+'</small><strong>'+esc(data.headline)+'</strong></span></span>'+
    '<span class="postcard-foot"><span class="play-circle">'+svg('play')+'</span>'+esc(data.open)+'<span class="foot-arrow">'+svg('next')+'</span></span></button>'+resume+'</div></article>'+
    visibleSaved.map(savedCard).join('');
  const messages=$('#messages');
  if (scrollTo) {
    requestAnimationFrame(()=>{
      const card=[...messages.querySelectorAll('[data-edit]')].find(el=>el.dataset.edit===scrollTo);
      if(card) {
        const article=card.closest('article');
        messages.scrollTop=article.offsetTop-messages.offsetTop-12;
        focusWithoutScroll(card);
      }
    });
  } else messages.scrollTop=0;
}
function renderGuide() {
  const active=view==='film'?1:view==='ai'?2:showSaved?3:0;
  const data=scenes[scene];
  const suggestion=currentSnapshot?.suggestion;
  const text=[
    '端末の写真をタップして、「'+data.title+'」の動画を開きます。',
    '映像のラベルか下の写真をタップすると、選んだ'+data.choiceType+'の相談が開きます。',
    suggestion ? '「'+suggestion+'」と続けたり、自分の希望を入力したりできます。' : '入力欄に次の希望を書くと、それまでの条件を踏まえて回答が変わります。',
    'トークに表示された行程やきっぷから、「この相談を続ける」で同じ条件を開けます。'
  ];
  const prior=latestDraft(scene) || latestSaved(scene);
  const hadFilm=filmsVisited.has(scene) || !!latestSaved(scene);
  const available=[true,hadFilm,!!prior,!!latestSaved(scene)];
  const names=['公式アカウントのトーク','動画で'+data.choiceType+'を選ぶ','AIモードで希望を伝える',latestSaved(scene)?'トークに残した相談':'相談をトークに残す'];
  $('#guide-steps').innerHTML=names.map((name,i)=>
    '<li class="'+(i===active?'is-active':available[i]?'is-done':'')+'"'+(i===active?' aria-current="step"':'')+'>'+
    (i!==active && available[i]?'<button type="button" class="guide-jump" data-guide="'+i+'"><span class="dot" aria-hidden="true"></span><strong>'+esc(name)+'</strong>'+svg('next')+'</button>':
      '<span class="dot" aria-hidden="true"></span><div><strong>'+esc(name)+'</strong>'+(i===active?'<p>'+esc(text[i])+'</p>':'')+'</div>')+'</li>').join('');
}
function displayView(next) {
  if (next!=='film') film.pause();
  view=next;
  for (const id of ['talk','film','ai']) $('#'+id+'-view').hidden = id!==view;
  renderGuide();
}
function changeScene(next) {
  if (!isScene(next)) return;
  scene=next;
  showSaved=false;
  currentSnapshot=null;
  $('#talk-input').value='';
  renderTalk();
  displayView('talk');
  trackView('talk');
  focusWithoutScroll($('#scene-tabs [aria-pressed="true"]'));
}
function setShot(index,progress=0) {
  const item=scenes[scene].choices[index];
  if (!item) return;
  if (shot!==index || $('#shot-choice').dataset.choice!==String(index)) {
    shot=index;
    $('#shot-place').textContent=item.place;
    $('#shot-choice').innerHTML=esc(item.label)+svg('arrow');
    $('#shot-choice').dataset.choice=String(index);
    $('#shot-choice').setAttribute('aria-label',item.label+'を相談する');
    $('#film-poster').src=photo(item.image);
    $('#pick-list').querySelectorAll('button').forEach((button,i)=>button.classList.toggle('is-current',i===index));
  }
  $('.segments').querySelectorAll('i').forEach((bar,i)=>bar.style.setProperty('--progress',(i<index?100:i===index?progress*100:0)+'%'));
}
function syncFilm() {
  if (view!=='film' || stillOnly || manualPoster) return;
  const duration=Number.isFinite(film.duration) && film.duration>0 ? film.duration : 9;
  const pos=Math.max(0,Math.min(3,film.currentTime/duration*3));
  const next=Math.min(2,Math.floor(pos));
  setShot(next,pos-next);
}
function filmControl() {
  const button=$('#film-play');
  button.hidden=stillOnly;
  button.setAttribute('aria-label',film.paused?(film.ended?'動画をもう一度再生':'動画を再生'):'動画を一時停止');
  button.innerHTML=svg(film.paused?'play':'pause');
}
function openFilm() {
  if(view==='ai') {saveDraft();clearFrame();}
  const data=scenes[scene];
  filmsVisited.add(scene);
  trackView('film');
  displayView('film');
  stillOnly=false;
  manualPoster=false;
  film.pause();
  film.classList.remove('playing-media');
  film.poster=photo(data.choices[0].image);
  $('#film-name').textContent=data.title;
  $('#pick-heading').textContent=data.prompt;
  $('#pick-list').innerHTML=data.choices.map((item,i)=>
    '<button type="button" class="pick" data-choice="'+i+'" aria-label="'+esc(item.label)+'を相談する"><img src="'+photo(item.image)+'" alt=""><strong>'+esc(item.label)+'</strong></button>').join('');
  shot=-1;
  setShot(0,0);
  film.src='media/'+scene+'.mp4';
  film.load();
  filmControl();
  if (!reduced.matches) film.play().catch(()=>filmControl());
  focusWithoutScroll($('#film-view [data-action="talk"]'));
}
function nextShot() {
  const next=(shot+1)%3;
  const target=film.duration*next/3+.025;
  const seekable=Number.isFinite(target) && [...Array(film.seekable.length).keys()].some(i=>
    film.seekable.start(i)<=target && target<=film.seekable.end(i));
  if (stillOnly || manualPoster || !seekable) {
    film.pause();
    manualPoster=true;
    film.classList.remove('playing-media');
    setShot(next);
    return;
  }
  film.currentTime=target;
  syncFilm();
}
film.addEventListener('timeupdate',syncFilm);
film.addEventListener('seeked',syncFilm);
film.addEventListener('loadeddata',()=>{if(view==='film' && !manualPoster)film.classList.add('playing-media');});
film.addEventListener('playing',filmControl);
film.addEventListener('pause',filmControl);
film.addEventListener('ended',()=>{syncFilm();filmControl();});
film.addEventListener('error',()=>{
  if(view!=='film')return;
  stillOnly=true;
  film.classList.remove('playing-media');
  filmControl();
});
reduced.addEventListener('change',()=>{if(reduced.matches)film.pause();});
$('#film-play').addEventListener('click',()=>{
  if (manualPoster) {
    manualPoster=false;
    film.currentTime=0;
    film.classList.add('playing-media');
    setShot(0,0);
  }
  if (film.paused) {if(film.ended)film.currentTime=0; film.play().catch(()=>filmControl());}
  else film.pause();
});
$('#shot-next').addEventListener('click',nextShot);

function saveDraft() {
  if(!readyToUse || !bridge) return;
  const snapshot=bridge.summary();
  if (!validSnapshot(snapshot)) return;
  currentSnapshot=snapshot;
  const subject=sceneFromRoute(snapshot.route);
  if(isScene(subject) && !snapshot.record.plan?.combined)scene=subject;
  drafts.delete(editingId);
  drafts.set(editingId,{id:editingId,scene,snapshot});
}
function clearFrame() {
  readyToUse=false;
  bridge=null;
  if(frame) frame.remove();
  frame=null;
  $('#save-plan').disabled=true;
}
function returnToTalk() {
  if (view==='ai') { saveDraft(); clearFrame(); }
  showSaved=false;
  displayView('talk');
  renderTalk();
  trackView('talk');
  focusWithoutScroll($('#messages .resume-button') || $('#messages .postcard'));
}
function openConsultation(route,{snapshot,words,id}={}) {
  clearFrame();
  const newFrame=document.createElement('iframe');
  editingId=id || uid();
  trackView('ai',{id:editingId,route});
  currentSnapshot=null;
  showSaved=false;
  $('#ai-title').textContent=scenes[scene].title;
  const status=$('#frame-status');
  status.hidden=false;
  status.textContent='相談を開いています…';
  displayView('ai');
  newFrame.title='名鉄沿線のAIモード相談';
  const failure=()=>{
    if(newFrame!==frame)return;
    status.innerHTML='相談の読み込みに時間がかかっています。<br><a href="../index.html#'+esc(route)+'">相談画面を直接開く</a>';
    status.hidden=false;
  };
  newFrame.addEventListener('error',failure);
  newFrame.addEventListener('load',()=>{
    if(newFrame!==frame)return;
    const doc=newFrame.contentDocument;
    const win=newFrame.contentWindow;
    if (!doc?.querySelector('#answer')) {failure();return;}
    const style=doc.createElement('link');
    style.rel='stylesheet';
    style.href=new URL('embedded.css',document.baseURI).href;
    doc.head.append(style);
    const connector=doc.createElement('script');
    connector.src=new URL('consultation-bridge.js',document.baseURI).href;
    connector.onerror=failure;
    connector.onload=()=>{
      if (frame!==newFrame || !win.CentxEmbedded) {failure();return;}
      bridge=win.CentxEmbedded;
      if (snapshot) bridge.restore(snapshot);
      if (words) bridge.submit(words,!snapshot);
      const sync=()=>{
        if (frame!==newFrame || view!=='ai') return;
        currentSnapshot=bridge.summary();
        const activeScene=sceneFromRoute(currentSnapshot?.route);
        $('#ai-title').textContent=isScene(activeScene)?scenes[activeScene].title:'相談内容の確認';
        $('#save-plan').disabled=!validSnapshot(currentSnapshot);
        renderGuide();
      };
      win.addEventListener('consultation-updated',sync);
      readyToUse=true;
      sync();
      status.hidden=true;
      focusWithoutScroll($('#ai-view [data-action="talk"]'));
    };
    doc.head.append(connector);
  });
  frame=newFrame;
  newFrame.src='../index.html#'+route;
  $('#frame-slot').append(newFrame);
}
function saveToTalk() {
  if(!readyToUse)return;
  saveDraft();
  const item=drafts.get(editingId);
  if(!item || item.id!==editingId || !validSnapshot(item.snapshot)) return;
  saved=saved.filter(previous=>previous.id!==item.id);
  saved.push(item);
  persistSaved();
  drafts.delete(item.id);
  clearFrame();
  showSaved=true;
  displayView('talk');
  renderTalk(item.id);
  trackView('talk',{savedId:item.id});
  $('#status').textContent='相談をこのトークに残しました。';
}
$('#save-plan').addEventListener('click',saveToTalk);
$('#talk-form').addEventListener('submit',event=>{
  event.preventDefault();
  const input=$('#talk-input');
  const words=input.value.trim();
  if(!words){input.focus();return;}
  input.value='';
  const ongoing=latestDraft(scene) || latestSaved(scene);
  const detected=sceneFromRoute(window.CentxConversation?.resolve({text:words})?.route);
  const sameTrip=scene==='airport' && ongoing && detected==='outing' && /今日|半日|午後|このあと|この後/.test(words);
  if(!sameTrip && isScene(detected) && /研修|通勤|通学|高校へ|高校に|学校へ|学校に|出社|空港|セントレア|犬山|長久手|展望台/.test(words))scene=detected;
  const latest=latestDraft(scene) || latestSaved(scene);
  openConsultation(latest?.snapshot.route || scene,{words,snapshot:latest?.snapshot,id:latest?.id});
});

const sheet=$('#sheet');
function openSheet(title,html) {
  $('#sheet-title').textContent=title;
  $('#sheet-body').innerHTML=html;
  if(!sheet.open)sheet.showModal();
}
function menuRow(action,label) {
  return '<button type="button" class="sheet-row" data-action="'+action+'">'+esc(label)+svg('next')+'</button>';
}
function about() {
  openSheet('このデモについて','<p>名鉄沿線の移動とおでかけを題材にした、LINE公式アカウント AIモードの提案用デモです。用意したデータを使い、入力した言葉とそれまでの条件に応じて案内を組み立てます。</p>'+
    '<p>生成AIやリアルタイムの運行情報には接続していません。音声入力を選んだ場合は、ブラウザの音声認識サービスが音声を処理することがあります。</p>'+
    '<p>運賃・商品は2026年11月26日時点の例です。購入条件、対象日、運行状況は各案内の公式リンクでご確認ください。</p>'+
    '<p>「トークに残す」で選んだ相談は、このタブのデモ内に表示されます。</p>'+
    '<p><a href="../credits.html" target="_blank" rel="noopener noreferrer">写真の撮影者・利用条件</a><br><a href="media/credits.html" target="_blank" rel="noopener noreferrer">フォトムービーの撮影者・利用条件</a><br><a href="https://www.lycorp.co.jp/ja/story/20260421/aiagent.html" target="_blank" rel="noopener noreferrer">LINEヤフーのOA AIモード紹介</a></p>');
}
function reset() {
  if (sheet.open) sheet.close();
  clearFrame();
  drafts.clear();
  filmsVisited.clear();
  saved=[];
  persistSaved();
  editingId='';
  changeScene('outing');
  $('#status').textContent='最初のトークに戻りました。';
}
sheet.addEventListener('click',event=>{
  if (event.target!==sheet)return;
  const r=sheet.getBoundingClientRect();
  if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom)sheet.close();
});
document.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (!button || button.disabled) return;
  if (button.dataset.scene) {changeScene(button.dataset.scene);return;}
  if (button.dataset.choice!==undefined) {
    const choice=scenes[scene].choices[Number(button.dataset.choice)];
    if(choice)openConsultation(choice.route);
    return;
  }
  if (button.dataset.edit) {
    const item=saved.find(entry=>entry.id===button.dataset.edit);
    if(item)openConsultation(item.snapshot.route,{snapshot:item.snapshot,id:item.id});
    return;
  }
  if (button.dataset.resume) {
    const draft=drafts.get(button.dataset.resume);
    if(draft)openConsultation(draft.snapshot.route,{snapshot:draft.snapshot,id:draft.id});
    return;
  }
  if (button.dataset.guide!==undefined) {
    const step=button.dataset.guide;
    if(step==='0')returnToTalk();
    if(step==='1')openFilm();
    if(step==='2') {
      const prior=latestDraft(scene) || latestSaved(scene);
      if(prior)openConsultation(prior.snapshot.route,{snapshot:prior.snapshot,id:prior.id});
    }
    if(step==='3') {
      const prior=latestSaved(scene);
      if(prior) {
        if(view==='ai'){saveDraft();clearFrame();}
        showSaved=true;
        displayView('talk');
        renderTalk(prior.id);
        trackView('talk',{savedId:prior.id});
      }
    }
    return;
  }
  switch(button.dataset.action) {
    case 'talk': returnToTalk();break;
    case 'film': openFilm();break;
    case 'menu': openSheet('トークのメニュー',menuRow('about','デモについて')+menuRow('reset','はじめから'));break;
    case 'about': about();break;
    case 'reset':
      if(!saved.length && !drafts.size && view!=='ai') {reset();break;}
      openSheet('はじめからやり直しますか？','<p>このタブのトークに残した相談と、途中の相談を消去し、最初の画面に戻ります。</p><div class="confirm-row"><button type="button" data-action="close">キャンセル</button><button type="button" class="confirm" data-action="confirm-reset">やり直す</button></div>');break;
    case 'confirm-reset': reset();break;
    case 'close': sheet.close();break;
  }
});
for (const node of document.querySelectorAll('[data-icon]')) node.innerHTML=svg(node.dataset.icon);
window.addEventListener('popstate',event=>{
  const target=event.state?.centx;
  if (!target || target.group!==historyGroup || !isScene(target.scene)) return;
  if (view==='ai' && target.kind==='ai' && editingId===target.id) return;
  if (view==='ai') {saveDraft();clearFrame();}
  restoringHistory=true;
  try {
    scene=target.scene;
    if(target.kind==='film')openFilm();
    else if(target.kind==='ai') {
      const prior=drafts.get(target.id) || saved.find(item=>item.id===target.id);
      openConsultation(prior?.snapshot.route || target.route,{snapshot:prior?.snapshot,id:target.id});
    } else {
      showSaved=!!target.savedId && saved.some(item=>item.id===target.savedId);
      displayView('talk');
      renderTalk(showSaved?target.savedId:null);
    }
  } finally {restoringHistory=false;}
});
trackView('talk',{},true);
renderTalk();
renderGuide();
