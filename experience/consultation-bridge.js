'use strict';

// Loaded only in the same-origin consultation embedded by experience/index.html.
(() => {
  if (window.parent === window || !document.querySelector('#answer')) return;
  const clean = value => (value || '').replace(/\s+/g,' ').trim();
  const read = element => clean(element?.textContent);
  const textAt = (root, selector) => read(root.querySelector(selector));
  const textsAt = (root, selector) => [...root.querySelectorAll(selector)].map(read).filter(Boolean);
  const summary = () => {
    const answer = document.querySelector('#answer');
    if (!answer) return null;
    const lines = [];
    const add = line => { if (line && !lines.includes(line)) lines.push(line); };
    const context = textsAt(answer,'.context span').join('・');
    const day = answer.querySelector('.day-stops');
    const fare = answer.querySelector('.working-fares');
    const prep = answer.querySelector('.boarding-kit');
    const board = answer.querySelector('.route-board');
    const ticket = answer.querySelector('.ticket-heading');
    if (day) {
      add(context);
      add([...day.querySelectorAll('li')].map(stop =>
        [textAt(stop,'.visit-time'),textAt(stop,'h3')].filter(Boolean).join(' ')).join(' → '));
    } else if (fare) {
      add(textAt(fare,'.case-line').split('·').at(-1).trim() + '／' + textAt(fare,'.stepper strong'));
      add('普通運賃 ' + textAt(fare,'[data-fare-total="ordinary"]') + '・10枚セット' +
        (fare.querySelector('.expiry-table') ? '＋期限後の運賃 ' : ' ') + textAt(fare,'[data-fare-total="bundle"]'));
      add(textAt(fare,'.fare-conclusion>b'));
    } else if (prep) {
      add(textAt(prep,'.case-line') + '／' + textAt(prep,'.prep-total .money'));
      add([...prep.querySelectorAll('.prep-items li')].map(item =>
        [...item.querySelector('label>span:not(.check-shape)').childNodes]
          .filter(node=>node.nodeType===Node.TEXT_NODE).map(node=>clean(node.textContent)).join('')+
          ' '+textAt(item,'label>strong')
      ).join(' ＋ '));
    } else if (board) {
      add(textsAt(board,'.station b').join(' → ') + '／' + textAt(board,'.route-price .money'));
      add(textAt(answer,'.boarding p'));
    } else if (answer.querySelector('.mode-comparison')) {
      for (const mode of answer.querySelectorAll('.mode-option')) add(textAt(mode,'h2') + '／' + textAt(mode,'.money') + '。' + textAt(mode,'p'));
    } else if (answer.querySelector('.school-booking')) {
      add(textsAt(answer,'.school-booking li b').join(' → '));
    } else if (answer.querySelector('.school-result')) {
      add(context);
      add(textAt(answer,'.school-fare'));
      add(textAt(answer,'.reason'));
    } else if (answer.querySelector('.family-stop')) {
      add(context);
      add(textsAt(answer,'.family-stop h2').join(' → '));
    } else {
      add(textAt(answer,'.reason, .question>p'));
    }
    if (ticket) add(textsAt(ticket,':scope>b, :scope>.money').join('／'));
    if (ticket) add(textAt(answer,'.ticket-main>p'));
    const jointPlan = textsAt(document,'.itinerary .plan-stop');
    if (jointPlan.length) add(jointPlan.join('・'));
    const selected=answer.querySelector('.ticket .cta, .boarding .cta, .prep-items .cta, .fare-conclusion .cta, .school-result .cta');
    const product=selected && /^https:\/\/webticket\.meitetsu\.co\.jp\/webticket-user\/Product\/Detail\/[ST]\d+$/.test(selected.href)?
      {href:selected.href,label:read(selected)}:null;
    const image=answer.querySelector('.day-sheet figure img, .place-presentation figure img, .sakae-layout figure img, .company-board figure img');
    let picture=image?.getAttribute('src')?.match(/assets\/([a-z-]+)\.webp$/)?.[1] || '';
    if (board) picture=routeNow()==='airport' || routeNow()==='airport/sakae'?'bus':'rail';
    if (prep) picture=prep.querySelector('[data-prep="seat"]')?'reserved-seat':'rail';
    return {
      title:textAt(answer,'h1'),
      lines,
      product,
      picture,
      change:textAt(answer,'.update-note b'),
      latest:textAt(document,'#turn-slot .user-line'),
      suggestion:textAt(document,'#quick-replies [data-say]'),
      route:location.hash.slice(1),
      record:structuredClone(currentRecord())
    };
  };
  function restore(snapshot) {
    if (!snapshot?.record || !snapshot.route || !Array.isArray(snapshot.record.turns)) return;
    const id = 'experience-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
    travelMemory.set(id,structuredClone(snapshot.record));
    history.replaceState({consultation:id},'','#'+snapshot.route);
    render(false);
  }
  function submit(text,first=false) {
    const input = document.querySelector('#trip-input');
    if (!input || !text.trim()) return;
    if (first) {
      const fresh=window.CentxConversation.resolve({text});
      if(fresh && !fresh.route.endsWith('/confirm') && /研修|通勤|通学|学校|空港|セントレア|名古屋から半日/.test(text)) {
        history.replaceState({},'',location.pathname+location.search);
      }
      submitWords(text.trim().slice(0,90),true);
      return;
    }
    input.value = text.trim().slice(0,90);
    input.form.requestSubmit();
  }
  function announce() {
    window.dispatchEvent(new Event('consultation-updated'));
  }
  const observer = new MutationObserver(announce);
  observer.observe(document.querySelector('#main'),{childList:true,subtree:true});
  window.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
  window.CentxEmbedded={summary,restore,submit};
})()
