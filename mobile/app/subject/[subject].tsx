import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { chapterProgress, subjectProgress } from '../../src/progress';
import { useAppData } from '../../src/storage';
import { getSubject, getSubjectContent } from '../../src/subjects';
import { Card, colors, ProgressBar, styles } from '../../src/ui';

export default function SubjectScreen() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const data = useAppData();
  if (!data) return null;
  const grade = data.grade;
  const info = getSubject(subject);
  const c = getSubjectContent(grade, subject);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${info.name} · Class ${grade}` }} />
      {!c ? (
        <Text style={styles.body}>Content for this subject is coming soon.</Text>
      ) : (
        <>
          <SubjectSummary pct={subjectProgress(data, grade, subject, c).completeness} color={info.color} />
          {c.papers.length > 0 && <Text style={styles.h2}>Practice papers (2 chapters)</Text>}
          {c.papers.map((p) => {
            const last = data.submissions.filter((s) => s.paperId === p.id).at(-1);
            return (
              <Card key={p.id} onPress={() => router.push(`/paper/${subject}/${p.id}`)}>
                <Text style={styles.body}>📝 {p.title}</Text>
                <Text style={styles.muted}>
                  {p.totalMarks} marks · {p.durationMinutes} min
                  {last ? (last.status === 'graded' ? ` · Scored ${last.score}/${last.totalMarks}` : ' · Submitted') : ''}
                </Text>
              </Card>
            );
          })}

          <Text style={[styles.h2, { marginTop: 8 }]}>Chapters</Text>
          {c.chapters.map((ch) => {
            const p = chapterProgress(data, grade, subject, ch);
            return (
              <Card key={ch.id} onPress={() => router.push(`/chapter/${subject}/${ch.id}`)} style={{ gap: 8 }}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <Text style={[styles.body, { flex: 1 }]}>
                    {ch.number}. {ch.name}
                  </Text>
                  <Text style={[styles.muted, { color: p.completeness === 1 ? colors.good : colors.muted }]}>
                    {p.completeness === 1 ? '✓ Done' : `${Math.round(p.completeness * 100)}%`}
                  </Text>
                </View>
                <Text style={styles.muted}>
                  MCQ sets {p.setsDone}/{p.setsTotal}
                  {p.papersTotal ? ` · Papers ${p.papersDone}/${p.papersTotal}` : ''}
                  {p.accuracy !== undefined ? ` · Avg score ${Math.round(p.accuracy * 100)}%` : ''}
                </Text>
                <ProgressBar value={p.completeness} color={info.color} />
              </Card>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

function SubjectSummary({ pct, color }: { pct: number; color: string }) {
  return (
    <Card style={{ gap: 6 }}>
      <Text style={styles.muted}>Subject complete</Text>
      <Text style={[styles.h1, { color }]}>{Math.round(pct * 100)}%</Text>
      <ProgressBar value={pct} color={color} />
    </Card>
  );
}
