// A placeholder that "borrows" the app-wide detector (see DetectorProvider).
// The real camera view is drawn by the provider exactly on top of this box,
// so anything that must appear over the camera goes in `overlay`
// (positioned relative to the camera frame).
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useId, useRef, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useDetector, type Facing } from '../detector/DetectorProvider';
import { colors, radius as radii } from '../theme';

type Props = {
  onCount: (count: number | null, hands: number) => void;
  facing?: Facing;
  style?: ViewStyle;
  overlay?: ReactNode;
  radius?: number;
};

export function HandCamera({ onCount, facing = 'user', style, overlay, radius = radii.xl }: Props) {
  const id = useId();
  const api = useDetector();
  const boxRef = useRef<ComponentRef<typeof View>>(null);
  const focused = useRef(false);
  const onCountRef = useRef(onCount);
  onCountRef.current = onCount;
  const stableOnCount = useCallback((c: number | null, h: number) => onCountRef.current(c, h), []);

  const measure = useCallback(() => {
    boxRef.current?.measureInWindow((x, y, width, height) => {
      if (focused.current && width > 0 && height > 0) api.update(id, { rect: { x, y, width, height } });
    });
  }, [api, id]);

  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      api.attach(id, { rect: null, facing, overlay, radius, onCount: stableOnCount });
      // Re-measure while the screen transition / entrance animations settle.
      const timers = [0, 120, 380, 700, 1200].map((ms) => setTimeout(measure, ms));
      return () => {
        focused.current = false;
        timers.forEach(clearTimeout);
        api.detach(id);
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [api, id, measure]),
  );

  useEffect(() => {
    if (focused.current) api.update(id, { facing, overlay, radius });
  }, [api, id, facing, overlay, radius]);

  return <View ref={boxRef} onLayout={measure} collapsable={false} style={[styles.box, { borderRadius: radius }, style]} />;
}

const styles = StyleSheet.create({
  box: { backgroundColor: colors.ink, borderWidth: 5, borderColor: colors.white },
});
