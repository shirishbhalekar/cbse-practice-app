import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';
import { bestBySet, chapterProgress, chapterSets, youtubeUrl } from '../../../src/progress';
import { useAppData } from '../../../src/storage';
import { getSubject, getSubjectContent } from '../../../src/subjects';
import { Button, Card, colors, ProgressBar, styles } from '../../../src/ui';

export default function ChapterScreen() {
  const { subject, chapter } = useLocalSearchParams<{ subject: string; chapter: string }>();
  const data = useAppData();
  if (!data) return null;
  const grade = data.grade;
  const info = getSubject(subject);
  const ch = getSubjectContent(grade, subject)?.chapters.find((c) => c.id === chapter);
  if (!ch) return <Text style={[styles.body, { padding: 16 }]}>Chapter not found.</Text>;
  const best = bestBySet(data, grade, subject);
  const p = chapterProgress(data, grade, subject, ch, best);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${ch.number}. ${ch.name}` }} />
      <Card style={{ gap: 8 }}>
        <Text style={styles.h2}>{ch.name}</Text>
        <Text style={styles.muted}>{Math.round(p.completeness * 100)}% of this chapter done</Text>
        <ProgressBar value={p.completeness} color={info.color} />
        <Button title="▶ Watch lessons on YouTube" color="#DC2626" onPress={() => Linking.openURL(youtubeUrl(grade, info.name, ch))} />
      </Card>

      <Text style={styles.h2}>MCQ practice sets</Text>
      {chapterSets(ch).map((s, i) => {
        const b = best[s.id];
        return (
          <Card key={s.id} onPress={() => router.push(`/quiz/${subject}/${ch.id}?set=${s.id}`)}>
            <View style={[styles.row, { justifyContent: 'space-between' }]}>
              <Text style={styles.body}>Set {i + 1}</Text>
              <Text style={[styles.muted, { color: b === undefined ? colors.muted : b >= 0.8 ? colors.good : colors.text }]}>
                {b === undefined ? `${s.mcqs.length} questions` : `Best ${Math.round(b * 100)}%`}
              </Text>
            </View>
          </Card>
        );
      })}

      {(ch.papers?.length ?? 0) > 0 && <Text style={styles.h2}>Chapter practice papers</Text>}
      {ch.papers?.map((paper) => {
        const last = data.submissions.filter((s) => s.paperId === paper.id).at(-1);
        return (
          <Card key={paper.id} onPress={() => router.push(`/paper/${subject}/${paper.id}`)}>
            <Text style={styles.body}>📝 {paper.title}</Text>
            <Text style={styles.muted}>
              {paper.totalMarks} marks · {paper.durationMinutes} min
              {last ? (last.status === 'graded' ? ` · Scored ${last.score}/${last.totalMarks}` : ' · Submitted') : ''}
            </Text>
          </Card>
        );
      })}
    </ScrollView>
  );
}
