// Progress and completeness calculations. Pure functions, unit-tested in progress.test.ts.
import type { AppData } from './store';
import type { Chapter, McqSet, Paper, SubjectContent } from './types';

/** A chapter's MCQ sets, treating the older single-list format as Set 1. */
export function chapterSets(ch: Chapter): McqSet[] {
  if (ch.sets?.length) return ch.sets;
  return ch.mcqs?.length ? [{ id: `${ch.id}-s1`, mcqs: ch.mcqs }] : [];
}

/** Every paper in a subject: full-syllabus papers and chapter papers. */
export function allPapers(c: SubjectContent): { paper: Paper; chapter?: Chapter }[] {
  return [...c.papers.map((paper) => ({ paper })), ...c.chapters.flatMap((chapter) => (chapter.papers ?? []).map((paper) => ({ paper, chapter })))];
}

/** Best score (0..1) for each MCQ set the student has attempted in a subject. */
export function bestBySet(data: AppData, grade: string, subject: string): Record<string, number> {
  const best: Record<string, number> = {};
  for (const a of data.attempts) {
    if (a.grade !== grade || a.subject !== subject) continue;
    const key = a.setId ?? `${a.chapterId}-s1`;
    const pct = a.total ? a.correct / a.total : 0;
    best[key] = Math.max(best[key] ?? 0, pct);
  }
  return best;
}

export type ChapterProgress = {
  setsDone: number;
  setsTotal: number;
  papersDone: number;
  papersTotal: number;
  /** 0..1: share of this chapter's sets and papers the student has finished. */
  completeness: number;
  /** 0..1: average best score over the sets attempted, or undefined if none. */
  accuracy?: number;
};

export function chapterProgress(data: AppData, grade: string, subject: string, ch: Chapter, best = bestBySet(data, grade, subject)): ChapterProgress {
  const sets = chapterSets(ch);
  const scores = sets.map((s) => best[s.id]).filter((v): v is number => v !== undefined);
  const paperIds = new Set((ch.papers ?? []).map((p) => p.id));
  const submitted = new Set(data.submissions.filter((s) => s.grade === grade && s.subject === subject && paperIds.has(s.paperId)).map((s) => s.paperId));
  const total = sets.length + paperIds.size;
  const done = scores.length + submitted.size;
  return {
    setsDone: scores.length,
    setsTotal: sets.length,
    papersDone: submitted.size,
    papersTotal: paperIds.size,
    completeness: total ? done / total : 0,
    accuracy: scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : undefined,
  };
}

export type SubjectProgress = {
  /** 0..1: share of all sets and papers in the subject that are done. */
  completeness: number;
  /** 0..1: average best MCQ score over attempted sets. */
  accuracy?: number;
  chaptersStarted: number;
  chaptersComplete: number;
  chaptersTotal: number;
  /** Chapters attempted with an average below 60%. */
  weakChapters: Chapter[];
  /** Average graded paper score (0..1), if any are graded. */
  paperAverage?: number;
};

export function subjectProgress(data: AppData, grade: string, subject: string, c: SubjectContent): SubjectProgress {
  const best = bestBySet(data, grade, subject);
  let done = 0;
  let total = 0;
  let started = 0;
  let complete = 0;
  const accs: number[] = [];
  const weak: Chapter[] = [];
  for (const ch of c.chapters) {
    const p = chapterProgress(data, grade, subject, ch, best);
    done += p.setsDone + p.papersDone;
    total += p.setsTotal + p.papersTotal;
    if (p.setsDone + p.papersDone > 0) started++;
    if (p.completeness === 1) complete++;
    if (p.accuracy !== undefined) {
      accs.push(p.accuracy);
      if (p.accuracy < 0.6) weak.push(ch);
    }
  }
  // Full-syllabus papers count towards completeness too.
  const fullIds = new Set(c.papers.map((p) => p.id));
  const fullDone = new Set(data.submissions.filter((s) => s.grade === grade && s.subject === subject && fullIds.has(s.paperId)).map((s) => s.paperId));
  done += fullDone.size;
  total += fullIds.size;

  const graded = data.submissions.filter((s) => s.grade === grade && s.subject === subject && s.status === 'graded' && s.totalMarks > 0);
  return {
    completeness: total ? done / total : 0,
    accuracy: accs.length ? accs.reduce((a, b) => a + b, 0) / accs.length : undefined,
    chaptersStarted: started,
    chaptersComplete: complete,
    chaptersTotal: c.chapters.length,
    weakChapters: weak,
    paperAverage: graded.length ? graded.reduce((n, s) => n + (s.score ?? 0) / s.totalMarks, 0) / graded.length : undefined,
  };
}

/** YouTube search link for a chapter. A search never breaks, unlike a single video link. */
export function youtubeUrl(grade: string, subjectName: string, ch: Chapter) {
  const q = ch.youtubeQuery ?? `CBSE Class ${grade} ${subjectName} ${ch.name} NCERT explained`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
}
