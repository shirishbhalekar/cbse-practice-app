import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { bestByChapter, useAppData } from '../../src/storage';
import { getSubject, getSubjectContent } from '../../src/subjects';
import { Card, colors, ProgressBar, styles } from '../../src/ui';

export default function SubjectScreen() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const data = useAppData();
  const grade = data?.grade ?? '6';
  const info = getSubject(subject);
  const c = getSubjectContent(grade, subject);
  const best = data ? bestByChapter(data, grade, subject) : {};

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${info.name} · Class ${grade}` }} />
      {!c ? (
        <Text style={styles.body}>Content for this subject is coming soon.</Text>
      ) : (
        <>
          <Text style={styles.h2}>Question papers</Text>
          {c.papers.map((p) => {
            const subs = data?.submissions.filter((s) => s.paperId === p.id) ?? [];
            const last = subs[subs.length - 1];
            return (
              <Card key={p.id} onPress={() => router.push(`/paper/${subject}/${p.id}`)}>
                <Text style={styles.body}>📝 {p.title}</Text>
                <Text style={styles.muted}>
                  {p.totalMarks} marks · {p.durationMinutes} min
                  {last ? (last.status === 'graded' ? ` · Scored ${last.score}/${last.totalMarks}` : ' · Submitted, awaiting grading') : ''}
                </Text>
              </Card>
            );
          })}

          <Text style={[styles.h2, { marginTop: 8 }]}>Chapter MCQs</Text>
          {c.chapters.map((ch) => {
            const b = best[ch.id];
            return (
              <Card key={ch.id} onPress={() => router.push(`/quiz/${subject}/${ch.id}`)}>
                <View style={[styles.row, { justifyContent: 'space-between' }]}>
                  <Text style={[styles.body, { flex: 1 }]}>
                    {ch.number}. {ch.name}
                  </Text>
                  <Text style={[styles.muted, { color: b === undefined ? colors.muted : b >= 0.8 ? colors.good : colors.text }]}>
                    {b === undefined ? `${ch.mcqs.length} Qs` : `Best ${Math.round(b * 100)}%`}
                  </Text>
                </View>
                {b !== undefined && (
                  <View style={{ marginTop: 8 }}>
                    <ProgressBar value={b} color={info.color} />
                  </View>
                )}
              </Card>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}
