/// <reference types="node" />
// Tests for student data saved on the device. Run: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, parseSaved, STORAGE_KEY, type KeyValueBackend } from '../src/store.ts';

function memoryBackend(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const backend: KeyValueBackend & { data: Map<string, string> } = {
    data,
    async getItem(k) {
      return data.has(k) ? data.get(k)! : null;
    },
    async setItem(k, v) {
      data.set(k, v);
    },
  };
  return backend;
}

test('a new student starts with defaults and no name', async () => {
  const store = createStore(memoryBackend());
  const d = await store.load();
  assert.equal(d.studentName, '');
  assert.equal(d.grade, '6');
  assert.deepEqual(d.attempts, []);
  assert.deepEqual(d.submissions, []);
});

test('student name and class are saved and survive an app restart', async () => {
  const backend = memoryBackend();
  await createStore(backend).setProfile('  Aarav  ', '8');
  const reopened = await createStore(backend).load();
  assert.equal(reopened.studentName, 'Aarav');
  assert.equal(reopened.grade, '8');
});

test('quiz attempts are saved and survive an app restart', async () => {
  const backend = memoryBackend();
  const store = createStore(backend);
  await store.saveAttempt({ grade: '6', subject: 'maths', chapterId: 'm6-ch01', setId: 'm6-ch01-s1', correct: 8, total: 10, at: 1 });
  await store.saveAttempt({ grade: '6', subject: 'maths', chapterId: 'm6-ch01', setId: 'm6-ch01-s2', correct: 5, total: 10, at: 2 });
  const reopened = await createStore(backend).load();
  assert.equal(reopened.attempts.length, 2);
  assert.equal(reopened.attempts[1].setId, 'm6-ch01-s2');
});

test('changes made at the same time are all kept', async () => {
  const backend = memoryBackend();
  const store = createStore(backend);
  await Promise.all(
    Array.from({ length: 20 }, (_, i) => store.saveAttempt({ grade: '7', subject: 'science', chapterId: 'c', correct: i, total: 20, at: i })),
  );
  const saved = JSON.parse(backend.data.get(STORAGE_KEY)!);
  assert.equal(saved.attempts.length, 20);
});

test('progress for different classes is kept separately', async () => {
  const store = createStore(memoryBackend());
  await store.saveAttempt({ grade: '6', subject: 'maths', chapterId: 'a', correct: 1, total: 1, at: 1 });
  await store.setProfile('Riya', '9');
  await store.saveAttempt({ grade: '9', subject: 'maths', chapterId: 'b', correct: 1, total: 1, at: 2 });
  const d = await store.load();
  assert.equal(d.attempts.filter((a) => a.grade === '6').length, 1);
  assert.equal(d.attempts.filter((a) => a.grade === '9').length, 1);
});

test('listeners are told about every change', async () => {
  const store = createStore(memoryBackend());
  const seen: string[] = [];
  const off = store.subscribe((d) => seen.push(d.studentName));
  await store.setProfile('Kabir', '10');
  off();
  await store.setProfile('Someone else', '10');
  assert.deepEqual(seen, ['Kabir']);
});

test('corrupt saved data does not crash the app', () => {
  const d = parseSaved('{not json');
  assert.equal(d.studentName, '');
  assert.deepEqual(d.attempts, []);
});

test('saved data from an older app version gets the new fields', () => {
  const d = parseSaved(JSON.stringify({ grade: '6', attempts: [{ grade: '6', subject: 'maths', chapterId: 'x', correct: 1, total: 2, at: 0 }] }));
  assert.equal(d.studentName, '');
  assert.equal(d.attempts.length, 1);
  assert.deepEqual(d.submissions, []);
});
