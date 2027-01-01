'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const cap = s => s[0].toUpperCase() + s.slice(1);

/* ---------- Everything that can be learned, as one list ---------- */
const byId = {};
const add = (id, game, u, d) => { byId[id] = { id, game, u, d }; };
WORDS.forEach(w => add('w:' + w.id, 'bet', w.u, w));
WORDS.filter(w => w.pl).forEach(w => add('p:' + w.id, 'stall', w.u, w));
VERBS.forEach(v => v.f.forEach((_, i) => add('v:' + v.id + '-' + i, 'combi', v.u, { v, i })));
LINES.forEach(l => add('l:' + l.id, 'line', l.u, l));
GOSSIP.forEach(g => add('g:' + g.id, 'gossip', g.u, g));
const ALL = Object.values(byId);

/* ---------- Saved progress and the memory schedule ---------- */
const KEY = 'tianguis-v1', MIN = 60e3, DAY = 864e5;
const WAIT = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 35 * DAY, 90 * DAY, 180 * DAY], MASTERED = WAIT.length - 1;
const freshStory = () => ({ at: 0, name: '', clock: CHAPTER.start, flags: {}, gold: {}, done: false, help: true, plain: false, open: {}, seen: {}, poked: {}, trial: {}, own: {}, goal: '', me: { made: false, skin: 2, hair: 'corto', color: 'negro', top: 1, end: 'o', eyes: 'redondos', eye: 'negro', brows: 'natural', nose: 'chica', mouth: 'alegre', mark: '', beard: '', outfit: 'playera', hat: '', glasses: '', neck: '', ears: '', pet: '', petName: '' } });
const STORY = [...SCENES, ...SECRETS];
// Everything there is to poke at in the chapter, and which secrets are open
const SPOTS = SCENES.flatMap(x => x.beats.filter(b => b.look).flatMap(b => b.spots.map((_, i) => x.id + i)));
function unlock(t) {
  const f = t.flags, before = Object.keys(t.open).length;
  if (t.done) {
    t.open.corbata = true;
    if (f.kind && f.lic && !f.rude && !f.accused && !f.harsh) t.open.cocina = true;
    if ([f.rude, f.accused, f.harsh].filter(Boolean).length >= 2) { t.open.juicio = true; t.trial = { rude: !!f.rude, accused: !!f.accused, harsh: !!f.harsh, waited: !!f.waited }; }
  }
  if (SPOTS.every(k => t.poked[k])) t.open.paloma = true;
  return Object.keys(t.open).length > before;
}
const cleanName = n => String(n || '').replace(/[^\p{L} -]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 14);
const fresh = () => ({ items: {}, pesos: 20, unit: 0, late: [0, 0], slips: {}, away: 0, story: freshStory() });
let S = fresh(), R = null;
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // so words like constructor don't count as real keys
const clean = o => {
  const s = fresh(), num = x => Number.isFinite(x) ? x : 0;
  if (!o || typeof o !== 'object') return s;
  for (const id in o.items || {}) if (own(byId, id) && o.items[id]) { const x = o.items[id]; s.items[id] = { b: Math.min(MASTERED, Math.max(0, Math.floor(num(x.b)))), due: num(x.due) }; }
  s.pesos = Math.max(0, num(o.pesos)); s.unit = [0, 1, 2].includes(o.unit) ? o.unit : 0;
  s.late = [num(o.late?.[0]), num(o.late?.[1])]; s.away = num(o.away) > 0 && Object.keys(s.items).length ? Math.min(Date.now(), o.away) : 0;
  for (const k in SLIPS) if (num(o.slips?.[k]) > 0) s.slips[k] = num(o.slips[k]);
  const t = o.story || {}; s.story.at = Math.min(SCENES.length, Math.max(0, Math.floor(num(t.at)))); s.story.name = cleanName(t.name); s.story.clock = num(t.clock) || CHAPTER.start; s.story.done = !!t.done; s.story.help = t.help !== false;
  for (const f of ['rude', 'waited', 'accused', 'kind', 'harsh', 'late', 'sus_beto', 'sus_tono', 'sus_diego', 'sus_chela', 'lic']) if (t.flags?.[f]) s.story.flags[f] = true;
  STORY.forEach(x => { if (t.gold?.[x.id]) s.story.gold[x.id] = true; });
  SECRETS.forEach(x => { for (const k of ['open', 'seen']) if (t[k]?.[x.id]) s.story[k][x.id] = true; });
  for (const k of SPOTS) if (t.poked?.[k]) s.story.poked[k] = true;
  for (const f of ['rude', 'accused', 'harsh', 'waited']) if (t.trial?.[f]) s.story.trial[f] = true;
  [...SHOP, ...LOTS, ...MINE].forEach(x => { if (t.own?.[x.id]) s.story.own[x.id] = true; });
  if (SHOP.some(x => x.id === t.goal)) s.story.goal = t.goal;
  const m = t.me, d = s.story.me;
  if (m && typeof m === 'object') { d.made = !!m.made; if (SKINS[+m.skin]) d.skin = +m.skin; if (TOPS[+m.top]) d.top = +m.top; if (own(COLORS, m.color)) d.color = m.color; if (own(EYES, m.eye)) d.eye = m.eye; if (m.end === 'a') d.end = 'a';
    for (const k in LOOKS) if (own(LOOKS[k], m[k])) d[k] = m[k];
    const old = { gorra: 'hat', lentes: 'glasses', paliacate: 'neck', aretes: 'ears' }[m.wear]; if (old) d[old] = m.wear; // saves from before version 17
    d.petName = cleanName(m.petName); }
  s.story.plain = !!t.plain; if (s.story.done) unlock(s.story);
  return s;
};
// A save that can't be read is set aside, not overwritten
{ let raw = null; try { raw = localStorage.getItem(KEY); S = clean(JSON.parse(raw)); } catch { try { if (raw) localStorage.setItem(KEY + '-damaged', raw); } catch {} } }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); $('#unsaved')?.remove(); } catch { unsaved(); } };
// Private windows and full phones can refuse to save. Say so once, rather than lose progress in silence
let warned = false;
function unsaved() {
  if (warned) return; warned = true; const n = document.createElement('button'); n.id = 'unsaved'; n.className = 'notice'; n.setAttribute('role', 'alert');
  n.textContent = "Your progress isn't being saved. This happens in private windows or when the phone is out of space. Tap to hide."; n.onclick = () => n.remove(); ($('dialog[open]') || document.body).append(n);
}
// Open in two windows: take the newest progress, so an old window can't overwrite it
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { S = clean(JSON.parse(e.newValue)); dress(); if ($('.tabs') && !$('dialog[open]')) home(); } catch {} });
const box = id => S.items[id]?.b ?? 0;

// A right answer moves an item up only when it was due, so cramming cannot fake a strong memory.
const TOPIC = {}; Object.entries({ serestar: 'g9 g10 g15 g19 l5 l9 l10 l15 l17 l24', tener: 'g3 g11 l3 l12', genero: 'g2 g4 g6', plural: 'g1 g7 g13 l2 l14', al: 'g17 l19', usted: 'l1 l8 l20 l22', derecho: 'g23' }).forEach(([t, ids]) => ids.split(' ').forEach(i => TOPIC[i] = t));
const topicOf = id => TOPIC[id.slice(2)] || (/^w:derech/.test(id) ? 'derecho' : id[0] === 'v' ? 'verbo' : null);
const slip = (t, n = 1) => { if (t) S.slips[t] = Math.max(0, (S.slips[t] || 0) + n); };
function grade(id, ok, climb = true) {
  slip(topicOf(id), ok ? -.5 : 1);
  const now = Date.now(), old = S.items[id], b = old?.b ?? 0, due = !old || old.due <= now;
  if (S.away && old) return save(); // on vacation nothing already met moves up or down
  if (old && b >= 2 && due) { S.late[1]++; if (ok) S.late[0]++; }
  if (ok && climb && due) S.items[id] = { b: Math.min(MASTERED, b + 1), due: now + WAIT[Math.min(MASTERED, b + 1)] };
  else if (ok) S.items[id] = { b, due: due ? now + 10 * MIN : old.due };
  else S.items[id] = { b: Math.floor(b / 2), due: now };
  save();
}

// Pay follows memory: most for what you kept for a day or more, a little for new things, almost nothing for cramming
const isDue = id => !S.items[id] || (!S.away && S.items[id].due <= Date.now());
const kept = id => box(id) >= 2 && isDue(id);
const worth = id => kept(id) ? 6 : isDue(id) ? 2 : 1;

// The next thing the player is saving for
const goal = () => SHOP.find(x => x.id === S.story.goal && !S.story.own[x.id]) || SHOP.find(x => !S.story.own[x.id]);
const goalLine = () => { const g = goal(); if (!g) return ''; const left = g.price - S.pesos; return `<div class="goal-box"><p><b>${left > 0 ? `$${left} more` : 'You can afford it'}</b>: ${g.en} for ${g.to}</p><i><u style="width:${Math.min(100, Math.round(S.pesos / g.price * 100))}%"></u></i></div>`; };

/* ---------- Building a round ---------- */
// Reviewing and learning are kept apart. A review round holds only things already met; a learning round holds only new ones.
const REVIEW = 12, FULL = 14;
// How many new things at once. Slower while reviews wait, and none at 14, or they pile up faster than anyone can clear them
const batch = () => { const n = dueCount(); if (S.away) return 0; return n < 6 ? 5 : n < FULL ? 3 : 0; };
const kindOf = id => ({ w: 'w', p: 'w', l: 'l', g: 'l', v: 'v' })[id[0]]; // words, phrases, verbs
const KINDS = [['w', 'Words'], ['l', 'Phrases'], ['v', 'Verbs']];
const dueList = kind => { const now = S.away ? -1 : Date.now(); return ALL.filter(x => S.items[x.id]?.due <= now && (!kind || kindOf(x.id) === kind)); };
// What is still new in the chosen topic. Market orders wait until their word has been met
const newList = kind => ALL.filter(x => !S.items[x.id] && x.u === S.unit && (!kind || kindOf(x.id) === kind) && (x.id[0] !== 'p' || S.items['w:' + x.id.slice(2)]));
const metIn = game => ALL.some(x => x.game === game && S.items[x.id]);
function build({ mode, kind, game }) {
  if (mode === 'learn') {
    const lanes = {}, out = []; for (const g of ['bet', 'stall', 'combi', 'line', 'gossip']) lanes[g] = newList(kind).filter(x => x.game === g); lanes.combi = shuffle(lanes.combi);
    // Take turns between the games, words a little more often; start somewhere different each round
    const order = ['bet', 'stall', 'bet', 'combi', 'line', 'bet', 'gossip', 'combi'], at = Object.keys(S.items).length % order.length;
    for (let k = 0; k < 48 && out.length < batch(); k++) { const l = lanes[order[(at + k) % order.length]]; if (l.length) out.push(l.shift()); }
    return mix(out).map(x => x.id);
  }
  const fits = x => (!game || x.game === game) && (!kind || kindOf(x.id) === kind);
  const due = dueList().filter(fits).sort((a, b) => S.items[a.id].due - S.items[b.id].due);
  if (due.length) return mix(due.slice(0, REVIEW)).map(x => x.id);
  // Nothing due: practise the weakest, and leave mastered ones in peace unless there is nothing else
  const met = ALL.filter(x => S.items[x.id] && fits(x)), open = met.filter(x => box(x.id) < MASTERED);
  return mix((open.length ? open : met).sort((a, b) => box(a.id) - box(b.id) || S.items[a.id].due - S.items[b.id].due).slice(0, game ? 8 : REVIEW)).map(x => x.id);
}
const dueCount = () => { const now = S.away ? -1 : Date.now(); return Object.values(S.items).filter(x => x.due <= now).length; };
function mix(q) { // never the same game twice running if it can be helped
  const out = []; q = [...q];
  while (q.length) { const last = out.at(-1)?.game; let i = q.findIndex(x => x.game !== last); if (i < 0) i = 0; out.push(q.splice(i, 1)[0]); }
  return out;
}
// With no choice made: reviews if any are due, then new things, then extra practice
const auto = () => ({ mode: dueCount() || !newList().length ? 'review' : 'learn' });
function start(pick) {
  if (S.away) return go('practice', true); // the vacation card there explains how to come back
  const o = pick || auto(), list = build(o); if (!list.length) return home();
  R = { ...o, q: list, fresh: list.filter(id => !S.items[id]), extra: o.mode !== 'learn' && S.items[list[0]].due > Date.now(), i: 0, n: 0, miss: [], won: 0 }; next();
}
/* ---------- Vacation: reviews stop, then pick up where they were ---------- */
const span = ms => { const d = Math.floor(ms / DAY), h = Math.floor(ms / 36e5); return d ? `${d} ${d === 1 ? 'day' : 'days'}` : h ? `${h} ${h === 1 ? 'hour' : 'hours'}` : 'less than an hour'; };
function leaveTown() { if (S.away || !Object.keys(S.items).length) return; S.away = Date.now(); save(); home(); $('#back')?.focus({ preventScroll: true }); }
function comeBack() {
  if (!S.away) return; const now = Date.now(), gap = Math.max(0, now - S.away);
  // Push every date back by the time away. Words first met during the vacation (in the story) keep their own dates
  for (const x of Object.values(S.items)) if (x.due - WAIT[x.b] < S.away) x.due += gap;
  S.away = 0; save(); const n = dueCount();
  saved = `Welcome back. ${n ? `${n} ${n === 1 ? 'review is' : 'reviews are'} ready. Nothing piled up.` : 'Nothing is due yet.'}${gap > 7 * DAY ? ' Some words may feel rusty after a long break. That is normal: a miss just brings the word back sooner.' : ''}`;
  home(); saved = '';
}
// Every answer is saved as it is given, so leaving early loses nothing. Say so.
let saved = '';
function leave() {
  const { n, won, fresh } = R, met = fresh.filter(id => S.items[id]).length, bits = [];
  if (n) bits.push(`${n} ${n === 1 ? 'answer' : 'answers'} counted${won ? `, $${Math.abs(won)} ${won > 0 ? 'earned' : 'lost'}` : ''}`); if (met) bits.push(`${met} new ${met === 1 ? 'one' : 'ones'} added to your library`);
  saved = bits.length ? `Saved. ${bits.join('. ')}.` : ''; home(); saved = '';
}
function again(id, gap = 3) { R.q.splice(Math.min(R.q.length, R.i + gap), 0, id); }

/* ---------- Speech ---------- */
let voice = null, canTalk = 'speechSynthesis' in window, turn = 0, utter = null;
// Phones sometimes report an empty voice list for a moment, so never swap a working voice for nothing
const findVoice = () => { try { const v = speechSynthesis.getVoices().filter(x => /^es/i.test(x.lang)); voice = v.find(x => /es[-_]MX/i.test(x.lang)) || v.find(x => /es[-_](US|419)/i.test(x.lang)) || v[0] || voice; } catch {} };
if (canTalk) { findVoice(); try { speechSynthesis.addEventListener('voiceschanged', findVoice); } catch {} }
// Phone voices can jam: cancel() then speak() in the same breath may be dropped, and one jammed line blocks every later one.
// So: cancel only when something is queued, pause a moment after it, check that speech began, and if not, reset and try once more.
function say(t, slow, pitch = 1) {
  if (!canTalk || !voice) return;
  const mine = ++turn, sy = speechSynthesis;
  const speak = tries => {
    if (mine !== turn) return;
    let began = false; const u = utter = new SpeechSynthesisUtterance(t.replace(/\p{Lu}{2,}/gu, w => w.toLowerCase()));
    u.voice = voice; u.lang = voice.lang; u.rate = slow ? .6 : .9; u.pitch = pitch;
    u.onstart = u.onend = u.onboundary = () => { began = true; quietNote(false); };
    try { if (sy.paused) sy.resume(); sy.speak(u); } catch {}
    let waited = 0;
    const watch = setInterval(() => {
      if (sy.speaking && !sy.pending) began = true;
      if (began || mine !== turn) return clearInterval(watch);
      if ((waited += 100) < 2500) return;
      clearInterval(watch);
      if (document.hidden) return;
      try { sy.cancel(); sy.resume(); } catch {}
      if (tries) { findVoice(); setTimeout(() => speak(tries - 1), 250); } else quietNote(true);
    }, 100);
  };
  if (sy.speaking || sy.pending) { try { sy.cancel(); } catch {} setTimeout(() => speak(1), 80); } else speak(1);
}
const hush = () => { turn++; try { speechSynthesis.cancel(); } catch {} };
function quietNote(on) {
  let n = $('#quiet-note'); if (!on) { n?.remove(); return; } if (n) return;
  n = document.createElement('button'); n.id = 'quiet-note'; n.className = 'notice'; n.setAttribute('role', 'status');
  n.textContent = 'The Spanish voice stopped responding. Close the app fully and open it again. Your progress is saved. Tap to hide.';
  n.onclick = () => n.remove(); ($('dialog[open]') || document.body).append(n);
}
// Coming back from the lock screen or another app: clear anything jammed
document.addEventListener('visibilitychange', () => { if (canTalk) { hush(); try { speechSynthesis.resume(); } catch {} if (!document.hidden) findVoice(); } });

