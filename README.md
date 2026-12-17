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
- Next: AI grading of uploaded answer sheets; chapter questions for the English (*Poorvi*) and Hindi (*Malhar*) textbook lessons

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

## Adding questions
Add or edit JSON files under `content/`, then run `npm run content` in `mobile/` (it runs automatically on `npm start` and `npm run web`).
