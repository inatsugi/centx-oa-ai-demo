'use strict';

window.CentxAdvisor = (() => {
  const picture = name => '../assets/' + name + '.webp';
  const money = amount => amount.toLocaleString('ja-JP') + '円';
  const productBase = 'https://webticket.meitetsu.co.jp/webticket-user/Product/Detail/';
  const hero = (name, alt, label) => ({src:picture(name), alt, label});
  const fact = (label, value) => ({label, value});
  const row = (label, value, detail = '') => ({label, value, detail});
  const link = (label, url) => ({label, url});
  const ticket = (id, name, amount, condition) => ({name, price:money(amount), url:productBase + id, condition});
  const photos = {
    town:hero('castle-town','犬山の本町通りから見上げる天守','犬山城下町・本町通り'),
    castle:hero('castle','木々に囲まれた犬山城の天守','国宝 犬山城'),
    city:hero('city','オアシス21から見た中部電力 MIRAI TOWER','名古屋・栄'),
    park:hero('park','愛・地球博記念公園の観覧車','長久手・愛・地球博記念公園'),
    airport:hero('airport','中部国際空港の飛行機と駐機場','中部国際空港 セントレア'),
    bus:hero('bus','名鉄の空港バスの車両例','名鉄の空港バス・車両の例'),
    rail:hero('rail','中部国際空港駅のホームに停車する名鉄の列車','中部国際空港駅'),
    seat:hero('reserved-seat','ミュースカイの車内に並ぶ特別車の座席','特別車の座席の例'),
    station:hero('station','名鉄一宮駅のホーム','名鉄一宮駅'),
    train:hero('commute','線路を走る赤い名鉄電車','名鉄電車')
  };
  const urls = {
    castle:'https://inuyama-castle.jp/',
    access:'https://inuyama-castle.jp/faq/',
    town:'https://inuyama.gr.jp/',
    tea:'https://inuyama.gr.jp/gourmet/detail/17/',
    tower:'https://www.nagoya-tv-tower.co.jp/',
    park:'https://www.aichi-koen.com/moricoro/',
    bus:'https://www.meitetsu-bus.co.jp/airport/limousine/',
    airRail:'https://www.meitetsu.co.jp/train/centrair/guidance/index.html',
    seat:'https://reservation.meitetsu.co.jp/',
    timetable:'https://www.meitetsu.co.jp/train/timetable/index.html',
    commuter:'https://www.meitetsu.co.jp/plan/campaign/detail/1283199_8034.html',
    school:'https://www.meitetsu.co.jp/train/ticket_fare/ticket/teikiwebyoyaku/index.html',
    cityBus:'https://ebook.steccorp.co.jp/book/ranranbusguidebook_R8/index.html'
  };
  const greetings = {
    outing:{title:'名古屋から、半日の旅へ。', speech:'今日の午後はどこへ行きましょう。気になる景色や、やってみたいことを教えてください。', hero:photos.town},
    airport:{title:'空港まで、どう行こう。', speech:'明日のセントレアまで、どこから向かいますか。荷物や座席の希望も一緒に聞かせてください。', hero:photos.airport},
    commute:{title:'通う日の、きっぷ選び。', speech:'研修ですか、学校ですか。通う区間や日数に合わせて、きっぷを一緒に比べましょう。', hero:photos.train}
  };
  const samples = {
    outing:[
      ['say','今日の午後、名古屋からどこか行けるかな。'],
      ['choose','犬山、いいな。城下町でお昼にしようかな。','inuyama'],
      ['say','先にお城に入って、帰りにお茶したい。'],
      ['say','名鉄名古屋から往復なんだけど、まとめて買える？'],
      ['say','城下町のクーポンも付くの？ それなら買いたい。']
    ],
    airport:[
      ['say','明日、栄のホテルからセントレアに行きたいんだけど。'],
      ['say','座席は取っておきたいな。'],
      ['choose','じゃあ、名鉄名古屋から指定席で。','reserved'],
      ['say','今日の午後は犬山でお昼にしたいな。'],
      ['say','じゃあ先に、明日の空港の乗車券を買っておこう。']
    ],
    commute:[
      ['say','今月、一宮から名古屋に研修で通うんだけど。'],
      ['choose','今のところ3往復かな。','trips3'],
      ['say','あ、もう1日増えた。全部で4往復だ。'],
      ['say','余った2枚って、いつまで使えるの？'],
      ['say','うん、全部今月。じゃあセットで買おうかな。']
    ]
  };
  function examples(scene) {
    return (samples[scene] || samples.outing).map(([type,text,id]) => id ? {type,text,id} : {type,text});
  }
  function create(scene = 'outing') {
    const theme = Object.hasOwn(greetings,scene) ? scene : 'outing';
    return {scene:theme, route:theme, started:false, context:{}, speech:'', change:'', carry:null};
  }
  function choice(id,title,subtitle,photo) {
    return {id,title,subtitle,image:photo.src,alt:photo.alt};
  }
  const outingChoices = [
    choice('inuyama','犬山の城下町','町家のランチと本町通りを歩く',photos.town),
    choice('sakae','栄の街歩き','タワーと久屋大通公園へ',photos.city),
    choice('park','長久手の公園','観覧車を望む緑の中へ',photos.park)
  ];
  const airportChoices = [
    choice('bus','伏見・栄からバス','空港へ乗り換えなし',photos.bus),
    choice('nagoya','名鉄名古屋から電車','一般車と特別車を選べる',photos.rail),
    choice('kanayama','金山から電車','中部国際空港駅まで',photos.seat)
  ];
  const comfortChoices = [
    choice('bus','直通バスで行く','伏見・栄発　2,000円',photos.bus),
    choice('reserved','名駅から特別車','名鉄名古屋発　合計1,430円',photos.seat)
  ];
  const workChoices = [3,4,5].map((n,i) => choice('trips'+n,n+'往復', '名鉄一宮 ⇄ 名鉄名古屋・片道'+n*2+'回',[photos.station,photos.train,photos.station][i]));
  const schoolChoices = [
    choice('trainSchool','名鉄電車で高校へ','通学定期の申込み',photos.train),
    {id:'busSchool',title:'らんらんバスで高校へ',subtitle:'東海市の循環バス'},
    {id:'childBus',title:'らんらんバスで小学校へ',subtitle:'小学生以下の運賃'}
  ];
  const newDay = () => ({order:['lunch','castle'],admission:'undecided',roundTrip:false,ticket:false});
  function dayContext(previous = {}, outside = false) {
    const plan = {...newDay(),...previous.inuyamaPlan};
    const restricted = previous.company?.avoidStairs || previous.inuyamaPlan?.preventTowerStairs;
    if (outside || restricted) {
      plan.admission = 'no';
      plan.order = plan.order.map(id => id==='castle'?'town':id);
      plan.ticket = false;
    }
    if (restricted) plan.preventTowerStairs = true;
    return {scopeScene:'outing',place:'inuyama',inuyamaPlan:plan,...(previous.company?{company:{...previous.company,place:'inuyama'}}:{})};
  }
  const trainInfo = {
    nagoya:{name:'名鉄名古屋',fare:980,product:'S20260300019'},
    kanayama:{name:'金山',fare:910,product:'S20260300018'}
  };
  function airportCarry(state) {
    const [,key] = state.route.split('/');
    const label=state.context.flightDay ? state.context.flightDay+'の空港' : '空港への移動';
    const routeInfo={route:state.route,context:{...state.context}};
    if (key==='sakae') return {label,value:'伏見・栄 → セントレア',detail:'直通バス　2,000円。乗車後、降車までに購入。',...routeInfo};
    if (!Object.hasOwn(trainInfo,key)) return state.carry;
    const info = trainInfo[key], reserved = state.context.seatClass==='reserved' || state.route.endsWith('/seat');
    return {label,value:info.name+' → 中部国際空港',detail:(reserved?'特別車・指定席　':'一般車　')+money(info.fare+(reserved?450:0)),...routeInfo};
  }
  function transition(previous,route,context={},speech='',change='') {
    const scene = route.split('/')[0];
    const carry = previous.scene==='airport' && scene==='outing' ? airportCarry(previous) : scene==='outing'?previous.carry:null;
    if(scene==='airport' && previous.scene==='airport' && previous.context.flightDay && !context.flightDay) context={...context,flightDay:previous.context.flightDay};
    return {scene,route,context,started:true,speech,change,carry,
      ...(scene==='airport' && previous.dayPlan?{dayPlan:previous.dayPlan}:{})};
  }
  function optionResult(state,id) {
    if (id==='inuyama') return transition(state,'outing/inuyama-plan',dayContext(state.context), '犬山なら、城下町でお昼を食べて、午後は天守の周辺を散策できます。順番も変えられます。','犬山を行き先に選択');
    if (id==='sakae' || id==='park') return transition(state,id==='sakae'?'outing/sakae-plan':'outing/park',{},'','行き先を変更');
    if (id==='bus') return transition(state,'airport/sakae',{},'伏見・栄から、空港へ乗り換えなしです。バスに乗れたら、降りるまでにチケットを購入してください。','栄からの直通バスを選択');
    if (Object.hasOwn(trainInfo,id) || id==='reserved') {
      const origin = id==='reserved'?'nagoya':id, reserved=id==='reserved';
      return transition(state,'airport/'+origin+(reserved?'/seat':''),{lastOrigin:origin,seatClass:reserved?'reserved':'general',busOrigin:state.route==='airport/seat-options'?'sakae':''},'',reserved?'指定席に変更':'出発駅を選択');
    }
    if (/^trips[1-5]$/.test(id)) {
      const count=Number(id.at(-1));
      return transition(state,'commute/work/'+count,{count},'',count+'往復で比較');
    }
    const school={trainSchool:'train',busSchool:'bus',childBus:'child'};
    if (Object.hasOwn(school,id)) return transition(state,'commute/school/'+school[id],{},'','通学先と乗り方を選択');
    return state;
  }

  const wantsRoundTrip = /(?:名鉄名古屋(?:駅)?|名古屋駅|名駅)(?:から|発)[^。]{0,20}(?:往復|行って帰)|往復[^。]{0,15}(?:名鉄名古屋|名古屋駅|名駅)/;
  const declineBundle = /片道|往復(?:は|を|し)?(?:不要|な[いし]|しな)|帰りは別|入場しな|入ら(?:な|ず)|入城しな|きっぷ[^。]{0,4}(?:不要|いらない|買わない)|小学生|子供|子ども|中学生|障害者手帳|割引|車で/;
  const deniedPlaces = {
    inuyama:/犬山(?:の城下町|城)?(?:は|に|には|へは)?(?:行きたくない|行かない|以外|を外|はなし|はやめ|じゃない|ではない)/,
    sakae:/栄(?:に|には|へは|は)?(?:行きたくない|行かない|以外|を外|はやめ)/,
    park:/(?:長久手|公園)(?:に|には|へは|は)?(?:行きたくない|行かない|以外|を外|はやめ)/
  };
  function clarification(state,speech) {
    return {...state,started:true,unanswered:speech,speech,change:''};
  }
  function savedAirport(state) {
    const carry = state.carry;
    if (!carry) return null;
    if (carry.route) return transition(state,carry.route,carry.context);
    // Previously saved consultations stored the selected station and class as display text.
    const station=Object.entries(trainInfo).find(([,info])=>carry.value?.startsWith(info.name));
    if (station) {
      const reserved=carry.detail?.includes('指定席');
      return transition(state,'airport/'+station[0]+(reserved?'/seat':''),{lastOrigin:station[0],seatClass:reserved?'reserved':'general'});
    }
    return carry.value?.startsWith('伏見・栄')?transition(state,'airport/sakae'):null;
  }
  const buyWords=/購入(?:したい|します|に進|する|方法|ページ|したらいい)|買(?:いたい|います|うことに|ってお|おう|い方|える場所|うには)|この(?:きっぷ|切符|チケット)(?:でお願い|にする)/;
  const newConditions=/階段|天守に(?:は)?入ら|帰りは別|片道だけ|[0-9一二三四五六七八九]+(?:人|名|往復)|小学生|中学生|子ども|子供|こども|手帳|期限(?:の)?(?:あと|後|外)|買わない|買いたくない|買えない|購入しな|買う前に|買って(?:しまった|しまい|あります|ある)|一般車に|指定席に|金山から|一宮から|栄から|から往復|車で/;
  function consultTicket(state,text) {
    if(!state.started) return null;
    if(state.dayPlan && /(?:今日|犬山).*(?:行程|予定).*(?:戻|見|確認)/.test(text))
      return {...state.dayPlan,carry:airportCarry(state),ticketFocus:null,unanswered:'',change:''};
    if(state.ticketFocus && /(?:元の|今日の|犬山の|研修の)?(?:行程|予定|比較)(?:に戻|を見る|を見せ)|(?:戻る|戻って|もどる)/.test(text))
      return {...state,ticketFocus:null,unanswered:'',change:''};
    if(state.route.startsWith('commute/work/') && /いつまで|有効期限は|有効期間は|何日間/.test(text) && !newConditions.test(text)) {
      return {...state,ticketFocus:null,unanswered:'',fareQuestion:true,change:'セット券の有効期間を確認'};
    }
    if(!buyWords.test(text) || newConditions.test(text)) return null;
    const carrying=state.scene==='outing' && Boolean(state.carry) && /空港|セントレア/.test(text);
    const target=carrying?savedAirport(state):{...state,ticketFocus:null};
    if(!target) return null;
    if((target.scene!=='commute' && /研修|通学|定期|10枚セット/.test(text)) ||
       (target.scene!=='airport' && /空港|セントレア|特別車|指定席/.test(text)) ||
       (target.scene!=='outing' && /犬山|入城|城下町|公園|展望/.test(text))) return null;
    const offer=view({...target,ticketFocus:null,unanswered:''}).ticket;
    if(target.scene==='airport' && /特別車両券|ミューチケット|指定席/.test(text) && !/乗車券/.test(text)) {
      if(!target.route.endsWith('/seat')) return null;
      return clarification(target,'指定席は「公式で特別車の列車・座席を確認」から選べます。空港までの乗車券とは別に購入します。');
    }
    if(target.scene==='airport' && /バス/.test(text) && !offer?.deferred) return null;
    if(!offer) {
      if(state.route.startsWith('commute/work/') && view(state).fare?.winner==='ordinary')
        return clarification(state,'いまの予定なら、毎回普通運賃で乗る方が安くなります。日程が増えたらもう一度比べられます。');
      if(state.route==='outing/inuyama-plan' && state.context.inuyamaPlan?.preventTowerStairs)
        return clarification(state,'天守に入らない今回の行程には、入城券付きのきっぷを含めていません。城下町での昼食やお茶は予定に残せます。');
      return null;
    }
    return {...state,ticketFocus:carrying?'airport':'current',unanswered:'',change:''};
  }
  function apply(state,action) {
    if(!state || !Object.hasOwn(greetings,state.scene)) state=create();
    if(!action) return state;
    if(action.type==='choose') {
      if(!(view(state).choices || []).some(option=>option.id===action.id))return state;
      return optionResult(state,action.id);
    }
    if(action.type!=='say' || typeof action.text!=='string')return state;
    const text=action.text.trim().normalize('NFKC').slice(0,200);
    if(!text)return state;
    const purchase=consultTicket(state,text);
    if(purchase)return purchase;
    if(state.ticketFocus) {
      const revisitAirport=state.ticketFocus==='airport' && !/犬山|城下町|今日の行程/.test(text);
      const back=revisitAirport?savedAirport(state):state;
      if(revisitAirport && back) back.dayPlan={...state,carry:null,ticketFocus:null};
      state={...(back || state),ticketFocus:null,unanswered:''};
    }

    const excluded=Object.entries(deniedPlaces).filter(([,pattern])=>pattern.test(text)).map(([key])=>key);
    if(excluded.length && !/空港|研修|通学/.test(text)) {
      return transition(state,'outing',{excluded},'その行き先を候補から外しました。ほかの場所から選べます。','行き先の候補を変更');
    }
    if(/(?:別|ほか|他)の(?:行き先|場所|候補)|行き先を(?:比べ|選び直)|候補を比べ/.test(text) && state.scene==='outing')
      return transition(state,'outing',{},'犬山、栄、長久手から、今日の気分に合う景色を選んでください。','行き先を再選択');
    const result=window.CentxConversation?.resolve({text,route:state.route,context:state.context});
    if(!result) {
      return clarification(state,'もう少し教えてください。'+({outing:'どの場所で、どんな時間を過ごしたいですか。',airport:'どの駅やホテルから空港へ行きますか。',commute:'通う区間、往復回数、または学校で使う路線を教えてください。'})[state.scene]);
    }
    let {route,context,reply,change}=result;
    if(route==='home/confirm')return clarification(state,reply);
    // A new departure station does not change a seat preference the traveller already chose.
    if(/^airport\/(?:nagoya|kanayama)(?:\/seat)?$/.test(route) && state.scene==='airport'){
      const [,station]=route.split('/');
      const keepSeat=state.context.seatClass==='reserved' &&
        !/一般車|普通車|自由席|指定(?:席)?(?:は|を|が)?(?:しな|なし|不要|いらな|要らな|やめ)|予約(?:は|を)?(?:不要|やめ|しな)|指定席以外/.test(text);
      if(keepSeat){route='airport/'+station+'/seat';context={...context,seatClass:'reserved'};reply='';}
      if(state.context.busOrigin==='sakae') context={...context,busOrigin:'sakae'};
    }
    // The shared resolver can echo its remembered party even when the new words supplied no new detail.
    // Keep the actual itinerary until a change to the party or destination is recognized.
    if (route==='outing/with-company' && state.context.company && context.company) {
      const original = state.context.company;
      const updated = context.company;
      const hasNewDetail = Object.keys(updated).some(key => updated[key] !== original[key]);
      if (!hasNewDetail) {
        return clarification(state,'いまの予定を残しています。行き先、昼食やお茶の順番、移動の希望のうち、どこを変えましょうか。');
      }
      if (state.route==='outing/inuyama-plan' && updated.place==='inuyama') {
        route='outing/inuyama-plan';
        context=dayContext({...state.context,company:updated});
      }
    }
    if(route.startsWith('airport') && /明日|あした|今日|きょう/.test(text)){
      context.flightDay=/明日|あした/.test(text)?'明日':'今日';
    }
    if(route==='outing/park') {
      const returnRide=/往復|行き帰り|帰りも/.test(text) && !/片道|往復.{0,2}(?:しない|は不要)|帰りは別/.test(text);
      context.parkTicket=!!(returnRide && /リニモ|藤が丘/.test(text)) || (state.route===route && state.context.parkTicket && !declineBundle.test(text));
    }
    // The itinerary always carries the user's previous stops. The product also needs a matching return journey and admission.
    if(route==='outing/castle') {
      const c=dayContext(state.scene==='outing'?state.context:{});
      if(!c.inuyamaPlan.preventTowerStairs){
        c.inuyamaPlan.admission='yes';
        c.inuyamaPlan.order=c.inuyamaPlan.order.map(item=>item==='town'?'castle':item);
        c.inuyamaPlan.roundTrip=c.inuyamaPlan.roundTrip || wantsRoundTrip.test(text);
        c.inuyamaPlan.ticket=!!(c.inuyamaPlan.roundTrip && !c.company && !declineBundle.test(text));
      }
      route='outing/inuyama-plan';context=c;reply='';
      change=c.inuyamaPlan.ticket?'入城と往復のきっぷを追加':'天守への入場を追加';
    } else if(route==='outing/inuyama-plan') {
      const plan=context.inuyamaPlan;
      if(plan?.preventTowerStairs) change='天守を外して、城下町の立ち寄り先を残しました';
      else if(plan?.order?.[0]==='castle' && plan.order.includes('tea') && state.context.inuyamaPlan?.order?.[0]!=='castle') change='天守を先に、帰りに本町茶寮を追加';
      if(plan?.admission==='yes' && plan.roundTrip && !context.company && !declineBundle.test(text) && !plan.preventTowerStairs && wantsRoundTrip.test(text))plan.ticket=true;
    } else if(route==='outing/confirm' && ['townOnly','castlePlan'].includes(context.hold) && /犬山|城下町|天守|お城/.test(text)) {
      const c=dayContext(state.scene==='outing'?state.context:{},context.hold==='townOnly');
      if(/お茶|喫茶|カフェ/.test(text) && !c.inuyamaPlan.order.includes('tea')) c.inuyamaPlan.order.push('tea');
      return transition(state,'outing/inuyama-plan',c,'',context.hold==='townOnly'?'城下町の散策に変更':'犬山を行き先に選択');
    }
    return transition(state,route,context,reply,change);
  }

  function gallery(scene,lines,choices,suggestions,heroImage) {
    return {scene,stage:'choices',title:lines[0],speech:lines[1],choices,suggestions,hero:heroImage};
  }
  function destinationGallery(state) {
    return gallery('outing',['午後は、どこへ？','城下町で昼食、栄で街歩き、長久手で公園散策。写真から気になる行き先を選べます。'],
      outingChoices.filter(item=>!state.context.excluded?.includes(item.id)),
      ['犬山の城下町で昼食にしたい','雨なら屋内で過ごしたい'],photos.town);
  }
  function airportGallery() {
    return gallery('airport',['出発地を選んでください','栄・伏見からは空港バス、名古屋駅や金山駅からは鉄道を比べられます。'],
      airportChoices,['栄のホテルです。荷物が多いです','金山から電車に乗りたい'],photos.airport);
  }
  function workGallery() {
    return gallery('commute',['研修は、何往復ですか？','名鉄一宮と名鉄名古屋を往復する大人1人の例です。定期券を持っていない場合で比べましょう。'],
      workChoices,['名鉄一宮から名鉄名古屋へ2往復です','通学定期を調べたい'],photos.station);
  }
  function schoolGallery() {
    return gallery('commute',['学校へは、どう通いますか？','路線と学齢を組み合わせると、通学定期の手続きやバスの運賃を確かめられます。'],
      schoolChoices,['名鉄電車で高校に通います','小学生がらんらんバスで通学します'],photos.train);
  }
  function dayView(state) {
    const c=state.context,plan=c.inuyamaPlan || newDay();
    const restricted=!!(plan.preventTowerStairs || c.company?.avoidStairs);
    const entered=!restricted && plan.admission==='yes';
    const offer=entered && plan.roundTrip && plan.ticket && !c.company;
    const stops={
      lunch:row('','城下町で昼食','香味茶寮 壽俵屋 犬山井上邸'),
      castle:row('',entered?'犬山城の天守に入場':'犬山城の周辺を散策',entered?'天守から木曽川を望む':'木曽川沿いから天守を望む'),
      town:row('','本町通りを散策',restricted?'お店の入口や移動経路の段差を事前に確認':'町家が並ぶ通りを歩く'),
      tea:row('','本町茶寮でお茶','本町通りで抹茶や甘味を楽しむ')
    };
    const order=(plan.order || newDay().order).map(k=>k==='castle'&&restricted?'town':k).filter(k=>Object.hasOwn(stops,k));
    const times=order[0]==='castle'?['12:30','13:45','15:00','15:45']:['12:30','14:00','15:15','15:45'];
    const scope = restricted?'階段を避ける':entered?'天守に入場':plan.admission==='no'?'城下町を散策':'犬山城と城下町';
    const facts=[fact('行き先','犬山'),fact('過ごし方',scope)];
    if(plan.roundTrip)facts.push(fact('乗り方','名鉄名古屋から往復'));
    const rows=order.map((k,i)=>({...stops[k],label:times[i]}));
    let speech=offer?'名鉄名古屋から往復して天守に入るなら、犬山城下町きっぷが使えます。大人1人、1,840円です。':
      restricted?'天守を行程から外しました。城下町の立ち寄り先は残しています。お店の入口や途中の段差は事前にご確認ください。':
      order.includes('tea')?'城下町の行程に本町茶寮でのお茶を入れました。立ち寄る順番も変更できます。':
      '犬山の半日プランです。天守に入るか、城下町でお昼にするか、ご希望に合わせて順番を変えられます。';
    if(state.speech && !offer && !restricted) speech=state.speech;
    return {stage:'plan',kind:'itinerary',title:restricted?'城下町で過ごす午後':entered && order[0]==='castle'?'犬山城から始める午後':'犬山の半日プラン',
      speech,subtitle:'午後の行程・時刻は目安',hero:order[0]==='castle'?photos.castle:photos.town,facts,rows,
      ticket:offer?ticket('S20260200004','犬山城下町きっぷ（CentX版）',1840,'名鉄名古屋～犬山の往復、犬山城入場券引換券、城下町クーポン、有楽苑入苑割引。中学生以下の設定はありません。'):null,
      links:[restricted?link('犬山城の階段・設備を確認',urls.access):link('犬山の観光案内',urls.town)],
      suggestions:restricted?['城下町でお茶もしたい','別の行き先を比べたい']:
        offer?['このきっぷを買いたい','母と一緒です。階段は上れません','天守には入らず、城下町だけにしたい']:
        entered?['名鉄名古屋から往復。使えるきっぷは？','城下町を先に歩きたい']:
        ['先にお城に入って、帰りにお茶したい','名鉄名古屋から往復して、お城に入りたい'],
      summary:rows.map(r=>r.label+' '+r.value).join(' → ')+(offer?'／犬山城下町きっぷ '+money(1840):'')};
  }
  function otherPlaces(state,key) {
    if(key==='with-company') {
      const c=state.context.company || {};
      if(c.place==='inuyama'){
        const ctx=dayContext(state.context);
        if(c.meal===false && ctx.inuyamaPlan.order.includes('lunch'))ctx.inuyamaPlan.order=ctx.inuyamaPlan.order.filter(x=>x!=='lunch');
        return dayView({...state,context:ctx});
      }
      if(c.place!=='sakae' && c.place!=='park')return {...destinationGallery(state),speech:state.speech};
      key=c.place==='park'?'park':'sakae-plan';
    }
    if(key==='park'){
      const roundTrip=state.context.parkTicket===true;
      return {stage:'plan',kind:'itinerary',title:'リニモで、森と芝生の公園へ',hero:photos.park,
        speech:roundTrip?'藤が丘駅と愛・地球博記念公園駅を往復するなら、リニモ往復券は800円です。':'藤が丘からリニモで愛・地球博記念公園へ。行き帰りもリニモなら、往復券を確認できます。',
        facts:[fact('行き先','長久手'),fact('立ち寄り','愛・地球博記念公園')],
        rows:[row('移動','藤が丘 → 愛・地球博記念公園','名古屋から藤が丘までの運賃は別途'),row('散策','園内の遊歩道を歩く','有料施設は別途')],
        ticket:roundTrip?ticket('S20260800001','リニモ往復券',800,'藤が丘駅―愛・地球博記念公園駅間の往復の例。名古屋から藤が丘までの運賃と、有料施設の料金は含みません。'):null,
        links:[link('公園の利用案内',urls.park)],suggestions:['藤が丘から公園までリニモで往復したい','別の行き先を比べたい']};
    }
    const srt=key==='city', walking=key==='walk', tower=key==='tower';
    return {stage:'plan',kind:'itinerary',title:walking?'久屋大通公園を歩く':srt?'なごやSRTで、栄と展望台へ':tower?'栄の展望台で過ごす':'栄で、どんな午後に？',
      hero:photos.city,speech:walking?'今日は地上を歩く予定ですね。久屋大通公園からタワー周辺を散策できます。':srt?'なごやSRTで街を巡り、タワーにも上るなら、セット券を確認できます。':tower?'タワーの通常展望を公式サイトで確認できます。':'久屋大通公園を歩くか、タワーの展望台から街を眺めるか、選んでみてください。',
      facts:[fact('行き先','名古屋・栄'),fact('過ごし方',walking?'地上を散策':srt?'SRTと展望台':tower?'展望台':'街歩き・展望台')],
      rows:[row('立ち寄り',walking?'久屋大通公園':'中部電力 MIRAI TOWER',walking?'タワーを望む地上の散策':'展望台から栄の街並みを望む')],
      ticket:srt?ticket('S20260300025','なごやSRT＋展望チケット',1700,'大人の例。SRTの1DAYパスと通常展望のセット。SRTは原則金・土・日・月・祝日運行。対象日は公式商品詳細でご確認ください。'):null,
      links:[link('中部電力 MIRAI TOWERの案内',urls.tower)],suggestions:['栄を徒歩で、地上だけ散策したい','なごやSRTで巡って展望台にも上りたい']};
  }
  function comparisonView() {
    return {stage:'choices',kind:'comparison',title:'座席を取っておくなら？',hero:photos.seat,
      speech:'栄の空港バスは先着順です。名鉄名古屋まで移動すると、特別車の座席を選べます。',choices:comfortChoices,
      facts:[fact('出発','伏見・栄'),fact('希望','座席を指定')],
      rows:[row('直通バス','2,000円','伏見・栄から乗り換えなし。予約不可・満席時は乗車できません。購入は乗車後、降車まで。'),
        row('名駅から特別車','1,430円','乗車券980円＋特別車両券450円。栄・伏見から名鉄名古屋までの移動費は別途です。')],
      suggestions:['名鉄名古屋から、指定席のある電車にします','やっぱり栄からバスにする'],
      summary:'直通バス2,000円／名駅発の特別車1,430円。栄から名駅までの移動費は別途。'};
  }
  function airportPlan(state,key,detail) {
    if(key==='sakae')return {stage:'plan',kind:'journey',title:'栄から空港まで、直通で',hero:photos.bus,
      speech:'伏見・栄から、セントレアへ乗り換えなしです。空港バスは先着順です。乗車後、降車までにチケットを購入してください。',
      facts:[fact('乗り換え','なし'),fact('大人片道','2,000円')],
      rows:[row('乗車','伏見・栄の停留所','予約不可・満席時は乗車できません'),row('乗車後','セントレアへ','降車までに乗車券を購入')],
      ticket:{...ticket('T20261000003','伏見・栄―中部国際空港 片道券',2000,'チケットはバスに乗車してから、降車までに購入します。座席の予約はできません。'),deferred:true},
      links:[link('空港バスの時刻と乗り場',urls.bus)],
      suggestions:['座席を予約しておきたい','今日の午後は犬山で昼食にしたい'],
      summary:'伏見・栄から空港バスでセントレアへ。大人片道2,000円。乗車後、降車までに購入。'};
    const info=trainInfo[key],reserved=detail==='seat' || state.context.seatClass==='reserved';
    if(!info)return airportGallery();
    const total=info.fare+(reserved?450:0);
    const facts=[fact('出発',info.name),fact('座席',reserved?'特別車・指定席':'一般車'),fact('大人片道',money(total))];
    const rows=[row('乗車券',money(info.fare),info.name+' → 中部国際空港')];
    if(reserved)rows.push(row('特別車両券',money(450),'乗る列車と指定席を選択'));
    return {stage:'plan',kind:'journey',title:info.name+'から、'+(reserved?'指定席で空港へ':'電車で空港へ'),
      hero:reserved?photos.seat:photos.rail,speech:reserved?info.name+'から乗車券'+money(info.fare)+'と特別車両券450円で、合計'+money(total)+'です。':'一般車なら、'+info.name+'から中部国際空港駅まで大人片道'+money(info.fare)+'です。',
      facts,rows,ticket:ticket(info.product,info.name+'～中部国際空港 片道QRきっぷ',info.fare,
        '指定の対応改札で利用します。'+(reserved?'この商品は乗車券のみ。指定席の特別車両券450円は別に購入します。':'特別車を利用する場合は別途、特別車両券が必要です。')+(state.context.busOrigin==='sakae'?'栄・伏見から'+info.name+'駅までの移動費は別途です。':'')),
      links:reserved?[link('公式で特別車の列車・座席を確認',urls.seat),link('鉄道の空港アクセス',urls.airRail)]:[link('鉄道の空港アクセス',urls.airRail)],
      suggestions:['空港までの乗車券を買いたい',reserved?'やっぱり一般車にする':'座席を指定したい','今日の午後は犬山の城下町で昼食にしたい'],
      summary:info.name+' → 中部国際空港　'+(reserved?'指定席・合計':'一般車・')+money(total)};
  }
  function amountView(state,count) {
    const fare=state.context.fare || {};
    const late=Math.min(count,Math.max(0,Number(fare.afterPeriod) || 0)), inside=count-late;
    const standard=count*800, bundle=2800+late*800, buy=bundle<standard, gap=money(Math.abs(standard-bundle));
    const title=count+'往復なら、'+(buy?'10枚セット':'普通運賃');
    const standardNote='片道400円 × '+(count*2)+'回';
    const bundleNote=late?'セット2,800円＋期限後'+late+'往復 '+money(late*800):'片道10枚で2,800円。'+(10-count*2)+'枚残り';
    const latest=late?'期限を過ぎる'+late+'往復には、セット券を使えません。':'';
    return {stage:'plan',kind:'fare',title,hero:photos.train,
      speech:latest+count+'往復では、毎回の普通運賃が'+money(standard)+'、'+(late?'10枚セットと期限後の運賃を合わせて':'10枚セットが')+money(bundle)+'。'+(buy?'セット':'普通運賃')+'の方が'+gap+'安くなります。',
      subtitle:'名鉄一宮 ⇄ 名鉄名古屋・大人1人・定期券なし',
      facts:[fact('通う予定',count+'往復'),fact('期限内',inside+'往復'),fact('期限後',late+'往復')],
      rows:[row('毎回、普通運賃',money(standard),standardNote),row(late?'10枚セット＋期限後の運賃':'片道10枚セット',money(bundle),bundleNote)],
      ticket:buy?ticket('S20260300015','名古屋・金山 特別きっぷ（名鉄一宮駅発）',2800,'名鉄一宮⇄名鉄名古屋・金山の片道QR乗車券10枚。購入から60日目まで。使い始めたセットの残券は払い戻せません。'):null,
      links:[link('名鉄の回数券型きっぷの案内',urls.commuter)],
      suggestions:late?['最後の1回も期限内なら？','通学定期について知りたい']:buy?['このセットを買いたい','余ったきっぷはいつまで使える？','最後の1回は有効期限のあとなら？']:['あと1往復増えるかも','最後の1回は有効期限のあとなら？'],
      summary:count+'往復・期限内'+inside+'往復。普通運賃 '+money(standard)+' ／ '+(late?'セット＋期限後 ':'10枚セット ')+money(bundle),
      fare:{count,inside,late,ordinary:standard,bundle,winner:buy?'bundle':'ordinary',used:inside*2,remaining:10-inside*2}};
  }
  function schoolPlan(state,type) {
    const train=type==='train',free=type==='child',step=state.context.schoolStep;
    const title=train?'高校へ通う、名鉄の通学定期':free?'小学生のらんらんバス':'高校へ通う、らんらんバス';
    const speech=train?(step==='collect'?'審査が済んだら、駅の対応券売機などで通学定期を購入できます。':'名鉄電車の新規通学定期は、専用Webサービスで対象のmanaca定期券を申し込みます。学校の証明書類を用意してください。'):free?'東海市のらんらんバスは小学生以下の運賃が無料です。':'東海市のらんらんバスは1乗車100円。高校への通学には通勤・通学共通の全線定期もあります。';
    return {stage:'plan',kind:'school',title,speech,hero:train?photos.train:null,
      summary:train?'対象のmanaca通学定期は専用Webサービスで申請。学校の証明書類を用意し、審査後に駅で購入します。':free?'東海市のらんらんバスは小学生以下無料です。':'普通運賃は1乗車100円。通勤・通学共通の全線定期は1か月2,000円です。',
      facts:[fact('交通機関',train?'名鉄電車':'東海市らんらんバス'),fact('利用者',free?'小学生':'高校生')],
      rows:train?[row('申込み','学校の証明書類を用意','専用Webサービスで新規申請'),row('審査後','駅の対応券売機などで購入','対象駅と対応券売機は公式で確認')]:[row('運賃',free?'無料':'1乗車100円',free?'小学生以下':'通勤・通学共通')],
      ticket:!train&&!free?ticket('T20260300107','らんらんバス 全線定期',2000,'東海市循環バスの1か月定期。対象の路線を商品詳細でご確認ください。'):null,
      links:[train?link('名鉄の通学定期Web予約',urls.school):link('東海市のバスガイド',urls.cityBus)],
      suggestions:train?[step==='prepare'?'どこで受け取る？':'新規の通学定期は何を用意する？','一宮から名古屋へ研修で3往復したい']:['名鉄電車で高校に通います','研修で一宮から名古屋に3往復します']};
  }
  function confirmation(state) {
    const c=state.context;
    if(state.scene==='airport' && c.hold==='schedule'){
      const origin=c.lastOrigin;
      return {stage:'plan',kind:'guidance',title:'時刻と乗り場を確かめる',speech:state.speech,
        facts:c.flightTime?[fact('フライト',c.flightTime)]:[],
        hero:origin==='sakae'?photos.bus:photos.airport,
        rows:[],links:origin==='sakae'?[link('バスの時刻・乗り場',urls.bus)]:origin?[link('名鉄の時刻表',urls.timetable)]:[link('名鉄の時刻表',urls.timetable),link('空港バスの時刻表',urls.bus)],
        suggestions:['栄のホテルから空港までの運賃は？','金山から空港への料金を知りたい']};
    }
    const initial=state.scene==='commute'?(c.hold==='school'?schoolGallery():workGallery()):state.scene==='airport'?airportGallery():destinationGallery(state);
    // A clarifying question can keep a party's needs without treating a speculative fare as their recommendation.
    return {...initial,title:state.scene==='outing'?'おでかけの条件を確認':state.scene==='airport'?'出発地と乗り方を確認':'通う条件を確認',speech:state.speech || initial.speech,
      facts:c.company?.avoidStairs?[fact('希望','階段を避ける')]:[]};
  }
  function purchaseView(base,returnTo) {
    const product=base.ticket;
    const code=product.url.split('/').pop();
    let rows=[],speech=product.condition;
    if (code==='S20260200004') {
      rows=[row('区間','名鉄名古屋 ⇄ 犬山','名鉄電車の往復QR乗車券'),
        row('犬山で','犬山城入場券引換券','対象3店舗を選べる城下町クーポンと有楽苑の入苑割引も付きます。')];
      speech='往復と入城をまとめたきっぷです。城下町クーポンは、指定のお店から3店舗選べます。';
    } else if (Object.values(trainInfo).some(info=>info.product===code)) {
      const origin=base.facts.find(item=>item.label==='出発')?.value || '名鉄名古屋';
      const reserved=base.facts.some(item=>item.value==='特別車・指定席');
      rows=[row('区間',origin+' → 中部国際空港','対応改札にQRをかざして利用します。')];
      if(reserved) rows.push(row('指定席','特別車両券は別途450円','列車を選んで別に購入します。'));
      speech='こちらが空港までの片道QRきっぷです。'+(reserved?'指定席の特別車両券は別にお求めください。':'公式の商品ページで枚数を選べます。');
    } else if (code==='S20260300015') {
      rows=[row('区間','名鉄一宮 ⇄ 名鉄名古屋・金山','どちらの駅からも使える片道QR乗車券10枚'),
        row('この予定なら',base.fare.inside+'往復で'+base.fare.used+'枚使用','購入から60日目まで。使い始めたセットの残券は払い戻せません。')];
      speech='名鉄一宮発の「名古屋・金山 特別きっぷ」です。片道10枚で2,800円です。';
    } else if(product.deferred) {
      rows=[row('買うタイミング','乗車してから、降車まで','予約不可・先着順。乗車前には購入しません。')];
      speech='空港バスは乗れてから、降りるまでに購入します。こちらで乗車後の買い方を確認できます。';
    }
    return {scene:base.scene,stage:'plan',kind:'purchase',title:product.name,subtitle:'',
      ticket:product,speech,rows,facts:[],links:base.links?.filter(item=>item.url===urls.seat) || [],
      suggestions:[returnTo],summary:product.name+'　'+product.price+'。'+(rows[0]?.value||product.condition)};
  }
  function view(state) {
    if(!state || !Object.hasOwn(greetings,state.scene))state=create();
    const [scene,key,detail]=state.route.split('/');
    let data;
    if(!state.started) {
      const gallery=scene==='airport'?airportGallery():scene==='commute'?workGallery():destinationGallery(state);
      return {scene,stage:'welcome',...greetings[scene],choices:gallery.choices,suggestions:[examples(scene)[0].text],rows:[],facts:[],summary:''};
    }
    if(key==='confirm')data=confirmation(state);
    else if(scene==='outing'){
      if(!key || key==='choices')data=destinationGallery(state);
      else if(key==='inuyama-plan' || key==='castle')data=dayView(state);
      else data=otherPlaces(state,key);
    }else if(scene==='airport'){
      if(!key)data=airportGallery();
      else if(key==='seat-options')data=comparisonView();
      else data=airportPlan(state,key,detail);
    }else if(key==='school') data=detail?schoolPlan(state,detail):schoolGallery();
    else if(key==='work' && /^[1-5]$/.test(detail || '')) data=amountView(state,Number(detail));
    else data=workGallery();
    if(state.fareQuestion && data.fare){
      const expiry='購入から60日目までです。最後の往復も、その日までに乗れそうですか？';
      data={...data,speech:expiry,facts:[...data.facts,fact('利用期限','購入から60日目まで')],
        suggestions:['全部今月。セットで買おうかな','最後の1回は有効期限のあとなら？']};
    }
    if(state.carry && scene==='outing') {
      const {label,value,detail:tripDetail}=state.carry;
      data={...data,rows:[...(data.rows || []),row(label,value,tripDetail)],suggestions:[...(data.suggestions||[]),'空港のきっぷを買いたい'],
        summary:(data.summary || data.title)+' ／ '+label+' '+value+' '+tripDetail};
    }
    if(state.dayPlan && scene==='airport')
      data={...data,suggestions:[...(data.suggestions||[]),'今日の犬山の行程に戻る']};
    if(state.ticketFocus){
      const target=state.ticketFocus==='airport'?savedAirport(state):null;
      const base=target?view(target):{...data,scene};
      if(base.ticket) return purchaseView(base,state.ticketFocus==='airport'?'今日の犬山の行程に戻る':base.kind==='fare'?'運賃の比較に戻る':'予定に戻る');
    }
    const speech=state.unanswered || (key==='confirm' || state.context.excluded?.length ?state.speech:'') || data.speech;
    return {scene,rows:[],facts:[],legacyRoute:state.route,...data,speech,changed:state.change,summary:data.summary || data.title};
  }
  return Object.freeze({create,apply,view,examples});
})();
