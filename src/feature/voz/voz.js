// src/feature/voz/voz.js
// 🎙️ Estudio de Voz & Pronunciación (0 API keys, 0 deps, SpeechSynthesis + SpeechRecognition opcional)
import { VOZ_BANCO } from '@semillas/vozBanco.js';
import {
  vozSoportada, listarVoces, getVoicePrefs, setVoicePrefs,
  hablar, hablarSecuencia, detenerVoz
} from '@widev/voz.js';
import { escHtml } from '@widev/mensajes.js';
import { debounce } from '@widev/reloj.js';
import es from './idioma/es.json';
import en from './idioma/en.json';

const DICTS = { es, en };
const getT = () => DICTS[document.documentElement.lang === 'en' ? 'en' : 'es'];

const normWord = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9ñ']/g, '')
  .replace(/^'+|'+$/g, '');

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const curr = [i];
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr;
  }
  return prev[b.length];
}

const similarity = (a, b) => {
  const max = Math.max(a.length, b.length);
  return max ? 1 - levenshtein(a, b) / max : 1;
};

function alignWords(targetTokens, spokenRaw) {
  const spoken = String(spokenRaw || '').split(/\s+/).map(normWord).filter(Boolean);
  let sIdx = 0;
  return targetTokens.map((tok) => {
    const tNorm = normWord(tok);
    if (!tNorm) return { word: tok, status: 'skip' };
    let best = { status: 'miss', score: 0, idx: -1 };
    const limit = Math.min(spoken.length, sIdx + 6);
    for (let j = sIdx; j < limit; j++) {
      const sc = similarity(tNorm, spoken[j]);
      if (sc > best.score) best = { status: sc === 1 ? 'ok' : sc >= 0.65 ? 'near' : 'miss', score: sc, idx: j };
      if (sc === 1) break;
    }
    if (best.status !== 'miss' && best.idx >= 0) sIdx = best.idx + 1;
    return { word: tok, status: best.status };
  });
}

