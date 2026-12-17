export type Mcq = {
  id: string;
  q: string;
  options: string[];
  answer: number;
  explanation: string;
};

export type Chapter = {
  id: string;
  number: number;
  name: string;
  mcqs: Mcq[];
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
  durationMinutes: number;
  totalMarks: number;
  instructions: string[];
  sections: { name: string; title: string; questions: PaperQuestion[] }[];
};

export type SubjectContent = { chapters: Chapter[]; papers: Paper[] };

/** grade -> subject id -> content */
export type ContentIndex = Record<string, Record<string, SubjectContent>>;