const hear = (t, label = 'Hear it') => voice ? `<button class="pill" data-say="${t}">${label}</button>` : '';
// Opens the record-and-compare sheet (voice.js). Left out where the phone can't record
const tryIt = (t, label = 'Say it') => VOICE.can ? `<button class="pill" data-try="${t}">${label}</button>` : '';
document.addEventListener('click', e => { const b = e.target.closest('[data-try]'); if (b) VOICE.open(b.dataset.try, { say, hush, hasVoice: !!voice, tips: t => SOUND.notes(t, 2).map(x => `<p><b class="ltr" lang="es">${x.letters}</b> ${x.full}</p>`).join('') || '<p>Short, clean vowels, and the same loud beat as the phone.</p>' }); });

// Little mumbles for characters when the phone has no Spanish voice (and for roosters)
function babble(words, pitch) {
  try {
    hush(); const hum = new (window.AudioContext || window.webkitAudioContext)(); if (hum.state !== 'running') hum.resume(); // a fresh one each time, closed after, so it never holds the phone's audio
    for (let i = 0; i < Math.min(words * 2, 14); i++) { const o = hum.createOscillator(), g = hum.createGain(), t = hum.currentTime + i * .075; o.type = 'triangle'; o.frequency.value = 230 * pitch * (1 + (i * 7 % 5 - 2) * .06); g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(g).connect(hum.destination); o.start(t); o.stop(t + .07); }
    setTimeout(() => hum.close(), 2000);
  } catch {}
}

// A cracked bell: a few clashing tones that die too soon
function clonk() {
  try {
    const A = new (window.AudioContext || window.webkitAudioContext)();
    for (const at of [.05, .75]) [[196, .5, .32], [311, .4, .2], [467, .28, .15], [739, .18, .09]].forEach(([f, v, len]) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime + at; o.type = 'triangle'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .93, t + len); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v * .5, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(A.destination); o.start(t); o.stop(t + len + .05); });
    setTimeout(() => A.close(), 2500);
  } catch {}
}

/* ---------- Checking typed answers ---------- */
const norm = s => s.normalize('NFC').toLowerCase().replace(/[’']/g, '').replace(/[¿?¡!.,;:…]/g, ' ').replace(/\s+/g, ' ').trim();
const flat = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const ARTICLE = /^(el|la|los|las|un|una) /;
function judge(input, answers) {
  const t = norm(input), f = flat(input);
  if (!t) return { ok: false };
  for (const a of answers) if (norm(a) === t) return { ok: true };
  for (const a of answers) if (flat(a) === f) return { ok: true, tip: `Mind the accents: <b>${a}</b>.` };
  for (const a of answers) if (ARTICLE.test(norm(a))) {
    const bare = flat(a).replace(ARTICLE, '');
    if (f === bare) return { ok: true, tip: `Learn it with its article: <b>${a}</b>.` };
    if (ARTICLE.test(f) && f.replace(ARTICLE, '') === bare) {
      const g = /^(un|una) /.exec(f)?.[1], art = norm(a).split(' ')[0];
      if ((g === 'un' && art === 'el') || (g === 'una' && art === 'la')) return { ok: true, tip: `That says "a". With "the" it is <b>${a}</b>.` };
      return { ok: false, tip: 'Right word, wrong article.' };
    }
  }
  return { ok: false };
}

// One small line under a word: its beats, then the sounds that trip up English speakers
const soundLine = t => { const b = SOUND.beat(t), n = SOUND.brief(t, 2); return b.includes('<b>') || n ? `<span class="snds">${b.includes('<b>') ? `<span class="beat" lang="es">${b}</span> ` : ''}${n}</span>` : ''; };

/* ---------- Drawings ---------- */
const svg = (b, v = '0 0 64 64') => `<svg viewBox="${v}" aria-hidden="true">${b}</svg>`;
const leaf = '<path d="M32 16q2-12 14-11-2 11-14 11z" fill="#2f8f3a"/>';
const PIC = {
  aguacate: '<path d="M32 5c9 0 11 13 15 23 7 17-2 31-15 31S10 45 17 28C21 18 23 5 32 5z" fill="#2e5d2a"/><path d="M32 11c6 0 8 11 11 19 5 14-1 23-11 23s-16-9-11-23c3-8 5-19 11-19z" fill="#d9e67a"/><circle cx="32" cy="40" r="9" fill="#8a4b22"/><circle cx="29" cy="37" r="2.5" fill="#c08250"/>',
  jitomate: '<ellipse cx="32" cy="37" rx="24" ry="21" fill="#e2231a"/><ellipse cx="22" cy="30" rx="5" ry="3.5" fill="#ff8b7d"/><path d="M32 22l-13-5 11-1 2-10 2 10 11 1z" fill="#2f8f3a"/>',
  limon: '<ellipse cx="32" cy="35" rx="23" ry="19" fill="#4fae32"/><path d="M53 31l7 4-7 5z" fill="#4fae32"/><ellipse cx="24" cy="28" rx="6" ry="3.5" fill="#a8dd7d"/>',
  mango: '<path d="M14 42C8 22 28 10 44 16c13 5 12 24 2 34-10 9-28 7-32-8z" fill="#ffab1a"/><path d="M44 16c13 5 12 24 2 34 3-14 4-24-2-34z" fill="#f2542d"/><path d="M42 16q0-9 9-11-1 9-9 11z" fill="#2f8f3a"/>',
  elote: '<path d="M32 4c9 0 11 16 11 28S38 56 32 56s-11-12-11-24S23 4 32 4z" fill="#ffd23e"/><path d="M23 18h18M21 26h22M21 34h22M22 42h20M28 6v46M36 6v46" stroke="#d99a12" stroke-width="1.8"/><path d="M12 26c1 20 8 33 20 34-7-8-9-20-20-34zM52 26c-1 20-8 33-20 34 7-8 9-20 20-34z" fill="#3f9b3c"/>',
  chile: '<path d="M18 16c14-6 24 4 23 18-1 11 6 17 15 19-19 7-30-3-31-18-1-8-3-10-9-12z" fill="#d6171e"/><path d="M12 24c-1-8 4-12 11-10l-1 10zM15 15q-5-4-4-10" fill="#2f8f3a" stroke="#2f8f3a" stroke-width="4" stroke-linecap="round"/>',
  cebolla: '<path d="M32 10c2 9 24 12 24 28 0 13-12 19-24 19S8 51 8 38c0-16 22-19 24-28z" fill="#fff" stroke="#b2628f" stroke-width="3"/><path d="M32 14c-9 14-9 30 0 41M32 14c9 14 9 30 0 41" fill="none" stroke="#d6a1c1" stroke-width="2.5"/><path d="M28 12l-3-8M32 11V3M36 12l3-8" stroke="#3f9b3c" stroke-width="3" stroke-linecap="round"/>',
  naranja: '<circle cx="32" cy="37" r="22" fill="#ff8a00"/><circle cx="24" cy="29" r="4" fill="#ffc078"/><circle cx="37" cy="44" r="1.4" fill="#c96500"/><circle cx="43" cy="36" r="1.4" fill="#c96500"/><circle cx="30" cy="50" r="1.4" fill="#c96500"/>' + leaf,
  pina: '<ellipse cx="32" cy="41" rx="16" ry="20" fill="#f3a81c"/><path d="M19 30l25 22M17 40l19 19M27 23l21 18M45 30L20 52M47 40L28 59M37 23L16 41" stroke="#b06b0c" stroke-width="2"/><path d="M32 24L18 9l10 5 4-12 4 12 10-5z" fill="#2f8f3a"/>',
  sandia: '<path d="M4 22h56a28 28 0 0 1-56 0z" fill="#2f8f3a"/><path d="M9 22h46a23 23 0 0 1-46 0z" fill="#fff"/><path d="M12 22h40a20 20 0 0 1-40 0z" fill="#ef3340"/><path d="M22 27v4M32 30v4M42 27v4" stroke="#2b0a1f" stroke-width="3" stroke-linecap="round"/>',
  zanahoria: '<path d="M20 22c6-7 18-7 24 0-1 16-6 29-12 39-6-10-11-23-12-39z" fill="#ff7a14"/><path d="M23 31h9M34 39h7M27 47h6" stroke="#c75300" stroke-width="2.5" stroke-linecap="round"/><path d="M32 20L22 5M32 20V3M32 20L42 5" stroke="#3f9b3c" stroke-width="5" stroke-linecap="round"/>',
  papa: '<path d="M10 38c-2-14 12-24 26-23 15 1 22 13 18 25-4 13-16 17-28 14-9-2-15-8-16-16z" fill="#c99455"/><circle cx="25" cy="30" r="2" fill="#7d5527"/><circle cx="41" cy="27" r="2" fill="#7d5527"/><circle cx="34" cy="43" r="2" fill="#7d5527"/><circle cx="46" cy="39" r="2" fill="#7d5527"/>'
};
const VAN = '<path d="M4 34V12q0-7 7-7h43q8 0 10 9l3 14v6z" fill="#fff" stroke="#2b0a1f" stroke-width="2"/><path d="M4 24h62l1 5v5H4z" fill="#00857a"/><path d="M9 10h12v11H9zM25 10h12v11H25zM41 10h14l5 11H41z" fill="#2b0a1f"/><circle cx="18" cy="35" r="6" fill="#2b0a1f"/><circle cx="53" cy="35" r="6" fill="#2b0a1f"/><circle cx="18" cy="35" r="2.3" fill="#fff"/><circle cx="53" cy="35" r="2.3" fill="#fff"/>';
const ICON = {
  stall: svg('<path d="M6 8h52v12H6z" fill="#d4006f"/><path d="M6 20h10v5a5 5 0 0 1-10 0zM27 20h10v5a5 5 0 0 1-10 0zM48 20h10v5a5 5 0 0 1-10 0z" fill="#d4006f"/><path d="M16 20h11v5a5 5 0 0 1-11 0zM37 20h11v5a5 5 0 0 1-11 0z" fill="#ffb81c"/><path d="M10 30v28M54 30v28" stroke="#8a4b22" stroke-width="4"/><path d="M6 44h52v14H6z" fill="#00857a"/><circle cx="21" cy="39" r="6" fill="#e2231a"/><circle cx="33" cy="39" r="6" fill="#ff8a00"/><circle cx="45" cy="39" r="6" fill="#4fae32"/>'),
  combi: svg(VAN, '-2 -14 74 68'),
  gossip: svg('<path d="M4 8h38q6 0 6 6v16q0 6-6 6H20L8 46V36q-4 0-4-6z" fill="#00857a"/><path d="M26 42h22q8 0 8-8V24q4 1 4 6v20q0 5-4 5v8l-9-8H32q-6 0-6-6z" fill="#ffb81c"/><path d="M12 18h26M12 26h16" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'),
  line: svg('<circle cx="24" cy="20" r="12" fill="#d4006f"/><path d="M4 60c0-16 8-24 20-24s20 8 20 24z" fill="#d4006f"/><path d="M42 14q6 6 0 12M49 9q11 11 0 22" fill="none" stroke="#ffb81c" stroke-width="5" stroke-linecap="round"/>'),
  bet: svg('<ellipse cx="32" cy="48" rx="24" ry="10" fill="#b97a00"/><ellipse cx="32" cy="42" rx="24" ry="10" fill="#ffb81c"/><ellipse cx="32" cy="34" rx="24" ry="10" fill="#b97a00"/><ellipse cx="32" cy="27" rx="24" ry="10" fill="#ffb81c"/><ellipse cx="32" cy="27" rx="15" ry="5.5" fill="none" stroke="#b97a00" stroke-width="2.5"/>')
};
const GAMES = [
  ['bet', 'La apuesta', 'Bet pesos on how sure you are, then recall the word.'],
  ['stall', 'El puesto', 'Customers speak. Fill the basket with what they ordered.'],
  ['combi', 'La combi', 'Every rider needs the right verb form before you can leave.'],
  ['gossip', 'El chisme', 'The group chat is juicy. Catch the mistake, if there is one.'],
  ['line', 'Te toca', "You're next in line. Build the sentence, then learn to say it."]
];

// Population: who moved in for a building, plus the people who stay because you still remember the words
const population = () => START_POP + LOTS.reduce((n, x) => n + (S.story.own[x.id] ? x.people : 0), 0) + (S.story.own.llaves ? held() * STAYERS : 0);
const num = n => n.toLocaleString('en-US');
// Why a lot can't be bought yet, whatever you can afford. Empty when it's available
function lotWait(x) {
  const own = S.story.own; if (own[x.id]) return '';
  if (x.id !== 'llaves' && !own.llaves) return 'Locked';
  const need = (x.need || []).filter(n => !own[n]); if (need.length) return 'Needs ' + need.map(n => { const l = LOTS.find(l => l.id === n); return l.event ? l.name.replace('Rival: ', '') : l.name.toLowerCase(); }).join(' and ');
  return x.minPop > population() ? `At ${num(x.minPop)} people` : '';
}
const townOpen = () => S.story.done || S.story.own.llaves; // replaying the chapter doesn't take the town away
const nextLot = () => townOpen() ? LOTS.filter(x => !S.story.own[x.id] && !lotWait(x)).sort((a, b) => a.price - b.price)[0] : null;
const milestone = () => { const pop = population(), k = Math.max(0, MILESTONES.findIndex(m => pop < m[0])), from = k ? MILESTONES[k - 1][0] : START_POP; return `<div class="goal-box"><p><b>${num(MILESTONES[k][0] - pop)} more</b> to ${MILESTONES[k][1]}</p>${bar((pop - from) / (MILESTONES[k][0] - from))}</div>`; };
const bar = f => `<i><u style="width:${Math.min(100, Math.max(2, Math.round(f * 100)))}%"></u></i>`;
function townHTML() {
  const T = S.story, pop = population();
  if (!townOpen()) return `<section id="town"><h2>Build the town</h2><div class="street" tabindex="0" role="group" aria-label="The main street. Scroll sideways to see it all.">${ART.street()}</div><p>San Jacinto has seen better days. Finish the story and it goes up for sale. It is not expensive.</p><button class="pill" data-do="story" style="margin-top:10px">Go to the story</button></section>`;
  const lot = x => { const mine = T.own[x.id], wait = lotWait(x);
    return `<div class="buy"><p><b>${x.name}</b><br><span class="quiet">${mine ? (x.people ? `${num(x.people)} people moved in` : 'The town is yours') : x.blurb}</span></p>${mine ? `<button class="pill" data-lot="${x.id}">Visit</button>` : `<button class="pill" data-lot="${x.id}" ${wait || S.pesos < x.price ? 'disabled' : ''}>${wait ? wait : !x.price ? 'Go' : S.pesos < x.price ? `$${x.price - S.pesos} more` : `Buy $${x.price}`}</button>`}</div>`; };
  return `<section id="town"><h2>${T.own.llaves ? 'Your town' : 'San Jacinto is for sale'}</h2><div class="street" tabindex="0" role="group" aria-label="The main street. Scroll sideways to see it all.">${ART.street()}</div>
    <p class="pop"><b>${num(pop)}</b> people</p>${milestone()}
    <p class="quiet">Mexico City has ${num(CAPITAL)}. Nobody there is worried yet. ${T.own.llaves ? `Buildings bring people in. Every word you still know after a day brings ${STAYERS} more, and forgetting it lets them drift away.` : ''}</p>
    ${LOTS.filter(x => !x.event).map(lot).join('')}<h3 style="margin-top:18px">Festivals and rivals</h3>${LOTS.filter(x => x.event).map(lot).join('')}</section>`;
}
const shopOpen = () => S.story.at >= 2 || townOpen();

/* ---------- Updates ---------- */
const VERSION = 32; // keep in step with CACHE in sw.js
const canUpdate = 'serviceWorker' in navigator && window.isSecureContext && !window.claude;
let reg = null, waiting = null, updating = false;
const updateBar = () => waiting ? '<button class="update" id="update">New version ready. Tap to update</button>' : '';
function offerUpdate(w) {
  waiting = w; const nav = $('.tabs'); if (!nav || $('#update')) return; // mid-game it waits until you are back on a tab
  $('#banner')?.remove(); nav.insertAdjacentHTML('afterbegin', updateBar()); $('#update').onclick = applyUpdate; $('#live').textContent = 'A new version is ready.';
}
function applyUpdate() {
  updating = true; const b = $('#update'); if (b) { b.disabled = true; b.textContent = 'Updating'; }
  waiting?.postMessage('update'); setTimeout(() => location.reload(), 4000); // in case the switch is never announced
}
function watchUpdates() {
  const sw = navigator.serviceWorker;
  sw.addEventListener('controllerchange', () => { if (updating) location.reload(); });
  sw.register('sw.js', { updateViaCache: 'none' }).then(r => {
    reg = r; if (r.waiting && sw.controller) offerUpdate(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && sw.controller && r.waiting === w) offerUpdate(w); }); });
    r.update().catch(() => {});
  }).catch(() => {});
  // A phone can keep the app open for days, so look again whenever you come back to it
  let last = Date.now(); const look = () => { if (document.visibilityState === 'visible' && Date.now() - last > 6e4) { last = Date.now(); reg?.update().catch(() => {}); } };
  document.addEventListener('visibilitychange', look); addEventListener('pageshow', look); setInterval(look, 18e5);
}
async function checkUpdate() {
  const m = $('#vermsg'), tell = t => { if (m.isConnected) m.textContent = t; };
  if (waiting) return applyUpdate();
  tell('Checking.');
  try {
    if (!reg || !navigator.onLine) throw 0; await reg.update();
    const w = reg.installing; if (w) { tell('Downloading the new version.'); await new Promise(ok => { const f = () => { if (w.state !== 'installing') ok(); }; w.addEventListener('statechange', f); f(); }); if (w.state === 'redundant') return tell('An update was found, but its files are incomplete or still loading. Upload every file from the zip, wait a few minutes, and check again.'); }
    tell(reg.waiting ? 'New version ready. Tap the button at the bottom to update.' : 'You have the newest version. After a change on GitHub, allow a few minutes for the site to rebuild.');
  } catch { tell("Couldn't check. Make sure you're online and try again."); }
}

