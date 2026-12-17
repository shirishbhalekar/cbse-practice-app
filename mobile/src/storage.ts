import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

export type QuizAttempt = {
  grade: string;
  subject: string;
  chapterId: string;
  correct: number;
  total: number;
  at: number;
};

export type UploadedFile = { uri: string; name: string; mimeType?: string };

export type PaperSubmission = {
  id: string;
  grade: string;
  subject: string;
  paperId: string;
  files: UploadedFile[];
  at: number;
  status: 'awaiting-grading' | 'grading' | 'graded' | 'failed';
  score?: number;
  totalMarks: number;
  feedback?: { no: number; awarded: number; max: number; comment: string; studentAnswer?: string }[];
  overall?: string;
  error?: string;
};

export type AppData = {
  /** Student's name; empty until the start screen is completed. */
  studentName: string;
  grade: string;
  /** Address of the grading server, e.g. http://192.168.1.5:8787. Empty = default. */
  graderUrl?: string;
  attempts: QuizAttempt[];
  submissions: PaperSubmission[];
};

const KEY = 'cbse-practice:v1';
const DEFAULT: AppData = { studentName: '', grade: '6', attempts: [], submissions: [] };

let cache: AppData | null = null;

export function getCached() {
  return cache;
}
const listeners = new Set<(d: AppData) => void>();

async function load(): Promise<AppData> {
  if (cache) return cache;
  const raw = await AsyncStorage.getItem(KEY);
  cache = raw ? { ...DEFAULT, ...JSON.parse(raw) } : DEFAULT;
  return cache!;
}

export async function update(fn: (d: AppData) => AppData) {
  const next = fn(await load());
  cache = next;
  await AsyncStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l(next));
}

/** React hook: current saved data, re-rendering whenever it changes. */
export function useAppData() {
  const [data, setData] = useState<AppData | null>(cache);
  useEffect(() => {
    listeners.add(setData);
    load().then(setData);
    return () => {
      listeners.delete(setData);
    };
  }, []);
  return data;
}

export function useSaveAttempt() {
  return useCallback((a: QuizAttempt) => update((d) => ({ ...d, attempts: [...d.attempts, a] })), []);
}

/** Best score (as a fraction 0..1) per chapter for a subject. */
export function bestByChapter(data: AppData, grade: string, subject: string) {
  const best: Record<string, number> = {};
  for (const a of data.attempts) {
    if (a.grade !== grade || a.subject !== subject) continue;
    const pct = a.total ? a.correct / a.total : 0;
    best[a.chapterId] = Math.max(best[a.chapterId] ?? 0, pct);
  }
  return best;
}
