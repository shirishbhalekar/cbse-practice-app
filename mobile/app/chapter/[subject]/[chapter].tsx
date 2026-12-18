import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Linking, ScrollView, Text, View } from 'react-native';
import { bestBySet, chapterProgress, chapterSets, youtubeUrl } from '../../../src/progress';
import { useAppData } from '../../../src/storage';
import { getSubject, getSubjectContent } from '../../../src/subjects';
import { Button, Card, colors, headerColors, Hero, Pill, ProgressBar, SectionTitle, styles } from '../../../src/ui';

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
      <Stack.Screen options={{ title: `${ch.number}. ${ch.name}`, ...headerColors(info.color) }} />
      <Hero color={info.color}>
        <Text style={[styles.heroText, { fontWeight: '700' }]}>Chapter {ch.number}</Text>
        <Text style={styles.heroTitle}>{ch.name}</Text>
        <Text style={styles.heroText}>{Math.round(p.completeness * 100)}% of this chapter done</Text>
        <ProgressBar value={p.completeness} color="#FFFFFF" track="rgba(255,255,255,0.3)" height={12} />
      </Hero>
      <Button title="▶  Watch lessons on YouTube" color="#C81E1E" onPress={() => Linking.openURL(youtubeUrl(grade, info.name, ch))} />

      <SectionTitle color={info.color}>MCQ practice sets</SectionTitle>
      {chapterSets(ch).map((s, i) => {
        const b = best[s.id];
        return (
          <Card key={s.id} onPress={() => router.push(`/quiz/${subject}/${ch.id}?set=${s.id}`)}>
            <View style={styles.row}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: info.tint, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontSize: 18, fontWeight: '800', color: info.color }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.body, { fontWeight: '700' }]}>Set {i + 1}</Text>
                <Text style={styles.muted}>{s.mcqs.length} questions</Text>
              </View>
              {b === undefined ? (
                <Pill label="Start ›" color={info.color} tint={info.tint} />
              ) : (
                <Pill
                  label={`${b >= 0.8 ? '⭐ ' : ''}Best ${Math.round(b * 100)}%`}
                  color={b >= 0.8 ? colors.good : colors.text}
                  tint={b >= 0.8 ? colors.goodTint : '#EEECF6'}
                />
              )}
            </View>
          </Card>
        );
      })}

      {(ch.papers?.length ?? 0) > 0 && <SectionTitle color={info.color}>Chapter practice papers</SectionTitle>}
      {ch.papers?.map((paper) => {
        const last = data.submissions.filter((s) => s.paperId === paper.id).at(-1);
        return (
          <Card key={paper.id} onPress={() => router.push(`/paper/${subject}/${paper.id}`)} style={{ backgroundColor: info.tint, borderColor: info.tint, gap: 4 }}>
            <Text style={[styles.body, { fontWeight: '700' }]}>📝 {paper.title}</Text>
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
