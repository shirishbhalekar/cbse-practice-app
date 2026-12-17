import { ScrollView, Text, View } from 'react-native';
import { bestByChapter, useAppData } from '../src/storage';
import { getSubjectContent, SUBJECTS } from '../src/subjects';
import { Card, colors, ProgressBar, styles } from '../src/ui';

export default function ProgressScreen() {
  const data = useAppData();
  if (!data) return null;
  const grade = data.grade;
  const attempts = data.attempts.filter((a) => a.grade === grade);
  const totalQs = attempts.reduce((n, a) => n + a.total, 0);
  const totalCorrect = attempts.reduce((n, a) => n + a.correct, 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>Class {grade} progress</Text>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Stat label="Quizzes taken" value={String(attempts.length)} />
        <Stat label="MCQs answered" value={String(totalQs)} />
        <Stat label="Accuracy" value={totalQs ? `${Math.round((totalCorrect / totalQs) * 100)}%` : '–'} />
        <Stat label="Papers submitted" value={String(data.submissions.filter((s) => s.grade === grade).length)} />
      </View>

      {SUBJECTS.map((s) => {
        const c = getSubjectContent(grade, s.id);
        if (!c) return null;
        const best = bestByChapter(data, grade, s.id);
        const mastery = c.chapters.length ? Object.values(best).reduce((a, b) => a + b, 0) / c.chapters.length : 0;
        const weak = c.chapters.filter((ch) => best[ch.id] !== undefined && best[ch.id] < 0.6);
        const notStarted = c.chapters.filter((ch) => best[ch.id] === undefined);
        const graded = data.submissions.filter((x) => x.grade === grade && x.subject === s.id && x.status === 'graded');
        const paperAvg = graded.length ? graded.reduce((n, x) => n + (x.score ?? 0) / x.totalMarks, 0) / graded.length : undefined;
        return (
          <Card key={s.id} style={{ gap: 8 }}>
            <Text style={[styles.h2, { color: s.color }]}>
              {s.icon} {s.name}
            </Text>
            <Text style={styles.muted}>Chapter mastery: {Math.round(mastery * 100)}%</Text>
            <ProgressBar value={mastery} color={s.color} />
            {paperAvg !== undefined && <Text style={styles.muted}>Average paper score: {Math.round(paperAvg * 100)}%</Text>}
            {weak.length > 0 && (
              <Text style={[styles.muted, { color: colors.bad }]}>Needs practice: {weak.map((w) => w.name).join(', ')}</Text>
            )}
            {notStarted.length > 0 && (
              <Text style={styles.muted}>
                Not started: {notStarted.length} of {c.chapters.length} chapters
              </Text>
            )}
          </Card>
        );
      })}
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
