import { content } from './generated/content';
import type { SubjectContent } from './types';

export type SubjectInfo = { id: string; name: string; color: string; icon: string };

export const SUBJECTS: SubjectInfo[] = [
  { id: 'maths', name: 'Mathematics', color: '#2563EB', icon: '➗' },
  { id: 'science', name: 'Science', color: '#059669', icon: '🔬' },
  { id: 'social-science', name: 'Social Science', color: '#D97706', icon: '🌏' },
  { id: 'english', name: 'English', color: '#7C3AED', icon: '📖' },
  { id: 'hindi', name: 'Hindi', color: '#DC2626', icon: 'अ' },
];

export const GRADES = Object.keys(content).sort((a, b) => Number(a) - Number(b));

export function getSubject(id: string): SubjectInfo {
  return SUBJECTS.find((s) => s.id === id) ?? { id, name: id, color: '#475569', icon: '📘' };
}

export function getSubjectContent(grade: string, subject: string): SubjectContent | undefined {
  return content[grade]?.[subject];
}
