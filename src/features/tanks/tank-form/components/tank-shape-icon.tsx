/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg's types merge the real x/y
   position attributes of Rect and Ellipse with its deprecated x/y transform shorthand. */
/**
 * A simple line drawing of each tank shape for the shape picker, with the
 * sizes the form asks for marked by dashed lines, so people know what to
 * measure. Drawn in SVG so it follows the theme colours.
 */
import type { JSX } from 'react';
import Svg, { Ellipse, Line, Path, Rect } from 'react-native-svg';

import type { TankShapeKind } from '@/api/mock';

interface TankShapeIconProps {
  kind: TankShapeKind;
  color: string;
  size: number;
}

// Drawing coordinates (viewBox units, not dp).
const VIEW_SIZE = 64;
const STROKE_WIDTH = 2;
const MEASURE_STROKE_WIDTH = 1.5;
const MEASURE_DASH = '3 3';

function VerticalCylinder({ color }: { color: string }) {
  return (
    <>
      <Ellipse
        cx={32}
        cy={12}
        rx={18}
        ry={5}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Path
        d="M14 12 V52 A18 5 0 0 0 50 52 V12"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Line
        x1={14}
        y1={32}
        x2={50}
        y2={32}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
      <Line
        x1={58}
        y1={12}
        x2={58}
        y2={56}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
    </>
  );
}

function HorizontalCylinder({ color }: { color: string }) {
  return (
    <>
      <Ellipse
        cx={12}
        cy={32}
        rx={5}
        ry={16}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Path
        d="M12 16 H52 A5 16 0 0 1 52 48 H12"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Line
        x1={12}
        y1={58}
        x2={56}
        y2={58}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
      <Line
        x1={12}
        y1={16}
        x2={12}
        y2={48}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
    </>
  );
}

function Rectangular({ color }: { color: string }) {
  return (
    <>
      <Rect
        x={10}
        y={20}
        width={34}
        height={34}
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Path
        d="M10 20 L20 10 H54 V44 L44 54 M44 20 L54 10"
        stroke={color}
        strokeWidth={STROKE_WIDTH}
        fill="none"
      />
      <Line
        x1={10}
        y1={60}
        x2={44}
        y2={60}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
      <Line
        x1={60}
        y1={10}
        x2={60}
        y2={44}
        stroke={color}
        strokeWidth={MEASURE_STROKE_WIDTH}
        strokeDasharray={MEASURE_DASH}
      />
    </>
  );
}

const DRAWINGS: Record<TankShapeKind, (props: { color: string }) => JSX.Element> = {
  verticalCylinder: VerticalCylinder,
  horizontalCylinder: HorizontalCylinder,
  rectangular: Rectangular,
};

export function TankShapeIcon({ kind, color, size }: TankShapeIconProps) {
  const Drawing = DRAWINGS[kind];
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}>
      <Drawing color={color} />
    </Svg>
  );
}
