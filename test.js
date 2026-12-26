// Self-check: every lesson can actually be typed with the keys the app knows. Run: node test.js
const assert = require('assert');
const { D } = require('./assets/data.js');

for (const lang of ['en', 'ar']) {
  const lessons = D.buildLessons(lang);
  assert(lessons.length >= 15, `${lang}: too few lessons (${lessons.length})`);
  assert.strictEqual(lessons[0].kind, 'keys');
  assert(lessons.some(l => l.kind === 'words'), `${lang}: no word lessons`);

  // every word in the list ends up in some lesson
  const placed = new Set(lessons.flatMap(l => l.words || []));
  for (const w of D.WORDS[lang]) assert(placed.has(w), `${lang}: word never used: ${w}`);

  for (const [i, lesson] of lessons.entries()) {
    for (let run = 0; run < 20; run++) {
      const text = D.makeText(lesson);
      assert(text.length > 0 && text === text.trim(), `${lang} #${i}: bad text "${text}"`);
      for (const ch of Array.from(text)) {
        const key = D.keyFor(lang, ch);
        assert(key, `${lang} #${i}: no key for "${ch}" in "${text}"`);
        // pressing that key must give back the same character
        assert.strictEqual(D.typed(lang, key.k, key.shift), ch, `${lang} #${i}: round trip "${ch}"`);
        if (key.k !== ' ') assert(key.k in D.FINGER, `${lang}: no finger for key ${key.k}`);
      }
    }
  }
}

assert.strictEqual(D.typed('ar', 'f', false), 'ب');
assert.strictEqual(D.typed('ar', 'h', true), 'أ');
assert.strictEqual(D.typed('en', 'f', false), 'f');
assert.strictEqual(D.typed('en', ';', false), null);
assert.deepStrictEqual([1, 0.95, 0.9, 0.8, 0.5].map(D.stars), [3, 3, 2, 1, 0]);
// training levels: accuracy gate first, then speed against the goal
assert.strictEqual(D.trainStars(0.89, 99, 10), 0);
assert.deepStrictEqual([9, 10, 12, 14].map(w => D.trainStars(0.95, w, 10)), [0, 1, 2, 3]);
for (const lang of ['en', 'ar']) {
  const train = D.buildLessons(lang).filter(l => l.kind === 'train');
  assert.strictEqual(train.length, 10);
  assert(train.every((l, i) => i === 0 || l.goal > train[i - 1].goal), 'goals must rise');
  assert(D.makeText(train[9]).length > D.makeText(train[0]).length, 'last level is longer');
}
// free writing: the full Arabic keyboard, and no shifted letter may shadow a plain one
assert.strictEqual(D.freeChar('b', false), 'لا');
assert.strictEqual(D.freeChar('g', true), 'لأ');
assert.strictEqual(D.freeChar('/', true), '؟');
assert.strictEqual(D.freeChar('m', false), 'ة');
assert.strictEqual(D.freeChar('.', true), '.'); // the key itself is ز, so a full stop needs Shift
assert.strictEqual(D.freeChar('f', true), null);
assert.strictEqual(D.freeChar(' ', true), ' ');
const plain = new Set(Object.values(D.AR));
for (const c of Object.values(D.AR_SHIFT)) assert(!plain.has(c), `shifted ${c} shadows a plain key`);
assert.strictEqual(new Set(Object.values(D.AR_SHIFT)).size, Object.keys(D.AR_SHIFT).length);
assert.strictEqual(D.label('ar', 'b'), 'لا');
assert.strictEqual(D.label('ar', 'h', true), 'أ');
assert.strictEqual(D.label('en', 'h', true), 'H');
assert.strictEqual(D.label('en', '/', true), '?');
assert.strictEqual(D.label('ar', '1', true), '!');
assert.strictEqual(D.label('ar', 'f', true), ''); // nothing to type, so nothing to show
// dictation: every text can be typed, has its audio, and the correction finds each kind of mistake
const fs = require('fs');
assert(D.DICT.length >= 10 && D.DICT.length <= 15);
for (const [i, text] of D.DICT.entries()) {
  const words = D.dictWords(text.units.join(' '));
  assert(words.length >= 18 && words.length <= 30, `dictation ${i + 1}: ${words.length} words`);
  for (const u of text.units) assert(D.dictWords(u).length >= 2 && D.dictWords(u).length <= 4, `dictation ${i + 1}: unit "${u}"`);
  for (const ch of Array.from(D.plain(text.units.join(' ')))) assert(D.keyFor('ar', ch), `dictation ${i + 1}: no key for "${ch}"`);
  const perfect = D.dictCheck(text, D.plain(text.units.join(' ')));
  assert.deepStrictEqual([perfect.ok, perfect.mark, perfect.stars], [words.length, 10, 3]);
  for (const size of [1, 2]) assert.strictEqual(D.dictChunks(text, size).pop().words, words.length);
  const nn = String(i + 1).padStart(2, '0');
  for (const f of ['full', ...text.units.map((u, k) => String(k + 1).padStart(2, '0'))])
    assert(fs.existsSync(`${__dirname}/assets/audio/t${nn}_${f}.mp3`), `missing audio t${nn}_${f}.mp3`);
}
const kinds = typed => D.dictCheck({ units: ['ذَهَبَ الْوَلَدُ', 'إِلَى الْمَدْرَسَةِ.'] }, typed).items.map(x => x.t).join(' ');
assert.strictEqual(kinds('ذهب الولد إلى المدرسة'), 'ok ok ok ok');
assert.strictEqual(kinds('ذَهَبَ الولدُ، إلى المدرسة.'), 'ok ok ok ok'); // vowel marks and punctuation are free
assert.strictEqual(kinds('ذهب الولد الى المدرسه'), 'ok ok bad bad'); // hamza and ة are spelling
assert.strictEqual(kinds('ذهب إلى المدرسة'), 'ok miss ok ok');
assert.strictEqual(kinds('ذهب الولد الصغير إلى المدرسة'), 'ok ok extra ok ok');
assert.strictEqual(kinds('ذهب الولد'), 'ok ok miss miss');
assert.strictEqual(kinds(''), 'miss miss miss miss');
assert.deepStrictEqual(D.dictCheck({ units: ['ذَهَبَ الْوَلَدُ', 'إِلَى الْمَدْرَسَةِ.'] }, 'ذهب الولد الى المدرسة').items[2], { t: 'bad', want: 'إِلَى', got: 'الى' });
assert.deepStrictEqual(D.dictChunks(D.DICT[0], 2).slice(0, 2), [{ from: 0, to: 2, words: 4 }, { from: 2, to: 4, words: 9 }]);
// children: a ready-made one at first, then add, rename and remove without touching another child's progress
const data = {}, vm = require('vm');
const box = { esc: x => x, S: { lang: 'en' }, TX: { en: { hero: 'Hero' } }, localStorage: Object.defineProperties(data, {
  getItem: { value: k => (k in data ? data[k] : null) }, setItem: { value: (k, v) => { data[k] = String(v); } }, removeItem: { value: k => { delete data[k]; } } }) };
