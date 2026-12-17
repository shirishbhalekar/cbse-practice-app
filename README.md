# CBSE Practice App

A free Android app for CBSE students: chapter-wise MCQs, full question papers, AI grading of handwritten answer sheets, and a progress dashboard by class and subject.

## Status
- Class 6 content, all original and following the current NCERT books:
  - Maths (*Ganita Prakash*): 10 chapters, 150 MCQs, 40-mark paper
  - Science (*Curiosity*): 12 chapters, 144 MCQs, 30-mark paper
  - Social Science (*Exploring Society: India and Beyond*): 14 chapters, 140 MCQs, 30-mark paper
  - English: 7 grammar and vocabulary units, 70 MCQs, 30-mark paper
  - Hindi: 7 व्याकरण units, 70 MCQs, 30-mark paper
- App (Expo, Android + web): `mobile/`. MCQ quizzes, question papers with answer-sheet upload, and a progress dashboard work today. Progress is saved on the device.
- AI grading (`server/`): a small Node server sends the uploaded pages and the paper's marking scheme to Claude and returns marks and feedback per question
- Progress stays on the device (no sign-in for now)
- Next: host the grader online before public release; chapter questions for the English (*Poorvi*) and Hindi (*Malhar*) textbook lessons

## Content format
- `content/class6/<subject>/chapters/chNN.json`: chapter MCQs (`options` has 4 items, `answer` is the 0-based index of the correct option)
- `content/class6/<subject>/papers/paperN.json`: question paper with answers and a marking scheme per question (used by the AI grader)

All questions are original and written to follow the NCERT syllabus.

## Try the app on your laptop (Windows)

1. Install [Node.js LTS](https://nodejs.org) and [Git](https://git-scm.com/download/win).
2. In a terminal (PowerShell):
   ```
   git clone https://github.com/shirishbhalekar/cbse-practice-app
   cd cbse-practice-app\mobile
   npm install
   npm run web
   ```
3. Your browser opens the app at http://localhost:8081. Press `Ctrl+C` in the terminal to stop it.

To try it on an Android phone instead, install **Expo Go** from the Play Store, run `npm start`, and scan the QR code shown in the terminal (phone and laptop on the same Wi-Fi).

## Try AI grading on your laptop

You need an Anthropic API key from [console.anthropic.com](https://console.anthropic.com) (billed per use, separate from a Claude subscription).

1. Open a second terminal:
   ```
   cd cbse-practice-app\server
   npm install
   $env:ANTHROPIC_API_KEY="sk-ant-..."
   npm start
   ```
   It prints `Grader listening on http://localhost:8787`.
2. In the app (`npm run web` in `mobile\`), open a paper, upload photos or a PDF of the answer sheet and press Submit. Marks and feedback appear in about a minute.
3. The server terminal shows the score and the tokens used for every paper, so you can work out the cost.

## Build a test APK for Android phones

The APK is built in the cloud by Expo (free account at [expo.dev/signup](https://expo.dev/signup)).

```
cd cbse-practice-app\mobile
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

When it finishes (10 to 20 minutes), it prints a link and QR code. Open it on the phone to download and install the APK. Android asks you to allow installs from this source.

**AI grading on the phone during testing:** run the grader on your laptop (`npm start` in `server\`), find the laptop's Wi-Fi address with `ipconfig` (IPv4 Address, e.g. 192.168.1.5), then in the app open **Settings** and enter `http://192.168.1.5:8787`. The phone and laptop must be on the same Wi-Fi, and Windows may ask you to allow Node.js through the firewall: allow it on private networks.

## Tests

```
cd mobile
npm test
```
Tests cover saving student data on the device (name, class, quiz attempts, recovery from corrupt data) and the dashboard's completeness numbers.

## Adding questions
Add or edit JSON files under `content/`, then run `npm run content` in `mobile/` (it runs automatically on `npm start` and `npm run web`).