/* ---------- Add to Home Screen ---------- */
// Works out the device and browser, then shows the steps for that one. Android and desktop Chrome can install with one tap
const SETUP = (() => {
  const ua = navigator.userAgent, v = re => +(re.exec(ua)?.[1] || 0), iPad = /iPad/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), ios = iPad || /iPhone|iPod/.test(ua), droid = /Android/.test(ua);
  const inside = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat|Pinterest|GSA\/|; wv\)/.test(ua) || (ios && !/Safari\//.test(ua));
  const osv = parseFloat((/OS (\d+)_(\d+)/.exec(ua) || []).slice(1).join('.')) || 99;
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const how = inside ? 'inside' : ios ? (/CriOS/.test(ua) ? (osv < 16.4 ? 'inside' : 'iChrome') : /FxiOS|EdgiOS|OPT\/|OPiOS|DuckDuckGo|Brave/.test(ua) ? (osv < 16.4 ? 'inside' : 'iOther') : iPad ? 'iPad' : v(/Version\/(\d+)/) >= 26 ? 'iSafari' : 'iSafariOld')
    : droid ? (/SamsungBrowser/.test(ua) ? 'samsung' : /Firefox/.test(ua) ? 'aFirefox' : /EdgA/.test(ua) ? 'aEdge' : /Chrome/.test(ua) ? 'aChrome' : 'aOther')
    : /Macintosh/.test(ua) && /Version\/\d+.*Safari/.test(ua) && v(/Version\/(\d+)/) >= 17 ? 'mac' : '';
  // iPhones, iPads and Mac Safari keep an installed app's storage apart from the browser's
  return { how, ios, installed, apart: ios || how === 'mac', embedded: !!window.claude || window.self !== window.top };
})();
const glyph = d => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G = { share: glyph('<path d="M8 10H6v11h12V10h-2M12 15V3M8 6.5L12 3l4 3.5"/>'), dots: glyph('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>'), dotsUp: glyph('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.4"/>'), lines: glyph('<path d="M4 7h16M4 12h16M4 17h16"/>'), plus: glyph('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>'), ok: glyph('<path d="M5 13l4.5 4.5L19 7"/>'), out: glyph('<path d="M10 5H5v14h14v-5M14 4h6v6M20 4l-9 9"/>') };
const addStep = [G.plus, 'Scroll down and tap <b>Add to Home Screen</b>. If it is missing, tap <b>Edit Actions</b> at the bottom of the list.'], addDone = [G.ok, 'Tap <b>Add</b>. Tianguis is now on your Home Screen.'];
const HOW = {
  iSafari: ['iPhone, Safari', [[G.dots, 'Tap the <b>three dots</b> beside the address bar. If you already see the Share button, tap that and skip to step 3.'], [G.share, 'Tap <b>Share</b>.'], addStep, [G.ok, 'Leave <b>Open as Web App</b> switched on, then tap <b>Add</b>.']]],
  iSafariOld: ['iPhone, older Safari', [[G.share, 'Tap the <b>Share</b> button at the bottom of Safari.'], addStep, addDone]],
  iPad: ['iPad, Safari', [[G.share, 'Tap the <b>Share</b> button at the top of Safari.'], addStep, addDone]],
  iChrome: ['iPhone, Chrome', [[G.share, 'Tap the <b>Share</b> button in the address bar.'], addStep, addDone]],
  iOther: ['iPhone, another browser', [[G.share, 'Open the browser menu and tap <b>Share</b>.'], [G.plus, 'Scroll down and tap <b>Add to Home Screen</b>. If it is missing, open this page in Safari instead.'], addDone]],
  aChrome: ['Android, Chrome', [[G.dotsUp, 'Tap the <b>three dots</b> at the top right.'], [G.plus, 'Tap <b>Add to Home screen</b> or <b>Install app</b>.'], [G.ok, 'Confirm with <b>Install</b> or <b>Add</b>.']]],
  samsung: ['Android, Samsung Internet', [[G.lines, 'Open the browser <b>menu</b>.'], [G.plus, 'Tap <b>Add page to</b> or <b>Add to</b>, then <b>Home screen</b>.'], [G.ok, 'Confirm with <b>Add</b> or <b>Install</b>.']]],
  aFirefox: ['Android, Firefox', [[G.dotsUp, 'Tap the <b>three dots</b> beside the address bar.'], [G.plus, 'Tap <b>Install</b> or <b>Add app to Home screen</b>.'], [G.ok, 'Tap <b>Add</b>.']]],
  aEdge: ['Android, Edge', [[G.dots, 'Open the browser <b>menu</b>.'], [G.plus, 'Tap <b>Add to phone</b>.'], [G.ok, 'Confirm with <b>Install</b> or <b>Add</b>.']]],
  aOther: ['Android, another browser', [[G.dotsUp, 'Open the browser <b>menu</b>.'], [G.plus, 'Look for <b>Add to Home screen</b> or <b>Install</b>.'], [G.ok, 'Confirm. If there is no such option, open this page in Chrome.']]],
  mac: ['Mac, Safari', [[G.lines, 'In the menu bar at the top of the screen, open <b>File</b>.'], [G.plus, 'Choose <b>Add to Dock</b>.'], [G.ok, 'Click <b>Add</b>.']]],
  inside: ['Inside another app', [[G.dots, 'This page is open in a browser that can\'t add apps. Open its <b>menu</b>.'], [G.out, `Choose <b>Open in ${SETUP.ios ? 'Safari' : 'Chrome'}</b>, or type the address there yourself.`], [G.plus, 'Come back to this page and follow the new steps.']]]
};
let oneTap = null, hidden = false; // the browser's own install prompt, when it offers one
const ASK = 'tianguis-banner', later = () => { try { return +localStorage.getItem(ASK) || 0; } catch { return 0; } }, setLater = t => { hidden = true; try { localStorage.setItem(ASK, t); } catch {} $('#banner')?.remove(); };
const canAdd = () => !SETUP.installed && !SETUP.embedded && (!!SETUP.how || !!oneTap);
const played = () => !!S.story.name || Object.keys(S.items).length > 0;
const place = () => SETUP.how === 'mac' ? 'Dock' : SETUP.how || /Android/.test(navigator.userAgent) ? 'Home Screen' : 'computer';
function banner() {
  $('#banner')?.remove(); if (!$('.tabs') || hidden || waiting || !canAdd() || Date.now() < later()) return;
  const d = document.createElement('aside'); d.id = 'banner'; d.setAttribute('aria-label', 'Add the app');
  d.innerHTML = `<img src="icon-192.png" width="46" height="46" alt=""><div><h2>Get the Tianguis app</h2><p>Add it to your ${place()}. Works offline.</p></div><button class="shut" aria-label="Not now"><span aria-hidden="true">×</span></button><p class="ends"><button class="link" id="never">Don't show again</button><button class="main" id="how">${oneTap ? 'Install' : 'Show me how'}</button></p>`;
  $('.tabs').before(d); $('.shut', d).onclick = () => setLater(Date.now() + 3 * DAY); $('#never').onclick = () => setLater(8.64e15); $('#how').onclick = addApp;
}
async function addApp() {
  if (!oneTap) return steps(SETUP.how); const e = oneTap; oneTap = null;
  try { e.prompt(); const c = await e.userChoice; if (c.outcome === 'accepted') return setLater(8.64e15); } catch {} banner();
}
function steps(k) {
  $('#steps')?.remove(); const d = document.createElement('dialog'), same = SETUP.ios ? /^i/ : /^(a|samsung)/, rest = Object.keys(HOW).filter(x => x !== k && x !== 'inside' && same.test(x) && k !== 'mac'); d.id = 'steps'; d.className = 'sheet'; d.setAttribute('aria-labelledby', 'steps-t');
  const move = SETUP.apart && played();
  d.innerHTML = `<div class="wrap"><div class="say-top"><h2 id="steps-t">Add to your ${place()}</h2><button class="link" data-x>Close</button></div><p class="quiet">Steps for: ${HOW[k][0]}</p>
    ${move ? '<div class="bubble"><h3>First, copy your progress</h3><p>The new app starts empty, because Apple keeps it apart from your browser. Copy your progress here, then tap <b>Paste my progress</b> when you open the new app.</p><button class="pill" data-copy>Copy my progress</button><p data-copied role="status"></p><textarea class="bk2" rows="2" readonly hidden aria-label="Backup code"></textarea></div>' : ''}
    <ol class="steps">${HOW[k][1].map(([g, t]) => `<li>${g}<span>${t}</span></li>`).join('')}</ol>${move ? '<p class="quiet">From then on, play in the new app. The two don\'t stay in step.</p>' : ''}
    ${rest.length ? `<details><summary>Using something else?</summary><div class="row">${rest.map(x => `<button class="pill" data-k="${x}">${HOW[x][0]}</button>`).join('')}</div></details>` : ''}<button class="main" data-x>Got it</button></div>`;
  document.body.append(d); d.showModal(); d.onclose = () => d.remove(); d.scrollTop = 0;
  d.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.matches('[data-x]')) d.close(); else if (b.dataset.k) steps(b.dataset.k); else if (b.matches('[data-copy]')) {
    const t = JSON.stringify(S), m = $('[data-copied]', d), no = () => { const a = $('.bk2', d); a.hidden = false; a.value = t; a.select(); m.textContent = 'Select the code below and copy it.'; };
    try { navigator.clipboard.writeText(t).then(() => { m.textContent = 'Copied. Don\'t copy anything else until you paste it in the new app.'; }, no); } catch { no(); } } };
}
// In a freshly added app: offer to bring progress over from the browser
const newcomer = () => SETUP.installed && SETUP.apart && !played();
const putBack = text => { try { const o = JSON.parse(text); if (!o || !o.items || !o.story) return false; S = clean(o); save(); return true; } catch { return false; } };
async function bringOver() {
  let t = ''; try { t = await navigator.clipboard.readText(); } catch {}
  if (putBack(t)) { saved = 'Your progress is here. Play in this app from now on.'; home(); saved = ''; return; }
  go('you'); $('#bk').scrollIntoView({ block: 'center' }); $('#bk').focus(); $('#bkmsg').textContent = 'Press and hold the box above, tap Paste, then tap Restore from box. No code yet? Open Tianguis in your browser, go to the You tab and tap Copy backup.';
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); oneTap = e; banner(); });
addEventListener('appinstalled', () => { oneTap = null; setLater(8.64e15); });

/* ---------- Home: five tabs ---------- */
const line = d => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TABS = [
  ['goals', 'Goals', line('<path d="M5 21V4M5 4c5-3 9 3 14 0v9c-5 3-9-3-14 0"/>')],
  ['practice', 'Practice', line('<path d="M4 5h16v11h-9l-5 4v-4H4zM8.5 9h7M8.5 12h4"/>')],
  ['town', 'Town', line('<path d="M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-5h4v5"/>')],
  ['story', 'Story', line('<path d="M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13"/>')],
  ['you', 'You', line('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/>')]
];
let part = ''; // which part of the Practice tab is open
let tab = 'goals'; const spot = {}; // where each tab was scrolled to
addEventListener('scroll', () => { if ($('.tabs')) spot[tab] = scrollY; }, { passive: true });
function go(t, top) { if (t !== 'practice') part = '';  tab = TABS.some(x => x[0] === t) ? t : 'goals'; if (top) spot[tab] = 0; home(); }
function goTo(t, id) { go(t); $(id)?.scrollIntoView(); }
const newSecret = () => SECRETS.findIndex(x => S.story.open[x.id] && !S.story.seen[x.id]);
const canBuild = () => { const x = nextLot(); return !!x && S.pesos >= x.price; };

