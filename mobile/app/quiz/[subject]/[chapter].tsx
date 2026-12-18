import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { chapterSets } from '../../../src/progress';
import { useAppData, useSaveAttempt } from '../../../src/storage';
import { getSubject, getSubjectContent } from '../../../src/subjects';
import { Button, Card, colors, headerColors, Pill, ProgressBar, styles } from '../../../src/ui';

export default function QuizScreen() {
  const { subject, chapter, set } = useLocalSearchParams<{ subject: string; chapter: string; set?: string }>();
  const data = useAppData();
  const grade = data?.grade ?? '6';
  const info = getSubject(subject);
  const chapterData = useMemo(() => getSubjectContent(grade, subject)?.chapters.find((c) => c.id === chapter), [grade, subject, chapter]);
  const sets = chapterData ? chapterSets(chapterData) : [];
  const setNo = Math.max(0, sets.findIndex((s) => s.id === set));
  const qset = sets[setNo];
  const ch = chapterData && qset ? { ...chapterData, mcqs: qset.mcqs } : undefined;
  const saveAttempt = useSaveAttempt();

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);

  // Shuffle the options of every question each round, so the right answer isn't always in the same place.
  const orders = useMemo(
    () => (qset ? qset.mcqs.map((q) => shuffle(q.options.map((_, i) => i))) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [qset, round],
  );

  if (!ch || !qset) return <Text style={[styles.body, { padding: 16 }]}>Chapter not found.</Text>;
  const mcqs = ch.mcqs!;
  const total = mcqs.length;
  const m = mcqs[index];

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    if (i === m.answer) setCorrect((c) => c + 1);
  }

  function next() {
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
      saveAttempt({ grade, subject, chapterId: ch!.id, setId: qset!.id, correct, total, at: Date.now() });
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setDone(false);
    setRound((r) => r + 1);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${ch.name} · Set ${setNo + 1}`, ...headerColors(info.color) }} />
      {done ? (
        <Card style={{ gap: 12, alignItems: 'center' }}>
          <Text style={{ fontSize: 64 }}>{correct / total >= 0.8 ? '🎉' : correct / total >= 0.5 ? '👍' : '💪'}</Text>
          <Text style={[styles.h2, { color: info.color }]}>
            {correct / total >= 0.8 ? 'Brilliant work!' : correct / total >= 0.5 ? 'Good going!' : 'Keep practising!'}
          </Text>
          <Text style={{ fontSize: 44, fontWeight: '800', color: colors.text }}>
            {correct} / {total}
          </Text>
          <Pill label={`${Math.round((correct / total) * 100)}% correct`} color={info.color} tint={info.tint} style={{ alignSelf: 'center' }} />
          <View style={{ alignSelf: 'stretch', gap: 8 }}>
            <Button title="Try again" onPress={restart} color={info.color} />
            <Button title="Back to chapter" onPress={() => router.back()} color={colors.neutral} />
          </View>
        </Card>
      ) : (
        <>
          <View style={[styles.row, { justifyContent: 'space-between' }]}>
            <Pill label={`Question ${index + 1} of ${total}`} color={info.color} tint={info.tint} />
            <Pill label={`⭐ Score ${correct}`} color="#8A5A00" tint="#FFF1C7" />
          </View>
          <ProgressBar value={index / total} color={info.color} track={info.tint} />
          <Card style={{ gap: 12 }}>
            <Text style={[styles.body, { fontSize: 18, fontWeight: '500' }]}>{m.q}</Text>
            {orders[index].map((i, pos) => {
              const o = m.options[i];
              const isAnswer = i === m.answer;
              const isPicked = i === picked;
              const bg = picked === null ? '#FBFAFF' : isAnswer ? colors.goodTint : isPicked ? colors.badTint : '#FBFAFF';
              const badge = picked === null ? info.color : isAnswer ? colors.good : isPicked ? colors.bad : colors.neutral;
              const border = picked === null ? colors.border : isAnswer ? colors.good : isPicked ? colors.bad : colors.border;
              return (
                <Pressable
                  key={i}
                  onPress={() => choose(i)}
                  style={({ pressed }) => ({
                    padding: 12,
                    borderRadius: 14,
                    borderWidth: 2,
                    borderColor: border,
                    backgroundColor: bg,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    transform: [{ scale: pressed && picked === null ? 0.98 : 1 }],
                  })}
                >
                  <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: badge, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#fff', fontWeight: '800' }}>{'ABCD'[pos]}</Text>
                  </View>
                  <Text style={[styles.body, { flex: 1 }]}>{o}</Text>
                </Pressable>
              );
            })}
            {picked !== null && (
              <View style={{ gap: 8 }}>
                <Text style={[styles.body, { fontWeight: '700', color: picked === m.answer ? colors.good : colors.bad }]}>
                  {picked === m.answer ? '🎉 Correct!' : `Not quite. The answer is ${'ABCD'[orders[index].indexOf(m.answer)]}: ${m.options[m.answer]}.`}
                </Text>
                <Text style={styles.muted}>{m.explanation}</Text>
                <Button title={index + 1 < total ? 'Next question' : 'See result'} onPress={next} color={info.color} />
              </View>
            )}
          </Card>
        </>
      )}
    </ScrollView>
  );
}

function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}
