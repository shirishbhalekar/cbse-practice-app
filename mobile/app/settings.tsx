import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput } from 'react-native';
import { ClassPicker } from '../src/ClassPicker';
import { DEFAULT_GRADER_URL } from '../src/grader';
import { update, useAppData } from '../src/storage';
import { Button, Card, colors, styles } from '../src/ui';

export default function Settings() {
  const data = useAppData();
  const [url, setUrl] = useState('');
  const [name, setName] = useState('');
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (data) {
      setUrl(data.graderUrl ?? '');
      setName(data.studentName);
    }
  }, [data?.graderUrl, data?.studentName]);

  async function saveName() {
    if (!name.trim()) return;
    await update((d) => ({ ...d, studentName: name.trim() }));
    setSaved(true);
  }

  async function save() {
    await update((d) => ({ ...d, graderUrl: url.trim() }));
    const target = (url.trim() || DEFAULT_GRADER_URL).replace(/\/+$/, '');
    setStatus({ ok: true, text: `Checking ${target} ...` });
    try {
      const res = await fetch(`${target}/health`);
      setStatus(res.ok ? { ok: true, text: 'Saved. The grading server is reachable.' } : { ok: false, text: `Saved, but the server answered ${res.status}.` });
    } catch {
      setStatus({ ok: false, text: 'Saved, but the server could not be reached. Is it running, and is this device on the same Wi-Fi?' });
    }
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card style={{ gap: 10 }}>
        <Text style={styles.h2}>Class</Text>
        <Text style={styles.muted}>Your progress for each class is kept separately.</Text>
        <ClassPicker value={data?.grade ?? '6'} onChange={(g) => update((d) => ({ ...d, grade: g }))} />
      </Card>
      <Card style={{ gap: 10 }}>
        <Text style={styles.h2}>Name</Text>
        <TextInput
          value={name}
          onChangeText={(t) => {
            setName(t);
            setSaved(false);
          }}
          autoCapitalize="words"
          style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fff' }}
        />
        <Button title={saved ? 'Saved ✓' : 'Save name'} onPress={saveName} disabled={!name.trim()} />
      </Card>
      <Card style={{ gap: 10 }}>
        <Text style={styles.h2}>Grading server address</Text>
        <Text style={styles.muted}>
          On a phone, enter your laptop's Wi-Fi address with port 8787, for example http://192.168.1.5:8787. Leave empty to use {DEFAULT_GRADER_URL}.
        </Text>
        <TextInput
          value={url}
          onChangeText={setUrl}
          placeholder={DEFAULT_GRADER_URL}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          style={{ borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, fontSize: 16, backgroundColor: '#fff' }}
        />
        <Button title="Save and test" onPress={save} />
        {status && <Text style={[styles.muted, { color: status.ok ? colors.good : colors.bad }]}>{status.text}</Text>}
      </Card>
      <Text style={[styles.muted, { textAlign: 'center', fontSize: 12 }]}>
        Independent practice app, not affiliated with CBSE or NCERT. All questions are written for this app.
      </Text>
    </ScrollView>
  );
}
