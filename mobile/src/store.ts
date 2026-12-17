// Student data saved on the device. Kept free of React Native imports so it can be unit-tested with Node.

export type QuizAttempt = {
  grade: string;
  subject: string;
  chapterId: string;
  /** Which MCQ set was attempted. Older attempts have none and count as Set 1. */
  setId?: string;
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
  /** Set when the paper belongs to a chapter. */
  chapterId?: string;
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

export const STORAGE_KEY = 'cbse-practice:v1';
export const DEFAULT_DATA: AppData = { studentName: '', grade: '6', attempts: [], submissions: [] };

/** Anything with AsyncStorage's getItem/setItem shape. */
export type KeyValueBackend = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
};

/** Reads saved data, filling in defaults and recovering from corrupt or partial data. */
export function parseSaved(raw: string | null): AppData {
  if (!raw) return { ...DEFAULT_DATA, attempts: [], submissions: [] };
  try {
    const d = JSON.parse(raw);
    return {
      ...DEFAULT_DATA,
      ...d,
      studentName: typeof d?.studentName === 'string' ? d.studentName : '',
      grade: typeof d?.grade === 'string' ? d.grade : DEFAULT_DATA.grade,
      attempts: Array.isArray(d?.attempts) ? d.attempts : [],
      submissions: Array.isArray(d?.submissions) ? d.submissions : [],
    };
  } catch {
    return { ...DEFAULT_DATA, attempts: [], submissions: [] };
  }
}

export function createStore(backend: KeyValueBackend) {
  let cache: AppData | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  const listeners = new Set<(d: AppData) => void>();

  async function load(): Promise<AppData> {
    if (!cache) cache = parseSaved(await backend.getItem(STORAGE_KEY));
    return cache;
  }

  /** Applies a change and saves it. Changes run one after another so none are lost. */
  function update(fn: (d: AppData) => AppData): Promise<AppData> {
    const run = queue.then(async () => {
      const next = fn(await load());
      cache = next;
      await backend.setItem(STORAGE_KEY, JSON.stringify(next));
      listeners.forEach((l) => l(next));
      return next;
    });
    queue = run.catch(() => undefined);
    return run;
  }

  return {
    load,
    update,
    getCached: () => cache,
    subscribe(l: (d: AppData) => void) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    saveAttempt: (a: QuizAttempt) => update((d) => ({ ...d, attempts: [...d.attempts, a] })),
    setProfile: (studentName: string, grade: string) => update((d) => ({ ...d, studentName: studentName.trim(), grade })),
  };
}
