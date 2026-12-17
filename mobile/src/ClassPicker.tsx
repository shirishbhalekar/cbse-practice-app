import { Pressable, Text, View } from 'react-native';
import { GRADES } from './subjects';
import { colors } from './ui';

export function ClassPicker({ value, onChange }: { value: string; onChange: (g: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {GRADES.map((g) => {
        const on = g === value;
        return (
          <Pressable
            key={g}
            onPress={() => onChange(g)}
            style={{
              minWidth: 56,
              paddingVertical: 12,
              paddingHorizontal: 14,
              borderRadius: 10,
              borderWidth: 2,
              borderColor: on ? colors.primary : colors.border,
              backgroundColor: on ? '#DBEAFE' : colors.card,
              alignItems: 'center',
            }}
          >
            <Text style={{ fontSize: 16, fontWeight: on ? '700' : '500', color: colors.text }}>{g}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
