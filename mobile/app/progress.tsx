import { ScrollView, Text, View } from 'react-native';
import { subjectProgress } from '../src/progress';
import { useAppData } from '../src/storage';
import { getSubjectContent, SUBJECTS } from '../src/subjects';
import { Card, colors, ProgressBar, styles } from '../src/ui';

export default function ProgressScreen() {
  const data = useAppData();
  if (!data) return null;
  const grade = data.grade;
  const attempts = data.attempts.filter((a) => a.grade === grade);
  const totalQs = attempts.reduce((n, a) => n + a.total, 0);
  const totalCorrect = attempts.reduce((n, a) => n + a.correct, 0);
  const subjects = SUBJECTS.map((s) => ({ s, c: getSubjectContent(grade, s.id) })).filter((x) => x.c);
  const progress = subjects.map(({ s, c }) => ({ s, p: subjectProgress(data, grade, s.id, c!) }));
  const overall = progress.length ? progress.reduce((n, x) => n + x.p.completeness, 0) / progress.length : 0;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>{data.studentName ? `${data.studentName}'s progress` : 'My progress'}</Text>
      <Text style={styles.muted}>Class {grade}</Text>
      <Card style={{ gap: 6 }}>
        <Text style={styles.muted}>Overall syllabus complete</Text>
        <Text style={styles.h1}>{Math.round(overall * 100)}%</Text>
        <ProgressBar value={overall} />
      </Card>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Stat label="MCQ sets done" value={String(attempts.length)} />
        <Stat label="MCQs answered" value={String(totalQs)} />
        <Stat label="Accuracy" value={totalQs ? `${Math.round((totalCorrect / totalQs) * 100)}%` : '–'} />
        <Stat label="Papers submitted" value={String(data.submissions.filter((s) => s.grade === grade).length)} />
      </View>

      {progress.length === 0 && <Text style={styles.body}>Content for Class {grade} is coming soon.</Text>}
      {progress.map(({ s, p }) => (
        <Card key={s.id} style={{ gap: 8 }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Text style={[styles.h2, { color: s.color }]}>
              {s.icon} {s.name}
            </Text>
            <Text style={[styles.h2, { color: s.color }]}>{Math.round(p.completeness * 100)}%</Text>
          </View>
          <ProgressBar value={p.completeness} color={s.color} />
          <Text style={styles.muted}>
            Chapters: {p.chaptersComplete} complete, {p.chaptersStarted - p.chaptersComplete} in progress, {p.chaptersTotal - p.chaptersStarted} not started
          </Text>
          {p.accuracy !== undefined && <Text style={styles.muted}>MCQ average: {Math.round(p.accuracy * 100)}%</Text>}
          {p.paperAverage !== undefined && <Text style={styles.muted}>Average paper score: {Math.round(p.paperAverage * 100)}%</Text>}
          {p.weakChapters.length > 0 && (
            <Text style={[styles.muted, { color: colors.bad }]}>Needs practice: {p.weakChapters.map((w) => w.name).join(', ')}</Text>
          )}
        </Card>
      ))}
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card style={{ flexGrow: 1, flexBasis: 140, alignItems: 'center', gap: 4 }}>
      <Text style={styles.h1}>{value}</Text>
      <Text style={styles.muted}>{label}</Text>
    </Card>
  );
}
