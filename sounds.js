// How Mexican Spanish sounds, for English speakers. Notes are worked out from spelling, which in Spanish is almost always enough.
const SOUND = (() => {
  const V = 'aeiouáéíóúü', STRONG = 'aeoáéóíú';
  const SKIP = new Set(['mohawk', 'mmm']); // not Spanish spelling
  const X_AS_J = /^(méxico|mexican\w*|oaxac\w*|texas|texan\w*)$/;
  const words = t => t.toLowerCase().match(/[a-záéíóúüñ]+/g) || [];

  // id: [name, short note, full note]
  const INFO = {
    rr: ['Long roll', 'long roll', 'Roll it, and keep it going. Rest the tip of your tongue just behind your top teeth, keep it loose, and push air so it flutters, like imitating a small motor.'],
    r: ['Soft r', 'soft r, one tap', 'One quick tap of the tongue, like the tt in "butter" said fast by an American. Never curl your tongue back for it.'],
    j: ['j, and g before e or i', 'like a strong h', 'Like the h in "hot", with a little more breath. Never like the j in "jam".'],
    h: ['h', 'silent', 'Always silent. Start straight on the vowel. Only ch makes a sound, as in "church".'],
    ll: ['ll', 'like the y in "yes"', 'Like the y in "yes". Never an l sound.'],
    n: ['ñ', 'like the ny in "canyon"', 'Like the ny in "canyon", said as one sound.'],
    gue: ['gue, gui', 'hard g, silent u', 'The u is silent. It only keeps the g hard, as in "get".'],
    qu: ['qu', 'just a k', 'Just a k. The u is silent, so que sounds like "keh", never "kweh".'],
    s: ['z, and c before e or i', 'an s sound', 'Always an s in Mexico. The z never buzzes, and nobody says th as they do in much of Spain.'],
    v: ['v', 'the same as b', 'The same sound as b. Use your lips and keep your teeth out of it.'],
    d: ['d between vowels', 'soft, like the th in "this"', 'Soft, like the th in "this". Your tongue touches your top teeth, lightly.'],
    dd: ['d at the end', 'very faint', 'Very soft at the end of a word, and often barely there.'],
    e: ['e at the end', 'say it: eh', 'Always said, never silent: a short, clear "eh". So chile has two beats.'],
    gua: ['gua', 'like "gwah"', 'Like "gwah", said gently. Said fast, the g almost melts into the w.']
  };
  // Hardest for an English speaker first. Each rule gives the letters to point at
  const RULES = [
    ['rr', w => /rr/.test(w) ? 'rr' : /^r|[nls]r/.test(w) ? 'r' : ''],
    ['r', w => /[^rnls]r(?!r)/.test(w) ? 'r' : ''],
    ['j', w => X_AS_J.test(w) ? 'x' : /j/.test(w) ? 'j' : /g[eiéí]/.test(w) ? 'g' : ''],
    ['ll', w => /ll/.test(w) ? 'll' : ''],
    ['n', w => /ñ/.test(w) ? 'ñ' : ''],
    ['h', w => /(^|[^c])h/.test(w) ? 'h' : ''],
    ['gue', w => (/gu[eiéí]/.exec(w) || [''])[0]],
    ['qu', w => /qu/.test(w) ? 'qu' : ''],
    ['s', w => /z/.test(w) ? 'z' : /c[eiéí]/.test(w) ? 'c' : ''],
    ['v', w => /v/.test(w) ? 'v' : ''],
    ['d', w => /[aeiouáéíóú]d[aeiouáéíóú]/.test(w) ? 'd' : ''],
    ['dd', w => /[aeiouáéíóú]d$/.test(w) ? 'd' : ''],
    ['e', w => /[^aeiouáéíóúqg]e$/.test(w) && split(w).parts.length > 1 ? 'e' : ''],
    ['gua', w => /gu[aá]/.test(w) ? 'gua' : '']
  ];

  // Break a word into syllables and find the loud one
  function split(word) {
    const w = word.toLowerCase(), u = []; // units: [text, isVowel]
    for (let i = 0; i < w.length; i++) {
      const two = w.slice(i, i + 2), next = w[i + 2] || '';
      if (['ch', 'll', 'rr'].includes(two)) { u.push([two, false]); i++; }
      else if ((two === 'qu' || two === 'gu') && /[eiéí]/.test(next)) { u.push([two, false]); i++; }
      else if (w[i] === 'y') u.push(['y', !V.includes(w[i + 1] || '-')]);
      else u.push([w[i], V.includes(w[i])]);
    }
    const nuclei = []; // groups of vowels said together
    u.forEach(([c, v], i) => {
      if (!v) return; const last = nuclei.at(-1), prev = last && last[1] === i - 1 ? u[i - 1][0] : '';
      if (prev && !(STRONG.includes(prev) && STRONG.includes(c))) last[1] = i; else nuclei.push([i, i]);
    });
    if (nuclei.length < 2) return { parts: [word], loud: 0 };
    const cuts = [0];
    for (let k = 1; k < nuclei.length; k++) {
      const from = nuclei[k - 1][1] + 1, to = nuclei[k][0], n = to - from, pair = n > 1 ? u[to - 2][0] + u[to - 1][0] : '';
      cuts.push(n < 2 ? from : /^([pbfcgk][lr]|[dt]r|tl)$/.test(pair) ? to - 2 : to - 1);
    }
    let at = 0; const len = i => u.slice(0, i).reduce((n, x) => n + x[0].length, 0), parts = cuts.map((c, i) => word.slice(len(c), i + 1 < cuts.length ? len(cuts[i + 1]) : undefined));
    const mark = parts.findIndex(p => /[áéíóú]/i.test(p));
    return { parts, loud: mark >= 0 ? mark : /[aeiouns]$/.test(w) ? parts.length - 2 : parts.length - 1 };
  }
  const beat = text => text.replace(/[A-Za-záéíóúüñÁÉÍÓÚÜÑ]+/g, w => { if (SKIP.has(w.toLowerCase())) return w; const s = split(w); return s.parts.length < 2 ? w : s.parts.map((p, i) => i === s.loud ? `<b>${p}</b>` : p).join('-'); });

  function notes(text, max = 3, seen = null) {
    const list = words(text).filter(w => !SKIP.has(w)), out = [];
    for (const [id, find] of RULES) {
      if (seen?.has(id)) continue; const l = list.map(find).find(Boolean);
      if (l) out.push({ id, letters: l, short: INFO[id][1], full: INFO[id][2] });
    }
    const got = out.slice(0, max); got.forEach(x => seen?.add(x.id)); return got;
  }
  const brief = (text, max = 2, seen = null) => notes(text, max, seen).map(x => `<span class="snd"><b lang="es">${x.letters}</b> ${x.short}</span>`).join(' ');
  const card = text => { const n = notes(text), many = words(text).some(w => split(w).parts.length > 1);
    return n.length || many ? `<div class="bubble say"><h3>How to say it</h3>${many ? `<p class="beat" lang="es">${beat(text)}</p>` : ''}${n.map(x => `<p><b class="ltr" lang="es">${x.letters}</b> ${x.full}</p>`).join('')}</div>` : ''; };

  // The guide in the Practice tab: sound, then words to try
  const GUIDE = [['r', ['caro', 'pero', 'por favor']], ['rr', ['perro', 'carro', 'rico']], ['j', ['naranja', 'jitomate', 'gente']], ['h', ['hola', 'ahorita']], ['ll', ['calle', 'cebolla']], ['n', ['mañana', 'piña']], ['qu', ['quiero', 'esquina']], ['gue', ['guitarra', 'sigue']], ['gua', ['agua', 'aguacate']], ['s', ['plaza', 'cerca', 'cinco']], ['v', ['vamos', 'novio']], ['d', ['nada', 'cansado']], ['dd', ['usted', 'verdad']], ['e', ['chile', 'coche']]];
  return { split, beat, notes, brief, card, INFO, GUIDE };
})();
if (typeof module !== 'undefined') module.exports = { SOUND };
