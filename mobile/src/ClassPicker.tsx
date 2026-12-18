import { Pressable, Text, View } from 'react-native';
import { GRADES } from './subjects';
import { colors } from './ui';

export function ClassPicker({ value, onChange }: { value: string; onChange: (g: string) => void }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {GRADES.map((g) => {
        const on = g === value;
        return (
          <Pressable
            key={g}
            onPress={() => onChange(g)}
            style={({ pressed }) => ({
              width: 56,
              height: 56,
              borderRadius: 28,
              borderWidth: 2,
              borderColor: on ? colors.primary : colors.border,
              backgroundColor: on ? colors.primary : colors.primaryTint,
              alignItems: 'center',
              justifyContent: 'center',
              transform: [{ scale: pressed ? 0.94 : 1 }],
            })}
          >
            <Text style={{ fontSize: 18, fontWeight: '800', color: on ? '#fff' : colors.primaryDark }}>{g}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