const PAGE = {
  goals(T, due, kept) {
    let stripes = ''; for (let i = 0; i < 12; i++) stripes += `<path d="M${i * 40} 0h40v50a20 20 0 0 1-40 0z" fill="${i % 2 ? '#fff' : '#ffb81c'}"/>`;
    const sc = SCENES[Math.min(T.at, SCENES.length - 1)], lot = nextLot(), short = lot ? lot.price - S.pesos : 0, up = RANKS[rankAt(kept) + 1], from = RANKS[rankAt(kept)][1];
    const earn = T.done && (!lot || short > 0), g = shopOpen() && goal(), sec = newSecret(), hint = SECRETS.find(x => !T.open[x.id]), gold = SCENES.filter(x => T.gold[x.id]).length;
    const text = !T.done ? (T.at ? `Chapter 1, ${CHAPTER.title}. Next: ${sc.en}.` : 'The town bell has vanished on fiesta day. Every clue is in Mexican Spanish.') : !lot ? 'Every building is open. Now more people come only for the words you remember.' : `Next: ${lot.name.replace('Rival: ', '')}. ${lot.blurb}`;
    const act = !T.done ? `<button class="main" id="tale">${T.at ? 'Continue: ' + sc.es : 'Start the story'}</button>` : earn && S.away ? '<button class="main" data-back>End vacation to practice</button>' : earn ? `<button class="main" data-do="practice">${lot ? `Practice to earn $${short} more` : 'Practice round'}</button>` : `<button class="main" data-lot="${lot.id}">${lot.name}${lot.price ? `, $${lot.price}` : ''}</button>`;
    const row = (name, note, f, btn, what) => `<div class="buy"><div class="aim"><b>${name}</b><span class="quiet">${note}</span>${f === null ? '' : bar(f)}</div>${btn ? `<button class="pill" ${what}>${btn}</button>` : ''}</div>`;
    const side = [
      T.name && !T.me.made ? row('Create your character', 'Pick a face for the people of San Jacinto to gossip about.', null, 'Create', 'id="look"') : '',
      S.away ? row('Reviews are paused', `${Date.now() - S.away > 36e5 ? `On vacation for ${span(Date.now() - S.away)}` : 'Enjoy your vacation'}. Nothing is piling up.`, null, "I'm back", 'data-back') : '',
      due ? row(`${due} ready to review`, 'Just before you would forget them.', null, 'Review', 'data-do="review"') : '',
      newList().length && batch() ? row('Learn something new', `From ${UNITS[S.unit].name.toLowerCase()}. ${newList().length} left to meet.`, null, 'Learn', 'data-do="learn"') : '',
      sec >= 0 ? row(`New secret: ${SECRETS[sec].en}`, 'You found it. Go and see.', null, 'Play', `data-secret="${sec}"`) : hint ? row('Find a secret', hint.hint + (hint.need === 'curious' ? ` ${Object.keys(T.poked).length} of ${SPOTS.length}.` : ''), null, '', '') : '',
      up ? row(`Become ${up[0]}`, `${up[1] - kept} more ${up[1] - kept === 1 ? 'word' : 'words'} remembered after a day.`, (kept - from) / (up[1] - from), '', '') : '',
      g ? row(`Buy ${g.en}`, `A gift for ${g.to}. $${Math.min(S.pesos, g.price)} of $${g.price}.`, S.pesos / g.price, S.pesos >= g.price ? 'Buy' : 'Gifts', S.pesos >= g.price ? `data-buy="${g.id}"` : 'data-do="gifts"') : '',
      (T.at || T.done) && gold < SCENES.length ? row('Turn every scene gold', `Finish a scene with no mistakes. ${gold} of ${SCENES.length}.`, gold / SCENES.length, 'Scenes', 'data-do="story"') : ''
    ].join('');
    return `<header class="hero"><div class="stage tall">${T.me.made ? ART.scene('plaza', 'day', 'you', 'happy') : ART.scene(T.done ? 'noche' : 'plaza', T.done ? 'night' : 'day', 'chela', T.done ? 'happy' : 'worry')}<svg class="awning" viewBox="0 0 480 74" preserveAspectRatio="none" aria-hidden="true">${stripes}</svg></div><div class="counter"></div>
      <div class="wrap"><div class="title"><h1>Tianguis</h1><span class="pesos">$${S.pesos}</span></div><p>${text}</p>${act}</div></header>
    <div class="wrap">${newcomer() ? '<section><h2>Already started in your browser?</h2><p>This app keeps its own progress. If you copied yours, bring it in now.</p><button class="pill" id="bring" style="margin-top:10px">Paste my progress</button></section>' : ''}<section><h2>Main goal</h2>${T.done ? `<p><b>Make San Jacinto the capital of Mexico.</b> It has ${num(population())} people. Mexico City has ${num(CAPITAL)}.</p>${milestone()}` : `<p><b>Find the town bell before the fiesta.</b></p><div class="goal-box"><p><b>${T.at} of ${SCENES.length}</b> scenes played</p>${bar(T.at / SCENES.length)}</div>`}</section>
      <section><h2>Side goals</h2>${side}</section></div>`;
  },
  practice(T, due) {
    const open = part || (S.away || due || !newList().length ? 'review' : 'learn'), met = Object.keys(S.items).length, fresh = newList().length;
    const seg = `<div class="seg" role="group" aria-label="Practice">${[['review', 'Review', due], ['learn', 'Learn new', 0], ['guides', 'Guides', 0]].map(([k, n, c]) => `<button data-part="${k}" aria-pressed="${open === k}">${n}${c ? ` <small>${c > 99 ? '99+' : c}</small>` : ''}</button>`).join('')}</div>`;
    const kinds = (mode, count, word) => `<div class="tiles">${KINDS.map(([k, n]) => { const c = count(k); return `<button class="pill" data-kindgo="${mode} ${k}" ${c ? '' : 'disabled'}>${n} <small>${c} ${word}</small></button>`; }).join('')}</div>`;
    if (S.away && open !== 'guides') return `<div class="wrap prac">${seg}<section><h2>You're on vacation</h2><p>Reviews and new words are paused${Date.now() - S.away > 36e5 ? `, ${span(Date.now() - S.away)} so far` : ''}. When you come back, everything picks up where you left it.</p><button class="main" id="back" data-back style="margin-top:12px">I'm back</button><p class="quiet" style="margin-top:8px">Want to practice? End your vacation first. The story and the town stay open either way.</p></section>
    ${libraryCard()}</div>`;
    if (open === 'review') return `<div class="wrap prac">${seg}<section><h2>Review what you know</h2>${!met ? '<p>Nothing to review yet. Learn a few new things first, and they will turn up here.</p><button class="main" data-part="learn" style="margin-top:12px">Learn new</button>' : due ? `<p>${due} ${due === 1 ? 'is' : 'are'} ready. Only things you have already met, nothing new.</p><button class="main" id="go" style="margin-top:12px">Review ${Math.min(REVIEW, due)}${due > REVIEW ? ` of ${due}` : ''}</button><p class="quiet" style="margin-top:14px">Or review just one kind:</p>${kinds('review', k => dueList(k).length, 'due')}` : '<p>You are up to date. The next ones come back when you are about to forget them.</p><button class="main" id="go" style="margin-top:12px">Practice anyway</button><p class="quiet" style="margin-top:8px">Good for confidence. It pays $1 each and doesn\'t move a word up, because it isn\'t due yet.</p>'}<p class="quiet" style="margin-top:12px">Leave whenever you like. Every answer is saved as you give it.</p></section>${met ? `<section><h2>Going away?</h2><p>Vacation mode pauses your reviews so they don't pile up. Turn it off when you're back.</p><button class="pill" data-away style="margin-top:10px">Start vacation</button></section>` : ''}
    ${libraryCard()}
    <section class="games"><h2>Review with one game</h2>${GAMES.map(([k, n, d]) => { const ok = metIn(k); return `<button data-game="${k}" ${ok ? '' : 'disabled'}>${ICON[k]}<span><b>${n}</b>${ok ? d : 'Opens once you have learned something for it.'}</span></button>`; }).join('')}</section></div>`;
    if (open === 'learn') return `<div class="wrap prac">${seg}<section><h2>Learn something new</h2>${!batch() ? `<p><b>New things are paused.</b> You have ${due} waiting for review. Get that under ${FULL} and this opens again. Otherwise new words push the old ones out.</p><button class="main" id="go" style="margin-top:12px">Review ${Math.min(REVIEW, due)}</button>` : `<p>${fresh ? 'You see each one first, with its meaning and how to say it. Then you try it.' : 'You have met everything in this topic. Pick another one below.'}</p><button class="main" id="gonew" ${fresh ? '' : 'disabled'} style="margin-top:12px">Learn ${Math.min(batch(), fresh) || ''} new</button>${fresh ? `<p class="quiet" style="margin-top:14px">Or pick one kind:</p>${kinds('learn', k => newList(k).length, 'left')}` : ''}`}</section>
    <section><h2>Topic</h2><p class="quiet" style="margin-bottom:8px">${UNITS[S.unit].goal}.</p><div class="units">${UNITS.map((u, i) => { const t = ALL.filter(x => x.u === i), m = t.filter(x => S.items[x.id]).length; return `<button aria-pressed="${S.unit === i}" data-unit="${i}"><span>${u.name}</span><small>${m} of ${t.length} met</small><i><u style="width:${Math.round(m / t.length * 100)}%"></u></i></button>`; }).join('')}</div></section></div>`;
    return `<div class="wrap prac">${seg}
    <section id="sounds"><h2>How it sounds</h2><p class="quiet">Two kinds of r, and a few letters that don't do what English expects.${VOICE.can ? ' Tap any <b>Say it</b> button in the app to record yourself and hear it next to the phone\'s voice.' : ''}</p>
      <details><summary>Soft r or long roll?</summary><p>Between vowels, one r is a soft tap and rr is a long roll. It can change the word: <b lang="es">pero</b> is but, <b lang="es">perro</b> is dog. <b lang="es">Caro</b> is expensive, <b lang="es">carro</b> is a car.</p><div class="row">${['pero', 'perro', 'caro', 'carro'].map(w => hear(w, w)).join('')}</div><div class="row">${tryIt('pero', 'Say pero')}${tryIt('perro', 'Say perro')}</div><p>An r at the start of a word gets the long roll too, and so does an r after n, l or s: <b lang="es">rico</b>, <b lang="es">Enrique</b>. Everywhere else it is soft. If you can't roll it yet, keep going. People will still understand you, and many learners need weeks.</p></details>
      <details><summary>Where the beat falls</summary><p>An accent mark shows you the loud part: <b lang="es">camión</b>. With no mark, words ending in a vowel, n or s are loud on the second-to-last beat, <b lang="es">boleto</b>, and the rest on the last, <b lang="es">celular</b>. Here the loud part is in bold: <span class="beat" lang="es">${['camión', 'boleto', 'celular'].map(SOUND.beat).join(', ')}</span>.</p></details>
      <details><summary>The five vowels</summary><p>Short, and always the same: <b>a</b> as in father, <b>e</b> as in bet, <b>i</b> as in machine, <b>o</b> as in more, <b>u</b> as in rule. Stop each one cleanly. English slides no into "no-oo". Spanish doesn't.</p></details>
      ${SOUND.GUIDE.map(([id, ex]) => `<details><summary>${id === 'rr' ? 'Long roll: rr, or r at the start of a word' : `${SOUND.INFO[id][0]}: ${SOUND.INFO[id][1].replace('soft r, ', '')}`}</summary><p>${SOUND.INFO[id][2]}</p><p class="beat" lang="es">${ex.map(SOUND.beat).join(', ')}</p><div class="row">${ex.map(w => hear(w, w)).join('')}${tryIt(ex[0], `Say ${ex[0]}`)}</div></details>`).join('')}</section>
    <section id="regions"><h2>North, center and south</h2><p class="quiet">One country, one language, and plenty of friendly arguments. These are tendencies, not rules.</p>
      ${REGIONS.map(([h, t, w]) => `<details><summary>${h}</summary><p>${t}</p>${w.map(([es, en]) => `<p><b lang="es">${es}</b> ${en}</p>`).join('')}<div class="row">${w.map(([es]) => hear(es, es)).join('')}</div></details>`).join('')}</section>
    <section><h2>Grammar on one page</h2>${NOTES[S.unit].map(([h, t]) => `<details><summary>${h}</summary><p>${t}</p></details>`).join('')}</section></div>`;
  },
  town(T) { return `<div class="wrap">${townHTML()}
    <section id="shop"><h2>Gifts for the locals</h2>${shopOpen() ? `<p>Pesos from practice also buy presents for the people here. You'll see each one in the story afterwards. Order it at Don Beto's stall, in Spanish.</p>${goalLine()}${SHOP.map(x => `<div class="buy"><p><b>${cap(x.en)}</b><br><span class="quiet">for ${x.to}</span></p>${T.own[x.id] ? '<span class="quiet">In the town</span>' : S.pesos >= x.price ? `<button class="pill" data-buy="${x.id}">Buy $${x.price}</button>` : `<button class="pill" data-goal="${x.id}" aria-pressed="${goal() === x}">${goal() === x ? 'Saving' : 'Save'} $${x.price}</button>`}</div>`).join('')}` : '<p class="quiet">Opens once you have met Don Beto in the story. The pesos you earn in practice will be waiting.</p>'}</section></div>`; },
  story(T, due, kept) {
    const sc = SCENES[Math.min(T.at, SCENES.length - 1)];
    return `<div class="wrap">${T.done ? '' : `<section><p>${T.at ? `Chapter 1, ${CHAPTER.title}. Next: ${sc.en}.` : 'The town bell has vanished on fiesta day.'}</p><button class="main" id="tale" style="margin-top:12px">${T.at ? 'Continue: ' + sc.es : 'Start the story'}</button></section>`}
    <section><h2>Your journal</h2><div class="journal">${SCENES.map((x, i) => { const open = i < T.at || T.done; return `<button data-scene="${i}" class="${T.gold[x.id] ? 'gold' : ''}" ${open ? '' : 'disabled'} ><span>${open ? ART.scene(x.bg, x.bg === 'noche' ? 'night' : i > 3 ? 'late' : 'day') : ''}</span>${open ? `<span class="sr">Replay </span>${x.es}${T.gold[x.id] ? '<span class="sr">, gold</span>' : ''}` : '???<span class="sr"> Not reached yet</span>'}</button>`; }).join('')}</div><p class="quiet">A gold border means you finished the scene with no mistakes. English help is fine.</p>${T.at || T.done ? `<details class="notes"><summary>Case notes</summary>${SCENES.slice(0, T.done ? SCENES.length : T.at).map(x => `<div class="vn-note"><p class="note-es" lang="es">${x.clue[0]}</p><p class="quiet">${x.clue[1]}</p></div>`).join('')}</details>` : ''}</section>
    <section><h2>Secrets</h2>${SECRETS.map((x, i) => `<button class="secret ${T.gold[x.id] ? 'gold' : ''}" data-secret="${i}" ${T.open[x.id] ? '' : 'disabled'}><span>${T.open[x.id] ? ART.scene(x.bg, x.time) : '?'}</span><span><b>${T.open[x.id] ? x.en : 'Locked'}</b>${T.open[x.id] ? (T.seen[x.id] ? 'Play again' : 'New. Tap to play') : x.hint + (x.need === 'curious' ? ` ${Object.keys(T.poked).length} of ${SPOTS.length}.` : '')}</span></button>`).join('')}</section>
    ${T.at || T.done ? `<section><h2>People you know</h2>${PEOPLE.filter(p => p.secret ? T.seen[p.secret] : T.done || p.from < T.at).map(p => `<div class="person">${p.id === 'chispa' ? ART.chispa(stageAt(kept)) : p.id === 'ricardo' ? svg(PIC.aguacate) : ART.head(p.id)}<p><b>${p.name}</b><br>${p.lines.find(l => !l[0] || (l[0] === 'done' ? T.done : l[0].startsWith('seen:') ? T.seen[l[0].slice(5)] : T.flags[l[0]]))[1]}</p></div>`).join('')}</section>` : ''}
    ${T.done ? '<section><h2>Start over</h2><p class="quiet" style="margin-bottom:8px">Play chapter 1 from the beginning and make different choices. You keep your town, pesos, gifts and look.</p><button class="pill" id="tale">Play the chapter again</button></section>' : ''}</div>`;
  },
  you(T, due, kept, seen, strong, a, b) {
    const ri = rankAt(kept), up = RANKS[ri + 1];
    return `${T.me.made ? `<div class="stage">${ART.scene('plaza', 'day', 'you', 'happy')}</div>` : ''}<div class="wrap"><section>${T.name ? `<h2>${T.name}</h2><button class="main" id="look">${T.me.made ? 'Change your look' : 'Create your character'}</button>` : '<p>Start the story and you can create your character.</p>'}</section>
    <div class="who">${ART.chispa(stageAt(kept))}<div><h2>${RANKS[ri][0]}</h2><p>${RANKS[ri][2]}.</p><i><u style="width:${up ? Math.round((kept - RANKS[ri][1]) / (up[1] - RANKS[ri][1]) * 100) : 100}%"></u></i><p class="quiet">${up ? `${up[1] - kept} more remembered after a day to reach ${up[0]}` : 'Top rank'}</p></div></div>
    <p class="quiet">Rank comes only from Spanish you still know a day or more later. Chispa grows with it.</p>
    <div class="stats"><div><b>${kept}</b><span>remembered a day+</span></div><div><b>${seen.length}</b><span>started of ${ALL.length}</span></div><div><b>${strong}</b><span>held for a week+</span></div><div><b>${b ? Math.round(a / b * 100) + '%' : 'Not yet'}</b><span>recalled after a day+</span></div></div>
    <section><h2>Reading</h2><p class="quiet" style="margin-bottom:8px">Every character has their own lettering. If any of it is hard to read, switch to one plain font.</p><button class="pill" id="plain" aria-pressed="${T.plain}">${plainText()}</button></section>
    ${seen.length ? `<section><h2>Vacation mode</h2><p class="quiet" style="margin-bottom:8px">${S.away ? `${Date.now() - S.away > 36e5 ? `On for ${span(Date.now() - S.away)}` : 'On'}. Reviews are paused.` : 'Pauses your reviews while you are away. They pick up where you left them.'}</p>${S.away ? '<button class="pill" data-back>I\'m back</button>' : '<button class="pill" data-away>Start vacation</button>'}</section>` : ''}
    ${canAdd() ? `<section><h2>Add the app</h2><p class="quiet" style="margin-bottom:8px">Put Tianguis on your ${place()}. It opens like an app and works offline.</p><button class="pill" id="addapp">${oneTap ? 'Install' : 'Show me how'}</button></section>` : ''}
    ${canUpdate ? `<section><h2>Version ${VERSION}</h2><p class="quiet" style="margin-bottom:8px">Updating never touches your progress.</p><button class="pill" id="ver">Check for updates</button><p id="vermsg" class="quiet" role="status" style="margin-top:8px"></p></section>` : ''}
    <section><h2>Your progress is on this device only</h2>
      <p class="quiet">Clearing browser data erases it. Copy this backup somewhere safe, or paste one in to restore it.</p>
      <label class="sr" for="bk">Backup code</label><textarea id="bk" rows="3" style="margin:10px 0" spellcheck="false"></textarea>
      <div class="row"><button class="pill" id="copy">Copy backup</button><button class="pill" id="restore">Restore from box</button></div><p id="bkmsg" class="quiet" role="status" style="margin:8px 0 30px"></p></section></div>`;
  }
};
function home() {
  dress(); R = null;
  const T = S.story, now = Date.now(), seen = Object.keys(S.items), due = dueCount(), strong = seen.filter(id => S.items[id].b >= 5).length, [a, b] = S.late;
  const mark = { practice: due ? [due > 99 ? '99+' : due, 'to review'] : 0, story: newSecret() >= 0 ? ['', 'new secret'] : 0, town: canBuild() ? ['', 'something you can buy'] : 0 };
  app.innerHTML = `${tab === 'goals' ? '' : `<header class="bar"><div class="wrap title"><h1>${TABS.find(x => x[0] === tab)[1]}</h1><span class="pesos">$${S.pesos}</span></div></header>`}<div class="page">${saved ? `<p class="saved" role="status">${saved}</p>` : ''}${PAGE[tab](T, due, held(), seen, strong, a, b)}</div>
  <nav class="tabs" aria-label="Sections">${updateBar()}<div>${TABS.map(([k, n, i]) => `<button data-tab="${k}" ${tab === k ? 'aria-current="page"' : ''}>${i}<span>${n}</span>${mark[k] ? `<em class="${mark[k][0] === '' ? 'spot' : ''}">${mark[k][0]}<span class="sr"> ${mark[k][1]}</span></em>` : ''}</button>`).join('')}</div></nav>`;
  window.scrollTo(0, spot[tab] || 0); banner();
  const on = (sel, fn) => { const e = $(sel); if (e) e.onclick = fn; };
  $$('[data-tab]').forEach(x => x.onclick = () => { go(x.dataset.tab, x.dataset.tab === tab); $(`[data-tab="${tab}"]`).focus({ preventScroll: true }); });
  $$('[data-do]').forEach(x => x.onclick = () => ({ practice: () => start(null), review: () => start({ mode: 'review' }), learn: () => start({ mode: 'learn' }), gifts: () => goTo('town', '#shop'), story: () => go('story', true) })[x.dataset.do]());
  on('#update', applyUpdate); on('#ver', checkUpdate);
  $$('[data-away]').forEach(x => x.onclick = leaveTown); $$('[data-back]').forEach(x => x.onclick = comeBack);
  on('#go', () => start({ mode: 'review' })); on('#gonew', () => start({ mode: 'learn' }));
  $$('[data-part]').forEach(x => x.onclick = () => { part = x.dataset.part; spot.practice = 0; home(); $(`.seg [data-part="${part}"]`).focus({ preventScroll: true }); });
  $$('[data-kindgo]').forEach(x => x.onclick = () => { const [mode, kind] = x.dataset.kindgo.split(' '); start({ mode, kind }); });
  on('#look', () => mirror()); on('#lib', library);
  on('#tale', () => { if (T.done) { S.story = Object.assign(freshStory(), { name: T.name, gold: T.gold, help: T.help, plain: T.plain, open: T.open, seen: T.seen, poked: T.poked, trial: T.trial, own: T.own, goal: T.goal, me: T.me }); save(); } S.story.name ? play(S.story.at) : askName(); });
  $$('[data-secret]').forEach(x => x.onclick = () => play(SCENES.length + +x.dataset.secret, true));
  $$('[data-buy]').forEach(x => x.onclick = () => play(99, true, shopping(SHOP.find(i => i.id === x.dataset.buy))));
  $$('[data-lot]').forEach(x => x.onclick = () => play(99, true, LOTS.find(i => i.id === x.dataset.lot)));
  $$('[data-goal]').forEach(x => x.onclick = () => { T.goal = x.dataset.goal; save(); const y = scrollY; home(); window.scrollTo(0, y); $(`[data-goal="${T.goal}"]`).focus({ preventScroll: true }); });
  on('#plain', () => { T.plain = !T.plain; save(); dress(); $('#plain').setAttribute('aria-pressed', T.plain); $('#plain').textContent = plainText(); });
  $$('[data-scene]').forEach(x => x.onclick = () => play(+x.dataset.scene, true));
  $$('[data-unit]').forEach(x => x.onclick = () => { S.unit = +x.dataset.unit; save(); const y = scrollY; home(); window.scrollTo(0, y); $(`[data-unit="${S.unit}"]`).focus({ preventScroll: true }); });
  $$('[data-game]').forEach(x => x.onclick = () => start({ mode: 'review', game: x.dataset.game }));
  on('#copy', () => { const t = JSON.stringify(S); $('#bk').value = t; const m = $('#bkmsg'), no = () => { $('#bk').select(); m.textContent = 'Select the text above and copy it.'; }; try { navigator.clipboard.writeText(t).then(() => m.textContent = 'Backup copied.', no); } catch { no(); } });
  on('#restore', () => {
    const before = played() ? JSON.stringify(S) : '', ok = putBack($('#bk').value);
    if (ok) { home(); if (before) { $('#bkmsg').insertAdjacentHTML('afterend', '<button class="pill" id="undo" style="margin-bottom:30px">Undo restore</button>'); $('#undo').onclick = () => { putBack(before); home(); $('#bkmsg').textContent = 'Back to the progress you had before.'; }; } } $('#bkmsg').textContent = ok ? 'Progress restored.' : "That isn't a Tianguis backup. Paste the whole code, including the curly brackets.";
  });
  on('#addapp', addApp); on('#bring', bringOver);
}

