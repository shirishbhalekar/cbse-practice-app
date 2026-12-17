/// <reference types="node" />
// Tests for the dashboard numbers. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestBySet, chapterProgress, chapterSets, subjectProgress, youtubeUrl } from '../src/progress.ts';
import { DEFAULT_DATA, type AppData, type PaperSubmission } from '../src/store.ts';
import type { Chapter, Paper, SubjectContent } from '../src/types.ts';

const q = (id: string) => ({ id, q: 'Q', options: ['a', 'b', 'c', 'd'], answer: 0, explanation: '' });
const paper = (id: string): Paper => ({ id, title: id, durationMinutes: 30, totalMarks: 20, instructions: [], sections: [] });
const chapter = (id: string, nSets: number, nPapers: number): Chapter => ({
  id,
  number: 1,
  name: id,
  sets: Array.from({ length: nSets }, (_, i) => ({ id: `${id}-s${i + 1}`, mcqs: [q('1'), q('2')] })),
  papers: Array.from({ length: nPapers }, (_, i) => paper(`${id}-p${i + 1}`)),
});
const data = (over: Partial<AppData> = {}): AppData => ({ ...DEFAULT_DATA, attempts: [], submissions: [], ...over });
const attempt = (setId: string, correct: number, total = 10, grade = '6') => ({ grade, subject: 'maths', chapterId: setId.replace(/-s\d+$/, ''), setId, correct, total, at: 0 });
const sub = (paperId: string, status: PaperSubmission['status'] = 'awaiting-grading', score?: number): PaperSubmission => ({
  id: paperId,
  grade: '6',
  subject: 'maths',
  paperId,
  files: [],
  at: 0,
  status,
  score,
  totalMarks: 20,
});

test('a chapter in the older single-list format counts as one set', () => {
  const ch: Chapter = { id: 'old', number: 1, name: 'Old', mcqs: [q('1')] };
  assert.deepEqual(chapterSets(ch).map((s) => s.id), ['old-s1']);
});

test('best score per set keeps the highest attempt', () => {
  const d = data({ attempts: [attempt('c1-s1', 4), attempt('c1-s1', 9), attempt('c1-s1', 6)] });
  assert.equal(bestBySet(d, '6', 'maths')['c1-s1'], 0.9);
});

test('older attempts without a set count towards Set 1', () => {
  const d = data({ attempts: [{ grade: '6', subject: 'maths', chapterId: 'c1', correct: 5, total: 10, at: 0 }] });
  assert.equal(bestBySet(d, '6', 'maths')['c1-s1'], 0.5);
});

test('chapter completeness counts 5 sets and 2 papers', () => {
  const ch = chapter('c1', 5, 2);
  const d = data({ attempts: [attempt('c1-s1', 8), attempt('c1-s2', 6), attempt('c1-s2', 7)], submissions: [sub('c1-p1')] });
  const p = chapterProgress(d, '6', 'maths', ch);
  assert.equal(p.setsDone, 2);
  assert.equal(p.papersDone, 1);
  assert.equal(p.completeness, 3 / 7);
  assert.equal(p.accuracy, (0.8 + 0.7) / 2);
});

test('a chapter is complete when every set and paper is done', () => {
  const ch = chapter('c1', 2, 1);
  const d = data({ attempts: [attempt('c1-s1', 1), attempt('c1-s2', 1)], submissions: [sub('c1-p1')] });
  assert.equal(chapterProgress(d, '6', 'maths', ch).completeness, 1);
});

test('subject completeness, weak chapters and paper average', () => {
  const c: SubjectContent = { chapters: [chapter('c1', 2, 0), chapter('c2', 2, 0)], papers: [paper('full1')] };
  const d = data({
    attempts: [attempt('c1-s1', 9), attempt('c1-s2', 9), attempt('c2-s1', 3)],
    submissions: [sub('full1', 'graded', 15)],
  });
  const p = subjectProgress(d, '6', 'maths', c);
  assert.equal(p.completeness, 4 / 5); // 3 sets + 1 full paper out of 4 sets + 1 paper
  assert.equal(p.chaptersComplete, 1);
  assert.equal(p.chaptersStarted, 2);
  assert.deepEqual(p.weakChapters.map((w) => w.id), ['c2']);
  assert.equal(p.paperAverage, 0.75);
});

test('attempts from another class or subject are ignored', () => {
  const c: SubjectContent = { chapters: [chapter('c1', 1, 0)], papers: [] };
  const d = data({ attempts: [attempt('c1-s1', 10, 10, '7'), { ...attempt('c1-s1', 10), subject: 'science' }] });
  assert.equal(subjectProgress(d, '6', 'maths', c).completeness, 0);
});

test('a subject with nothing done is 0% and has no averages', () => {
  const c: SubjectContent = { chapters: [chapter('c1', 5, 2)], papers: [] };
  const p = subjectProgress(data(), '6', 'maths', c);
  assert.equal(p.completeness, 0);
  assert.equal(p.accuracy, undefined);
  assert.equal(p.paperAverage, undefined);
});

test('YouTube link is a search for the class, subject and chapter', () => {
  const url = youtubeUrl('7', 'Science', { id: 'x', number: 1, name: 'Heat Transfer in Nature' });
  assert.ok(url.startsWith('https://www.youtube.com/results?search_query='));
  assert.match(decodeURIComponent(url), /Class 7 Science Heat Transfer in Nature/);
});
