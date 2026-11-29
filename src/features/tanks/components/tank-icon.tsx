/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg's types merge the real x/y
   position attributes of Rect and Text with its deprecated x/y transform shorthand. */
/**
 * A small drawn rooftop tank for lists, filled to the tank's level in its
 * status colour. Drawn in SVG (not a photo) so it shows the real level.
 */
import Svg, { ClipPath, Defs, Rect } from 'react-native-svg';

import { colors } from '@/theme';

interface TankIconProps {
  /** 0–100; null while the tank has no reading yet. */
  percent: number | null;
  fillColor: string;
  size: number;
}

// Drawing coordinates (viewBox units, not dp).
const VIEW_WIDTH = 40;
const VIEW_HEIGHT = 48;
const BODY = { x: 4, y: 10, width: 32, height: 34, radius: 6 };
const LID = { x: 13, y: 4, width: 14, height: 6, radius: 2 };
const OUTLINE_WIDTH = 1.5;

export function TankIcon({ percent, fillColor, size }: TankIconProps) {
  const waterHeight = ((percent ?? 0) / 100) * BODY.height;
  return (
    <Svg
      width={size}
      height={(size * VIEW_HEIGHT) / VIEW_WIDTH}
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
    >
      <Defs>
        <ClipPath id="tank-icon-body">
          <Rect {...BODY} rx={BODY.radius} />
        </ClipPath>
      </Defs>
      <Rect {...LID} rx={LID.radius} fill={colors.textSecondary} />
      <Rect {...BODY} rx={BODY.radius} fill={colors.surfacePressed} />
      <Rect
        x={BODY.x}
        y={BODY.y + BODY.height - waterHeight}
        width={BODY.width}
        height={waterHeight}
        fill={fillColor}
        clipPath="url(#tank-icon-body)"
      />
      <Rect
        {...BODY}
        rx={BODY.radius}
        fill="none"
        stroke={colors.textSecondary}
        strokeWidth={OUTLINE_WIDTH}
      />
    </Svg>
  );
}
