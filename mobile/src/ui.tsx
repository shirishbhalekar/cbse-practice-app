import { Platform, Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';
import type { ReactNode } from 'react';

/**
 * App theme: bright but readable. Every colour used for text or for a button with white text
 * meets WCAG AA contrast (4.5:1) on its background.
 */
export const colors = {
  bg: '#F3F0FF', // soft lavender page background
  card: '#FFFFFF',
  text: '#1E1B4B', // deep indigo instead of plain black
  muted: '#5B5B7A',
  border: '#E4DEFA',
  good: '#15803D',
  goodTint: '#DCFCE7',
  bad: '#C81E1E',
  badTint: '#FEE2E2',
  primary: '#5B3FD9', // violet
  primaryDark: '#4527B8',
  primaryTint: '#EAE5FF',
  accent: '#FF8A3D', // warm orange for highlights
  sun: '#FFC83D', // yellow for stars and badges
  neutral: '#64647E', // grey buttons (Back, Remove, Hide)
};

/** Light backgrounds that go with the stat tiles on the dashboard. */
export const tileTints = ['#E0EDFF', '#DDF7EA', '#FFEBD9', '#F6E2FF'];

const shadow: ViewStyle = Platform.select({
  web: { boxShadow: '0 4px 14px rgba(69, 39, 184, 0.08)' } as ViewStyle,
  default: { shadowColor: '#4527B8', shadowOpacity: 0.08, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 2 },
}) as ViewStyle;

export function Card({ children, style, onPress }: { children: ReactNode; style?: ViewStyle | ViewStyle[]; onPress?: () => void }) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [styles.card, style, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

/** A big coloured banner for the top of a screen. Text inside should be white. */
export function Hero({ children, color = colors.primary, style }: { children: ReactNode; color?: string; style?: ViewStyle }) {
  return (
    <View style={[styles.hero, { backgroundColor: color }, style]}>
      {/* Decorative bubbles in the corner make the banner feel playful. */}
      <View pointerEvents="none" style={[styles.bubble, { width: 140, height: 140, right: -40, top: -50 }]} />
      <View pointerEvents="none" style={[styles.bubble, { width: 70, height: 70, right: 60, bottom: -30 }]} />
      {children}
    </View>
  );
}

/** A round tinted badge holding an emoji or a short label. */
export function IconBubble({ icon, tint, color, size = 52 }: { icon: string; tint: string; color?: string; size?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: tint, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.5, color, fontWeight: '700' }}>{icon}</Text>
    </View>
  );
}

/** A small rounded label, e.g. "Class 6" or "✓ Done". */
export function Pill({ label, color = colors.primary, tint = colors.primaryTint, style }: { label: string; color?: string; tint?: string; style?: ViewStyle }) {
  return (
    <View style={[styles.pill, { backgroundColor: tint }, style]}>
      <Text style={{ color, fontWeight: '700', fontSize: 13 }}>{label}</Text>
    </View>
  );
}

export function Button({ title, onPress, color = colors.primary, disabled }: { title: string; onPress: () => void; color?: string; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: disabled ? 0.4 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
      ]}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color = colors.primary, track = colors.primaryTint, height = 10 }: { value: number; color?: string; track?: string; height?: number }) {
  return (
    <View style={[styles.track, { backgroundColor: track, height, borderRadius: height / 2 }]}>
      <View
        style={{ height, borderRadius: height / 2, width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, backgroundColor: color }}
      />
    </View>
  );
}

/** Section heading with a small coloured bar in front of it. */
export function SectionTitle({ children, color = colors.primary }: { children: ReactNode; color?: string }) {
  return (
    <View style={[styles.row, { gap: 8, marginTop: 8 }]}>
      <View style={{ width: 5, height: 20, borderRadius: 3, backgroundColor: color }} />
      <Text style={styles.h2}>{children}</Text>
    </View>
  );
}

const onHero: TextStyle = { color: '#FFFFFF' };

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16, gap: 14, maxWidth: 720, width: '100%', alignSelf: 'center' },
  card: { backgroundColor: colors.card, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: colors.border, ...shadow },
  hero: { borderRadius: 24, padding: 20, gap: 8, overflow: 'hidden' },
  bubble: { position: 'absolute', borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.14)' },
  heroTitle: { fontSize: 26, fontWeight: '800', ...onHero },
  heroText: { fontSize: 15, lineHeight: 21, ...onHero, opacity: 0.95 },
  heroBig: { fontSize: 40, fontWeight: '800', ...onHero },
  h1: { fontSize: 24, fontWeight: '800', color: colors.text },
  h2: { fontSize: 18, fontWeight: '700', color: colors.text },
  body: { fontSize: 16, color: colors.text, lineHeight: 22 },
  muted: { fontSize: 14, color: colors.muted, lineHeight: 19 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pill: { alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10, borderRadius: 999 },
  button: { paddingVertical: 14, paddingHorizontal: 18, borderRadius: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  track: { overflow: 'hidden' },
  input: { borderWidth: 2, borderColor: colors.border, borderRadius: 12, padding: 12, fontSize: 16, backgroundColor: '#FBFAFF', color: colors.text },
});

/** Header colours for the navigation bar, optionally in a subject's colour. */
export function headerColors(color: string = colors.primary) {
  return { headerStyle: { backgroundColor: color }, headerTintColor: '#FFFFFF', headerShadowVisible: false } as const;
}
