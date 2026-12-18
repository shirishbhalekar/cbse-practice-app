import { content } from './generated/content';
import type { SubjectContent } from './types';

/** color: strong colour for headers, buttons and text (white text on it is readable). tint: light background. */
export type SubjectInfo = { id: string; name: string; color: string; tint: string; icon: string };

export const SUBJECTS: SubjectInfo[] = [
  { id: 'maths', name: 'Mathematics', color: '#1D6FE0', tint: '#E0EDFF', icon: '➗' },
  { id: 'science', name: 'Science', color: '#0F8A5F', tint: '#DDF7EA', icon: '🔬' },
  { id: 'social-science', name: 'Social Science', color: '#C2560C', tint: '#FFEBD9', icon: '🌏' },
  { id: 'english', name: 'English', color: '#8B2FC9', tint: '#F6E2FF', icon: '📖' },
  { id: 'hindi', name: 'Hindi', color: '#D02670', tint: '#FFE3EF', icon: 'अ' },
];

/** Classes the app supports. A class with no content yet shows its subjects as "Coming soon". */
export const GRADES = ['6', '7', '8', '9', '10'];

export function getSubject(id: string): SubjectInfo {
  return SUBJECTS.find((s) => s.id === id) ?? { id, name: id, color: '#4B5563', tint: '#EEF0F4', icon: '📘' };
}

export function getSubjectContent(grade: string, subject: string): SubjectContent | undefined {
  return content[grade]?.[subject];
}