/* ---------- Round frame ---------- */
function next() {
  if (R.i >= R.q.length) return finish();
  const x = byId[R.q[R.i]];
  app.innerHTML = `<div class="wrap play"><div class="top"><button class="link" id="quit">Leave</button><div class="road" role="img" aria-label="Question ${R.i + 1} of ${R.q.length}"><svg viewBox="0 0 72 44" style="left:${6 + 88 * R.i / R.q.length}%">${VAN}</svg></div><span class="pesos">$${S.pesos}</span></div><div id="q"></div></div><div class="dock"><div class="wrap" id="dock"></div></div>`;
  $('#quit').onclick = leave; window.scrollTo(0, 0);
  PLAY[x.game](x, $('#q'));
}
const dock = (html, cls = '') => { $('#dock').innerHTML = html; $('.dock').className = 'dock ' + cls; };
function checkButton(fn, label = 'Check') { dock(`<button class="main" id="chk" disabled>${label}</button>`); $('#chk').onclick = fn; }
const ready = on => { const c = $('#chk'); if (c) c.disabled = !on; };

// r: ok, pesos, ans (Spanish shown), en, why, extra, climb
function result(x, r) {
  const pay = r.pay ?? worth(x.id), held = r.held ?? kept(x.id);
  if (!r.graded) grade(x.id, r.ok, r.climb !== false);
  const p = r.pesos !== undefined ? r.pesos + (r.ok && held ? 4 : 0) : r.ok ? pay : 0; S.pesos = Math.max(0, S.pesos + p); R.won += p; R.n++; save();
  if (!r.ok) { if (!R.miss.some(m => m.id === x.id)) R.miss.push({ id: x.id, ans: r.ans, en: r.en, why: r.why }); if (R.q.filter(i => i === x.id).length < 3) again(x.id, 4); }
  $$('#q button:not([data-say]),#q input').forEach(b => b.disabled = true);
  $('.pesos').textContent = '$' + S.pesos;
  const head = r.head || (r.ok ? pick(['¡Eso!', '¡Órale!', '¡Muy bien!', '¡Así es!']) : 'Not quite');
  dock(`<h3>${head}${p ? ` ${p > 0 ? '+' : '−'}$${Math.abs(p)}` : ''}</h3>${r.ok && held ? '<p><b>Still there after a day or more.</b> That pays extra.</p>' : ''}${r.tip ? `<p>${r.tip}</p>` : ''}<p class="ans">${r.ans}</p>${r.en ? `<p>${r.en}</p>` : ''}${r.why ? `<p>${r.why}</p>` : ''}${r.extra || ''}<div class="row" style="margin-bottom:10px">${hear(r.ans.replace(/<[^>]+>/g, ''))}${tryIt(r.ans.replace(/<[^>]+>/g, ''))}</div><button class="main" id="nxt">Continue</button>`, r.ok ? 'good' : 'bad');
  $('#live').textContent = head + '. ' + r.ans.replace(/<[^>]+>/g, '');
  R.i++; $('#nxt').onclick = next; $('#nxt').focus({ preventScroll: true }); say(r.ans.replace(/<[^>]+>/g, ''));
}
function finish() {
  const x = R, learn = x.mode === 'learn', due = dueList(x.kind).filter(y => !x.game || y.game === x.game).length, any = dueCount(), left = batch() && newList(x.kind).length, more = batch() && newList().length; window.scrollTo(0, 0);
  const met = learn ? x.fresh.map(id => byId[id]).filter(y => shelfOf(y.id)).map(y => SHELF[shelfOf(y.id)][1](y)) : [];
  // Carry on with the same thing if there is any left, and always offer the other
  const same = learn ? (left ? [`Learn ${Math.min(batch(), left)} more`, { mode: 'learn', kind: x.kind }] : null) : due ? [`Review ${Math.min(REVIEW, due)} more`, { mode: 'review', kind: x.kind, game: x.game }] : null;
  const other = learn ? (any ? [`Review ${Math.min(REVIEW, any)}`, { mode: 'review' }] : null) : more ? [`Learn ${Math.min(batch(), more)} new`, { mode: 'learn' }] : null;
  const next = [same, other].filter(Boolean); if (!next.length) next.push(['Practice again', { mode: 'review', kind: x.kind, game: x.game }]);
  app.innerHTML = `<div class="hero"><div class="wrap" style="padding-bottom:22px;padding-top:28px"><h1>${learn ? 'New things met' : x.miss.length ? 'Review done' : 'Clean review'}</h1><p>${x.won >= 0 ? `You made $${x.won}.` : `You lost $${-x.won}. Bet smaller when you're guessing.`} You have $${S.pesos}.</p></div><div class="counter"></div></div>
  <div class="wrap">${shopOpen() ? goalLine() : ''}${met.length ? `<section><h2>Added to your library</h2>${met.map(([es, en]) => `<div class="miss"><b lang="es">${es}</b><p>${en}</p></div>`).join('')}<p class="quiet">Their first review is in about 10 minutes, then tomorrow.</p></section>` : ''}<section>${x.miss.length ? `<h2>Worth another look</h2>${x.miss.map(m => `<div class="miss"><b>${m.ans}</b><p>${m.en || ''}</p>${m.why ? `<p class="quiet">${m.why}</p>` : ''}</div>`).join('')}` : learn ? '' : '<p>Nothing missed. These come back just before you would forget them.</p>'}</section>
  <div class="row" style="padding-bottom:30px">${next.map(([t], k) => `<button class="${k ? 'pill' : 'main'}" id="${k ? 'alt' : 'more'}">${t}</button>`).join('')}<button class="link" id="hm">Done</button></div></div>`;
  R = null; $('#more').onclick = () => start(next[0][1]); if (next[1]) $('#alt').onclick = () => start(next[1][1]); $('#hm').onclick = () => home();
}

/* ---------- Teaching helpers ---------- */
const face = (w, on) => `${w === 'toño' ? 'Toño' : w}${on && TILE[w] ? `<small>${TILE[w]}</small>` : ''}`;
const table = v => `<div class="mini">${[['yo', 'I'], ['tú', 'you'], ['él, ella, usted', 'he, she, you (respect)'], ['nosotros', 'we'], ['ustedes, ellos', 'you all, they']].map(([p, e], k) => `<span>${p}<small>${e}</small></span><b lang="es">${v.f[k]}</b>`).join('')}</div>`;

/* ---------- Typing helpers ---------- */
const KEYS = '<div class="keys">' + [...'áéíóúñ'].map(k => `<button type="button" data-key="${k}" aria-label="Insert ${k}">${k}</button>`).join('') + '</div>';
const field = label => `<label class="sr" for="in">${label}</label><input id="in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type it in Spanish">${KEYS}`;
function wireField(go) {
  const f = $('#in'); f.oninput = () => ready(f.value.trim());
  f.onkeydown = e => { if (e.key === 'Enter' && f.value.trim()) { e.preventDefault(); go(); } };
  $$('[data-key]').forEach(b => { b.onpointerdown = e => e.preventDefault(); b.onclick = () => { f.setRangeText(b.dataset.key, f.selectionStart, f.selectionEnd, 'end'); f.focus(); ready(true); }; });
}

/* ---------- The games ---------- */
const NUM = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const count = (w, n) => n === 1 ? (w.es.startsWith('la ') ? 'una ' : 'un ') + w.es.split(' ')[1] : NUM[n] + ' ' + w.pl;
const enOne = w => w.en.replace(/^the /, '');
const EN_PL = { jitomate: 'red tomatoes', papa: 'potatoes', elote: 'corn cobs' };
const countEn = (w, n) => n === 1 ? (/^[aeiou]/.test(enOne(w)) ? 'an ' : 'a ') + enOne(w) : n + ' ' + (EN_PL[w.id] || enOne(w) + 's');

const PLAY = {
  /* Bet on your memory */
  bet(x, el) {
    const w = x.d;
    if (!S.items[x.id]) { // first meeting: learn it, then recall it a few turns later
      el.innerHTML = `<div class="card">${PIC[w.id] && w.pl ? svg(PIC[w.id]) : ''}<p class="quiet">New word</p><p class="big">${w.es}</p><p><b>${w.en}</b></p><div class="row" style="justify-content:center;margin:12px 0">${hear(w.es)}${tryIt(w.es)}${hear(w.ex, 'Hear the example')}</div><p>${w.ex}</p><p class="quiet">${w.exEn}</p></div>${SOUND.card(w.es)}${w.note ? `<div class="bubble">${w.note}</div>` : ''}`;
      dock('<p class="quiet">Say it out loud twice. You will be asked for it shortly.</p><button class="main" id="nxt">Got it</button>');
      say(w.es);
      $('#nxt').onclick = () => { S.items[x.id] = { b: 0, due: Date.now() }; save(); again(x.id, 4); R.i++; next(); };
      return;
    }
    const [lo, mid, hi] = isDue(x.id) ? [1, 2, 5] : [1, 2, 3]; let stake = mid; const stakes = [[lo, 'Guessing'], [mid, 'Fairly sure'], [hi, 'Certain']];
    el.innerHTML = `<h2>${cap(w.en)}</h2><p class="quiet">How sure are you? Win the bet if you get it right, lose it if you don't.</p><div class="stakes">${stakes.map(([n, t]) => `<button class="pill" data-st="${n}" aria-pressed="${n === mid}"><b>$${n}</b>${t}</button>`).join('')}</div>${field('Your answer in Spanish')}`;
    const go = () => {
      const r = judge($('#in').value, [w.es, ...(w.alt || [])]);
      result(x, { ok: r.ok, tip: r.tip, pesos: r.ok ? stake : -Math.min(stake, S.pesos), climb: stake > 1, ans: w.es, en: `${w.ex} ${w.exEn}`, why: w.note, extra: soundLine(w.es), head: !r.ok && stake === hi ? 'Certain, but no. These stick best' : undefined });
    };
    checkButton(go); wireField(go);
    $$('[data-st]').forEach(b => b.onclick = () => { stake = +b.dataset.st; $$('[data-st]').forEach(c => c.setAttribute('aria-pressed', c === b)); $('#in').focus(); });
  },

  /* Fill the spoken order */
  stall(x, el) {
    const all = WORDS.filter(w => w.pl), hard = box(x.id) >= 2, others = shuffle(all.filter(w => w !== x.d)), n = hard ? 3 : 2;
    const want = shuffle([x.d, ...others.slice(0, n - 1)]).map(w => ({ w, n: 1 + Math.floor(Math.random() * (hard ? 8 : 5)) }));
    const shelf = shuffle([...want.map(o => o.w), ...others.slice(n - 1, 5)]).slice(0, 6), parts = want.map(o => count(o.w, o.n));
    const list = parts.slice(0, -1).join(', ') + ' y ' + parts.at(-1), t = pick([`¿Me da ${list}, por favor?`, `Quiero ${list}, por favor.`, `Buenas tardes. Me da ${list}.`]);
    const got = {}; const mute = !voice; let peek = mute;
    el.innerHTML = `<h2>Fill the order</h2><p class="quiet">${mute ? 'No Spanish voice was found on this device, so read the order.' : 'Listen first. Reading the words is there if you need it, but it counts as practice, not progress.'}</p><div class="bubble"><p class="big" id="ord" ${mute ? '' : 'hidden'}>${t}</p><div class="row">${voice ? `<button class="pill" data-say="${t}">Hear it</button><button class="pill" data-say="${t}" data-slow="1">Slowly</button><button class="link" id="peek">Show the words</button>` : ''}</div></div>
    ${hard ? '' : `<p class="nums">${['un, una', 'dos', 'tres', 'cuatro', 'cinco'].map((t, k) => `<span><b>${k + 1}</b> ${t}</span>`).join('')}</p>`}<div class="produce">${shelf.map(w => `<div><button class="add" data-w="${w.id}" aria-label="Add ${box('p:' + w.id) < 2 ? w.es : enOne(w)}">${svg(PIC[w.id])}${box('p:' + w.id) < 2 ? `${w.es}<small>${enOne(w)}</small>` : '&nbsp;'}</button><span class="n" hidden></span><button class="less" data-l="${w.id}" hidden aria-label="Take one back">−</button></div>`).join('')}</div>`;
    const draw = () => { shelf.forEach(w => { const d = $(`[data-w="${w.id}"]`).parentNode, k = got[w.id] || 0; $('.n', d).textContent = k; $('.n', d).hidden = !k; $('.less', d).hidden = !k; }); ready(Object.values(got).some(Boolean)); };
    checkButton(() => {
      const bad = shelf.filter(w => (got[w.id] || 0) !== (want.find(o => o.w === w)?.n || 0)), ok = !bad.length;
      // Grade the target word only on its own line of the order
      const mine = !bad.includes(x.d), pay = worth(x.id), held = kept(x.id); grade(x.id, mine, ok && (!peek || mute));
      bad.forEach(w => { const id = 'p:' + w.id; if (w !== x.d && S.items[id]) grade(id, false); });
      result(x, { ok, graded: true, pay, held, ans: t, en: 'They wanted ' + want.map(o => countEn(o.w, o.n)).join(' and ') + '.', why: ok ? '' : 'Your basket was off on: ' + bad.map(w => { const o = want.find(o => o.w === w); return `${w.es} (they wanted ${o ? o.n : 'none'}, you packed ${got[w.id] || 0})`; }).join('; ') + '.' });
    }, 'Hand it over');
    $$('[data-w]').forEach(b => b.onclick = () => { got[b.dataset.w] = Math.min(9, (got[b.dataset.w] || 0) + 1); draw(); });
    $$('[data-l]').forEach(b => b.onclick = () => { got[b.dataset.l]--; draw(); });
    if ($('#peek')) $('#peek').onclick = e => { peek = true; $('#ord').hidden = false; e.target.remove(); };
    say(t);
  },

  /* Match rider and verb */
  combi(x, el) {
    const { v, i } = x.d, r = pick(RIDERS[i]), right = v.f[i], type = box(x.id) >= 2; let mine = '';
    if (!v.f.some((_, k) => S.items['v:' + v.id + '-' + k]) && !R.met?.[v.id]) { // first meeting with this verb: see the pattern before using it
      el.innerHTML = `<div class="card"><p class="quiet">New verb</p><p class="big">${v.id}</p><p><b>${v.m}</b></p></div>${table(v)}<div class="bubble"><p>${v.why}</p><p style="margin-top:8px"><b lang="es">${v.f[0]} ${v.c}</b><br>I ${v.en[0]} ${v.enC}</p></div>`;
      dock('<button class="main" id="nxt">Try it</button>'); $('#nxt').onclick = () => { (R.met ||= {})[v.id] = 1; next(); }; return;
    }
    let peeked = false;
    el.innerHTML = `<h2>${v.id}</h2><p class="quiet">${type ? 'Type' : 'Pick'} the form that fits this rider.</p><div class="combi"><p class="big" style="margin:0;opacity:1">${r.es} <span class="slot" id="slot">&nbsp;</span> ${v.c}.</p><p>${r.en} ${v.en[r.e]} ${v.enC}.</p></div>${type ? field('Verb form') : `<div class="tiles">${shuffle([right, ...shuffle(v.f.filter(f => f !== right)).slice(0, 3)]).map(f => `<button class="pill" data-f="${f}" aria-pressed="false">${f}</button>`).join('')}</div>`}`;
    const go = () => { const j = type ? judge($('#in').value, [right]) : { ok: mine === right }; result(x, { ok: j.ok, tip: j.tip, ans: `${r.es} ${right} ${v.c}.`, en: `${r.en} ${v.en[r.e]} ${v.enC}.`, why: [v.why, PERSON_NOTE[i]].filter(Boolean).join(' '), climb: !peeked, extra: j.ok ? '' : table(v) }); };
    el.insertAdjacentHTML('beforeend', '<button class="link" id="peek">Show me the verb table</button>');
    $('#peek').onclick = e => { peeked = true; e.target.outerHTML = table(v) + '<p class="quiet">Looking is fine. This one will come back sooner.</p>'; };
    checkButton(go, 'Drive on');
    if (type) wireField(go);
    $$('[data-f]').forEach(b => b.onclick = () => { mine = b.dataset.f; $('#slot').textContent = mine; $$('[data-f]').forEach(c => c.setAttribute('aria-pressed', c === b)); ready(true); });
  },

  /* Spot the mistake */
  gossip(x, el) {
    const g = x.d, words = g.t.split(' '); let sel = null, fix = null;
    el.innerHTML = `<h2>Is this message right?</h2><p class="quiet">Tap the wrong word, or say it's fine.</p><div class="bubble"><b>${g.who}</b><div class="msg">${words.map((w, i) => `<button data-i="${i}" aria-pressed="false">${w}</button>`).join('')}</div></div><p class="quiet">What they mean: ${g.en}.</p>${box(x.id) < 2 ? `<div class="bubble"><p><b>What to check.</b> ${g.bad && TOPIC[g.id] ? TIPS[TOPIC[g.id]] : 'Do the article, the ending and the verb all match the person or thing?'}</p></div>` : ''}<div class="tiles"><button class="pill" id="fine" aria-pressed="false">It's fine</button></div><div id="fix"></div>`;
    const good = g.bad ? g.t.replace(new RegExp(`(^| )${g.bad}(?= |$)`), `$1<b>${g.fix[0]}</b>`) : g.t;
    checkButton(() => {
      if (sel === 'fine') return done(!g.bad);
      if (words[sel] !== g.bad) return done(false, g.bad ? `The trouble was <b>${g.bad}</b>, not ${words[sel]}.` : `Nothing was wrong with <b>${words[sel]}</b>.`);
      if (fix === null) { // found it: now repair it
        $$('.msg button,#fine').forEach(b => b.disabled = true); ready(false);
        $('#fix').innerHTML = `<p><b>Good catch.</b> What should it be?</p><div class="tiles">${shuffle(g.fix).map(f => `<button class="pill" data-f="${f}" aria-pressed="false">${f}</button>`).join('')}</div>`;
        $$('[data-f]').forEach(b => b.onclick = () => { fix = b.dataset.f; $$('[data-f]').forEach(c => c.setAttribute('aria-pressed', c === b)); ready(true); });
        return;
      }
      done(fix === g.fix[0]);
    });
    const done = (ok, tip) => result(x, { ok, tip, ans: good, en: g.en + '.', why: g.why });
    const mark = b => { $$('.msg button,#fine').forEach(c => c.setAttribute('aria-pressed', c === b)); ready(true); };
    $$('.msg button').forEach(b => b.onclick = () => { sel = +b.dataset.i; mark(b); });
    $('#fine').onclick = e => { sel = 'fine'; mark(e.currentTarget); };
  },

  /* Your turn to talk */
  line(x, el) {
    const l = x.d;
    if (!S.items[x.id]) { // first meeting: learn the sentence, then rebuild it a few turns later
      el.innerHTML = `<div class="card"><p class="quiet">${l.scene}</p><p>${l.goal}</p><p class="big" lang="es" style="font-size:32px">${l.show}</p><div class="row" style="justify-content:center">${hear(l.show)}${tryIt(l.show)}</div></div><p class="words">${l.ok[0].split(' ').map(w => `<span><b lang="es">${w}</b><small>${TILE[w]}</small></span>`).join('')}</p><div class="bubble">${l.why}</div>${SOUND.card(l.show)}`;
      dock('<p class="quiet">Say it out loud twice. You will build it yourself shortly.</p><button class="main" id="nxt">Got it</button>'); say(l.show);
      $('#nxt').onclick = () => { S.items[x.id] = { b: 0, due: Date.now() }; save(); again(x.id, 4); R.i++; next(); };
      return;
    }
    if (box(x.id) >= 2) { // strong enough to speak without tiles
      el.innerHTML = `<p class="quiet">${l.scene}</p><h2>${l.goal}</h2><div class="bubble"><p>Say it out loud in Spanish now, before you look. Then be honest about how close you were.</p></div>`;
      dock('<button class="main" id="rev">Show the answer</button>');
      $('#rev').onclick = () => {
        say(norm(l.show));
        dock(`<p class="ans">${l.show}</p>${soundLine(l.show)}<p>${l.why}</p><div class="row">${hear(l.show)}${tryIt(l.show)}<button class="pill" id="y">I said that</button><button class="pill" id="n">I missed something</button></div>`);
        $('#y').onclick = () => result(x, { ok: true, ans: l.show }); $('#n').onclick = () => result(x, { ok: false, ans: l.show, why: l.why, head: 'It comes back shortly' });
      };
      return;
    }
    const tiles = shuffle([...l.ok[0].split(' '), ...l.x]), chosen = [];
    el.innerHTML = `<p class="quiet">${l.scene}</p><h2>${l.goal}</h2><p class="quiet">Say it aloud first, then build it. Not every tile is needed.</p><div class="tiles tray" id="tray" aria-label="Your sentence"></div><div class="tiles" id="bank">${tiles.map((t, i) => `<button class="pill" data-t="${i}" data-w="${t}">${face(t, box(x.id) < 1)}</button>`).join('')}</div>`;
    const draw = () => { $('#tray').innerHTML = chosen.map((i, k) => `<button class="pill" data-k="${k}" aria-label="Remove ${tiles[i]}">${tiles[i]}</button>`).join(''); $$('[data-t]').forEach(b => { const on = chosen.includes(+b.dataset.t); b.classList.toggle('gone', on); b.disabled = on; }); $$('[data-k]').forEach(b => b.onclick = () => { chosen.splice(+b.dataset.k, 1); draw(); }); ready(chosen.length); };
    checkButton(() => { const t = chosen.map(i => tiles[i]).join(' '), ok = l.ok.includes(t); result(x, { ok, tip: ok ? '' : `You said: ${t}`, ans: l.show, why: l.why, extra: soundLine(l.show) }); });
    $$('[data-t]').forEach(b => b.onclick = () => { chosen.push(+b.dataset.t); draw(); });
  }
};

