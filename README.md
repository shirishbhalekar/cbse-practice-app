# Practice for CBSE Class 6–10

Independent practice app, not affiliated with CBSE or NCERT.

A free Android app for CBSE students: chapter-wise MCQs, full question papers, AI grading of handwritten answer sheets, and a progress dashboard by class and subject.

## Status
- Classes 6–10, all five subjects (Maths, Science, Social Science, English, Hindi): 279 chapters, about 8,750 original MCQs and 427 practice papers.
  - Every chapter has **5 MCQ sets** and **1 practice paper** (10 marks, covers only that chapter).
  - Every subject also has **2-chapter practice papers** (15 marks each, chapters 1–2, 3–4 and so on; with an odd number of chapters the last paper covers the last two). No paper covers more than 2 chapters.
  - All papers carry answers and a marking scheme for the AI grader.
  - Classes 6–8 follow the new NCERT books (*Ganita Prakash*, *Curiosity*, *Exploring Society*). Class 9 follows the new 2026–27 books (*Ganita Manjari*, *Exploration*, *Understanding Society* Part 1). Class 10 follows the current NCERT books.
  - English and Hindi are grammar, vocabulary and writing units (not textbook lessons).
- App (Expo, Android + web): `mobile/`. Student name and class picker, MCQ quizzes by set, practice papers with answer-sheet upload, YouTube lesson links per chapter, and a progress dashboard with subject completeness. Progress is saved on the device.
- AI grading (`server/`): a small Node server sends the uploaded pages and the paper's marking scheme to Claude and returns marks and feedback per question.
- Next: test real AI grading with an API key, host the grader online, and build the Android APK before public release.

## Content format
- `content/classN/<subject>/chapters/chNN.json`: one chapter. `sets` holds the MCQ sets (`options` has 4 items, `answer` is the 0-based index of the correct option). `papers` holds the chapter's practice paper with answers and a marking scheme per question (used by the AI grader).
- `content/classN/<subject>/papers/paperN.json`: a practice paper that covers two chapters (`chapters` lists them), in the same sections format.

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
