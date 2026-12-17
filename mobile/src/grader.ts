import { Platform } from 'react-native';
import { getCached, update, type PaperSubmission, type UploadedFile } from './storage';

// Where the grading server runs. Set EXPO_PUBLIC_GRADER_URL in mobile/.env to point the app at a deployed server.
// On a phone, "localhost" is the phone itself, so use your laptop's Wi-Fi IP address there (e.g. http://192.168.1.5:8787).
export const DEFAULT_GRADER_URL = process.env.EXPO_PUBLIC_GRADER_URL ?? (Platform.OS === 'android' ? 'http://10.0.2.2:8787' : 'http://localhost:8787');

async function toBase64(uri: string): Promise<string> {
  const blob = await (await fetch(uri)).blob();
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function mediaType(f: UploadedFile) {
  const t = (f.mimeType ?? '').toLowerCase();
  if (t === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) return 'application/pdf';
  if (t === 'image/png' || t === 'image/webp') return t;
  return 'image/jpeg';
}

function setSubmission(id: string, patch: Partial<PaperSubmission>) {
  return update((d) => ({ ...d, submissions: d.submissions.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
}

export function graderUrl() {
  return (getCached()?.graderUrl?.trim() || DEFAULT_GRADER_URL).replace(/\/+$/, '');
}

/** Sends a submission's pages to the grading server and saves the result on the submission. */
export async function gradeSubmission(s: PaperSubmission) {
  await setSubmission(s.id, { status: 'grading', error: undefined });
  try {
    const pages = await Promise.all(s.files.map(async (f) => ({ mediaType: mediaType(f), data: await toBase64(f.uri) })));
    const res = await fetch(`${graderUrl()}/grade`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ grade: s.grade, subject: s.subject, paperId: s.paperId, pages }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body?.error ?? `Grading failed (${res.status})`);
    await setSubmission(s.id, {
      status: body.legible === false ? 'failed' : 'graded',
      score: body.score,
      totalMarks: body.totalMarks,
      feedback: body.feedback,
      overall: body.overall,
      error: body.legible === false ? 'The photos were hard to read. Please retake them in good light, one page per photo.' : undefined,
    });
  } catch (e) {
    const msg = e instanceof TypeError ? `Could not reach the grading server at ${graderUrl()}. Check the address in Settings.` : e instanceof Error ? e.message : 'Grading failed.';
    await setSubmission(s.id, { status: 'failed', error: msg });
  }
}
