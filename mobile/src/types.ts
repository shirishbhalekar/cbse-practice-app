export type Mcq = {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type McqSet = { id: string; mcqs: Mcq[] };

export type Chapter = {
  id: string;
  number: number;
  name: string;
  /** Up to 5 MCQ sets for this chapter. */
  sets?: McqSet[];
  /** Older single-set format; treated as Set 1 when `sets` is missing. */
  mcqs?: Mcq[];
  /** Written practice papers for this chapter (with marking schemes for AI grading). */
  papers?: Paper[];
  /** Optional search words for the YouTube button; defaults to the chapter name. */
  youtubeQuery?: string;
};

export type PaperQuestion = {
  no: number;
  marks: number;
  q: string;
  answer: string;
  scheme: string[];
};

export type Paper = {
  id: string;
  title: string;
  /** For subject-level practice papers: the two chapter numbers the paper covers. */
  chapters?: number[];
  durationMinutes: number;
  totalMarks: number;
  instructions: string[];
  sections: { name: string; title: string; questions: PaperQuestion[] }[];
};

export type SubjectContent = { chapters: Chapter[]; papers: Paper[] };

/** grade -> subject id -> content */
export type ContentIndex = Record<string, Record<string, SubjectContent>>;
