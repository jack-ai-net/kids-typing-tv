// Voice for the dictation texts (ElevenLabs, voice "Mahmoud Arabic Teacher" AaPQgKx5hTECmrEMhiZn, eleven_multilingual_v2).
//   node tools/tts.js prompt 3            prints the text to generate for dictation text 3
//   node tools/tts.js cut 3 file.mp3 16.2 [5=30.05 ...] cuts the file into assets/audio/t03_full.mp3 + t03_01.mp3 ...
// The prompt is the whole text read once, then every unit as its own sentence with a one-second break
// before it. Those long pauses are where the file is cut. 16.2 = second at which the first unit starts
// (from the word timings ElevenLabs returns), given so a wrong cut is caught instead of shipped.
// The model sometimes hums through a break; 5=30.05 ends unit 5 at second 30.05 (where its last word ends)
// to leave the hum out. Compare each printed end with the word timings to find these.
// Cuts used: 3: 5=30.05 · 6: 9=48.42 · 7: 9=50.45 · 9: 1=19.45. One clip was replaced by hand: t06_01 is the
// first 1.5 s of the whole reading, because the slow take of «مَرِضَ» was heard as «مريض» by two transcribers.
// Check new audio by transcribing the clips of a text joined together and reading the result against the text.
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { D } = require('../assets/data.js');

const [cmd, num, file, firstUnitAt, ...endAt] = process.argv.slice(2);
const text = D.DICT[num - 1];
if (!text || !['prompt', 'cut'].includes(cmd)) { console.error('usage: tts.js prompt N | cut N file.mp3 seconds'); process.exit(1); }
const bare = u => u.replace(/[.:!،؟]/g, '');

if (cmd === 'prompt') {
  console.log([text.units.join(' ')].concat(text.units.map(u => bare(u) + '.')).join(' <break time="1.0s" />\n'));
  process.exit(0);
}

const probe = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'silencedetect=noise=-35dB:d=0.7', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
const total = +/Duration: (\d+):(\d+):([\d.]+)/.exec(probe).slice(1).reduce((s, x) => s * 60 + +x, 0);
const starts = [...probe.matchAll(/silence_start: ([\d.]+)/g)].map(m => +m[1]);
const ends = [...probe.matchAll(/silence_end: ([\d.]+)/g)].map(m => +m[1]);
let gaps = starts.map((s, i) => ({ s, e: ends[i] === undefined ? total : ends[i] }))
  // a click inside a pause splits it in two; no word is shorter than a quarter second
  .reduce((all, g) => { const last = all[all.length - 1]; if (last && g.s - last.e < 0.25) last.e = g.e; else all.push(g); return all; }, []);
const tail = gaps.length && gaps[gaps.length - 1].e >= total - 0.05 ? gaps.pop().s : total; // silence at the very end
const n = text.units.length;
if (gaps.length < n) throw new Error(`found ${gaps.length} pauses, need ${n}`);
gaps = gaps.slice(-n); // the pause before each unit
if (!(gaps[0].s < firstUnitAt && firstUnitAt < gaps[0].e + 0.15)) throw new Error(`first unit expected at ${firstUnitAt}, pause found ${gaps[0].s}-${gaps[0].e}`);

const clips = [{ name: 'full', from: 0, to: gaps[0].s }];
text.units.forEach((u, i) => clips.push({ name: String(i + 1).padStart(2, '0'), unit: u, from: gaps[i].e, to: i + 1 < n ? gaps[i + 1].s : tail }));
for (const [i, sec] of endAt.map(x => x.split('='))) clips[i].to = +sec;
// every unit must be spoken at a similar pace, or a pause was found in the wrong place
const pace = clips.slice(1).map(c => (c.to - c.from) / D.plain(c.unit).length), mid = pace.slice().sort((a, b) => a - b)[n >> 1];
pace.forEach((p, i) => { if (p < mid * 0.55 || p > mid * 1.8) throw new Error(`unit ${i + 1} "${text.units[i]}" lasts ${(p * D.plain(text.units[i]).length).toFixed(2)}s, the pace is off`); });

const dir = path.join(__dirname, '../assets/audio');
fs.mkdirSync(dir, { recursive: true });
for (const c of clips) {
  const from = Math.max(0, c.from - 0.08), len = c.to + 0.18 - from;
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', from.toFixed(3), '-t', len.toFixed(3), '-i', file,
    '-af', `afade=t=in:d=0.03,afade=t=out:st=${(len - 0.06).toFixed(3)}:d=0.06`, '-ac', '1', '-b:a', '64k',
    path.join(dir, `t${String(num).padStart(2, '0')}_${c.name}.mp3`)]);
  console.log(c.name, c.from.toFixed(2), c.to.toFixed(2), c.unit || '');
}