export function init() {
  const root = document.getElementById('vozPage');
  if (!root || root.dataset.bound === 'true') return;
  root.dataset.bound = 'true';

  const $ = (id) => document.getElementById(id);
  const input = $('vzInput');
  const wordsBox = $('vzWordsBox');
  const wordPreview = $('vzWordPreview');
  const leftTitle = $('vzLeftTitle');
  const evalTitle = $('vzEvalTitle');
  const playBtn = $('vzPlayBtn');
  const shadowBtn = $('vzShadowBtn');
  const repeatBtn = $('vzRepeatBtn');
  const playStatus = $('vzPlayStatus');
  const voiceSel = $('vzVoiceSel');

  const recBtn = $('vzRecBtn');
  const micState = $('vzMicState');
  const transcript = $('vzTranscript');
  const evalBox = $('vzEvalBox');
  const evalPct = $('vzEvalPct');
  const evalFill = $('vzEvalFill');
  const cntOk = $('vzCntOk');
  const cntNear = $('vzCntNear');
  const cntMiss = $('vzCntMiss');
  const evalWords = $('vzEvalWords');
  const evalHint = $('vzEvalHint');
  const missedBtn = $('vzPracticeMissedBtn');

  const bankTabs = $('vzBankTabs');
  const bankGrid = $('vzBankGrid');

  const canTts = vozSoportada();
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;

  let activeLang = 'en';
  let activeCat = VOZ_BANCO[0].id;
  let modeToken = 0;
  let playingMode = '';
  let recognition = null;
  let isRecording = false;
  let micNoticeTimer = null;
  let missedQueue = [];

  const syncSeg = (id, attr, val) => {
    $(id)?.querySelectorAll(`[${attr}]`).forEach((b) => {
      b.classList.toggle('active', b.getAttribute(attr) === String(val));
    });
  };

  function syncEvalTitle() {
    const t = getT();
    const lName = activeLang === 'es' ? t.left.langEs : t.left.langEn;
    const rName = activeLang === 'es' ? t.right.langEs : t.right.langEn;
    if (leftTitle) leftTitle.textContent = `${t.left.title} ${lName}`;
    if (evalTitle) evalTitle.textContent = `${t.right.title} ${rName}`;
  }

  function fillVoices() {
    if (!voiceSel) return;
    if (!canTts) { voiceSel.hidden = true; return; }
    const prefs = getVoicePrefs();
    const saved = activeLang === 'es' ? prefs.voiceEs : prefs.voiceEn;
    const list = listarVoces(activeLang);
    voiceSel.innerHTML = `<option value="">${escHtml(getT().voiceAuto)}</option>` +
      list.map((v) => `<option value="${escHtml(v.voiceURI)}">${escHtml(v.name)}</option>`).join('');
    voiceSel.value = saved && list.some((v) => v.voiceURI === saved) ? saved : '';
  }

  function setStatus(txt) {
    if (!playStatus) return;
    playStatus.textContent = txt || '';
    playStatus.hidden = !txt;
  }

  function stopPlayback() {
    modeToken++;
    playingMode = '';
    detenerVoz();
    playBtn?.classList.remove('is-active');
    shadowBtn?.classList.remove('is-active');
    repeatBtn?.classList.remove('is-active');
    const pSpan = playBtn?.querySelector('span');
    const pIco = playBtn?.querySelector('i');
    if (pSpan) pSpan.textContent = getT().left.listenAll;
    if (pIco) pIco.className = 'fa-solid fa-play';
    setStatus('');
    root.querySelectorAll('.is-speaking').forEach((el) => el.classList.remove('is-speaking'));
  }

  function renderWords() {
    if (!wordsBox || !input) return;
    const tokens = input.value.trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) {
      wordsBox.innerHTML = `<span class="vz-empty">${escHtml(getT().left.emptyWords)}</span>`;
      return;
    }
    wordsBox.innerHTML = tokens.map((tok, i) =>
      `<button type="button" class="vz-word-chip" data-idx="${i}" data-word="${escHtml(tok)}">${escHtml(tok)}</button>`
    ).join('');
  }

  function renderBank() {
    if (!bankGrid) return;
    const cat = VOZ_BANCO.find((c) => c.id === activeCat) || VOZ_BANCO[0];
    const tip = getT().bank.speakTip;
    bankGrid.innerHTML = cat.items.map((it, i) => `
      <div class="vz-bank-item" data-say="${escHtml(it.text)}" data-lang="${cat.lang}" data-idx="${i}" title="${escHtml(tip)}">
        <div class="vz-bank-body">
          <strong>${escHtml(it.text)}</strong>
          <span>${escHtml(it.guide)}</span>
        </div>
        <span class="vz-bank-vol" aria-hidden="true">
          <i class="fa-solid fa-volume-high"></i>
        </span>
      </div>
    `).join('');
  }

  function runEvaluation() {
    const targetTxt = input?.value.trim() || '';
    const spokenTxt = transcript?.value.trim() || '';
    if (!evalBox || !targetTxt || !spokenTxt) {
      if (evalBox) evalBox.hidden = true;
      return;
    }
    const t = getT().right;
    const tokens = targetTxt.split(/\s+/).filter(Boolean);
    const aligned = alignWords(tokens, spokenTxt);
    const scored = aligned.filter((x) => x.status !== 'skip');
    const ok = scored.filter((x) => x.status === 'ok').length;
    const near = scored.filter((x) => x.status === 'near').length;
    const miss = scored.filter((x) => x.status === 'miss').length;
    const pct = scored.length ? Math.round(((ok + near * 0.5) / scored.length) * 100) : 0;

    evalBox.hidden = false;
    if (evalPct) evalPct.textContent = `${pct}%`;
    if (evalFill) {
      evalFill.style.width = `${pct}%`;
      evalFill.dataset.tier = pct >= 85 ? 'good' : pct >= 60 ? 'mid' : 'low';
    }
    if (cntOk) cntOk.textContent = `${ok} ${t.ok}`;
    if (cntNear) cntNear.textContent = `${near} ${t.near}`;
    if (cntMiss) cntMiss.textContent = `${miss} ${t.miss}`;
    if (evalWords) {
      evalWords.innerHTML = aligned.map((it) =>
        `<button type="button" class="vz-ev-chip is-${it.status}" data-word="${escHtml(it.word)}">${escHtml(it.word)}</button>`
      ).join('');
    }
    missedQueue = aligned.filter((x) => x.status === 'miss' || x.status === 'near').map((x) => x.word);
    if (missedBtn) missedBtn.hidden = !missedQueue.length || !canTts;
    if (evalHint) {
      evalHint.textContent = missedQueue.length ? t.hintClick : t.allGood;
      evalHint.hidden = !!(micState && !micState.hidden);
    }
  }

  function stopMic() {
    if (recognition) {
      try { recognition.abort(); } catch {}
      recognition = null;
    }
    isRecording = false;
    recBtn?.classList.remove('is-recording');
    const rSpan = recBtn?.querySelector('span');
    if (rSpan) rSpan.textContent = getT().right.recStart;
    if (micState && micState.dataset.sticky !== '1') micState.hidden = true;
    if (evalHint) evalHint.hidden = !!(micState && !micState.hidden);
  }

  function clearMicNotice() {
    clearTimeout(micNoticeTimer);
    micNoticeTimer = null;
    if (micState) { micState.dataset.sticky = '0'; micState.hidden = true; }
    if (evalHint) evalHint.hidden = false;
  }

  function setMicNotice(txt, sticky = false, isErr = false) {
    if (!micState) return;
    clearTimeout(micNoticeTimer);
    micNoticeTimer = null;
    micState.textContent = txt;
    micState.dataset.sticky = sticky ? '1' : '0';
    micState.classList.toggle('is-err', isErr);
    micState.hidden = !txt;
    if (evalHint) evalHint.hidden = !!txt;
    if (isErr && txt) {
      micNoticeTimer = setTimeout(clearMicNotice, 30000);
    }
  }

  // ── Controles de cabecera ──
  $('vzLangSeg')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-lang]');
    if (!b) return;
    stopPlayback();
    activeLang = b.getAttribute('data-lang');
    syncSeg('vzLangSeg', 'data-lang', activeLang);
    syncEvalTitle();
    fillVoices();
  });

  $('vzRateSeg')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rate]');
    if (!b) return;
    const rate = Number(b.getAttribute('data-rate'));
    setVoicePrefs({ rate });
    syncSeg('vzRateSeg', 'data-rate', rate);
  });

  voiceSel?.addEventListener('change', () => {
    setVoicePrefs(activeLang === 'es' ? { voiceEs: voiceSel.value } : { voiceEn: voiceSel.value });
  });

  if (canTts) {
    window.speechSynthesis.addEventListener?.('voiceschanged', fillVoices);
  }

  // ── Columna Izquierda ──
  const onInputDeb = debounce(() => { renderWords(); if (transcript?.value.trim()) runEvaluation(); }, 120);
  input?.addEventListener('input', () => { if (playingMode) stopPlayback(); onInputDeb(); });

  $('vzClearBtn')?.addEventListener('click', () => {
    stopPlayback();
    if (input) { input.value = ''; input.focus(); }
    renderWords();
  });

  $('vzSampleBtn')?.addEventListener('click', () => {
    stopPlayback();
    if (!input) return;
    input.value = activeLang === 'es' ? root.dataset.sampleEs : root.dataset.sampleEn;
    renderWords();
    if (transcript?.value.trim()) runEvaluation();
  });

  $('vzResetBtn')?.addEventListener('click', () => {
    stopPlayback();
    stopMic();
    if (wordPreview) wordPreview.textContent = '';
    if (micState) { micState.dataset.sticky = '0'; micState.hidden = true; }
    if (input) input.value = activeLang === 'es' ? root.dataset.sampleEs : root.dataset.sampleEn;
    if (transcript) transcript.value = '';
    if (evalBox) evalBox.hidden = true;
    missedQueue = [];
    renderWords();
  });


  wordsBox?.addEventListener('click', (e) => {
    if (!canTts) return;
    const chip = e.target.closest('.vz-word-chip');
    if (!chip) return;
    stopPlayback();
    const w = chip.dataset.word || '';
    if (wordPreview) wordPreview.textContent = w;
    chip.classList.add('is-speaking');
    hablar(w, {
      lang: activeLang,
      rate: Math.min(getVoicePrefs().rate, 1.0),
      onEnd: () => chip.classList.remove('is-speaking'),
      onError: () => chip.classList.remove('is-speaking')
    });
  });

  playBtn?.addEventListener('click', () => {
    if (!canTts) return;
    if (playingMode === 'all') { stopPlayback(); return; }
    const text = input?.value.trim();
    if (!text) return;
    stopPlayback();
    playingMode = 'all';
    playBtn.classList.add('is-active');
    const pSpan = playBtn.querySelector('span');
    const pIco = playBtn.querySelector('i');
    if (pSpan) pSpan.textContent = getT().left.stop;
    if (pIco) pIco.className = 'fa-solid fa-stop';
    hablar(text, {
      lang: activeLang,
      onEnd: stopPlayback,
      onError: stopPlayback
    });
  });

  shadowBtn?.addEventListener('click', () => {
    if (!canTts) return;
    if (playingMode === 'shadow') { stopPlayback(); return; }
    const text = input?.value.trim();
    if (!text) return;
    stopPlayback();
    playingMode = 'shadow';
    shadowBtn.classList.add('is-active');
    const tok = modeToken;
    const parts = text.split(/(?<=[.!?])\s+/).filter(Boolean);
    let idx = 0;
    const step = () => {
      if (tok !== modeToken) return;
      if (idx >= parts.length) { stopPlayback(); return; }
      const sentence = parts[idx++];
      setStatus(`${idx}/${parts.length}`);
      hablar(sentence, {
        lang: activeLang,
        onEnd: () => {
          if (tok !== modeToken) return;
          setStatus(getT().left.shadowWait);
          setTimeout(step, 2000);
        },
        onError: stopPlayback
      });
    };
    step();
  });

  repeatBtn?.addEventListener('click', () => {
    if (!canTts) return;
    if (playingMode === 'repeat') { stopPlayback(); return; }
    const text = (wordPreview?.textContent || input?.value || '').trim();
    if (!text) return;
    stopPlayback();
    playingMode = 'repeat';
    repeatBtn.classList.add('is-active');
    const tok = modeToken;
    let count = 0;
    const loop = () => {
      if (tok !== modeToken) return;
      if (count >= 3) { stopPlayback(); return; }
      count++;
      setStatus(`${count}/3`);
      hablar(text, {
        lang: activeLang,
        rate: 0.85,
        onEnd: () => { if (tok === modeToken) setTimeout(loop, 550); },
        onError: stopPlayback
      });
    };
    loop();
  });

  // ── Columna Derecha: Micrófono opcional & Evaluador ──
  recBtn?.addEventListener('click', () => {
    if (isRecording) { stopMic(); runEvaluation(); return; }
    if (!SpeechRec) { setMicNotice(getT().right.noMic, true, true); return; }
    stopPlayback();
    try {
      const rec = new SpeechRec();
      recognition = rec;
      rec.lang = activeLang === 'es' ? 'es-MX' : 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      let finalTxt = '';
      rec.onresult = (ev) => {
        let interim = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          const seg = ev.results[i][0].transcript;
          if (ev.results[i].isFinal) finalTxt += `${seg} `;
          else interim += seg;
        }
        if (transcript) transcript.value = (finalTxt + interim).trim();
        runEvaluation();
      };
      rec.onerror = (ev) => {
        const err = ev?.error || '';
        if (err === 'aborted') { stopMic(); return; }
        if (err === 'no-speech') {
          if (!transcript?.value.trim()) setMicNotice(getT().right.noSpeech, true, true);
          stopMic();
          return;
        }
        if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture') {
          setMicNotice(getT().right.micBlocked, true, true);
        }
        stopMic();
      };
      rec.onend = () => {
        if (isRecording) { stopMic(); runEvaluation(); }
      };
      isRecording = true;
      recBtn.classList.add('is-recording');
      const rSpan = recBtn.querySelector('span');
      if (rSpan) rSpan.textContent = getT().right.recStop;
      setMicNotice(getT().right.listening, false, false);
      rec.start();
    } catch {
      setMicNotice(getT().right.micBlocked, true, true);
      stopMic();
    }
  });

  transcript?.addEventListener('input', debounce(runEvaluation, 150));

  evalWords?.addEventListener('click', (e) => {
    if (!canTts) return;
    const chip = e.target.closest('.vz-ev-chip');
    if (!chip) return;
    stopPlayback();
    chip.classList.add('is-speaking');
    hablar(chip.dataset.word || '', {
      lang: activeLang,
      rate: 0.75,
      onEnd: () => chip.classList.remove('is-speaking'),
      onError: () => chip.classList.remove('is-speaking')
    });
  });

  missedBtn?.addEventListener('click', () => {
    if (!canTts || !missedQueue.length) return;
    stopPlayback();
    hablarSecuencia(
      missedQueue.map((text) => ({ text, lang: activeLang })),
      { pauseMs: 380, rate: 0.75 }
    );
  });

  // ── Banco Neutro ──
  bankTabs?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-cat]');
    if (!tab) return;
    activeCat = tab.getAttribute('data-cat');
    bankTabs.querySelectorAll('.vz-bank-tab').forEach((b) => b.classList.toggle('active', b === tab));
    renderBank();
  });

  bankGrid?.addEventListener('click', (e) => {
    const card = e.target.closest('.vz-bank-item');
    if (!card || !canTts) return;
    const text = card.dataset.say || '';
    const lang = card.dataset.lang || 'en';
    stopPlayback();
    card.classList.add('is-speaking');
    hablar(text, {
      lang,
      onEnd: () => card.classList.remove('is-speaking'),
      onError: () => card.classList.remove('is-speaking')
    });
  });

  document.addEventListener('astro:before-swap', () => {
    stopPlayback();
    stopMic();
    clearTimeout(micNoticeTimer);
    if (canTts) window.speechSynthesis.removeEventListener?.('voiceschanged', fillVoices);
  }, { once: true });

  syncSeg('vzRateSeg', 'data-rate', getVoicePrefs().rate);
  syncEvalTitle();
  fillVoices();
  renderWords();
  renderBank();
}

export default { init };
