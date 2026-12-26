# Typing Heroes · أبطال الكتابة

[![tests](https://github.com/jack-ai-net/kids-typing-tv/actions/workflows/test.yml/badge.svg)](https://github.com/jack-ai-net/kids-typing-tv/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**An Android TV app that teaches children to type and spell in Arabic and English.** Plug a keyboard into the TV and start.

[اقرأ بالعربية](README.ar.md)

| | |
|---|---|
| ![Choosing a child](docs/children.png) | ![An Arabic typing lesson](docs/lesson.png) |
| ![Writing a dictation](docs/dictation.png) | ![The corrected dictation](docs/correction.png) |

## Features

- **Works with any keyboard.** Arabic letters do not have to be printed on it: the screen shows every key, and lights up the
  next one with the finger to use.
- **Lessons and levels.** 46 in Arabic and 38 in English, from two letters to full sentences, then speed levels.
- **Arabic dictation.** The TV reads one of 12 texts aloud, waits while the child writes, then corrects it word by word and
  gives a mark. Each text practises one spelling rule. The voice speed, phrase length and number of repeats can be changed.
- **Free writing.** A blank page for copying from a book, kept between sessions.
- **Several children.** Each has a name, a picture and their own progress.
- **Private.** No internet, no account, no ads. Everything stays on the TV.

## Install

You need an Android TV box or TV (made for Android 5 or newer, tested on 9 and 16) and a USB or Bluetooth keyboard.

1. Download `kids-typing-tv.apk` from the [latest release](https://github.com/jack-ai-net/kids-typing-tv/releases/latest).
2. Move it to the TV, for example on a USB stick or with a file-sending app, and open it there with a file manager.
3. Allow installing from that app when the TV asks.

<details>
<summary>Install over Wi-Fi with adb</summary>

Turn on USB debugging in the TV's developer options, then:

```bash
adb connect TV_IP_ADDRESS:5555
adb install -r kids-typing-tv.apk
```

On some boxes, such as the Xiaomi Mi Box, the USB port stops accepting a keyboard while USB debugging is on. Turn it off
afterwards and plug the keyboard in again.

</details>

## Keys

| Where | Keys |
|---|---|
| Everywhere | Arrows and Enter to choose, Back on the remote to go back |
| Choosing a child | F2 to rename or remove |
| Child's name | ← → picture, Tab switches Arabic and English, Enter saves |
| Dictation | Enter next phrase, Tab repeat the phrase |
| Free writing | Arrows move the cursor, F2 twice clears the page |

## Development

The app is plain HTML and JavaScript inside a small Android WebView. There is no framework, no Gradle and nothing to install
for the page itself.

```bash
git clone https://github.com/jack-ai-net/kids-typing-tv.git
cd kids-typing-tv
node test.js                                  # checks the lessons, dictation and children
python3 -m http.server 8765 -d assets         # open http://localhost:8765 in Chrome
./build.sh                                    # makes build/kids-typing-tv.apk
./build.sh install                            # and installs it on the connected TV
```

In the browser there is no Back button; run `goBack()` in the console. Building needs Node, Java 17 and the Android SDK with
`build-tools;35.0.0` and `platforms;android-33`.

| File | What is in it |
|---|---|
| `assets/data.js` | Keyboard layouts, words, sentences, dictation texts, and the logic behind lessons and marking |
| `assets/index.html` | Screens, on-screen keyboard, sounds, free writing |
| `assets/kids.js` | Adding, renaming and removing children |
| `assets/dictation.js` | Dictation screens and the voice |
| `assets/audio/` | One clip per phrase, and one for each whole text |
| `tools/tts.js` | Prepares the text for a voice generator and cuts its recording into clips |

## Contributing

Issues and pull requests are welcome. Teachers and parents can help without writing code: suggest words, sentences or dictation
texts. Some good places to start:

- English dictation, which does not exist yet
- More Arabic texts, grouped by school year
- Interface and lessons in another language
- Recordings of the dictation texts by a real teacher

A new dictation text goes in `DICT` in `assets/data.js`, with a clip for each phrase. `node test.js` says what is missing.

## License

The code and texts are MIT, see [LICENSE](LICENSE). The voice clips were generated with ElevenLabs and have their own terms, see
[assets/audio/LICENSE.txt](assets/audio/LICENSE.txt).

Built by [JackAI](https://jack-ai.net).
