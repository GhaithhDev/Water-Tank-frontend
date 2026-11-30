/* eslint-disable @typescript-eslint/no-deprecated -- react-native-svg's types merge the real x/y
   position attributes of Rect and Text with its deprecated x/y transform shorthand. */
/**
 * The level-over-time chart on the Statistics screen: a line with a filled
 * area, 0/50/100% gridlines and time labels. Time runs left to right in both
 * languages, as in the Arabic design, so the chart doesn't mirror in RTL.
 */
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Stop, Text as SvgText } from 'react-native-svg';

import type { LevelPoint, StatsRange } from '@/api/mock';
import type { AppLanguage } from '@/i18n/languages';
import { formatDayOfMonth, formatHour, formatShortWeekday } from '@/lib/format/format-date';
import { colors, fontFamilies, textStyles } from '@/theme';

import { buildChartGeometry, type ChartArea } from '../chart-geometry';

/** Chart height in dp; the width follows the screen. */
const CHART_HEIGHT = 200;
const CHART_PADDING: ChartArea['padding'] = { top: 12, bottom: 28, start: 40, end: 12 };
/** Five labels fit under the chart on a small phone without overlapping. */
const TIME_LABEL_COUNT = 5;
const LINE_WIDTH = 2.5;
const GRID_LINE_WIDTH = 1;
const AREA_TOP_OPACITY = 0.45;
const AREA_BOTTOM_OPACITY = 0;
/** Gap between the plot and its labels, in dp. */
const LABEL_GAP = 8;

const TIME_LABEL_FORMATTERS: Record<StatsRange, (at: string, language: AppLanguage) => string> = {
  '24h': formatHour,
  week: formatShortWeekday,
  month: formatDayOfMonth,
};

/**
 * The first and last labels sit at the plot's edges; centring them there
 * would push half of each label off the chart.
 */
function timeLabelAnchor(index: number, labelCount: number): 'start' | 'middle' | 'end' {
  if (index === 0) {
    return 'start';
  }
  return index === labelCount - 1 ? 'end' : 'middle';
}

interface LevelChartProps {
  points: readonly LevelPoint[];
  range: StatsRange;
  language: AppLanguage;
  accessibilityLabel: string;
}

export function LevelChart({ points, range, language, accessibilityLabel }: LevelChartProps) {
  const [width, setWidth] = useState(0);
  const onLayout = (event: LayoutChangeEvent) => {
    setWidth(event.nativeEvent.layout.width);
  };

  const area: ChartArea = { width, height: CHART_HEIGHT, padding: CHART_PADDING };
  const geometry = buildChartGeometry(points, area, TIME_LABEL_COUNT);
  const formatTimeLabel = TIME_LABEL_FORMATTERS[range];
  const labelStyle = {
    fill: colors.textSecondary,
    fontFamily: fontFamilies.regular,
    fontSize: textStyles.caption.fontSize,
  };

  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      onLayout={onLayout}
      style={styles.container}
    >
      {width > 0 ? (
        <Svg width={width} height={CHART_HEIGHT}>
          <Defs>
            <LinearGradient id="level-chart-area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.accent} stopOpacity={AREA_TOP_OPACITY} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={AREA_BOTTOM_OPACITY} />
            </LinearGradient>
          </Defs>
          {geometry.gridLines.map(({ percent, y }) => (
            <Line
              key={`grid-${percent}`}
              x1={CHART_PADDING.start}
              x2={width - CHART_PADDING.end}
              y1={y}
              y2={y}
              stroke={colors.surfaceBorder}
              strokeWidth={GRID_LINE_WIDTH}
            />
          ))}
          {geometry.gridLines.map(({ percent, y }) => (
            <SvgText
              key={`grid-label-${percent}`}
              x={CHART_PADDING.start - LABEL_GAP}
              y={y}
              textAnchor="end"
              alignmentBaseline="middle"
              {...labelStyle}
            >
              {`${percent}%`}
            </SvgText>
          ))}
          <Path d={geometry.areaPath} fill="url(#level-chart-area)" />
          <Path
            d={geometry.linePath}
            stroke={colors.accent}
            strokeWidth={LINE_WIDTH}
            strokeLinejoin="round"
            fill="none"
          />
          {geometry.timeLabels.map(({ at, x }, index) => (
            <SvgText
              key={`time-${at}`}
              x={x}
              y={CHART_HEIGHT - LABEL_GAP}
              textAnchor={timeLabelAnchor(index, geometry.timeLabels.length)}
              {...labelStyle}
            >
              {formatTimeLabel(at, language)}
            </SvgText>
          ))}
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  // Fixed left-to-right so time reads the same way in both languages.
  container: { height: CHART_HEIGHT, direction: 'ltr' },
});
