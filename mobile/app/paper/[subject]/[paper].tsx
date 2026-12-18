import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import { gradeSubmission } from '../../../src/grader';
import { update, useAppData, type PaperSubmission, type UploadedFile } from '../../../src/storage';
import { allPapers } from '../../../src/progress';
import { getSubject, getSubjectContent } from '../../../src/subjects';
import { Button, Card, colors, headerColors, Hero, styles } from '../../../src/ui';

export default function PaperScreen() {
  const { subject, paper } = useLocalSearchParams<{ subject: string; paper: string }>();
  const data = useAppData();
  const grade = data?.grade ?? '6';
  const info = getSubject(subject);
  const sc = getSubjectContent(grade, subject);
  const found = sc ? allPapers(sc).find((x) => x.paper.id === paper) : undefined;
  const p = found?.paper;
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [showKey, setShowKey] = useState(false);

  if (!p) return <Text style={[styles.body, { padding: 16 }]}>Paper not found.</Text>;
  const submissions = data?.submissions.filter((s) => s.paperId === p.id) ?? [];

  async function addPhotos(fromCamera: boolean) {
    const opts: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7, allowsMultipleSelection: !fromCamera };
    if (fromCamera) {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) return;
    }
    const res = fromCamera ? await ImagePicker.launchCameraAsync(opts) : await ImagePicker.launchImageLibraryAsync(opts);
    if (res.canceled) return;
    setFiles((f) => [
      ...f,
      ...res.assets.map((a, i) => ({ uri: a.uri, name: a.fileName ?? `page-${f.length + i + 1}.jpg`, mimeType: a.mimeType ?? 'image/jpeg' })),
    ]);
  }

  async function addPdf() {
    const res = await DocumentPicker.getDocumentAsync({ type: 'application/pdf', multiple: false });
    if (res.canceled) return;
    setFiles((f) => [...f, ...res.assets.map((a) => ({ uri: a.uri, name: a.name, mimeType: a.mimeType ?? 'application/pdf' }))]);
  }

  async function submit() {
    const sub: PaperSubmission = {
      id: `${p!.id}-${Date.now()}`,
      grade,
      subject,
      paperId: p!.id,
      chapterId: found?.chapter?.id,
      files,
      at: Date.now(),
      status: 'awaiting-grading',
      totalMarks: p!.totalMarks,
    };
    await update((d) => ({ ...d, submissions: [...d.submissions, sub] }));
    setFiles([]);
    gradeSubmission(sub);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: p.title, ...headerColors(info.color) }} />
      <Hero color={info.color}>
        <Text style={styles.heroTitle}>{p.title}</Text>
        <Text style={[styles.heroText, { fontWeight: '700' }]}>
          ⏱ {p.durationMinutes} minutes · 🏆 {p.totalMarks} marks
        </Text>
      </Hero>
      <Card style={{ gap: 4, backgroundColor: info.tint, borderColor: info.tint }}>
        <Text style={[styles.body, { fontWeight: '700' }]}>Instructions</Text>
        {p.instructions.map((ins, i) => (
          <Text key={i} style={[styles.muted, { color: colors.text }]}>
            • {ins}
          </Text>
        ))}
      </Card>

      {p.sections.map((s) => (
        <Card key={s.name} style={{ gap: 10 }}>
          <Text style={[styles.h2, { color: info.color }]}>
            Section {s.name}: {s.title}
          </Text>
          <View style={{ height: 2, backgroundColor: info.tint, borderRadius: 1 }} />
          {s.questions.map((q) => (
            <View key={q.no} style={{ gap: 4 }}>
              <Text style={styles.body}>
                <Text style={{ fontWeight: '700' }}>Q{q.no}. </Text>
                {q.q} <Text style={styles.muted}>[{q.marks}]</Text>
              </Text>
              {showKey && (
                <Text style={[styles.muted, { color: colors.good }]}>Answer: {q.answer}</Text>
              )}
            </View>
          ))}
        </Card>
      ))}

      <Card style={{ gap: 10 }}>
        <Text style={styles.h2}>📤 Upload your answer sheet</Text>
        <Text style={styles.muted}>Solve the paper on paper, then take clear photos of every page or upload one PDF.</Text>
        <View style={{ gap: 8 }}>
          <Button title="📷 Take photo" onPress={() => addPhotos(true)} color={info.color} />
          <Button title="🖼️ Choose photos" onPress={() => addPhotos(false)} color={info.color} />
          <Button title="📄 Choose PDF" onPress={addPdf} color={info.color} />
        </View>
        {files.length > 0 && (
          <View style={{ gap: 8 }}>
            {files.map((f, i) => (
              <View key={i} style={styles.row}>
                {f.mimeType?.startsWith('image/') ? (
                  <Image source={{ uri: f.uri }} style={{ width: 48, height: 64, borderRadius: 4 }} />
                ) : (
                  <Text style={{ fontSize: 32 }}>📄</Text>
                )}
                <Text style={[styles.body, { flex: 1 }]} numberOfLines={1}>
                  {f.name}
                </Text>
                <Button title="Remove" color={colors.neutral} onPress={() => setFiles((x) => x.filter((_, j) => j !== i))} />
              </View>
            ))}
            <Button title={`Submit ${files.length} file${files.length === 1 ? '' : 's'}`} onPress={submit} color={colors.good} />
          </View>
        )}
      </Card>

      {submissions.length > 0 && (
        <Card style={{ gap: 8 }}>
          <Text style={styles.h2}>My submissions</Text>
          {submissions
            .slice()
            .reverse()
            .map((s) => (
              <View key={s.id} style={{ gap: 4 }}>
                <Text style={styles.body}>
                  {new Date(s.at).toLocaleString()} · {s.files.length} file{s.files.length === 1 ? '' : 's'}
                </Text>
                <Text style={[styles.body, { fontWeight: '600', color: s.status === 'graded' ? colors.good : s.status === 'failed' ? colors.bad : colors.muted }]}>
                  {s.status === 'graded'
                    ? `Scored ${s.score} / ${s.totalMarks}`
                    : s.status === 'failed'
                      ? 'Grading failed'
                      : s.status === 'grading'
                        ? '⏳ AI is checking your answers (about a minute)...'
                        : 'Awaiting AI grading'}
                </Text>
                {s.error && <Text style={[styles.muted, { color: colors.bad }]}>{s.error}</Text>}
                {s.overall && <Text style={styles.body}>{s.overall}</Text>}
                {s.feedback?.map((f) => (
                  <Text key={f.no} style={styles.muted}>
                    Q{f.no}: {f.awarded}/{f.max} · {f.comment}
                  </Text>
                ))}
                {(s.status === 'failed' || s.status === 'awaiting-grading' || (s.status === 'grading' && Date.now() - s.at > 5 * 60 * 1000)) && (
                  <Button title="Retry grading" onPress={() => gradeSubmission(s)} color={info.color} />
                )}
              </View>
            ))}
          <Button
            title={showKey ? 'Hide answer key' : 'Show answer key'}
            onPress={() => setShowKey((v) => !v)}
            color={colors.neutral}
          />
        </Card>
      )}
    </ScrollView>
  );
}
