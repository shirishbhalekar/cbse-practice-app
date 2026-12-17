import { router } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { bestByChapter, useAppData } from '../src/storage';
import { getSubjectContent, SUBJECTS } from '../src/subjects';
import { Button, Card, ProgressBar, styles } from '../src/ui';

export default function Home() {
  const data = useAppData();
  const grade = data?.grade ?? '6';

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.h1}>Class {grade}</Text>
      <Text style={styles.muted}>Practise MCQs chapter by chapter, or solve a full paper and upload your answers.</Text>

      {SUBJECTS.map((s) => {
        const c = getSubjectContent(grade, s.id);
        const total = c?.chapters.length ?? 0;
        const best = data ? bestByChapter(data, grade, s.id) : {};
        const mastery = total ? Object.values(best).reduce((a, b) => a + b, 0) / total : 0;
        return (
          <Card key={s.id} onPress={c ? () => router.push(`/subject/${s.id}`) : undefined} style={{ opacity: c ? 1 : 0.55 }}>
            <View style={styles.row}>
              <Text style={{ fontSize: 28, width: 40, textAlign: 'center', color: s.color }}>{s.icon}</Text>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={styles.h2}>{s.name}</Text>
                {c ? (
                  <>
                    <Text style={styles.muted}>
                      {total} chapters · {c.papers.length} paper{c.papers.length === 1 ? '' : 's'} · {Math.round(mastery * 100)}% mastered
                    </Text>
                    <ProgressBar value={mastery} color={s.color} />
                  </>
                ) : (
                  <Text style={styles.muted}>Coming soon</Text>
                )}
              </View>
            </View>
          </Card>
        );
      })}

      <Button title="View my progress" onPress={() => router.push('/progress')} />
      <Button title="Settings" onPress={() => router.push('/settings')} color="#64748B" />
    </ScrollView>
  );
}