document.addEventListener('click', e => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say, b.dataset.slow); });

/* ---------- The story ---------- */
// Remembered after a wait of a day or more
const held = () => Object.values(S.items).filter(x => x.b >= 3).length;
const rankAt = n => RANKS.reduce((a, r, i) => n >= r[1] ? i : a, 0), stageAt = n => n >= 60 ? 3 : n >= 30 ? 2 : n >= 10 ? 1 : 0;
const clockText = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const me = s => s.replaceAll('@', S.story.name).replaceAll('~', S.story.me.end);
// Story words turn Spanish as you learn them: first tappable, then with no help at all
const story = t => me(t).replace(/\{(\w+)\|([^}]+)\}/g, (_, id, en) => { const b = box('w:' + id), es = byId['w:' + id].d.es; return b >= 4 ? `<b lang="es">${es}</b>` : b >= 2 ? `<button class="gl" data-gl="${en}" lang="es">${es}</button>` : en; });
const spanish = t => me(t).split(' ').map((w, i) => { const k = norm(w); return GLOSS[k] ? `<button class="gl" style="--i:${i}" data-gl="${GLOSS[k].replace(/"/g, '&quot;')}">${w}</button>` : `<span class="gl0" style="--i:${i}">${w}</span>`; }).join(' ');

const plainText = () => S.story.plain ? 'Plain font is on' : 'Use one plain font';
// Reading preference, and the tie the Licenciado is wearing these days
const PALETTE = { colors: COLORS, skins: SKINS, tops: TOPS, eyes: EYES };
const dress = () => { document.documentElement.classList.toggle('plain', S.story.plain); ART.has(S.story.own); ART.look(S.story.me, PALETTE); ART.wear(S.story.seen.corbata ? ['#d6171e', '#ffffff'] : ['#7b3fc4', '#ffb81c']); };

