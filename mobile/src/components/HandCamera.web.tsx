// Web preview only: the real camera + hand detection runs in a native WebView.
// On web we show a simulated camera with buttons so the UI can be previewed.
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { colors, fonts, numberColors, radius as radii } from '../theme';

type Props = {
  onCount: (count: number | null, hands: number) => void;
  facing?: 'user' | 'environment';
  style?: ViewStyle;
  overlay?: ReactNode;
  radius?: number;
};

export function HandCamera({ onCount, style, overlay, radius = radii.xl }: Props) {
  return (
    <View style={style}>
      <View style={[styles.frame, { borderRadius: radius }]}>
        <Text style={styles.title}>📷 Web preview</Text>
        <Text style={styles.text}>The camera works on the phone. Here, pretend fingers:</Text>
        <View style={styles.row}>
          {Array.from({ length: 11 }, (_, n) => (
            <Pressable key={n} onPress={() => onCount(n, n > 5 ? 2 : 1)} style={[styles.key, { backgroundColor: numberColors[n].base }]}>
              <Text style={styles.keyText}>{n}</Text>
            </Pressable>
          ))}
          <Pressable onPress={() => onCount(null, 0)} style={[styles.key, { backgroundColor: colors.inkSoft, width: 40 }]}>
            <Text style={styles.keyText}>∅</Text>
          </Pressable>
        </View>
      </View>
      {overlay}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    backgroundColor: colors.ink,
    borderWidth: 5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    gap: 10,
  },
  title: { fontFamily: fonts.display, fontSize: 22, color: colors.white },
  text: { fontFamily: fonts.body, fontSize: 15, color: '#E4DBFF', textAlign: 'center' },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  key: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  keyText: { fontFamily: fonts.display, fontSize: 18, color: colors.white },
});
