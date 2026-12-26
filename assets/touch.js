// Touch (phones and tablets): a tap runs the same code as a key press. S.touch adds the keys a finger needs
// (erase, enter, back) and changes the hints. It goes off as soon as a real keyboard or a remote is used.
var TOUCH = { // these replace the texts of the same name in TX
  ar: { whoHint: 'اضغط على الاسم للبدء · ✏️ لتعديل الاسم أو الحذف', kidHint: 'اكتب الاسم واختر الصورة ثم اضغط ✓', rmHint: '🗑 للحذف',
        rmAsk: 'سيُحذف الاسم وكل النجوم والكتابات. اضغط 🗑 مرة ثانية للحذف',
        writeHint: 'اضغط على النص لتحريك المؤشر', clearAsk: 'اضغط 🗑 مرة ثانية لمسح الصفحة' },
  en: { whoHint: 'Tap a name to start · ✏️ to rename or remove', kidHint: 'Type the name, pick a picture, then tap ✓', rmHint: '🗑 to remove',
        rmAsk: 'The name, stars and writing will be erased. Tap 🗑 again to remove',
        writeHint: 'Tap the text to move the cursor', clearAsk: 'Tap 🗑 again to clear the page' }
};

function wideKey(k, label) { return '<div class="k wide" data-k="' + k + '">' + label + '</div>'; }
// The extra keys on each side of the space bar: [left, right].
function sideKeys() {
  if (S.screen === 'write') return [wideKey('F2', '🗑'), wideKey('Enter', S.lang === 'ar' ? 'سطر' : 'Enter')];
  if (S.screen === 'kid') return [(S.kid.id === null ? '' : wideKey('Delete', '🗑')) + wideKey('Tab', S.lang === 'ar' ? 'English' : 'العربية'), wideKey('Enter', '✓')];
  var d = S.d;
  return [wideKey('Tab', '🔊 أعد'), wideKey('Enter', d.ci < 0 ? 'ابدأ' : d.review ? 'صحّح' : d.ci === d.chunks.length - 1 ? 'راجع' : 'التالي')];
}

function tapKey(k) {
  if (k === 'Shift') { S.shift = !S.shift; return render(); }
  var shift = S.shift, char = k.length === 1;
  onKey({ k: char ? k : null, key: k === ' ' || !char ? k : D.label(S.lang, k, shift), shiftKey: shift, preventDefault: function () {} });
  if (shift && S.shift) { S.shift = false; render(); } // Shift works for one letter, there is no holding it
}

// Keys answer when the finger lands, so fast typing with two hands works. Everything else waits for the click,
// so that a list can be scrolled. Stopping the event here also stops the click that would follow.
document.addEventListener('touchstart', function (e) {
  if (!S.touch) { S.touch = true; render(); }
  Array.from(e.changedTouches).forEach(function (t) {
    var key = t.target.closest('.k[data-k]');
    if (key) { e.preventDefault(); tapKey(key.getAttribute('data-k')); }
  });
}, { passive: false });

document.addEventListener('click', function (e) {
  if (Date.now() - S.at < 350) return; // a double tap must not also choose something on the next screen
  var el = e.target, key = el.closest('[data-k]'), card = el.closest('.it');
  if (el.closest('.back')) return goBack();
  var i = card ? Array.from(app.querySelectorAll('.it')).indexOf(card) : -1;
  if (card && S.screen === 'kid') { S.pic = i; return render(); }
  if (card) S.sel = i;
  if (key) return tapKey(key.getAttribute('data-k'));
  if (card) {
    if (S.screen === 'dset' && DSET[i] && el.tagName === 'B') { S.d.set[DSET[i][0]] = Array.from(el.parentNode.children).indexOf(el); dSave('dset', S.d.set); }
    else activate();
    render();
  } else if ((S.screen === 'write' || S.screen === 'dict') && el.closest('.page')) {
    var r = document.caretRangeFromPoint(e.clientX, e.clientY);
    S.cur = r && r.startContainer === app.querySelector('.doc').firstChild ? Math.min(r.startOffset, S.doc.length) : S.doc.length;
    render();
  }
});
