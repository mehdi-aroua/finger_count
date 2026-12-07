import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

export type Mood = 'happy' | 'excited' | 'thinking' | 'oops';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

// "Lili", the app's little guide: a round purple friend with pigtails and a bow.
export function Mascot({ size = 140, mood = 'happy', float = true }: { size?: number; mood?: Mood; float?: boolean }) {
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  const tilt = useSharedValue(0);
  const blink = useSharedValue(1);

  useEffect(() => {
    if (reduce || !float) return;
    y.value = withRepeat(withSequence(withTiming(-8, { duration: 1400, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.sin) })), -1);
    tilt.value = withRepeat(withSequence(withTiming(-4, { duration: 1800, easing: Easing.inOut(Easing.sin) }), withTiming(4, { duration: 1800, easing: Easing.inOut(Easing.sin) })), -1, true);
  }, [reduce, float, y, tilt]);

  useEffect(() => {
    blink.value = withRepeat(withSequence(withDelay(2600, withTiming(0.1, { duration: 80 })), withTiming(1, { duration: 120 })), -1);
  }, [blink]);

  const wrap = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }, { rotate: `${tilt.value}deg` }] }));
  const eyeProps = useAnimatedProps(() => ({ ry: 11 * blink.value }));

  const mouth =
    mood === 'oops'
      ? 'M84 132 Q100 122 116 132'
      : mood === 'thinking'
        ? 'M88 130 Q100 134 112 128'
        : mood === 'excited'
          ? 'M80 122 Q100 150 120 122 Z'
          : 'M82 124 Q100 142 118 124';

  return (
    <Animated.View style={[{ width: size, height: size }, wrap]} accessibilityRole="image" accessibilityLabel="Lili, ton amie">
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {/* pigtails */}
        <Circle cx="34" cy="78" r="26" fill="#5B21B6" />
        <Circle cx="166" cy="78" r="26" fill="#5B21B6" />
        {/* body / face */}
        <Circle cx="100" cy="108" r="74" fill="#8B5CF6" />
        <Circle cx="100" cy="112" r="62" fill="#FFE3D3" />
        {/* hair fringe */}
        <Path d="M38 96 Q52 40 100 38 Q148 40 162 96 Q140 70 118 74 Q100 58 84 74 Q60 68 38 96 Z" fill="#6D3FDB" />
        {/* bow */}
        <G>
          <Path d="M100 44 L72 28 Q64 44 72 60 Z" fill="#FF4F9A" />
          <Path d="M100 44 L128 28 Q136 44 128 60 Z" fill="#FF4F9A" />
          <Circle cx="100" cy="44" r="9" fill="#FFC83D" />
        </G>
        {/* eyes */}
        <AnimatedEllipse cx="78" cy="106" rx="9" fill="#2A1B5C" animatedProps={eyeProps} />
        <AnimatedEllipse cx="122" cy="106" rx="9" fill="#2A1B5C" animatedProps={eyeProps} />
        <Circle cx="81" cy="101" r="3.2" fill="#FFFFFF" />
        <Circle cx="125" cy="101" r="3.2" fill="#FFFFFF" />
        {/* cheeks */}
        <Ellipse cx="64" cy="126" rx="11" ry="7" fill="#FF8FB8" opacity={0.7} />
        <Ellipse cx="136" cy="126" rx="11" ry="7" fill="#FF8FB8" opacity={0.7} />
        {/* mouth */}
        <Path
          d={mouth}
          stroke="#2A1B5C"
          strokeWidth={5}
          strokeLinecap="round"
          fill={mood === 'excited' ? '#FF4F9A' : 'none'}
        />
        {mood === 'thinking' && <Circle cx="170" cy="30" r="8" fill="#FFC83D" />}
        {mood === 'thinking' && <Circle cx="186" cy="12" r="5" fill="#FFC83D" />}
      </Svg>
    </Animated.View>
  );
}
