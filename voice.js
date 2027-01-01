// Say it: record yourself, hear yourself next to the phone's voice, and (where the phone can) check which words it understood.
// Recordings live in memory only. They are never saved or sent by this app, and closing the sheet deletes them.
const VOICE = (() => {
  /* ---------- Comparing what was heard with what was asked ---------- */
  const ONES = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const TENS = ['', '', '', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'], HUNDREDS = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
  const inWords = n => n < 30 ? ONES[n] : n < 100 ? TENS[n / 10 | 0] + (n % 10 ? ' y ' + ONES[n % 10] : '') : n === 100 ? 'cien' : n < 1000 ? HUNDREDS[n / 100 | 0] + (n % 100 ? ' ' + inWords(n % 100) : '') : n < 1e6 ? (n < 2000 ? '' : inWords(n / 1000 | 0) + ' ') + 'mil' + (n % 1000 ? ' ' + inWords(n % 1000) : '') : String(n);
  // Phones write numbers as digits, so turn them back into words
  const spell = t => t.replace(/(\d)[,\u202f ](?=\d{3}\b)/g, '$1').replace(/\$\s*(\d+)(\s*pesos)?/g, '$1 pesos').replace(/\d+/g, d => ` ${inWords(+d)} `);
  const tokens = t => spell(t.normalize('NFC')).match(/[\p{L}]+/gu) || [];
  // Words that sound alike in Mexico get the same key: b/v, s/z/soft c, ll/y, silent h. Soft r and the long roll stay different
  const key = w => {
    let k = w.toLowerCase(); if (/^(wey|guey|güey)$/.test(k)) return 'guei'; if (k === 'uno') k = 'un';
    return k.replace(/ñ/g, '1').replace(/gu(?=[eiéí])/g, '3').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ch/g, '2').replace(/h/g, '').replace(/ll/g, 'y').replace(/qu(?=[ei])/g, 'k').replace(/c(?=[ei])|z/g, 's').replace(/c/g, 'k').replace(/g(?=[ei])/g, 'j').replace(/3/g, 'g').replace(/v/g, 'b').replace(/y$/, 'i');
  };
  const NAMES = new Set(['ana', 'lupita', 'diego', 'beto', 'chela', 'toño', 'meche', 'ricardo', 'taco'].map(key));
  // Returns each asked-for word with whether it was heard. Names are never counted as missed
  function match(asked, heard) {
    const A = tokens(asked), H = tokens(heard), a = A.map(key), h = H.map(key);
    if (a.join('') === h.join('')) return { words: A.map(w => [w, true]), got: A.length, of: A.length };
    const proper = new Set([...asked.matchAll(/[\p{Ll},]\s(\p{Lu}\p{L}*)/gu)].map(x => x[1])); // capitals inside a sentence
    const L = Array.from({ length: a.length + 1 }, () => Array(h.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = h.length - 1; j >= 0; j--) L[i][j] = a[i] === h[j] ? 1 + L[i + 1][j + 1] : Math.max(L[i + 1][j], L[i][j + 1]);
    const hit = new Set(); for (let i = 0, j = 0; i < a.length && j < h.length;) { if (a[i] === h[j]) { hit.add(i); i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    const words = A.map((w, i) => [w, hit.has(i) || (A.length > 1 && (NAMES.has(a[i]) || proper.has(w)))]);
    return { words, got: words.filter(x => x[1]).length, of: A.length };
  }
  if (typeof document === 'undefined') return { match, key, inWords, tokens };

  /* ---------- The sheet ---------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const can = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.HTMLDialogElement);
  let checker = !!SR, misses = 0; // the word check switches itself off after two failures in a row
  const session = type => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch {} };
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // Long speeches are easier one sentence at a time
  const pieces = t => { const p = (t.match(/[^.!?…]+[.!?…]*/g) || []).map(x => x.trim()).filter(x => /\p{L}/u.test(x)); return tokens(t).length > 7 && p.length > 1 ? p : null; };
  function open(full, o, part = 0) {
    const { say, hush, hasVoice } = o, parts = pieces(full), text = parts && part < parts.length ? parts[part] : full, tips = o.tips(text);
    document.querySelector('#sayit')?.close();
    const d = document.createElement('dialog'); d.id = 'sayit'; d.setAttribute('aria-labelledby', 'say-t');
    const me = new Audio(); let url = '', rec = null, stream = null, ctx = null, timer = 0, raf = 0, sr = null, alive = true, busy = false, run = 0;
    d.innerHTML = `<div class="wrap"><div class="say-top"><h2 id="say-t">Say it</h2><button class="link" data-x>Close</button></div>
      ${parts ? `<div class="row say-parts" role="group" aria-label="Which part">${parts.map((_, i) => `<button class="pill" data-part-no="${i}" aria-pressed="${i === part}" aria-label="Sentence ${i + 1}">${i + 1}</button>`).join('')}<button class="pill" data-part-no="${parts.length}" aria-pressed="${part === parts.length}">All of it</button></div>` : ''}
      <p class="say-line" lang="es">${esc(text)}</p>
      <div class="row">${hasVoice ? '<button class="pill" data-model>Hear it</button><button class="pill" data-slow>Slowly</button>' : '<p class="quiet">This device has no Spanish voice, so you can only hear yourself.</p>'}</div>
      <button class="main" data-rec>Record yourself</button><i class="level" hidden><u></u></i>
      <p class="say-msg" role="status">Your recording stays on this phone and is deleted when you close this.</p>
      <div data-after hidden><div class="row"><button class="pill" data-me>Hear me</button>${hasVoice ? '<button class="pill" data-both>Me, then the phone</button>' : ''}</div></div>
      ${tips ? `<div class="bubble say"><h3>What to listen for</h3>${tips}</div>` : ''}
      ${SR ? `<div data-checkbox><h3>Which words come through?</h3><p class="quiet">Optional. Your phone listens and writes down what it understood. It may send your voice to Apple or Google to do that, and it makes mistakes. It never affects your pesos or progress.</p><button class="pill" data-check>Check my words</button><div data-heard role="status"></div></div>` : ''}</div>`;
    document.body.append(d); d.showModal();
    const q = s => d.querySelector(s), b = q('[data-rec]'), msg = t => q('.say-msg').textContent = t;
    const quiet = () => { run++; hush(); me.onended = null; me.pause(); };
    const lock = on => { busy = on; d.querySelectorAll('button').forEach(x => { if (!x.matches('[data-x],[data-rec],[data-check]')) x.disabled = on; }); };
    const release = () => { clearTimeout(timer); cancelAnimationFrame(raf); q('.level').hidden = true; stream?.getTracks().forEach(t => t.stop()); stream = null; ctx?.close().catch(() => {}); ctx = null; session('auto'); };
    const stop = () => { if (rec?.state === 'recording') rec.stop(); };
    const playMe = then => { quiet(); const n = run; me.currentTime = 0; me.onended = () => { if (n === run && then) setTimeout(() => n === run && then(), 350); }; me.play().catch(() => msg('That recording would not play. Try recording again.')); };

    async function record() {
      quiet(); lock(true); const c = q('[data-check]'); if (c) c.disabled = true; b.disabled = true; msg('Starting the microphone…');
      const fail = t => { release(); rec = null; lock(false); if (c) c.disabled = false; b.disabled = false; b.textContent = url ? 'Record again' : 'Record yourself'; b.classList.remove('on'); msg(t); };
      try {
        session('play-and-record');
        const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } });
        if (!alive) { s.getTracks().forEach(t => t.stop()); session('auto'); return; }
        stream = s; const chunks = []; let loud = 0, metered = false;
        try { // a level bar, and a way to notice silence
          ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state !== 'running') ctx.resume().catch(() => {});
          const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(s).connect(an); const buf = new Uint8Array(1024), bar = q('.level u'); q('.level').hidden = false;
          const tick = () => { if (!stream) return; if (ctx?.state === 'running') { metered = true; an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); loud = Math.max(loud, m); bar.style.width = Math.min(100, m * 1.6) + '%'; } raf = requestAnimationFrame(tick); }; tick();
        } catch {}
        rec = new MediaRecorder(s);
        rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
        rec.onerror = () => fail('The recording stopped unexpectedly. Try again.');
        rec.onstop = () => {
          const type = rec?.mimeType; release(); rec = null; if (!alive) return;
          if (!chunks.length) return fail('Nothing was recorded. Try again.');
          if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob(chunks, { type: type || chunks[0].type })); me.src = url;
          q('[data-after]').hidden = false; fail(metered && loud < 4 ? 'That came out almost silent. Move closer to the phone and try again.' : hasVoice ? 'Got it. Tap "Me, then the phone" and listen for the difference.' : 'Got it. Tap "Hear me" to listen.');
        };
        rec.start(); b.disabled = false; b.textContent = 'Stop'; b.classList.add('on'); msg('Recording. Say it now, then tap Stop.');
        timer = setTimeout(stop, Math.min(20, 5 + tokens(text).length * 1.2) * 1000);
      } catch (e) {
        fail(e.name === 'NotAllowedError' || e.name === 'SecurityError' ? 'The microphone is blocked. Allow it for this site in your phone or browser settings, then try again.' : e.name === 'NotFoundError' ? 'No microphone was found on this device.' : 'The microphone would not start. Close other apps that use it, then try again.');
      }
    }

    function check() {
      if (sr) { try { sr.stop(); } catch {} return; }
      quiet(); lock(true); b.disabled = true; const c = q('[data-check]'), out = q('[data-heard]'); let done = false; c.textContent = 'Listening. Say it now'; c.classList.add('on'); out.innerHTML = '';
      const mine = sr = new SR(); sr.lang = 'es-MX'; sr.maxAlternatives = 5; sr.interimResults = false; sr.continuous = false;
      const end = (html, missed) => {
        if (done) return; done = true; clearTimeout(t); try { mine.abort(); } catch {} sr = null; if (!alive) return;
        misses = missed ? misses + 1 : 0; lock(false); b.disabled = false; c.textContent = 'Check my words again'; c.classList.remove('on'); out.innerHTML = html;
        if (misses >= 2 || missed === 'off') { checker = false; c.hidden = true; out.innerHTML = `<p>${missed === 'off' ? "Your phone won't let this app check words." : "The word check isn't working reliably on this phone, so it's switched off for now."} Recording yourself and comparing by ear still works.</p>`; }
      };
      const t = setTimeout(() => end('<p>Your phone didn\'t answer. That is the phone, not you.</p>', true), 12000);
      sr.onresult = e => {
        const r = [...e.results[0]].map(x => x.transcript).filter(Boolean); if (!r.length) return;
        const best = r.map(h => [match(text, h), h]).sort((x, y) => y[0].got - x[0].got)[0], m = best[0], all = m.got === m.of;
        end(`<p class="say-words" lang="es">${m.words.map(([w, ok]) => ok ? esc(w) : `<mark>${esc(w)}</mark>`).join(' ')}</p><p>${all ? '<b>Your phone understood every word.</b> It can\'t judge your accent, so compare by ear too.' : `<b>It understood ${m.got} of ${m.of}.</b> It wrote: <span lang="es">${esc(best[1])}</span>. ${m.of === 1 ? 'Phones often mishear single words, so trust your ear first.' : 'The marked words may be yours to work on, or the phone\'s mistake. Compare them by ear.'}`}</p>`, false);
      };
      sr.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || e.error === 'language-not-supported') end('', 'off'); else if (e.error === 'network') end('<p>The word check needs the internet. Recording works without it.</p>', false); else end('<p>Your phone didn\'t catch anything.</p>', true); };
      sr.onend = () => setTimeout(() => end('<p>Your phone didn\'t catch anything.</p>', true), 300);
      try { sr.start(); } catch { end('', 'off'); }
    }

    d.onclick = e => {
      const x = e.target.closest('button'); if (!x) return;
      if (x.matches('[data-x]')) d.close();
      else if (x.matches('[data-rec]')) rec?.state === 'recording' ? stop() : !busy && record();
      else if (x.matches('[data-check]')) check();
      else if (busy) return;
      else if (x.dataset.partNo) { d.close(); d.remove(); open(full, o, +x.dataset.partNo); }
      else if (x.matches('[data-model]')) { quiet(); say(text); }
      else if (x.matches('[data-slow]')) { quiet(); say(text, true); }
      else if (x.matches('[data-me]')) playMe();
      else if (x.matches('[data-both]')) playMe(() => say(text));
    };
    const away = () => { if (document.hidden) stop(); }; document.addEventListener('visibilitychange', away);
    d.onclose = () => { alive = false; quiet(); if (rec) { rec.onstop = null; stop(); } release(); try { sr?.abort(); } catch {} sr = null; if (url) URL.revokeObjectURL(url); me.removeAttribute('src'); document.removeEventListener('visibilitychange', away); d.remove(); };
    if (!checker && q('[data-checkbox]')) q('[data-checkbox]').hidden = true;
    b.focus({ preventScroll: true });
  }
  return { can, open, match, pieces };
})();
if (typeof module !== 'undefined') module.exports = { VOICE };
