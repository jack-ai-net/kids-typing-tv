// Dictation (Arabic): the TV reads a text piece by piece like a teacher, the child writes it, then it is corrected.
// Screens: dlist (pick a text) -> dset (voice settings) -> dict (writing) -> dres (correction).
// Uses the page, cursor and keyboard of free writing (index.html). State lives in S.d.
var DS = { dlist: 1, dset: 1, dict: 1, dres: 1 };
var SPEED = [0.8, 1, 1.2];
// settings rows: key, label, choices. Saved per child as the index of the choice.
var DSET = [
  ['speed', 'سرعة الصوت', ['بطيئة', 'عادية', 'سريعة']],
  ['size', 'طول المقطع', ['قصير: كلمتان أو ثلاث', 'طويل: أربع إلى ست كلمات']],
  ['rep', 'كم مرة يُقرأ المقطع', ['مرة واحدة', 'مرتان', 'ثلاث مرات']],
  ['listen', 'سماع النص كاملاً قبل الكتابة', ['نعم', 'لا']]
];
var DDEF = { speed: 1, size: 0, rep: 1, listen: 0 };

function dLoad(k, def) { try { return JSON.parse(localStorage.getItem('kt:' + k + ':' + S.profile)) || def; } catch (e) { return def; } }
function dSave(k, v) { try { localStorage.setItem('kt:' + k + ':' + S.profile, JSON.stringify(v)); } catch (e) {} }
function dSet() { var s = dLoad('dset', {}), k; for (k in DDEF) if (!(s[k] >= 0)) s[k] = DDEF[k]; return s; }
function clip(ti, name) { return 't' + ('0' + (ti + 1)).slice(-2) + '_' + (name > 0 ? ('0' + name).slice(-2) : name); }

// The voice: plays clips one after another, each followed by its own pause.
var voice = new Audio(), vq = [], vt = 0, vpause = 0, vdone = null;
function hush() { clearTimeout(vt); vq = []; vdone = null; voice.pause(); document.body.className = ''; }
function say(clips, done) { hush(); vq = clips; vdone = done; sayNext(); }
function sayNext() {
  var c = vq.shift(), f = vdone;
  if (!c) { hush(); if (f) f(); return; }
  document.body.className = 'talk';
  vpause = c[1];
  voice.src = 'audio/' + c[0] + '.mp3';
  voice.defaultPlaybackRate = voice.playbackRate = SPEED[S.d.set.speed];
  var p = voice.play(); if (p && p.catch) p.catch(function () {});
}
voice.onended = voice.onerror = function () { document.body.className = ''; vt = setTimeout(sayNext, vpause); };
document.addEventListener('visibilitychange', function () { if (document.hidden) hush(); });

function sayFull(done) { say([[clip(S.d.ti, 'full'), 1000]], done); }
function sayChunk() {
  var c = S.d.chunks[S.d.ci], q = [], r, u;
  // the pause between two readings leaves time to start writing, as a teacher does
  for (r = 0; r <= S.d.set.rep; r++) for (u = c.from; u < c.to; u++) q.push([clip(S.d.ti, u + 1), u + 1 < c.to ? 250 : 2000]);
  say(q);
}

function dictOpen(ti) { S.d = { ti: ti, set: dSet() }; go('dset', DSET.length); }
function dictStart() {
  var d = S.d;
  d.chunks = D.dictChunks(D.DICT[d.ti], d.set.size + 1); d.ci = -1; d.review = d.quit = false;
  S.doc = ''; S.cur = 0; S.shift = false; S.clearAsk = false;
  go('dict');
  if (d.set.listen === 0) sayFull(function () { dictNext(); render(); }); else dictNext();
}
// ci -1 = the first listening, then one chunk at a time, then the whole text once more for review, then the correction
function dictNext() {
  var d = S.d;
  if (d.ci < d.chunks.length - 1) { d.ci++; d.base = D.dictWords(S.doc).length; sayChunk(); }
  else if (!d.review) { d.review = true; sayFull(); }
  else {
    hush();
    var r = d.res = D.dictCheck(D.DICT[d.ti], S.doc), m = dLoad('dmark', []);
    if (!(m[d.ti] >= r.mark)) { m[d.ti] = r.mark; dSave('dmark', m); }
    endSound(r.stars); go('dres');
  }
}

function dictKey(e) {
  var k = e.key, d = S.d;
  d.quit = false;
  if (k === 'Enter' || k === 'Tab') {
    if (e.repeat) return true;
    if (k === 'Enter') dictNext(); else if (d.ci < 0 || d.review) sayFull(); else sayChunk();
    return true;
  }
  if (k === 'F2') return true; // no page clearing in the middle of a dictation
  if (!writeKey(e)) return false;
  // the voice follows the child: once the words of this chunk are written, the space after them brings the next chunk.
  // Counted from where the chunk began, so a chunk skipped with Enter does not switch this off for the rest of the text.
  var c = d.chunks[d.ci], n = c && c.words - (d.ci ? d.chunks[d.ci - 1].words : 0);
  if (k === ' ' && c && d.ci < d.chunks.length - 1 && S.cur === S.doc.length && D.dictWords(S.doc).length >= d.base + n) dictNext();
  return true;
}

