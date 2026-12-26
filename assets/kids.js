// The children on this TV: who screen (pick a child) and kid screen (add, rename, remove).
// A child = { id, name, pic }. The id is part of every storage key of that child, so a rename keeps the progress.
var PICS = ['🦁', '🐼', '🦊', '🦄', '🐯', '🐰', '🐸', '🐵', '🐨', '🦉', '🐬', '🦋'], NAME_MAX = 14;

function kidKeys(id) { // everything saved for one child: stars, written pages, dictation settings and marks
  var re = new RegExp('^kt:((doc|dset|dmark):)?' + id + '(:|$)');
  return Object.keys(localStorage).filter(function (k) { return re.test(k); });
}
function savedKids() { try { return JSON.parse(localStorage.getItem('kt:kids')) || []; } catch (e) { return []; } }
// There is always at least one child, so the app can be used at once without adding anybody.
function kids() { var k = savedKids(); return k.length ? k : [{ id: 0, name: '', pic: 0 }]; }
function kidIndex(id) { return Math.max(0, kids().map(function (k) { return k.id; }).indexOf(id)); }
function saveKid(id, name, pic) {
  // the first child added takes the place of the ready-made one, unless somebody already played as it
  var all = savedKids().length || kidKeys(0).length ? kids() : [], old = all.filter(function (k) { return k.id === id; })[0];
  if (id === null) { id = all.reduce(function (m, k) { return Math.max(m, k.id + 1); }, 0); }
  if (old) { old.name = name; old.pic = pic; } else all.push({ id: id, name: name, pic: pic });
  try { localStorage.setItem('kt:kids', JSON.stringify(all)); } catch (e) {}
  return id;
}
function removeKid(id) {
  var left = kids().filter(function (k) { return k.id !== id; });
  kidKeys(id).forEach(function (k) { localStorage.removeItem(k); });
  localStorage.setItem('kt:kids', JSON.stringify(left));
}
function kidName(k) { return '<bdi>' + (esc(k.name) || TX[S.lang].hero + ' ' + (k.id + 1)) + '</bdi>'; }
function who() { var k = kids()[kidIndex(S.profile)]; return PICS[k.pic] + ' ' + kidName(k); }

function whoHtml(t) {
  var all = kids(), cards = all.map(function (k) { return [PICS[k.pic], kidName(k)]; }).concat([['<b style="color:var(--sel)">+</b>', t.addKid]]);
  return '<h1' + (cards.length > 4 ? ' style="margin-bottom:2vh"' : '') + '>' + t.who + '</h1><div class="row kids' + (cards.length > 4 ? ' many' : '') + '">' + cards.map(function (c, i) {
    return '<div class="it big' + (i === S.sel ? ' sel' : '') + '"><span class="em">' + c[0] + '</span>' + c[1] + (S.touch && i < all.length ? '<span class="pen" data-k="F2">✏️</span>' : '') + '</div>';
  }).join('') + '</div><div class="n" style="margin-top:4vh">' + t.whoHint + '</div><div class="n by">JackAI · jack-ai.net</div>';
}

// The name is typed with the writing page's own text, cursor and keyboard (S.doc, S.cur).
function openKid(k) {
  var used = savedKids().map(function (x) { return x.pic; }), free = PICS.map(function (p, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0; });
  S.kid = k || { id: null, name: '', pic: free[0] || 0 }; // a picture no other child has
  S.pic = S.kid.pic; S.doc = S.kid.name; S.cur = S.doc.length; S.shift = S.rmAsk = false;
  go('kid');
}
function kidHtml(t) {
  return '<h1 style="margin-bottom:2vh;font-size:5vh">' + (S.kid.id === null ? t.addKid : t.editKid) + '</h1><div class="row pics">' +
    PICS.map(function (p, i) { return '<span class="it' + (i === S.pic ? ' sel' : '') + '">' + p + '</span>'; }).join('') + '</div>' +
    '<div class="page name"><div class="doc">' + esc(S.doc) + '\u200b<span class="caret"></span></div></div>' +
    '<div class="hint n">' + (S.rmAsk ? '<b style="color:var(--bad)">' + t.rmAsk + '</b>' : t.kidHint + (S.kid.id === null ? '' : ' · ' + t.rmHint)) + '</div>' + kbHtml(null, null, S.shift);
}
function kidKey(e) {
  var k = e.key, c, rm = k === 'Delete' && S.kid.id !== null;
  if (e.repeat && k !== 'Backspace') return true; // a key still held from the screen before must not save or remove
  if (rm && S.rmAsk) { removeKid(S.kid.id); go('who'); return true; }
  S.rmAsk = rm; // removing needs Delete twice in a row
  if (rm) return true;
  if (k === 'Enter') { go('who', kidIndex(saveKid(S.kid.id, S.doc.trim(), S.pic))); return true; }
  if (k === 'Tab') S.lang = S.lang === 'ar' ? 'en' : 'ar';
  else if (k === 'ArrowLeft' || k === 'ArrowRight') {
    var step = (k === 'ArrowLeft') === (S.lang === 'ar') ? 1 : -1;
    S.pic = (S.pic + step + PICS.length) % PICS.length;
  }
  else if (k === 'Backspace') S.doc = S.doc.slice(0, -1);
  else if ((c = charOf(e)) === null) return false;
  else if ((S.doc + c).length <= NAME_MAX) { S.doc += c; keySound(physKey(e) || ' '); }
  S.cur = S.doc.length;
  return true;
}
