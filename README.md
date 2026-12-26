# Typing Heroes · أبطال الكتابة

<p align="center"><a href="https://github.com/jack-ai-net/kids-typing-tv/releases/latest/download/kids-typing-tv.apk"><img src="docs/download.png" width="420" alt="حمّل التطبيق مجاناً · Download the APK for Android"></a></p>

<p align="center" dir="rtl">على هاتف أو تابلت أندرويد: اضغط الزر، ثم افتح الملف ووافق على التثبيت.<br><a href="README.ar.md#التثبيت">التثبيت على التلفزيون</a> · <a href="README.ar.md"><b>اقرأ الصفحة كاملة بالعربية</b></a></p>

<p align="center">On an Android phone or tablet: tap the button, open the file and allow the installation.<br><a href="#install">Install on a TV</a></p>

[![tests](https://github.com/jack-ai-net/kids-typing-tv/actions/workflows/test.yml/badge.svg)](https://github.com/jack-ai-net/kids-typing-tv/actions/workflows/test.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**An Android TV app that teaches children to type and spell in Arabic and English.** Plug a keyboard into the TV and start.

![The three stages: lessons, writing from a book, dictation](docs/stages.png)

The interface is in Arabic and English. The screenshots show it in Arabic.

## Three stages

### 1. Learn the keyboard

46 lessons in Arabic and 38 in English, from two letters to words and full sentences, then ten speed levels. The screen shows
every key and lights up the next one with the finger to use, so Arabic letters do not have to be printed on the keyboard.

| | |
|---|---|
| ![The list of lessons, with stars](docs/lessons.png)<br>The list of lessons, with stars | ![A lesson of words](docs/lesson.png)<br>A lesson of words |
| ![A full sentence](docs/sentence.png)<br>A full sentence | ![A speed level with its goal](docs/level.png)<br>A speed level with its goal |
| ![The result](docs/result.png)<br>The result |  |

### 2. Write from a book

A blank page for copying a text from a school book, or one that somebody reads aloud. It is kept between sessions.

![Free writing](docs/writing.png)

### 3. Spoken dictation

The TV reads one of 12 Arabic texts aloud, phrase by phrase, and waits while the child writes. Then it corrects the text word by
word and gives a mark. Each text practises one spelling rule.

| | |
|---|---|
| ![The texts and their spelling rules](docs/dictation-texts.png)<br>The texts and their spelling rules | ![Voice speed, phrase length, repeats](docs/dictation-settings.png)<br>Voice speed, phrase length, repeats |
| ![Writing what the voice says](docs/dictation.png)<br>Writing what the voice says | ![The correction](docs/correction.png)<br>The correction |

## For the whole family

Each child has a name, a picture and their own progress. There is no internet, no account and no ads, and everything stays on the
device.

| | |
|---|---|
| ![Choosing a child](docs/children.png)<br>Choosing a child | ![Adding a child](docs/add-child.png)<br>Adding a child |

## On a phone or tablet

No keyboard is needed: the keys on the screen can be tapped. Connect a Bluetooth or USB keyboard and the app switches to it by
itself.

| | |
|---|---|
| ![A lesson on a phone](docs/phone-lesson.png)<br>A lesson | ![Free writing on a phone](docs/phone-writing.png)<br>Free writing |

## Install

You need an Android TV box or TV (made for Android 5 or newer, tested on 9 and 16) and a USB or Bluetooth
keyboard, or an Android phone or tablet.

1. [Download `kids-typing-tv.apk`](https://github.com/jack-ai-net/kids-typing-tv/releases/latest/download/kids-typing-tv.apk), always the latest version.
2. Move it to the TV, for example on a USB stick or with a file-sending app, and open it there with a file manager.
3. Allow installing from that app when the TV asks.

**Phones and tablets** work too: download the file on the device and open it. The screen stays in landscape.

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
| Free writing | Arrows move the cursor, Shift and ز types a full stop, F2 twice clears the page |

## Use Claude Code or ChatGPT

You do not need to know how to code. Open Claude Code, or Codex from ChatGPT, on your computer, copy a prompt and fill in the
parts in [ ]. A normal chat in the browser can explain the steps, but it cannot install the app for you.

**Install it on the TV**

```text
Install the Typing Heroes app on my Android TV: https://github.com/jack-ai-net/kids-typing-tv
Read README.md first. Download kids-typing-tv.apk from the latest release and install it over Wi-Fi with adb.
The TV and this computer are on the same network. The TV's IP address is [192.168.1.50].
Guide me step by step to turn on USB debugging on the TV. Do not remove or change anything else on it.
When it works, remind me to turn USB debugging off.
```

**Add words or texts from your child's school book**

```text
Clone https://github.com/jack-ai-net/kids-typing-tv and read README.md and assets/data.js.
Add this to the [word lessons / sentence lessons / dictation texts]: [paste the words or the text]
Follow the format that is already there and keep the existing lessons. Run node test.js until it passes.
A dictation text also needs a voice clip for each phrase: tell me what to record, and ask me before using a paid service.
Open the app in the browser so I can try it, then build it and install it on my TV after I agree.
If Android refuses it because of the signature, do not uninstall anything: that erases the children's progress. Ask me first.
```

**Add a feature and share it**

```text
Clone https://github.com/jack-ai-net/kids-typing-tv and read README.md and the code.
I want to add: [dictation in English].
Explain your plan in simple words first. Keep it plain HTML and JavaScript, and make it work with the keyboard, the remote and touch.
Run node test.js, let me try it in the browser, then open a pull request to the project after I agree.
```

An app you build yourself is signed with your own key, so Android will not install it over the release. Remove the release first;
this also erases the children's progress on that device.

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
| `assets/touch.js` | Taps on phones and tablets, turned into key presses |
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

MIT, see [LICENSE](LICENSE). The voice clips were generated by JackAI with ElevenLabs.

Built by [JackAI](https://jack-ai.net).
