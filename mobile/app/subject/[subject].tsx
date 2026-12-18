import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { chapterProgress, subjectProgress } from '../../src/progress';
import { useAppData } from '../../src/storage';
import { getSubject, getSubjectContent } from '../../src/subjects';
import { Card, colors, headerColors, Hero, Pill, ProgressBar, SectionTitle, styles } from '../../src/ui';

export default function SubjectScreen() {
  const { subject } = useLocalSearchParams<{ subject: string }>();
  const data = useAppData();
  if (!data) return null;
  const grade = data.grade;
  const info = getSubject(subject);
  const c = getSubjectContent(grade, subject);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${info.name} · Class ${grade}`, ...headerColors(info.color) }} />
      {!c ? (
        <Text style={styles.body}>Content for this subject is coming soon.</Text>
      ) : (
        <>
          <SubjectSummary pct={subjectProgress(data, grade, subject, c).completeness} color={info.color} icon={info.icon} chapters={c.chapters.length} />
          {c.papers.length > 0 && <SectionTitle color={info.color}>Practice papers (2 chapters)</SectionTitle>}
          {c.papers.map((p) => {
            const last = data.submissions.filter((s) => s.paperId === p.id).at(-1);
            return (
              <Card key={p.id} onPress={() => router.push(`/paper/${subject}/${p.id}`)} style={{ gap: 6, backgroundColor: info.tint, borderColor: info.tint }}>
                <Text style={[styles.body, { fontWeight: '700' }]}>📝 {p.title}</Text>
                <View style={[styles.row, { gap: 6, flexWrap: 'wrap' }]}>
                  <Pill label={`${p.totalMarks} marks`} color={info.color} tint="#FFFFFF" />
                  <Pill label={`⏱ ${p.durationMinutes} min`} color={info.color} tint="#FFFFFF" />
                  {last && (
                    <Pill
                      label={last.status === 'graded' ? `Scored ${last.score}/${last.totalMarks}` : 'Submitted'}
                      color={colors.good}
                      tint={colors.goodTint}
                    />
                  )}
                </View>
              </Card>
            );
          })}

          <SectionTitle color={info.color}>Chapters</SectionTitle>
          {c.chapters.map((ch) => {
            const p = chapterProgress(data, grade, subject, ch);
            const done = p.completeness === 1;
            return (
              <Card key={ch.id} onPress={() => router.push(`/chapter/${subject}/${ch.id}`)} style={{ gap: 8 }}>
                <View style={styles.row}>
                  <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: done ? colors.good : info.tint, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ fontWeight: '800', color: done ? '#fff' : info.color }}>{done ? '✓' : ch.number}</Text>
                  </View>
                  <Text style={[styles.body, { flex: 1, fontWeight: '600' }]}>{ch.name}</Text>
                  <Text style={{ fontWeight: '800', color: done ? colors.good : info.color }}>{done ? 'Done' : `${Math.round(p.completeness * 100)}%`}</Text>
                </View>
                <Text style={styles.muted}>
                  MCQ sets {p.setsDone}/{p.setsTotal}
                  {p.papersTotal ? ` · Papers ${p.papersDone}/${p.papersTotal}` : ''}
                  {p.accuracy !== undefined ? ` · Avg score ${Math.round(p.accuracy * 100)}%` : ''}
                </Text>
                <ProgressBar value={p.completeness} color={done ? colors.good : info.color} track={info.tint} height={8} />
              </Card>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

function SubjectSummary({ pct, color, icon, chapters }: { pct: number; color: string; icon: string; chapters: number }) {
  return (
    <Hero color={color}>
      <View style={[styles.row, { justifyContent: 'space-between' }]}>
        <View style={{ gap: 2 }}>
          <Text style={[styles.heroText, { fontWeight: '700' }]}>Subject complete</Text>
          <Text style={styles.heroBig}>{Math.round(pct * 100)}%</Text>
        </View>
        <Text style={{ fontSize: 48, color: '#fff' }}>{icon}</Text>
      </View>
      <ProgressBar value={pct} color="#FFFFFF" track="rgba(255,255,255,0.3)" height={12} />
      <Text style={styles.heroText}>{chapters} chapters to explore. Keep going! 🚀</Text>
    </Hero>
  );
}
