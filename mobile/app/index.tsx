import { Redirect, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { subjectProgress } from '../src/progress';
import { useAppData } from '../src/storage';
import { getSubjectContent, SUBJECTS } from '../src/subjects';
import { Card, colors, Hero, IconBubble, Pill, ProgressBar, SectionTitle, styles } from '../src/ui';

export default function Home() {
  const data = useAppData();
  if (!data) return null;
  if (!data.studentName) return <Redirect href="/welcome" />;
  const grade = data.grade;

  const rows = SUBJECTS.map((s) => {
    const c = getSubjectContent(grade, s.id);
    return { s, c, mastery: c ? subjectProgress(data, grade, s.id, c).completeness : 0 };
  });
  const available = rows.filter((r) => r.c);
  const overall = available.length ? available.reduce((n, r) => n + r.mastery, 0) / available.length : 0;
  const setsDone = data.attempts.filter((a) => a.grade === grade).length;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Hero>
        <View style={[styles.row, { justifyContent: 'space-between', alignItems: 'flex-start' }]}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={styles.heroTitle}>Hi, {data.studentName}! 👋</Text>
            <Pill label={`Class ${grade}`} color={colors.primaryDark} tint="#FFFFFF" />
          </View>
          <Pressable onPress={() => router.push('/settings')} style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Change class</Text>
          </Pressable>
        </View>
        <Text style={styles.heroText}>Practise MCQs chapter by chapter, or solve a full paper and upload your answers.</Text>
        <View style={{ gap: 6, marginTop: 4 }}>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Text style={[styles.heroText, { fontWeight: '700' }]}>Overall progress</Text>
            <Text style={[styles.heroText, { fontWeight: '800' }]}>{Math.round(overall * 100)}%</Text>
          </View>
          <ProgressBar value={overall} color={colors.sun} track="rgba(255,255,255,0.25)" height={12} />
          <Text style={[styles.heroText, { fontSize: 13 }]}>⭐ {setsDone} MCQ set{setsDone === 1 ? '' : 's'} done so far</Text>
        </View>
      </Hero>

      <SectionTitle>Subjects</SectionTitle>
      {rows.map(({ s, c, mastery }) => (
        <Card
          key={s.id}
          onPress={c ? () => router.push(`/subject/${s.id}`) : undefined}
          style={[{ borderLeftWidth: 6, borderLeftColor: s.color }, c ? {} : { opacity: 0.6 }]}
        >
          <View style={styles.row}>
            <IconBubble icon={s.icon} tint={s.tint} color={s.color} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={[styles.row, { justifyContent: 'space-between' }]}>
                <Text style={styles.h2}>{s.name}</Text>
                {c && <Text style={{ color: s.color, fontWeight: '800', fontSize: 16 }}>{Math.round(mastery * 100)}%</Text>}
              </View>
              {c ? (
                <>
                  <Text style={styles.muted}>
                    {c.chapters.length} chapters · {c.papers.length} paper{c.papers.length === 1 ? '' : 's'}
                  </Text>
                  <ProgressBar value={mastery} color={s.color} track={s.tint} />
                </>
              ) : (
                <Pill label="Coming soon" color={colors.muted} tint="#EEECF6" />
              )}
            </View>
          </View>
        </Card>
      ))}

      <View style={[styles.row, { marginTop: 4 }]}>
        <QuickTile icon="📊" label="My progress" tint="#FFEBD9" color="#C2560C" onPress={() => router.push('/progress')} />
        <QuickTile icon="⚙️" label="Settings" tint={colors.primaryTint} color={colors.primaryDark} onPress={() => router.push('/settings')} />
      </View>
    </ScrollView>
  );
}

function QuickTile({ icon, label, tint, color, onPress }: { icon: string; label: string; tint: string; color: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flex: 1,
        backgroundColor: tint,
        borderRadius: 18,
        paddingVertical: 18,
        alignItems: 'center',
        gap: 6,
        transform: [{ scale: pressed ? 0.97 : 1 }],
      })}
    >
      <Text style={{ fontSize: 28 }}>{icon}</Text>
      <Text style={{ fontSize: 16, fontWeight: '800', color }}>{label}</Text>
    </Pressable>
  );
}
