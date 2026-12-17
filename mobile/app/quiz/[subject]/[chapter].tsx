import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useAppData, useSaveAttempt } from '../../../src/storage';
import { getSubject, getSubjectContent } from '../../../src/subjects';
import { Button, Card, colors, ProgressBar, styles } from '../../../src/ui';

export default function QuizScreen() {
  const { subject, chapter } = useLocalSearchParams<{ subject: string; chapter: string }>();
  const data = useAppData();
  const grade = data?.grade ?? '6';
  const info = getSubject(subject);
  const ch = useMemo(() => getSubjectContent(grade, subject)?.chapters.find((c) => c.id === chapter), [grade, subject, chapter]);
  const saveAttempt = useSaveAttempt();

  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [done, setDone] = useState(false);

  if (!ch) return <Text style={[styles.body, { padding: 16 }]}>Chapter not found.</Text>;
  const total = ch.mcqs.length;
  const m = ch.mcqs[index];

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
      saveAttempt({ grade, subject, chapterId: ch!.id, correct, total, at: Date.now() });
    }
  }

  function restart() {
    setIndex(0);
    setPicked(null);
    setCorrect(0);
    setDone(false);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: `${ch.number}. ${ch.name}` }} />
      {done ? (
        <Card style={{ gap: 12, alignItems: 'center' }}>
          <Text style={{ fontSize: 48 }}>{correct / total >= 0.8 ? '🎉' : correct / total >= 0.5 ? '👍' : '💪'}</Text>
          <Text style={styles.h1}>
            {correct} / {total}
          </Text>
          <Text style={styles.muted}>{Math.round((correct / total) * 100)}% correct</Text>
          <View style={{ alignSelf: 'stretch', gap: 8 }}>
            <Button title="Try again" onPress={restart} color={info.color} />
            <Button title="Back to chapters" onPress={() => router.back()} color={colors.muted} />
          </View>
        </Card>
      ) : (
        <>
          <Text style={styles.muted}>
            Question {index + 1} of {total} · Score {correct}
          </Text>
          <ProgressBar value={index / total} color={info.color} />
          <Card style={{ gap: 12 }}>
            <Text style={[styles.body, { fontSize: 18, fontWeight: '500' }]}>{m.q}</Text>
            {m.options.map((o, i) => {
              const isAnswer = i === m.answer;
              const isPicked = i === picked;
              const bg = picked === null ? colors.card : isAnswer ? '#DCFCE7' : isPicked ? '#FEE2E2' : colors.card;
              const border = picked === null ? colors.border : isAnswer ? colors.good : isPicked ? colors.bad : colors.border;
              return (
                <Pressable
                  key={i}
                  onPress={() => choose(i)}
                  style={{ padding: 14, borderRadius: 10, borderWidth: 2, borderColor: border, backgroundColor: bg }}
                >
                  <Text style={styles.body}>
                    {'ABCD'[i]}. {o}
                  </Text>
                </Pressable>
              );
            })}
            {picked !== null && (
              <View style={{ gap: 8 }}>
                <Text style={[styles.body, { fontWeight: '600', color: picked === m.answer ? colors.good : colors.bad }]}>
                  {picked === m.answer ? 'Correct!' : `Not quite. The answer is ${'ABCD'[m.answer]}.`}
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