vm.runInNewContext(fs.readFileSync(`${__dirname}/assets/kids.js`, 'utf8'), box);
const names = () => box.kids().map(k => `${k.id}:${k.name}`).join(' ');
assert.strictEqual(names(), '0:');
assert(box.kidName(box.kids()[0]).includes('Hero 1'));
assert.strictEqual(box.saveKid(null, 'Sara', 1), 0); // nobody played yet: Sara takes the ready-made place
assert.strictEqual(box.saveKid(null, 'Adam', 2), 1);
for (const k of ['kt:0:ar', 'kt:doc:0:en', 'kt:dset:0', 'kt:1:ar', 'kt:doc:1:ar', 'kt:dset:1', 'kt:dmark:1', 'kt:10:ar', 'kt:lang']) data[k] = '1';
box.saveKid(0, 'Sarah', 3);
assert.strictEqual(names(), '0:Sarah 1:Adam');
box.removeKid(1);
assert.strictEqual(names(), '0:Sarah');
assert.deepStrictEqual(Object.keys(data).sort(), ['kt:0:ar', 'kt:10:ar', 'kt:doc:0:en', 'kt:dset:0', 'kt:kids', 'kt:lang']);
box.removeKid(0);
assert.strictEqual(names(), '0:');
data['kt:0:ar'] = '[3]'; // the ready-made child has stars: a new child must not take them over
assert.strictEqual(box.saveKid(null, 'Lina', 1), 1);
assert.strictEqual(names(), '0: 1:Lina');
// touch: a tapped key arrives like a pressed one, and Shift holds for one letter only
const keys = [], touch = { D, S: { lang: 'ar', shift: false }, render() {}, document: { addEventListener() {} }, onKey: e => keys.push([e.k, e.key, e.shiftKey]) };
vm.runInNewContext(fs.readFileSync(`${__dirname}/assets/touch.js`, 'utf8'), touch);
['Shift', 'h', 'h', ' ', 'Enter'].forEach(touch.tapKey);
assert.deepStrictEqual(keys, [['h', 'أ', true], ['h', 'ا', false], [' ', ' ', false], [null, 'Enter', false]]);
console.log('ok', { dictation: D.DICT.length, en: D.buildLessons('en').length, ar: D.buildLessons('ar').length });
