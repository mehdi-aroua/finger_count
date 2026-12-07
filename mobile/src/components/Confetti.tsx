import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

const COLORS = ['#FF4F9A', '#FFC83D', '#22C993', '#3BA3FF', '#8B5CF6', '#FF7A59'];
const COUNT = 34;

// Celebration burst. Change `burst` (e.g. increment it) to fire again.
export function Confetti({ burst }: { burst: number }) {
  const reduce = useReducedMotion();
  if (burst === 0 || reduce) return null;
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: COUNT }, (_, i) => (
        <Piece key={`${burst}-${i}`} index={i} />
      ))}
    </View>
  );
}

function Piece({ index }: { index: number }) {
  const { width, height } = useWindowDimensions();
  const cfg = useMemo(() => {
    const angle = (-Math.PI / 2) + (Math.random() - 0.5) * Math.PI * 0.95;
    const speed = 0.55 + Math.random() * 0.55;
    return {
      vx: Math.cos(angle) * width * 0.7 * speed,
      vy: Math.sin(angle) * height * 0.55 * speed,
      spin: (Math.random() - 0.5) * 900,
      color: COLORS[index % COLORS.length],
      w: 8 + Math.random() * 8,
      h: 12 + Math.random() * 10,
      round: index % 3 === 0,
      duration: 1300 + Math.random() * 700,
    };
  }, [index, width, height]);

  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(1, { duration: cfg.duration, easing: Easing.linear });
  }, [p, cfg.duration]);

  const st = useAnimatedStyle(() => {
    const t = p.value;
    const gravity = height * 1.1;
    return {
      opacity: t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25,
      transform: [
        { translateX: cfg.vx * t },
        { translateY: cfg.vy * t + 0.5 * gravity * t * t },
        { rotate: `${cfg.spin * t}deg` },
        { scale: t < 0.08 ? t / 0.08 : 1 },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: width / 2 - cfg.w / 2,
          top: height * 0.45,
          width: cfg.w,
          height: cfg.round ? cfg.w : cfg.h,
          borderRadius: cfg.round ? cfg.w / 2 : 3,
          backgroundColor: cfg.color,
        },
        st,
      ]}
    />
  );
}
