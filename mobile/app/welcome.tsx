import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';
import { ClassPicker } from '../src/ClassPicker';
import { update, useAppData } from '../src/storage';
import { Button, Card, colors, styles } from '../src/ui';

export default function Welcome() {
  const data = useAppData();
  const [name, setName] = useState(data?.studentName ?? '');
  const [grade, setGrade] = useState(data?.studentName ? data.grade : '');

  async function start() {
    await update((d) => ({ ...d, studentName: name.trim(), grade }));
    router.replace('/');
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: 32 }]}>
      <Text style={{ fontSize: 48, textAlign: 'center' }}>📚</Text>
      <Text style={[styles.h1, { textAlign: 'center' }]}>Welcome to Practice for CBSE Class 6–10</Text>
      <Text style={[styles.muted, { textAlign: 'center' }]}>Free MCQs, question papers and AI checking for your answer sheets.</Text>
      <Card style={{ gap: 12 }}>
        <Text style={styles.h2}>What is your name?</Text>
        <TextInput
          value={name}
          onChangeText={setName}
          placeholder="Your name"
          autoCapitalize="words"
          style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fff' }}
        />
        <Text style={styles.h2}>Which class are you in?</Text>
        <ClassPicker value={grade} onChange={setGrade} />
        <Button title="Start" onPress={start} disabled={!name.trim() || !grade} />
      </Card>
      <Text style={[styles.muted, { textAlign: 'center', fontSize: 12 }]}>
        Independent practice app, not affiliated with CBSE or NCERT. All questions are written for this app.
      </Text>
    </ScrollView>
  );
}
