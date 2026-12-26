// Lesson data + pure logic. Loaded by index.html and by test.js (node).
(function (root) {
  // Physical key -> Arabic letter (standard Arabic 101 layout).
  // The app maps physical keys itself, so the TV's system layout can stay English.
  var AR = {
    q: 'ض', w: 'ص', e: 'ث', r: 'ق', t: 'ف', y: 'غ', u: 'ع', i: 'ه', o: 'خ', p: 'ح', '[': 'ج', ']': 'د',
    a: 'ش', s: 'س', d: 'ي', f: 'ب', g: 'ل', h: 'ا', j: 'ت', k: 'ن', l: 'م', ';': 'ك', "'": 'ط',
    z: 'ئ', x: 'ء', c: 'ؤ', v: 'ر', n: 'ى', m: 'ة', ',': 'و', '.': 'ز', '/': 'ظ', '`': 'ذ'
  };
  var AR_SHIFT = {
    h: 'أ', y: 'إ', n: 'آ', k: '،', '/': '؟', p: '؛', '.': '.',
    q: 'َ', w: 'ً', e: 'ُ', r: 'ٌ', a: 'ِ', s: 'ٍ', x: 'ْ', '`': 'ّ'
  };
  var SIGNS = {}; // Shift with the number row and the signs, as on a US keyboard
  "`1234567890-=[];',./".split('').forEach(function (k, i) { SIGNS[k] = '~!@#$%^&*()_+{}:"<>?'.charAt(i); });
  // Keys that type two letters at once. Lessons spell these letter by letter; free writing uses them.
  var AR_LIG = { b: 'لا' }, AR_LIG_SHIFT = { g: 'لأ', t: 'لإ', b: 'لآ' };

  // Finger per physical key: 0 = left pinky ... 3 = left index, 4 = right index ... 7 = right pinky.
  var FINGER = {};
  ['`1qaz', '2wsx', '3edc', '45rfvtgb', '67yhnujm', '8ik,', '9ol.', "0-=p;/[]'"].forEach(function (keys, f) {
    keys.split('').forEach(function (k) { FINGER[k] = f; });
  });

  var ROWS = ['`1234567890-=', 'qwertyuiop[]', "asdfghjkl;'", 'zxcvbnm,./'];

  var GROUPS = {
    en: ['fj', 'dk', 'sl', 'a', 'gh', 'ei', 'ru', 'ty', 'op', 'wq', 'nm', 'vb', 'cx', 'z'],
    ar: ['بت', 'ين', 'سم', 'شك', 'لا', 'ط', 'قع', 'ثه', 'فغ', 'صخ', 'ضح', 'جد', 'رة', 'وز', 'ىئ', 'ءؤ', 'ظذ', 'أإ']
  };

  var WORDS = {
    en: ('sad dad lad ask all fall add salad flask has had glad dash half hall flag shall ' +
      'like said desk kids fish life idea side field hide seal lake red run read ride dark hard girl sure ' +
      'the that they try yes say day stay tray top stop hope open rope soup help we was what quit quiet water with ' +
      'man moon name mine nine time some home van very five bird baby blue above cat car cake box fox six next ' +
      'zoo zero size zebra lazy').split(' '),
    ar: ('بنت بيت باب تين ليل مال كتاب شمس سمك كلام سلام نام ماما بابا ملك مكتب تمام لبن نمل شباك كتب بلبل ' +
      'طالب طبيب بطل شباب يكتب نبات بنات قلم علم عين قال لعب ملعب قطن عسل نعم معلم قلب عنب ثلاث هلال مهم سهل ' +
      'فيل فم صيف غيم كيف لطيف صابون خيل خال قصص ضيف حليب حصان صحن ملح ضحك جمل دجاج جد يد جديد مسجد دب ' +
      'مدرسة سيارة شجرة نهر قمر رسم كرة بقرة بحر غابة صباح وردة زيت موز ولد نور لون يوم زهرة خروف خبز ' +
      'مستشفى على ماء سماء بئر لؤلؤ مساء دافئ ظرف نظيف ذهب لذيذ هذا أب أم أسد أرنب إبرة أنا إلى').split(' ')
  };

  var SENTENCES = {
    en: ['i like to read books every day', 'my family is happy at home', 'the quick brown fox jumps over the lazy dog'],
    ar: ['العلم نور', 'الشمس تشرق في الصباح', 'ذهب الولد إلى المدرسة', 'أنا أحب القراءة والكتابة']
  };

  // char -> {k: physical key, shift: bool}
  var KEY_FOR = { en: {}, ar: {} };
  'abcdefghijklmnopqrstuvwxyz'.split('').forEach(function (c) { KEY_FOR.en[c] = { k: c, shift: false }; });
  Object.keys(AR).forEach(function (k) { KEY_FOR.ar[AR[k]] = { k: k, shift: false }; });
  Object.keys(AR_SHIFT).forEach(function (k) { KEY_FOR.ar[AR_SHIFT[k]] = { k: k, shift: true }; });
  KEY_FOR.en[' '] = KEY_FOR.ar[' '] = { k: ' ', shift: false };

  function keyFor(lang, ch) { return KEY_FOR[lang][ch] || null; }

  // What character a physical key produces in a language.
  function typed(lang, k, shift) {
    if (k === ' ') return ' ';
    if (lang === 'ar') return (shift ? AR_SHIFT[k] : AR[k]) || null;
    return /^[a-z]$/.test(k) ? k : null;
  }

  // 'b' types the two-letter «لا» on Arabic keyboards; lessons type it as ل then ا, so it is label only.
  function label(lang, k, shift) {
    if (lang !== 'ar') return shift ? SIGNS[k] || k.toUpperCase() : k;
    return shift ? (AR_SHIFT[k] || AR_LIG_SHIFT[k] || (/[0-9=;-]/.test(k) ? SIGNS[k] : '')) : (AR[k] || AR_LIG[k] || k);
  }

  // Free Arabic writing: what a physical key types, the two-letter keys included.
  function freeChar(k, shift) {
    if (k === ' ') return ' ';
    return (shift ? (AR_SHIFT[k] || AR_LIG_SHIFT[k]) : (AR[k] || AR_LIG[k])) || null;
  }

  function chars(s) { return Array.from(s); }
  function onlyUses(word, pool) { return chars(word).every(function (c) { return pool.indexOf(c) >= 0; }); }

  function buildLessons(lang) {
    var learned = '', used = {}, out = [];
    GROUPS[lang].forEach(function (g) {
      learned += g;
      out.push({ kind: 'keys', keys: g, pool: learned });
      var fresh = WORDS[lang].filter(function (w) { return !used[w] && onlyUses(w, learned); });
      if (fresh.length >= 4) {
        fresh.forEach(function (w) { used[w] = 1; });
        out.push({ kind: 'words', words: fresh });
      }
    });
    SENTENCES[lang].forEach(function (s) { out.push({ kind: 'sentence', text: s }); });
    // Training levels: longer mixed texts that must be typed at a target speed.
    TRAIN_GOALS.forEach(function (goal, i) { out.push({ kind: 'train', n: i + 1, goal: goal, words: WORDS[lang], sentences: SENTENCES[lang] }); });
    return out;
  }

  function pick(a, rnd) { return a[Math.floor(rnd() * a.length)]; }

  function makeText(lesson, rnd) {
    rnd = rnd || Math.random;
    if (lesson.kind === 'sentence') return lesson.text;
    var parts = [], i, j;
    if (lesson.kind === 'train') {
      if (lesson.n > 5) parts.push(pick(lesson.sentences, rnd));
      for (i = 0; i < 8 + lesson.n; i++) parts.push(pick(lesson.words, rnd));
      return parts.join(' ');
    }
    if (lesson.kind === 'words') {
      var last = null;
      for (i = 0; i < 8; i++) {
        var w = pick(lesson.words, rnd);
        if (w === last) w = pick(lesson.words, rnd);
        parts.push(last = w);
      }
      return parts.join(' ');
    }
    var fresh = chars(lesson.keys), pool = chars(lesson.pool);
    for (i = 0; i < 10; i++) {
      var chunk = '';
      for (j = 0; j < 3; j++) chunk += rnd() < 0.7 ? pick(fresh, rnd) : pick(pool, rnd);
      parts.push(chunk);
    }
    return parts.join(' ');
  }

  // accuracy 0..1 -> stars 0..3 (1 star or more unlocks the next lesson)
  function stars(acc) { return acc >= 0.95 ? 3 : acc >= 0.88 ? 2 : acc >= 0.75 ? 1 : 0; }

  // words per minute each training level asks for (beginner children type 5-25)
  var TRAIN_GOALS = [6, 8, 10, 12, 14, 16, 18, 20, 23, 26];
  var TRAIN_MIN_ACC = 0.9;
  function trainStars(acc, wpm, goal) {
    if (acc < TRAIN_MIN_ACC || wpm < goal) return 0;
    return wpm >= goal * 1.4 ? 3 : wpm >= goal * 1.2 ? 2 : 1;
  }

  // Dictation texts. Each text is cut into short units; a unit is one voice clip (assets/audio/tNN_UU.mp3)
  // and tNN_full.mp3 is the whole text read once. Changing a text means generating its audio again (tools/tts.js).
  var DICT = [
    { title: 'في المدرسة', rule: 'اللام الشمسية والقمرية', units: ['ذَهَبَ الْوَلَدُ', 'إِلَى الْمَدْرَسَةِ', 'فِي الصَّبَاحِ.', 'سَلَّمَ عَلَى الْمُعَلِّمِ', 'وَجَلَسَ فِي الصَّفِّ.', 'فَتَحَ الْكِتَابَ', 'وَقَرَأَ الدَّرْسَ', 'بِصَوْتٍ جَمِيلٍ.', 'فَرِحَ الْمُعَلِّمُ', 'وَشَكَرَ التِّلْمِيذَ النَّشِيطَ.'] },
    { title: 'في الحديقة', rule: 'التاء المربوطة', units: ['فِي الْحَدِيقَةِ', 'شَجَرَةٌ كَبِيرَةٌ', 'وَوَرْدَةٌ جَمِيلَةٌ.', 'جَلَسَتْ فَاطِمَةُ', 'تَحْتَ الشَّجَرَةِ', 'تَقْرَأُ قِصَّةً مُفِيدَةً.', 'رَأَتْ فَرَاشَةً مُلَوَّنَةً', 'تَطِيرُ فَوْقَ الْوَرْدَةِ.'] },
    { title: 'بيت جدي', rule: 'التاء المفتوحة والمربوطة', units: ['زُرْتُ بَيْتَ جَدِّي', 'يَوْمَ السَّبْتِ.', 'لَعِبْتُ مَعَ الْبَنَاتِ', 'فِي السَّاحَةِ الْوَاسِعَةِ.', 'أَكَلْتُ تُفَّاحَةً لَذِيذَةً', 'وَشَرِبْتُ الْحَلِيبَ.', 'ثُمَّ عُدْتُ إِلَى الْبَيْتِ', 'قَبْلَ غُرُوبِ الشَّمْسِ.'] },
    { title: 'فصل الشتاء', rule: 'التنوين', units: ['جَاءَ الشِّتَاءُ', 'وَصَارَ الْجَوُّ بَارِدًا.', 'نَزَلَ الْمَطَرُ غَزِيرًا', 'فَلَبِسْتُ مِعْطَفًا ثَقِيلًا.', 'رَأَيْتُ فِي السَّمَاءِ', 'غَيْمَةً سَوْدَاءَ', 'وَسَمِعْتُ رَعْدًا قَوِيًّا.', 'شَرِبْتُ حَلِيبًا سَاخِنًا', 'فِي بَيْتٍ دَافِئٍ.'] },
    { title: 'أسرتي', rule: 'همزة القطع', units: ['أَنَا أُحِبُّ أُسْرَتِي.', 'أَبِي يَعْمَلُ', 'فِي الْمَصْنَعِ', 'وَأُمِّي تَطْبُخُ', 'أَطْيَبَ الطَّعَامِ.', 'أَخِي أَحْمَدُ', 'أَكْبَرُ مِنِّي', 'وَأُخْتِي إِيمَانُ', 'أَصْغَرُ مِنِّي.', 'إِنَّ أُسْرَتِي', 'أَغْلَى مَا أَمْلِكُ.'] },
    { title: 'عند الطبيب', rule: 'الألف المقصورة والممدودة', units: ['مَرِضَ مُصْطَفَى', 'فَذَهَبَ إِلَى الْمُسْتَشْفَى.', 'فَحَصَهُ الطَّبِيبُ', 'وَأَعْطَاهُ الدَّوَاءَ.', 'دَعَا لَهُ أَبُوهُ بِالشِّفَاءِ.', 'بَقِيَ الْفَتَى', 'فِي سَرِيرِهِ', 'حَتَّى شُفِيَ.', 'ثُمَّ مَشَى', 'إِلَى الْمَدْرَسَةِ', 'مَعَ أَخِيهِ يَحْيَى.'] },
    { title: 'رحلة إلى البحر', rule: 'حروف المد', units: ['سَافَرْنَا إِلَى الْبَحْرِ', 'فِي يَوْمٍ جَمِيلٍ.', 'كَانَ الْمَاءُ صَافِيًا', 'وَالرِّمَالُ نَاعِمَةً.', 'بَنَى سَعِيدٌ قَصْرًا', 'مِنَ الرِّمَالِ', 'وَجَمَعَ مَحْمُودٌ', 'أَصْدَافًا كَثِيرَةً.', 'رَأَيْنَا سَفِينَةً كَبِيرَةً', 'تَسِيرُ بَعِيدًا.'] },
    { title: 'النظافة', rule: 'همزة الوصل وهمزة القطع', units: ['اِسْتَيْقَظَ أَحْمَدُ مُبَكِّرًا.', 'غَسَلَ وَجْهَهُ', 'وَنَظَّفَ أَسْنَانَهُ.', 'ثُمَّ اغْتَسَلَ', 'وَلَبِسَ ثِيَابًا نَظِيفَةً.', 'قَالَتْ أُمُّهُ:', 'اِجْلِسْ يَا ابْنِي', 'وَاشْرَبِ الْحَلِيبَ.', 'إِنَّ النَّظَافَةَ', 'مِنَ الْإِيمَانِ.'] },
    { title: 'القمر والنجوم', rule: 'الهمزة في آخر الكلمة', units: ['فِي الْمَسَاءِ', 'يَظْهَرُ الْقَمَرُ', 'فِي السَّمَاءِ.', 'ضَوْءُ الْقَمَرِ هَادِئٌ', 'وَالنُّجُومُ تَمْلَأُ الْفَضَاءَ.', 'يَجْلِسُ الْأَبْنَاءُ', 'قُرْبَ الشَّاطِئِ', 'وَالْجَوُّ دَافِئٌ.', 'مَا أَجْمَلَ', 'الْهُدُوءَ فِي الْمَسَاءِ!'] },
    { title: 'في المكتبة', rule: 'الهمزة في وسط الكلمة', units: ['سَأَلَ رَائِدٌ', 'أَمِينَ الْمَكْتَبَةِ', 'عَنْ كِتَابٍ مُفِيدٍ.', 'فَأَعْطَاهُ كِتَابًا', 'كَثِيرَ الْفَائِدَةِ.', 'قَرَأَ رَائِدٌ', 'أَنَّ الْمُؤْمِنَ الصَّادِقَ', 'يُسَاعِدُ الضُّعَفَاءَ', 'وَلَا يُؤْذِي أَحَدًا.', 'أَحَبَّ رَائِدٌ الْقِرَاءَةَ', 'وَشَكَرَ الْأَمِينَ.'] },
    { title: 'العصفور الصغير', rule: 'الشدّة', units: ['حَطَّ عُصْفُورٌ صَغِيرٌ', 'عَلَى الشُّبَّاكِ.', 'كَانَ يُغَرِّدُ', 'بِصَوْتٍ رَقِيقٍ.', 'قَدَّمَتْ لَهُ جَدَّتِي', 'حَبَّاتِ الْقَمْحِ.', 'أَكَلَ الْعُصْفُورُ', 'ثُمَّ طَارَ', 'إِلَى عُشِّهِ', 'فَوْقَ الشَّجَرَةِ.'] },
    { title: 'وطني', rule: 'مراجعة عامة', units: ['وَطَنِي جَمِيلٌ', 'وَأَنَا أُحِبُّهُ كَثِيرًا.', 'فِيهِ جِبَالٌ عَالِيَةٌ', 'وَأَنْهَارٌ صَافِيَةٌ', 'وَسُهُولٌ خَضْرَاءُ.', 'أَدْرُسُ بِاجْتِهَادٍ', 'لِأَبْنِيَ وَطَنِي', 'وَأَرْفَعَ رَايَتَهُ', 'عَالِيَةً فِي السَّمَاءِ.'] }
  ];

  // Spelling is compared without vowel marks and punctuation; the letters themselves (ة/ه, ى/ي, hamza seats) must match.
  function plain(s) { return s.replace(/[\u064B-\u0652\u0670\u0640\u200b.,:;!?،؛؟«»"()\-]/g, ''); }
  function dictWords(s) { return s.split(/\s+/).filter(function (w) { return plain(w); }); }

  // The units of a text grouped into what is dictated at once: size 1 = one unit, 2 = two units.
  // Each chunk: { from, to } unit indexes and words = how many words are written once it is done.
  function dictChunks(text, size) {
    var out = [], words = 0, i, j;
    for (i = 0; i < text.units.length; i += size) {
      for (j = i; j < Math.min(i + size, text.units.length); j++) words += dictWords(text.units[j]).length;
      out.push({ from: i, to: j, words: words });
    }
    return out;
  }

  // Corrects what the child wrote. items = the text word by word: ok, bad (got instead of want), miss, extra.
  function dictCheck(text, typed) {
    var want = dictWords(text.units.join(' ')), got = dictWords(typed);
    var a = want.map(plain), b = got.map(plain), n = a.length, m = b.length, L = [], i, j;
    // longest common run of words, so one missing word does not mark all the following ones wrong
    for (i = n; i >= 0; i--) for (L[i] = [], j = m; j >= 0; j--)
      L[i][j] = i === n || j === m ? 0 : a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var items = [], ok = 0;
    for (i = j = 0; i < n || j < m;) {
      if (i < n && j < m && a[i] === b[j]) { items.push({ t: 'ok', want: want[i++] }); j++; ok++; }
      // a wrong word sits where the text and the child each have a word that the other lacks
      else if (i < n && j < m && L[i + 1][j + 1] >= L[i + 1][j] && L[i + 1][j + 1] >= L[i][j + 1]) items.push({ t: 'bad', want: want[i++], got: got[j++] });
      else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) items.push({ t: 'extra', got: got[j++] });
      else items.push({ t: 'miss', want: want[i++] });
    }
    var mark = Math.round(ok / n * 10);
    return { items: items, ok: ok, total: n, mark: mark, stars: dictStars(mark) };
  }
  // mark out of 10 -> stars
  function dictStars(mark) { return mark >= 9 ? 3 : mark >= 7 ? 2 : mark >= 5 ? 1 : 0; }

  root.D = {
    DICT: DICT, plain: plain, dictWords: dictWords, dictChunks: dictChunks, dictCheck: dictCheck, dictStars: dictStars,
    trainStars: trainStars, TRAIN_MIN_ACC: TRAIN_MIN_ACC,
    AR: AR, AR_SHIFT: AR_SHIFT, FINGER: FINGER, ROWS: ROWS, GROUPS: GROUPS, WORDS: WORDS, SENTENCES: SENTENCES,
    keyFor: keyFor, typed: typed, label: label, freeChar: freeChar, buildLessons: buildLessons, makeText: makeText, stars: stars
  };
})(typeof module !== 'undefined' ? module.exports : window);
