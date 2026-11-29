/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg's types merge the real x/y
   position attributes of Rect and Text with its deprecated x/y transform shorthand. */
/**
 * The large level visual on Home: a drawn tank inside a ring. The ring and
 * the water both animate up to the tank's level when it appears or changes.
 * Animation is skipped when the phone's "reduce motion" setting is on.
 */
import { useEffect } from 'react';
import Animated, {
  Easing,
  useAnimatedProps,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { colors, durations } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedRect = Animated.createAnimatedComponent(Rect);

// Drawing coordinates (viewBox units, not dp).
const VIEW_SIZE = 240;
const CENTRE = VIEW_SIZE / 2;
const RING_RADIUS = 108;
const RING_WIDTH = 12;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
const TANK_BODY = { x: 72, y: 76, width: 96, height: 104, radius: 18 };
const TANK_LID = { x: 98, y: 62, width: 44, height: 16, radius: 6 };
const TANK_OUTLINE_WIDTH = 3;
// The water fades slightly towards the bottom, as in the design.
const WATER_TOP_OPACITY = 0.95;
const WATER_BOTTOM_OPACITY = 0.55;
// The ring starts at 12 o'clock rather than SVG's default 3 o'clock.
const RING_START_ROTATION = `rotate(-90 ${CENTRE} ${CENTRE})`;

interface TankLevelGaugeProps {
  /** 0–100. */
  percent: number;
  /** Ring and water colour, from the tank's status. */
  color: string;
  size: number;
}

export function TankLevelGauge({ percent, color, size }: TankLevelGaugeProps) {
  const isReduceMotionOn = useReducedMotion();
  const animatedFraction = useSharedValue(0);

  useEffect(() => {
    const targetFraction = Math.min(100, Math.max(0, percent)) / 100;
    animatedFraction.value = withTiming(targetFraction, {
      duration: isReduceMotionOn ? 0 : durations.long,
      easing: Easing.out(Easing.cubic),
    });
  }, [percent, isReduceMotionOn, animatedFraction]);

  const ringProps = useAnimatedProps(() => ({
    strokeDashoffset: RING_CIRCUMFERENCE * (1 - animatedFraction.value),
  }));

  const waterProps = useAnimatedProps(() => {
    const waterHeight = TANK_BODY.height * animatedFraction.value;
    return { y: TANK_BODY.y + TANK_BODY.height - waterHeight, height: waterHeight };
  });

  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}>
      <Defs>
        <ClipPath id="gauge-tank-body">
          <Rect {...TANK_BODY} rx={TANK_BODY.radius} />
        </ClipPath>
        <LinearGradient id="gauge-water" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity={WATER_TOP_OPACITY} />
          <Stop offset="1" stopColor={color} stopOpacity={WATER_BOTTOM_OPACITY} />
        </LinearGradient>
      </Defs>
      <Circle
        cx={CENTRE}
        cy={CENTRE}
        r={RING_RADIUS}
        stroke={colors.surfacePressed}
        strokeWidth={RING_WIDTH}
        fill="none"
      />
      <AnimatedCircle
        cx={CENTRE}
        cy={CENTRE}
        r={RING_RADIUS}
        stroke={color}
        strokeWidth={RING_WIDTH}
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        fill="none"
        transform={RING_START_ROTATION}
        animatedProps={ringProps}
      />
      <Rect {...TANK_LID} rx={TANK_LID.radius} fill={colors.textSecondary} />
      <Rect {...TANK_BODY} rx={TANK_BODY.radius} fill={colors.surface} />
      <AnimatedRect
        x={TANK_BODY.x}
        width={TANK_BODY.width}
        fill="url(#gauge-water)"
        clipPath="url(#gauge-tank-body)"
        animatedProps={waterProps}
      />
      <Rect
        {...TANK_BODY}
        rx={TANK_BODY.radius}
        fill="none"
        stroke={colors.textSecondary}
        strokeWidth={TANK_OUTLINE_WIDTH}
      />
    </Svg>
  );
}
