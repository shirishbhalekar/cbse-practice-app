import { ScrollView, Text, View } from 'react-native';
import { subjectProgress } from '../src/progress';
import { useAppData } from '../src/storage';
import { getSubjectContent, SUBJECTS } from '../src/subjects';
import { Card, colors, Hero, IconBubble, Pill, ProgressBar, SectionTitle, styles, tileTints } from '../src/ui';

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
      <Hero>
        <Text style={styles.heroText}>{data.studentName ? `${data.studentName}'s progress` : 'My progress'} · Class {grade}</Text>
        <Text style={styles.heroBig}>{Math.round(overall * 100)}%</Text>
        <Text style={[styles.heroText, { fontWeight: '700' }]}>of the syllabus complete</Text>
        <ProgressBar value={overall} color={colors.sun} track="rgba(255,255,255,0.25)" height={12} />
      </Hero>
      <View style={[styles.row, { flexWrap: 'wrap' }]}>
        <Stat icon="✅" label="MCQ sets done" value={String(attempts.length)} tint={tileTints[0]} color="#1D6FE0" />
        <Stat icon="❓" label="MCQs answered" value={String(totalQs)} tint={tileTints[1]} color="#0F8A5F" />
        <Stat icon="🎯" label="Accuracy" value={totalQs ? `${Math.round((totalCorrect / totalQs) * 100)}%` : '–'} tint={tileTints[2]} color="#C2560C" />
        <Stat icon="📝" label="Papers submitted" value={String(data.submissions.filter((s) => s.grade === grade).length)} tint={tileTints[3]} color="#8B2FC9" />
      </View>

      {progress.length > 0 && <SectionTitle>By subject</SectionTitle>}
      {progress.length === 0 && <Text style={styles.body}>Content for Class {grade} is coming soon.</Text>}
      {progress.map(({ s, p }) => (
        <Card key={s.id} style={{ gap: 10, borderLeftWidth: 6, borderLeftColor: s.color }}>
          <View style={styles.row}>
            <IconBubble icon={s.icon} tint={s.tint} color={s.color} size={44} />
            <Text style={[styles.h2, { flex: 1 }]}>{s.name}</Text>
            <Text style={{ fontSize: 22, fontWeight: '800', color: s.color }}>{Math.round(p.completeness * 100)}%</Text>
          </View>
          <ProgressBar value={p.completeness} color={s.color} track={s.tint} />
          <View style={[styles.row, { flexWrap: 'wrap', gap: 6 }]}>
            <Pill label={`✓ ${p.chaptersComplete} complete`} color={colors.good} tint={colors.goodTint} />
            <Pill label={`${p.chaptersStarted - p.chaptersComplete} in progress`} color={s.color} tint={s.tint} />
            <Pill label={`${p.chaptersTotal - p.chaptersStarted} not started`} color={colors.muted} tint="#EEECF6" />
          </View>
          {p.accuracy !== undefined && <Text style={styles.muted}>MCQ average: {Math.round(p.accuracy * 100)}%</Text>}
          {p.paperAverage !== undefined && <Text style={styles.muted}>Average paper score: {Math.round(p.paperAverage * 100)}%</Text>}
          {p.weakChapters.length > 0 && (
            <View style={{ backgroundColor: colors.badTint, borderRadius: 12, padding: 10 }}>
              <Text style={[styles.muted, { color: colors.bad, fontWeight: '600' }]}>💡 Needs practice: {p.weakChapters.map((w) => w.name).join(', ')}</Text>
            </View>
          )}
        </Card>
      ))}
    </ScrollView>
  );
}

function Stat({ icon, label, value, tint, color }: { icon: string; label: string; value: string; tint: string; color: string }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 140, alignItems: 'center', gap: 2, backgroundColor: tint, borderRadius: 18, paddingVertical: 16, paddingHorizontal: 8 }}>
      <Text style={{ fontSize: 22 }}>{icon}</Text>
      <Text style={{ fontSize: 26, fontWeight: '800', color }}>{value}</Text>
      <Text style={[styles.muted, { color: colors.text, fontWeight: '600', textAlign: 'center' }]}>{label}</Text>
    </View>
  );
}