function dictHtml() {
  var d = S.d, text = d && D.DICT[d.ti], h;
  if (S.screen === 'dlist') {
    var m = dLoad('dmark', []);
    return '<h1 style="margin-bottom:3vh;font-size:5vh">' + who() + ' · اختر نص الإملاء</h1><div class="grid g4">' +
      '<div class="it tile' + (S.sel === 0 ? ' sel' : '') + '"><div style="font-size:6vh">🎲</div><div>نص عشوائي</div></div>' +
      D.DICT.map(function (x, i) {
        return '<div class="it tile' + (i + 1 === S.sel ? ' sel' : '') + '"><div class="n">' + (i + 1) + '</div><div>' + x.title + '</div><div class="n">' + x.rule +
          '</div><div class="st">' + starStr(D.dictStars(m[i] || 0)) + (m[i] >= 0 && m[i] !== null ? ' <span class="n">' + m[i] + ' من 10</span>' : '') + '</div></div>';
      }).join('') + '</div>';
  }
  if (S.screen === 'dset') {
    return '<h1 style="margin-bottom:3vh;font-size:5vh">🎧 ' + text.title + '<small>القاعدة: ' + text.rule + '</small></h1>' +
      DSET.map(function (row, i) {
        return '<div class="it srow' + (i === S.sel ? ' sel' : '') + '"><span>' + row[1] + '</span><span>' +
          row[2].map(function (o, j) { return '<b' + (d.set[row[0]] === j ? ' class="on"' : '') + '>' + o + '</b>'; }).join('') + '</span></div>';
      }).join('') +
      '<div class="it btn' + (S.sel === DSET.length ? ' sel' : '') + '" style="margin-top:1.5vh">▶ ابدأ الإملاء</div>' +
      '<div class="n" style="margin-top:2.5vh">' + (S.touch ? 'اضغط على الخيار الذي تريده' : 'الأسهم ↑ ↓ للتنقل · ← → للتغيير · Enter للبدء') + '</div>';
  }
  if (S.screen === 'dict') {
    var n = d.chunks.length, last = d.ci === n - 1, dots = '', i;
    for (i = 0; i < n; i++) dots += '<i class="' + (i < d.ci || d.review ? 'done' : i === d.ci ? 'cur' : '') + '"></i>';
    var hint = d.quit ? '<b style="color:var(--bad)">اضغط رجوع مرة ثانية للخروج من الإملاء</b>' :
      S.touch ? (d.ci < 0 ? 'استمع جيداً للنص كاملاً' : d.review ? 'راجع ما كتبت' : last ? 'آخر مقطع' : 'المقطع ' + (d.ci + 1) + ' من ' + n) :
      d.ci < 0 ? 'استمع جيداً للنص كاملاً · Enter للبدء بالكتابة' :
      d.review ? 'راجع ما كتبت · Enter للتصحيح · Tab لسماع النص' :
      (last ? 'آخر مقطع · Enter للمراجعة' : 'المقطع ' + (d.ci + 1) + ' من ' + n + ' · Enter المقطع التالي') + ' · Tab أعد المقطع';
    return '<div class="top"><span><span class="spk">🔊</span> ' + who() + ' · ' + text.title + '</span><span class="dots">' + dots + '</span><span>' + hint + '</span></div>' +
      '<div class="page"><div class="doc">' + esc(S.doc) + '\u200b<span class="caret"></span></div></div>' + kbHtml(null, null, S.shift);
  }
  var r = d.res;
  S.btns = (d.ti < D.DICT.length - 1 ? ['النص التالي'] : []).concat('مرة ثانية', 'كل النصوص');
  h = '<div class="stars" style="font-size:8vh">' + starStr(r.stars) + '</div>' +
    '<h1 style="margin:0 0 1.5vh;font-size:5vh">العلامة ' + r.mark + ' من 10<small>' + r.ok + ' كلمة صحيحة من ' + r.total + ' · القاعدة: ' + text.rule + '</small></h1><div class="page fix">' +
    r.items.map(function (x) {
      return x.t === 'ok' ? '<span class="ok">' + x.want + '</span>' : x.t === 'miss' ? '<span class="miss">' + x.want + '</span>' :
        '<s>' + esc(x.got) + '</s>' + (x.want ? ' <span class="fixd">' + x.want + '</span>' : '');
    }).join(' ') + '</div>' +
    '<div class="n" style="margin-bottom:2.5vh"><span class="ok">أخضر</span>: صحيحة · <s>مشطوبة</s>: ما كتبتَه خطأً، وبعدها <span class="fixd">الصواب</span> · <span class="miss">تحتها خط</span>: كلمة ناقصة</div>';
  return h + '<div class="row">' + S.btns.map(function (b, j) { return '<div class="it btn' + (j === S.sel ? ' sel' : '') + '">' + b + '</div>'; }).join('') + '</div>';
}

function dictActivate() {
  var d = S.d;
  if (S.screen === 'dlist') dictOpen(S.sel ? S.sel - 1 : Math.floor(Math.random() * D.DICT.length));
  else if (S.screen === 'dset') {
    var row = DSET[S.sel];
    if (!row) return dictStart();
    d.set[row[0]] = (d.set[row[0]] + 1) % row[2].length; dSave('dset', d.set); render();
  } else if (S.screen === 'dres') {
    var b = S.btns[S.sel];
    if (b === 'كل النصوص') go('dlist', d.ti + 1); else dictOpen(d.ti + (b === 'النص التالي' ? 1 : 0));
  }
}
// arrows on the settings screen: up/down pick a row, left/right change its value
function dsetMove(dx, dy) {
  var row = DSET[S.sel], v;
  if (dy) S.sel = Math.max(0, Math.min(DSET.length, S.sel + dy));
  else if (row && (v = S.d.set[row[0]] + dx) >= 0 && v < row[2].length) { S.d.set[row[0]] = v; dSave('dset', S.d.set); }
  render();
}
function dictBack() {
  var d = S.d;
  if (S.screen === 'dlist') return go('mode', 2);
  // leaving a dictation throws the written text away, so one slip on Back must not do it
  if (S.screen === 'dict' && !d.quit) { d.quit = true; return render(); }
  hush();
  if (S.screen === 'dict') go('dset', DSET.length); else go('dlist', d.ti + 1);
}
