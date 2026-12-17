# CBSE Practice App

A free Android app for CBSE students: chapter-wise MCQs, full question papers, AI grading of handwritten answer sheets, and a progress dashboard by class and subject.

## Status
- Class 6 Maths content (NCERT *Ganita Prakash*, 10 chapters, 150 MCQs, practice paper 1): `content/class6/maths/`
- Other subjects and the app itself: in progress

## Content format
- `content/class6/<subject>/chapters/chNN.json`: chapter MCQs (`options` has 4 items, `answer` is the 0-based index of the correct option)
- `content/class6/<subject>/papers/paperN.json`: question paper with answers and a marking scheme per question (used by the AI grader)

All questions are original and written to follow the NCERT syllabus.
