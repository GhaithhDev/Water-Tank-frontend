/**
 * The frame of every screen: the navy gradient background from the design,
 * safe-area padding at the top, and optional scrolling content. Scrolling
 * screens move their content above the keyboard, and a tap on a button
 * works while the keyboard is open (forms).
 */
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

interface ScreenProps {
  children: ReactNode;
  /** Shown above the content and outside the scroll area. */
  header?: ReactNode;
  scrollable?: boolean;
  /**
   * Safe-area edges to pad. Tab screens leave out the bottom, where the tab
   * bar already sits; stacked screens include it.
   */
  edges?: Edge[];
}

const GRADIENT_COLORS = [colors.backgroundTop, colors.backgroundBottom] as const;

export function Screen({ children, header, scrollable = true, edges = ['top'] }: ScreenProps) {
  return (
    <LinearGradient colors={GRADIENT_COLORS} style={styles.fill}>
      <SafeAreaView edges={edges} style={styles.fill}>
        {header}
        {scrollable ? (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            // iOS only; Android resizes the window for the keyboard instead.
            automaticallyAdjustKeyboardInsets
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.fill, styles.content]}>{children}</View>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  content: {
    paddingHorizontal: spacing.screenHorizontal,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
  },
});
