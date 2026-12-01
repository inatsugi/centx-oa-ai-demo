/* Optional, device-provided Japanese speech for the interactive demo. */
(() => {
  'use strict';

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const synthesis = window.speechSynthesis;
  let input = null;
  let output = null;
  let listenTimeout = 0;
  let context = null;
  let manifest = null;
  let indexRequest = null;
  let activeClip = null;
  const buffers = new Map();
  const allowedScenes = new Set(['outing', 'airport', 'commute']);
  const audioUrl = file => new URL('media/' + file + '?v=20261201b', document.baseURI).href;

  function getIndex() {
    if (!indexRequest) {
      indexRequest = fetch(audioUrl('voice-index.json')).then(response => {
        if (!response.ok) throw Error('Missing voice index');
        return response.json();
      }).then(index => (manifest = index)).catch(() => { indexRequest = null; return null; });
    }
    return indexRequest;
  }

  function prepareExample(scene) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || !allowedScenes.has(scene)) return Promise.resolve(false);
    try {
      if (!context || context.state === 'closed') context = new Context();
      // Mobile browsers require the initial resume to occur inside the play-button gesture.
      const running = context.state === 'running' ? Promise.resolve() : context.resume();
      if (!buffers.has(scene)) {
        buffers.set(scene, fetch(audioUrl('voice-' + scene + '.m4a')).then(response => {
          if (!response.ok) throw Error('Missing example audio');
          return response.arrayBuffer();
        }).then(bytes => context.decodeAudioData(bytes)).catch(() => {
          buffers.delete(scene);
          return null;
        }));
      }
      return Promise.all([running, getIndex(), buffers.get(scene)])
        .then(([, index, buffer]) => Boolean(context.state === 'running' && index && buffer))
        .catch(() => false);
    } catch {
      return Promise.resolve(false);
    }
  }

  function exampleCaption(scene, turn, role) {
    return manifest?.[scene]?.[turn]?.[role]?.text || '';
  }

  function finishClip(clip, complete, error) {
    if (activeClip !== clip) return;
    activeClip = null;
    clearTimeout(clip.timer);
    if (clip.source) {
      clip.source.onended = null;
      try { clip.source.stop(); } catch { /* A clip can already be over. */ }
      clip.source.disconnect();
    }
    clip.resolve(complete);
    if (complete) clip.events.onEnd?.();
    else if (error) clip.events.onError?.('音声を再生できませんでした。字幕でご覧ください。');
  }

  // Each example uses two recorded Japanese voices. Live questions use device speech.
  function playExample(scene, turn, role, events = {}) {
    stop();
    return new Promise(resolve => {
      const clip = {resolve, events, source:null, timer:0};
      activeClip = clip;
      clip.timer = setTimeout(() => finishClip(clip, false, true), 4800);
      prepareExample(scene).then(ready => {
        if (activeClip !== clip) return;
        const cue = manifest?.[scene]?.[turn]?.[role];
        if (!ready || !cue) { finishClip(clip, false, true); return; }
        buffers.get(scene).then(buffer => {
          if (activeClip !== clip || !buffer) return;
          clearTimeout(clip.timer);
          try {
            const source = context.createBufferSource();
            clip.source = source;
            source.buffer = buffer;
            source.connect(context.destination);
            source.onended = () => finishClip(clip, true);
            source.start(0, cue.offset, cue.duration);
            clip.timer = setTimeout(() => finishClip(clip, false, true), cue.duration * 1000 + 1400);
            events.onStart?.();
          } catch { finishClip(clip, false, true); }
        });
      }).catch(() => finishClip(clip, false, true));
    });
  }

  const canListen = () => Boolean(window.isSecureContext && typeof Recognition === 'function');
  const canSpeak = () => Boolean(synthesis && typeof window.SpeechSynthesisUtterance === 'function');

  function stop() {
    if (activeClip) finishClip(activeClip, false, false);
    window.clearTimeout(listenTimeout);
    if (input) {
      const previous = input;
      input = null;
      try { previous.abort(); } catch { /* May already be stopped by the browser. */ }
    }
    if (output) {
      output = null;
      synthesis.cancel();
    }
  }

  function listen({onStart, onText, onEnd, onError} = {}) {
    stop();
    if (!canListen()) {
      onError?.('このブラウザでは文字で相談できます。');
      return false;
    }
    let engine;
    try { engine = new Recognition(); } catch {
      onError?.('マイクを起動できませんでした。文字でも相談できます。');
      return false;
    }
    engine.lang = 'ja-JP';
    engine.continuous = false;
    engine.interimResults = true;
    engine.maxAlternatives = 1;
    input = engine;
    let received = false;

    function finish(error) {
      if (input !== engine) return;
      input = null;
      window.clearTimeout(listenTimeout);
      if (error) onError?.(error);
      else onEnd?.();
    }

    engine.onstart = () => { if (input === engine) onStart?.(); };
    engine.onresult = event => {
      if (input !== engine) return;
      const pieces = Array.from(event.results);
      const words = pieces.map(result => result[0]?.transcript || '').join('').trim();
      if (!words) return;
      const finished = pieces.every(result => result.isFinal);
      if (finished) received = true;
      onText?.(words, finished);
    };
    engine.onerror = event => {
      const reasons = {
        'not-allowed':'マイクの利用が許可されていません。文字でも相談できます。',
        'service-not-allowed':'この環境では音声入力を利用できません。文字で相談できます。',
        'audio-capture':'マイクが見つかりません。文字でも相談できます。',
        'no-speech':'声を聞き取れませんでした。もう一度話すか、文字で入力してください。',
        'network':'音声認識に接続できません。文字で相談できます。'
      };
      finish(reasons[event.error] || '音声を聞き取れませんでした。文字でも相談できます。');
    };
    engine.onend = () => finish(received ? '' : '声を聞き取れませんでした。文字でも相談できます。');
    listenTimeout = window.setTimeout(() => {
      finish('聞き取りを終了しました。もう一度話すか、文字で入力してください。');
      try { engine.abort(); } catch { /* Already ended. */ }
    }, 18000);
    try { engine.start(); } catch {
      finish('音声入力を開始できませんでした。文字でも相談できます。');
      return false;
    }
    return true;
  }

  function speak(text, {onStart, onEnd, onError} = {}) {
    stop();
    if (!canSpeak() || !String(text || '').trim()) {
      onError?.('読み上げを利用できません。画面の字幕でご覧ください。');
      return false;
    }
    const message = new SpeechSynthesisUtterance(String(text));
    message.lang = 'ja-JP';
    message.rate = 1.04;
    const voices = synthesis.getVoices().filter(voice => /^ja(?:[-_]|$)/i.test(voice.lang));
    const voice = voices.find(item => item.default) || voices.find(item => item.localService) || voices[0];
    if (voice) message.voice = voice;
    output = message;
    message.onstart = () => { if (output === message) onStart?.(); };
    message.onend = () => {
      if (output !== message) return;
      output = null;
      onEnd?.();
    };
    message.onerror = () => {
      if (output !== message) return;
      output = null;
      onError?.('読み上げを利用できません。画面の字幕でご覧ください。');
    };
    try {
      synthesis.speak(message);
    } catch {
      output = null;
      onError?.('読み上げを利用できません。画面の字幕でご覧ください。');
      return false;
    }
    return true;
  }

  window.addEventListener('pagehide', stop);
  window.CentxVoice = Object.freeze({canListen, canSpeak, listen, speak, stop, prepareExample, playExample, exampleCaption});
})();