// Your look: free basics, plus whatever you have bought around town
let side = 'face'; // which part of the mirror is open
const SHOPS = { salon: 'needs a salon', vet: 'needs a vet', ropa: 'needs a clothes shop', puesto: 'meet Don Beto' };
const shade = h => [1, 3, 5].reduce((n, i, k) => n + parseInt(h.slice(i, i + 2), 16) * [.3, .59, .11][k], 0);
function mirror(then) {
  const T = S.story, m = T.me, first = typeof then === 'function'; dress(); window.scrollTo(0, 0);
  const buy = (key, val) => { const x = MINE.find(x => x.set[key] === val); return x && !T.own[x.id] ? x : null; };
  const opt = (key, val, [es, en], crop) => { const x = buy(key, val); if (x && first) return '';
    const open = x && (x.at === 'puesto' ? shopOpen() : T.own[x.at]), pic = key === 'pet' ? (val ? ART.petArt(val) : '<span class="none"></span>') : ART.tryOn({ ...m, [key]: val }, crop);
    return `<button class="opt" ${x ? `data-get="${x.id}" ${open && S.pesos >= x.price ? '' : 'disabled'}` : `data-k="${key}" data-v="${val}" aria-pressed="${m[key] === val}"`}>${pic}<b lang="es">${es}</b>${es === en ? '' : `<small>${en}</small>`}${x ? `<em>${open ? '$' + x.price : SHOPS[x.at]}</em>` : ''}</button>`; };
  const pics = (title, key, crop) => `<h3>${title}</h3><div class="opts">${Object.entries(LOOKS[key]).map(([k, n]) => opt(key, k, n, crop)).join('')}</div>`;
  const dots = (title, key, list) => `<h3>${title}</h3><div class="tiles">${list.map(([v, hex], i) => buy(key, v) ? '' : `<button class="dot" style="background:${hex}" data-k="${key}" data-v="${v}" aria-pressed="${String(m[key]) === String(v)}" aria-label="${title} ${i + 1}"></button>`).join('')}</div>`;
  const dyes = first ? '' : [['rubio', 'rubio', 'blonde'], ['rosa', 'rosa', 'pink'], ['azul', 'azul', 'blue']].map(([k, ...n]) => buy('color', k) ? opt('color', k, n, 'head') : '').join('');
  const PARTS = {
    face: ['Face', () => dots('Skin', 'skin', SKINS.map((h, i) => [i, h]).sort((a, b) => shade(b[1]) - shade(a[1]))) + `<h3>How Spanish describes you</h3><p class="quiet">Words about you end in -o or -a. Pick the one you want people to use.</p><div class="tiles">${[['o', 'cansado, listo'], ['a', 'cansada, lista']].map(([v, t]) => `<button class="pill" data-k="end" data-v="${v}" aria-pressed="${m.end === v}" lang="es">${t}</button>`).join('')}</div>` + pics('Eyes', 'eyes', 'face') + dots('Eye color', 'eye', Object.entries(EYES)) + pics('Eyebrows', 'brows', 'face') + pics('Nose', 'nose', 'face') + pics('Mouth', 'mouth', 'face') + pics('Details', 'mark', 'face')],
    hair: ['Hair', () => pics('Hair', 'hair', 'head') + dots('Hair color', 'color', Object.entries(COLORS)) + (dyes ? `<div class="opts">${dyes}</div>` : '') + pics('Facial hair', 'beard', 'head')],
    clothes: ['Clothes', () => pics('Outfit', 'outfit', 'body') + dots('Color', 'top', TOPS.map((h, i) => [i, h])) + '<p class="quiet">Colors your shirt, sweater, dress or tie.</p>' + (first ? '' : pics('Head', 'hat', 'head') + pics('Glasses', 'glasses', 'head') + pics('Neck', 'neck', 'body') + pics('Ears', 'ears', 'head'))],
    ...(first ? {} : { pet: ['Pet', () => pics('Pet', 'pet')] })
  };
  if (!PARTS[side]) side = 'face';
  app.innerHTML = `<div class="stay"><div class="stage">${ART.scene('plaza', 'day', 'you', 'happy', side === 'clothes' || side === 'pet')}</div><div class="seg" role="group" aria-label="What to change">${Object.entries(PARTS).map(([k, [n]]) => `<button data-side="${k}" aria-pressed="${side === k}">${n}</button>`).join('')}</div></div>
    <div class="wrap vn" style="padding-bottom:120px"><h2>${first ? 'This is you' : 'Your look'}</h2>${first ? '<p class="quiet">Change anything you like. You can come back to this any time.</p>' : `<p class="quiet">You have $${S.pesos}.${m.pet ? ` ${m.petName || 'Your ' + PETS[m.pet]} is with you.` : ''}</p>`}${PARTS[side][1]()}</div>
    <div class="dock"><div class="wrap" id="dock"></div></div>`;
  $$('[data-side]').forEach(b => b.onclick = () => { side = b.dataset.side; mirror(then); $(`[data-side="${side}"]`).focus({ preventScroll: true }); });
  $$('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k, v = b.dataset.v; if (k === 'pet' && v !== m.pet) m.petName = ''; m[k] = k === 'skin' || k === 'top' ? +v : v; save(); const y = scrollY; mirror(then); window.scrollTo(0, y); $(`[data-k="${k}"][data-v="${v}"]`)?.focus({ preventScroll: true }); });
  $$('[data-get]').forEach(b => b.onclick = () => play(99, true, errand(MINE.find(x => x.id === b.dataset.get))));
  dock(`<button class="main" id="nxt">${first ? 'That is me' : 'Done'}</button>`); $('#nxt').onclick = () => { m.made = true; save(); side = 'face'; first ? then() : go('you', true); };
}

/* ---------- The library ---------- */
const LEVELS = [['Not met', 'You have not met these yet.'], ['New', 'Just met. These come back within minutes.'], ['Learning', 'Starting to stick. These come back after a day, then three.'], ['Familiar', 'Remembered after three days or more.'], ['Strong', 'Remembered after two weeks or more.'], ['Mastered', 'Remembered after three months. These come back twice a year, just to check.']];
const level = id => { const x = S.items[id]; return !x ? 0 : x.b < 2 ? 1 : x.b < 4 ? 2 : x.b < 6 ? 3 : x.b < MASTERED ? 4 : 5; };
const pips = n => `<span class="pips" aria-hidden="true">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const SHELF = {
  w: ['Words', x => [x.d.es, x.d.en, `<p>${x.d.ex}<br><span class="quiet">${x.d.exEn}</span></p>`]],
  l: ['Phrases', x => x.game === 'line' ? [x.d.show, x.d.goal, `<p>${x.d.why}</p>`] : [(x.d.bad ? x.d.t.replace(new RegExp(`(^| )${x.d.bad}(?= |$)`), `$1${x.d.fix[0]}`) : x.d.t) + '.', x.d.en, `<p>${x.d.why}</p>`]],
  v: ['Verbs', x => [x.d.v.f[x.d.i], `${x.d.v.m}, with ${['yo', 'tú', 'usted, él or ella', 'nosotros', 'ustedes or ellos'][x.d.i]}`, `<p>${x.d.v.why}</p>`]]
};
const shelfOf = id => ({ w: 'w', l: 'l', g: 'l', v: 'v' })[id[0]]; // market orders (p) are shown inside their word
const shelf = k => ALL.filter(x => shelfOf(x.id) === k);
const tally = list => list.reduce((n, x) => { n[level(x.id)]++; return n; }, [0, 0, 0, 0, 0, 0]);
function comesBack(id) {
  const x = S.items[id]; if (!x) return ''; if (S.away) return 'Paused while you are on vacation.'; const left = x.due - Date.now(), d = Math.round(left / DAY), m = Math.max(1, Math.round(left / MIN)), h = Math.round(left / 36e5);
  return left <= 0 ? 'Ready to review now.' : m < 60 ? `Back in ${m} ${m === 1 ? 'minute' : 'minutes'}.` : h < 20 ? `Back in ${h} ${h === 1 ? 'hour' : 'hours'}.` : d <= 1 ? 'Back in about a day.' : d < 45 ? `Back in ${d} days.` : `Back in about ${Math.round(d / 30)} months.`;
}
const lib = { kind: 'w', lv: 'met', find: '' };
function library() {
  window.scrollTo(0, 0); lib.find = '';
  app.innerHTML = `<header class="bar"><div class="wrap title"><h1>Library</h1><button class="link" id="quit">Back</button></div></header><div class="wrap lib" style="padding-bottom:60px">
    <div class="seg" role="group" aria-label="What to show">${Object.entries(SHELF).map(([k, [n]]) => `<button data-kind="${k}" aria-pressed="${lib.kind === k}">${n}</button>`).join('')}</div>
    <label class="sr" for="find">Search in Spanish or English</label><input id="find" type="search" placeholder="Search Spanish or English" autocomplete="off"><div class="tiles" id="lvs"></div><p class="quiet" id="what" role="status"></p><div id="rows"></div></div>`;
  $('#quit').onclick = () => home();
  const flat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), key = t => t.replace(/^(el|la) |[¿¡]/g, '');
  const draw = () => {
    const all = shelf(lib.kind), n = tally(all), want = flat(lib.find.trim());
    $('#lvs').innerHTML = [['met', 'All met', all.length - n[0]], ...[1, 2, 3, 4, 5, 0].map(i => [String(i), LEVELS[i][0], n[i]])].map(([k, t, c]) => `<button class="pill" data-lv="${k}" aria-pressed="${!want && lib.lv === k}">${t} <small>${c}</small></button>`).join('');
    const rows = all.map(x => [x, ...SHELF[lib.kind][1](x)]).filter(([x, es, en]) => want ? flat(es + ' ' + en).includes(want) : lib.lv === 'met' ? level(x.id) : level(x.id) === +lib.lv).sort((a, b) => level(b[0].id) - level(a[0].id) || key(a[1]).localeCompare(key(b[1]), 'es'));
    $('#what').textContent = want ? `${rows.length} found.` : lib.lv === 'met' ? (rows.length ? 'Tap one to hear it and see when it comes back.' : 'Nothing here yet. Everything you meet in practice lands on this shelf.') : LEVELS[+lib.lv][1];
    $('#rows').innerHTML = rows.map(([x, es, en, more]) => { const lv = level(x.id), order = 'p:' + x.id.slice(2), p = x.id[0] === 'w' ? level(order) : 0;
      return `<details><summary><span><b lang="es">${es}</b><small>${en}</small></span><span class="lv">${pips(lv)}<small>${LEVELS[lv][0]}</small></span></summary>${soundLine(es)}${more}<div class="row">${hear(es)}${tryIt(es)}</div><p class="quiet">${lv ? comesBack(x.id) : 'You will meet it in practice.'}${p ? ` In market orders: ${LEVELS[p][0].toLowerCase()}.` : ''}</p></details>`; }).join('');
    $$('[data-lv]').forEach(b => b.onclick = () => { lib.lv = b.dataset.lv; lib.find = $('#find').value = ''; draw(); $(`[data-lv="${lib.lv}"]`).focus({ preventScroll: true }); });
  };
  $$('[data-kind]').forEach(b => b.onclick = () => { lib.kind = b.dataset.kind; $$('[data-kind]').forEach(c => c.setAttribute('aria-pressed', c === b)); draw(); });
  $('#find').oninput = e => { lib.find = e.target.value; draw(); };
  draw();
}
const libraryCard = () => { const n = tally(ALL.filter(x => shelfOf(x.id))), met = n.slice(1).reduce((a, b) => a + b, 0);
  return `<section><h2>Your library</h2>${met ? `<div class="levels">${[1, 2, 3, 4, 5].map(i => `<div>${pips(i)}<b>${n[i]}</b><span>${LEVELS[i][0]}</span></div>`).join('')}</div>` : '<p class="quiet" style="margin-bottom:8px">Every word and phrase you meet is kept here, with how well you know it.</p>'}<button class="pill" id="lib">Open library</button>
    <details style="margin-top:10px"><summary>When does a word come back?</summary><p>Each time you remember it on time, the wait grows: 10 minutes, 1 day, 3 days, 1 week, 16 days, 5 weeks, 3 months. Remember it after 3 months and it is mastered. From then on it leaves your regular reviews and comes back twice a year for a quick check.</p><p>Miss one and it drops about halfway, then returns soon. Practicing early is fine, but it doesn't move a word up.</p></details></section>`; };

function askName() {
  app.innerHTML = `<div class="stage">${ART.scene('plaza', 'day')}</div><div class="wrap vn"><h2>What should people call you?</h2><p class="quiet">First name is enough. It stays on this device.</p><label class="sr" for="nm">Your name</label><input id="nm" maxlength="14" autocomplete="given-name" style="margin:12px 0"></div><div class="dock"><div class="wrap" id="dock"></div></div>`;
  const go = () => { S.story.name = cleanName($('#nm').value); if (!S.story.name) return; save(); mirror(() => play(0)); };
  checkButton(go, 'Begin'); $('#nm').oninput = e => ready(cleanName(e.target.value)); $('#nm').onkeydown = e => { if (e.key === 'Enter') go(); }; $('#nm').focus();
}

function play(at, replay = false, custom = null) {
  const sc = custom || STORY[at], extra = at >= SCENES.length; R = null; dress();
  const flags = extra ? { ...S.story.trial } : { ...S.story.flags };
  let bg = sc.bg;
  let clock = replay ? 0 : S.story.clock, q = [...sc.beats], slips = 0, hearts = sc.boss || 0, cur = null, mood = null, lines = [], got = {}, judged = false, before = 0, help = (custom ? !S.story.own[sc.id] : extra ? !S.story.seen[sc.id] : !replay) && S.story.help, helped = help, now_ = null;
  const time = () => sc.time || (sc.bg === 'noche' ? 'night' : at > 3 ? 'late' : 'day');
  app.innerHTML = `<div class="stage" id="stage"></div><div class="wrap vn"><div class="top four"><button class="link" id="quit">Leave</button><b>${sc.es}</b><button class="pill eng" id="eng"></button><span class="pesos" id="hud"></span></div><div id="q"></div></div><div class="dock"><div class="wrap" id="dock"></div></div>`;
  $('#quit').onclick = () => home(); window.scrollTo(0, 0);
  const eng = () => { $('#eng').textContent = help ? 'English on' : 'English off'; $('#eng').setAttribute('aria-pressed', help); };
  $('#eng').onclick = () => { help = !help; if (help) helped = true; if (!replay) { S.story.help = help; save(); } eng(); if (now_ && !$('.dock.good,.dock.bad')) now_(); };
  const hud = () => { $('#hud').innerHTML = sc.boss ? `<span role="img" aria-label="Patience ${hearts} of ${sc.boss}">${[...Array(sc.boss)].map((_, i) => `<i class="heart ${i < hearts ? '' : 'out'}"></i>`).join('')}</span>` : replay ? '' : clockText(clock); };
  const size = small => $('#stage').classList.toggle('mid', small);
  const paint = () => { $('#stage').innerHTML = ART.scene(bg, time(), cur, mood); };
  const oops = (topic, cost = 5) => { slips++; slip(topic); if (sc.boss && !judged) hearts--; clock += cost; hud(); };
  const on = (label = 'Continue') => { dock(`<button class="main" id="nxt">${label}</button>`); $('#nxt').onclick = step; $('#nxt').focus({ preventScroll: true }); };
  const box_ = html => { $('#q').innerHTML = html; $('#q').className = ''; void $('#q').offsetWidth; $('#q').className = 'pop'; };
  const said = (b, live) => `<p class="name">${CAST[b.c].name}</p><p class="line f-${b.c}${live ? ' live' : ''}" lang="es">${spanish(b.s)}</p>`;
  const tip = b => help && b.tip ? `<p class="hint">${b.tip}</p>` : '';
  const wire = b => {
    const m = $('#mean'); if (m) m.onclick = () => { m.outerHTML = `<p class="quiet">${b.e}</p>`; };
    const h = $('#hr'); if (h) h.onclick = () => say(me(b.s), false, CAST[b.c]?.pitch);
  };
  const tools = b => `${help ? `<p class="en">${b.e}</p>` : ''}<p class="gloss" role="status"></p><div class="row">${voice ? '<button class="pill" id="hr">Hear it</button>' : ''}${b.c !== 'licenciado' && /\p{L}/u.test(b.s) ? tryIt(me(b.s)) : ''}${help ? '' : '<button class="link" id="mean">What does it mean?</button>'}</div>`;
  const last = () => lines.length ? `<div class="recall">${said(lines.at(-1))}${help ? `<p class="en">${lines.at(-1).e}</p>` : ''}<p class="gloss" role="status"></p></div>` : '';

  function step() {
    if (sc.boss && hearts <= 0) return lost();
    now_ = null; const b = q.shift(); if (!b) return won();
    if ((b.teach || b.help) && !help) return step();
    if (b.teach) { size(true); const met = new Set(), tips = es => { const t = SOUND.brief(es, 2, met); return t ? `<p class="snds">${t}</p>` : ''; }; box_(`<div class="lesson"><div class="tip">${ART.chispa(stageAt(held()))}<h2>${b.teach}</h2></div>${b.t.map(([es, en]) => `<div class="pair"><b lang="es">${es}</b><span>${en}</span>${/…/.test(es) ? '' : hear(es, 'Hear')}${tips(es)}</div>`).join('')}<p class="why">${b.note}</p></div>`); return on('Got it'); }
    if (b.late) { if (replay ? flags.late : clock > CHAPTER.bus) { flags.late = true; q = [...b.late, ...q]; } return step(); }
    if (b.when && !flags[b.when] || b.unless && flags[b.unless]) return step();
    if (b.past !== undefined && b.past !== (clock + 8 > CHAPTER.bus)) return step();
    if (b.ring) return ring(b);
    if (b.weak) { const w = shuffle(PROBES).sort((x, y) => (S.slips[y.topic] || 0) - (S.slips[x.topic] || 0)).slice(0, b.weak); q = [...w.map(x => ({ probe: x })), ...q]; return step(); }
    if (b.me) { if (!S.story.own[sc.id]) { Object.assign(got, b.me); ART.look({ ...S.story.me, ...got }, PALETTE); } return step(); } // kept only once the bill is paid
    if (b.n) { size(false); lines = []; if (b.you) { cur = 'you'; mood = b.you; paint(); } else if (cur === 'you') { cur = null; paint(); } box_(`<p class="tell">${story(b.n)}</p><p class="gloss" role="status"></p>`); return on(); }
    if ('pay' in b) { const id = sc.lot ? sc.id : sc.shop.id; if (S.story.own[id]) return step(); before = population(); S.pesos = Math.max(0, S.pesos - b.pay); S.story.own[id] = true; if (S.story.goal === id) S.story.goal = ''; Object.assign(S.story.me, got); MINE.forEach(x => { if (Object.entries(x.set).every(([k, v]) => got[k] === v)) S.story.own[x.id] = true; }); if (sc.shop?.set) { Object.assign(S.story.me, sc.shop.set); if (sc.shop.set.pet) S.story.me.petName = ''; } save(); dress(); return step(); }
    if (b.to) { bg = b.to; cur = null; paint(); return step(); }
    if (b.look) { size(false); lines = [];
      box_(`<h2 class="goal">${b.look}</h2><div class="spots">${b.spots.map((o, i) => `<button class="pill" data-look="${i}">${o[0]}</button>`).join('')}</div><p class="tell" id="seen" role="status"></p>`);
      $$('[data-look]').forEach(x => x.onclick = () => { const o = b.spots[+x.dataset.look]; $('#seen').innerHTML = o[2] && S.story.own[o[2]] ? o[3] : o[1]; S.story.poked[sc.id + x.dataset.look] = true;
        if (unlock(S.story)) $('#seen').innerHTML += '<br><br><b>High up, something has noticed how much you look at things.</b> A secret is open in the Story tab.'; save(); $$('[data-look]').forEach(y => y.setAttribute('aria-pressed', y === x)); }); return on('Move on'); }
    if (b.p) { box_(`<div class="tip">${ART.chispa(stageAt(held()))}<p>${b.p}</p></div>`); return on(); }
    if (b.c) { size(false); cur = b.c; mood = b.m; paint(); lines.push(b); now_ = () => { box_(said(b) + tools(b)); wire(b); }; box_(said(b, true) + tools(b)); wire(b); if (voice && b.c !== 'licenciado' && /\p{L}/u.test(b.s)) say(me(b.s), false, CAST[b.c].pitch); else babble(b.s.split(' ').length, CAST[b.c].pitch); return on(); }
    if (b.note) { box_(`<div class="paper" lang="es">${b.note.join('<br>')}</div><div class="row">${hear(b.say)}</div>`); return on(); }
    if (b.probe) return probe(b.probe);
    if (b.ask) return ask(b);
    if (b.route) return route(b);
    return make(b, 0);
  }

  // The player rings the cracked bell
  function ring(b) {
    size(false); cur = null; judged = true; paint(); // the verdict is in: no more patience to lose
    box_(`<p class="tell">${story(b.ring)}</p>${ART.bell}`); dock('<button class="main" id="nxt">Ring the bell</button>');
    $('#nxt').onclick = () => { $('.bell').classList.add('swing'); clonk(); $('.tell').textContent = b.after; on(); };
  }

  function ask(b) {
    now_ = () => ask(b); size(true);
    const opts = shuffle(b.opts);
    box_(`${last()}<h2 class="goal">${b.ask}</h2>${tip(b)}<div class="opts">${opts.map((o, i) => `<button data-o="${i}"><span ${b.plain ? '' : 'lang="es"'}>${me(o.s)}</span>${o.e ? `<small>${o.e}</small>` : ''}</button>`).join('')}</div>`); dock(''); $('.dock').hidden = true;
    $$('[data-o]').forEach(x => x.onclick = () => {
      $('.dock').hidden = false; const o = opts[+x.dataset.o];
      if (!b.plain) { say(me(o.s)); }
      if (o.set) flags[o.set] = true;
      if (!o.ok && !o.soft) oops(b.topic, o.cost ?? 5); else if (o.ok) slip(b.topic, -.5);
      if (b.id) grade(b.id, !!o.ok);
      q = [...(o.r || []), ...(b.loop && !o.ok ? [{ ...b, opts: b.opts.filter(y => y !== o) }] : []), ...q]; step();
    });
  }

  function make(b, tries) {
    now_ = () => make(b, tries); size(true);
    const oks = b.ok.map(me), show = me(b.show), goal = me(b.build || b.type), after = (ok, tip) => {
      if (tries === 0 && b.id) grade(b.id, ok);
      if (ok) { if (!tries) slip(b.topic, -.5); if (!replay) S.pesos += tries ? 1 : 2; } else oops(b.topic);
      $$('#q button,#q input').forEach(x => x.disabled = true); say(show);
      const again = !ok && tries === 0;
      if (again) { dock(`<h3>${CAST[cur] ? CAST[cur].name + ' looks confused' : 'Not quite'}</h3>${tip ? `<p>You said: ${tip}</p>` : ''}<p>${b.why}</p><button class="main" id="nxt">Say it again</button>`, 'bad'); hush(); }
      else dock(`<h3>${ok ? 'Said like you live here' : 'Here is how to say it'}</h3>${ok && tip ? `<p>${tip}</p>` : ''}<p class="ans" lang="es">${show}</p><p>${b.why}</p><div class="row" style="margin-bottom:10px">${hear(show)}${tryIt(show)}${VOICE.can ? '' : '<span class="quiet">Say it out loud once.</span>'}</div><button class="main" id="nxt">Continue</button>`, ok ? 'good' : 'bad');
      $('#nxt').onclick = again ? () => (sc.boss && hearts <= 0) ? lost() : make(b, 1) : step; $('#nxt').focus({ preventScroll: true });
    };
    if (b.type) { box_(`${last()}<h2 class="goal">${goal}</h2>${tip(b)}<div style="margin-top:12px">${field('Your line in Spanish')}</div>`); const go = () => { const v = $('#in').value, j = judge(v, oks); after(j.ok, j.ok ? j.tip : v.replace(/[<>&]/g, '')); }; checkButton(go, 'Say it'); wireField(go); return; }
    // Keep a two-word name on one tile
    const first = oks[0].replace(S.story.name, S.story.name.replaceAll(' ', '\u00a0')).split(' ').map(t => t.replaceAll('\u00a0', ' ')), tiles = shuffle([...first, ...(tries ? [] : b.x)]), got = [];
    box_(`${last()}<h2 class="goal">${goal}</h2>${tip(b)}<div class="tiles tray" id="tray"></div><div class="tiles">${tiles.map((t, i) => `<button class="pill" data-t="${i}" data-w="${t}" lang="es">${face(t, help)}</button>`).join('')}</div>${help ? '<button class="link" id="hint">Give me a hint</button>' : ''}`);
    if ($('#hint')) $('#hint').onclick = e => { e.target.outerHTML = `<p class="hint">${b.why} It starts with <b lang="es">${first[0] === 'toño' ? 'Toño' : first[0]}</b>.</p>`; };
    const draw = () => { $('#tray').innerHTML = got.map((i, k) => `<button class="pill" data-k="${k}" aria-label="Remove ${tiles[i]}">${tiles[i] === 'toño' ? 'Toño' : tiles[i]}</button>`).join(''); $$('[data-t]').forEach(x => { const u = got.includes(+x.dataset.t); x.classList.toggle('gone', u); x.disabled = u; }); $$('[data-k]').forEach(x => x.onclick = () => { got.splice(+x.dataset.k, 1); draw(); }); ready(got.length); };
    checkButton(() => { const t = got.map(i => tiles[i]).join(' '); after(oks.includes(t), oks.includes(t) ? '' : t); }, 'Say it');
    $$('[data-t]').forEach(x => x.onclick = () => { got.push(+x.dataset.t); draw(); });
  }

  function probe(b) {
    now_ = () => probe(b); size(true); const o = shuffle(b.o); cur = 'chela'; mood = 'cross'; paint();
    box_(`<p class="name">Doña Chela raises an eyebrow</p><h2 class="goal">${b.q}</h2>${help ? `<p class="hint">${TIPS[b.topic]}</p>` : ''}<div class="opts">${o.map((t, i) => `<button data-o="${i}"><span lang="es">${t}</span></button>`).join('')}</div><p class="quiet">${(S.slips[b.topic] || 0) >= 1 ? `She has noticed you trip on ${SLIPS[b.topic]}.` : `She is testing you on ${SLIPS[b.topic]}.`}</p>`); dock(''); $('.dock').hidden = true;
    $$('[data-o]').forEach(x => x.onclick = () => { $('.dock').hidden = false; const ok = o[+x.dataset.o] === b.o[0]; $$('[data-o]').forEach(y => y.disabled = true); if (ok) slip(b.topic, -1); else oops(b.topic); mood = ok ? 'calm' : 'cross'; paint(); dock(`<h3>${ok ? 'She nods' : 'The crowd winces'}</h3><p class="ans" lang="es">${b.o[0]}</p><p>${b.why}</p><button class="main" id="nxt">Continue</button>`, ok ? 'good' : 'bad'); $('#nxt').onclick = step; $('#nxt').focus({ preventScroll: true }); });
  }

  // A walk on a small street grid. d: 0 up, 1 right, 2 down, 3 left
  function route(b) {
    let x = 2, y = 3, d = 0, i = 0, wrong = 0; const trail = [[x, y]], D = [[0, -1], [1, 0], [0, 1], [-1, 0]], want = [...b.seq, b.side];
    const P = v => 34 + v * 52;
    const map = () => { let s = '<rect width="276" height="224" fill="var(--soft)"/>'; for (let a = 0; a < 5; a++) s += `<path d="M${P(a)} 0V224M0 ${P(a)}H276" stroke="var(--bg)" stroke-width="15"/>`; s += `<path d="M${trail.map(t => P(t[0]) + ' ' + P(t[1])).join('L')}" fill="none" stroke="#ffb81c" stroke-width="6" stroke-linejoin="round"/>`; if (i >= b.seq.length) { const n = D[(d + 1) % 4]; for (const k of [1, -1]) s += `<path d="M${P(x) + n[0] * 24 * k - 11} ${P(y) + n[1] * 24 * k + 9}v-12l11-10 11 10v12z" fill="#1f6fb2"/>`; } return s + `<path d="M0-13l10 21-10-5-10 5z" transform="translate(${P(x)} ${P(y)}) rotate(${d * 90})" fill="#d4006f"/>`; };
    $('#stage').classList.add('low');
    const draw = () => {
      const end = i >= b.seq.length;
      box_(`<p class="line" lang="es">${spanish(lines.at(-1)?.s || SCENES[at].beats[0].s)}</p><p class="gloss" role="status"></p><svg class="map" viewBox="0 0 276 224" role="img" aria-label="Street map. You are the pink arrow.">${map()}</svg><p class="quiet">${end ? 'Two houses. Which side is his on, the way you are facing?' : i ? 'Next corner. Which way?' : 'You are the pink arrow. Which way first?'}</p><div class="dirs">${end ? '' : '<button class="pill" data-d="l">Left</button><button class="pill" data-d="s">Straight on</button><button class="pill" data-d="r">Right</button>'}${end ? '<button class="pill" data-d="l">Left side</button><button class="pill" data-d="r">Right side</button>' : ''}</div><p id="oopsy" role="status"></p>`);
      dock(''); $('.dock').hidden = true;
      $$('[data-d]').forEach(e => e.onclick = () => {
        const g = e.dataset.d;
        if (g !== want[i]) { wrong++; oops(b.topic, 10); $('#oopsy').innerHTML = end ? 'A startled neighbor. <b>A la derecha</b> is on the right.' : want[i] === 's' ? 'Dead end, with chickens. <b>Derecho</b> is straight on. Only <b>a la derecha</b> means right.' : 'You overshoot and double back. You have done the two blocks, so now it is <b>a la izquierda</b>, left.'; return; }
        if (!end) { if (g === 'l') d = (d + 3) % 4; if (g === 'r') d = (d + 1) % 4; x += D[d][0]; y += D[d][1]; trail.push([x, y]); }
        i++; if (i < want.length) return draw();
        $('.dock').hidden = false; $('#stage').classList.remove('low'); grade(b.id, !wrong); step();
      });
    };
    draw();
  }

  function lost() {
    cur = 'chela'; mood = 'cross'; paint(); $('.dock').hidden = false;
    box_(`<p class="name">Doña Chela</p><p class="line" lang="es">Otra vez. Más despacio.</p><p>Again. More slowly.</p><p class="quiet" style="margin-top:10px">The crowd gives you a second chance. Your slips are remembered, so expect the same weak spots.</p>`);
    dock('<button class="main" id="nxt">Try again</button>'); $('#nxt').onclick = () => { save(); play(at, replay); };
  }

  function won() {
    if (sc.lot) {
      now_ = null; size(false); $('#eng').hidden = true; $('.dock').hidden = false;
      sc.words.filter(w => !S.items['w:' + w]).forEach(w => S.items['w:' + w] = { b: 0, due: Date.now() }); save();
      $('#stage').innerHTML = ART.street(sc.id);
      box_(`<h2>${before ? (sc.event ? 'People are talking about San Jacinto' : sc.people ? 'Open for business' : 'It is your town now') : 'Good to see you again'}</h2>${before && sc.people ? `<p class="pop"><b>${num(before)}</b> → <b>${num(population())}</b> people</p>` : `<p class="pop"><b>${num(population())}</b> people</p>`}<h3 style="margin-top:14px">Words to keep</h3>${sc.words.map(w => byId['w:' + w].d).map(w => `<p class="kept"><b lang="es">${w.es}</b> ${w.en}</p>`).join('')}<p class="quiet">${helped ? 'Visit any time. Next time, try it without English.' : slips ? 'Come back whenever you like.' : 'A whole visit in Spanish, without a slip.'}</p>`);
      dock('<button class="main" id="nxt">Back to town</button>'); $('#nxt').onclick = () => go('town'); return;
    }
    if (custom) {
      now_ = null; size(false); $('#eng').hidden = true; $('.dock').hidden = false; if (sc.mine) { cur = 'you'; mood = 'happy'; } paint(); const g = goal();
      if (sc.mine) { box_(`<h2>${cap(sc.en)}</h2><p>It's yours. You can change back any time in the You tab. You have $${S.pesos} left.</p>`); dock('<button class="main" id="nxt">See your look</button>'); $('#nxt').onclick = () => { side = { hair: 'hair', color: 'hair', beard: 'hair', pet: 'pet' }[Object.keys(sc.shop.set)[0]] || 'clothes'; mirror(); }; return; }
      box_(`<h2>${cap(sc.en)}</h2><p>It's part of San Jacinto now. Look for it in the story. You have $${S.pesos} left.</p>${g ? goalLine() : '<p style="margin-top:12px"><b>You bought everything on the list.</b> The town has never looked better, and you ordered every bit of it in Spanish.</p>'}`);
      dock('<button class="main" id="nxt">Back to the town</button>'); $('#nxt').onclick = () => goTo('town', '#shop'); return;
    }
    now_ = null; size(false); $('#eng').hidden = true; const gold = !slips, isLast = at === SCENES.length - 1, now = Date.now(), T = S.story;
    const met = sc.words.filter(w => !S.items['w:' + w]); met.forEach(w => S.items['w:' + w] = { b: 0, due: now });
    const first = replay && !extra ? false : extra ? !T.seen[sc.id] : true, newGold = gold && !T.gold[sc.id];
    if (gold) T.gold[sc.id] = true;
    if (!replay) { T.at = at + 1; T.flags = flags; T.clock = Math.max(clock, CHAPTER.start) + 8; if (isLast) T.done = true; }
    const news = !replay && isLast && unlock(T); if (extra) { T.seen[sc.id] = true; dress(); }
    S.pesos += (first ? 10 : 0) + (newGold ? 20 : 0); save(); window.scrollTo(0, 0);
    const past = [];
    if (isLast) { past.push(flags.accused ? 'You accused a man with a fever. He dined out on it all night.' : 'You understood that Toño was sick, not bad.'); past.push(flags.late ? 'You missed the five o\'clock camión and chased it in a combi.' : 'You caught the five o\'clock camión.'); past.push(flags.harsh ? 'You were hard on Diego before you were kind.' : 'You stood by Diego.'); const sus = { sus_beto: 'You suspected Don Beto. His only crime was the word ahorita.', sus_tono: 'You suspected Toño, who was in bed with a fever.', sus_diego: 'You suspected Diego from the start. Good eye.', sus_chela: 'You suspected Doña Chela. Best never to mention it.' }; for (const k in sus) if (flags[k]) past.push(sus[k]); if (flags.waited) past.push('You waited for Don Beto. Twenty minutes. Ahorita.'); if (flags.rude) past.push('You called Doña Chela tú too soon. By the end, she asked you to.'); }
    $('.dock').hidden = false; cur = null; paint(); $('#hud').textContent = '';
    box_(`<h2>${isLast ? 'End of chapter 1' : sc.en}</h2><p>${gold ? `<b>No mistakes!</b> ${newGold ? 'This scene is now gold in your journal, and you earned a $20 bonus.' : 'Still gold.'}` : `${slips === 1 ? '1 mistake' : slips + ' mistakes'}. ${T.gold[sc.id] ? 'This scene stays gold.' : 'Finish with none and the scene turns gold. You can replay it from the Story tab, if you ever feel like it.'}`}</p>${past.length ? `<ul class="past">${past.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${news ? '<p class="hint"><b>The town has secrets, and some just opened.</b> Look for them in the Story tab.</p>' : ''}<h3 style="margin-top:16px">Words to keep</h3>${sc.words.map(w => byId['w:' + w].d).map(w => `<p class="kept"><b lang="es">${w.es}</b> ${w.en}</p>`).join('')}<p class="quiet">They'll come up in practice, and turn Spanish in the story once you remember them.</p>`);
    dock(`<button class="main" id="nxt">${isLast || replay ? 'Back to the town' : 'Next: ' + SCENES[at + 1].en}</button>${isLast || replay ? '' : '<button class="link" id="hm" style="width:100%">Stop here</button>'}`);
    $('#nxt').onclick = isLast || replay ? () => go(tab, isLast && !replay) : () => play(at + 1); if ($('#hm')) $('#hm').onclick = () => home();
  }
  hud(); eng(); paint(); step();
}
document.addEventListener('click', e => { const g = e.target.closest('[data-gl]'); if (!g) return; const box = g.closest('.recall,.vn'), out = box && $('.gloss', box); if (out) out.innerHTML = `<b>${g.textContent.replace(/[¿?¡!.,…:]/g, '')}</b> ${g.dataset.gl}${/[a-z]/i.test(g.textContent) ? soundLine(g.textContent) : ''}`; });

/* ---------- Start, keep state across updates, work offline ---------- */
const boot = d => { if (d && d.S) S = clean(d.S); if (d && TABS.some(x => x[0] === d.tab)) tab = d.tab; if (d && d.R && Array.isArray(d.R.q) && d.R.q.every(i => byId[i])) { R = d.R; next(); } else home(); };
const hot = window.claude?.hot;
try { hot?.snapshot?.(() => ({ S, R, tab })); } catch {}
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
if (canUpdate) watchUpdates();
}
