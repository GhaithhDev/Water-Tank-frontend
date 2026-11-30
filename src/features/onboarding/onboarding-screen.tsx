/**
 * First-run onboarding: three pages (monitor, alerts, history) with page dots
 * and a Next button that becomes "Get started" on the last page. Pages change
 * with a fade, which reads the same in both directions; swiping can come
 * later. The language switch is here so users can pick it before anything else.
 * The illustration is an icon until brand artwork exists (ROADMAP open decisions).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState, type ComponentProps } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { PrimaryButton } from '@/components/primary-button';
import { Screen } from '@/components/screen';
import { LanguageToggle } from '@/features/settings/components/language-toggle';
import { colors, durations, radii, spacing } from '@/theme';

import { useOnboarding } from './onboarding-state';

interface OnboardingPage {
  key: 'monitor' | 'alerts' | 'usage';
  icon: ComponentProps<typeof Ionicons>['name'];
}

const PAGES: readonly OnboardingPage[] = [
  { key: 'monitor', icon: 'water' },
  { key: 'alerts', icon: 'notifications' },
  { key: 'usage', icon: 'stats-chart' },
];

const ILLUSTRATION_SIZE = 200;
const ILLUSTRATION_ICON_SIZE = 96;
const DOT_SIZE = 8;
/** The current page's dot is drawn wider, as in the design. */
const ACTIVE_DOT_WIDTH = 24;

function PageDots({ currentIndex }: { currentIndex: number }) {
  const { t } = useTranslation();
  return (
    <View
      accessible
      accessibilityLabel={t('onboarding.pageIndicator', {
        current: currentIndex + 1,
        total: PAGES.length,
      })}
      style={styles.dots}
    >
      {PAGES.map((page, index) => (
        <View key={page.key} style={[styles.dot, index === currentIndex && styles.activeDot]} />
      ))}
    </View>
  );
}

export function OnboardingScreen() {
  const { t } = useTranslation();
  const { completeOnboarding } = useOnboarding();
  const [pageIndex, setPageIndex] = useState(0);
  const page = PAGES[pageIndex] ?? PAGES[0];
  const isLastPage = pageIndex === PAGES.length - 1;

  const finish = () => {
    completeOnboarding().catch((error: unknown) => {
      console.error('Saving onboarding completion failed', error);
    });
  };

  const goForward = () => {
    if (isLastPage) {
      finish();
      return;
    }
    setPageIndex(pageIndex + 1);
  };

  if (page === undefined) {
    return null;
  }

  return (
    <Screen scrollable={false} edges={['top', 'bottom']}>
      <View style={styles.top}>
        <LanguageToggle />
      </View>
      <Animated.View
        key={page.key}
        entering={FadeIn.duration(durations.medium)}
        exiting={FadeOut.duration(durations.short)}
        style={styles.page}
      >
        <View style={styles.illustration}>
          <Ionicons name={page.icon} size={ILLUSTRATION_ICON_SIZE} color={colors.accent} />
        </View>
        <AppText variant="title" accessibilityRole="header" style={styles.centred}>
          {t(`onboarding.pages.${page.key}.title`)}
        </AppText>
        <AppText tone="secondary" style={styles.centred}>
          {t(`onboarding.pages.${page.key}.subtitle`)}
        </AppText>
      </Animated.View>
      <PageDots currentIndex={pageIndex} />
      <PrimaryButton
        label={isLastPage ? t('onboarding.getStarted') : t('onboarding.next')}
        onPress={goForward}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: spacing.sm, alignItems: 'flex-end' },
  page: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  illustration: {
    width: ILLUSTRATION_SIZE,
    height: ILLUSTRATION_SIZE,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.accentSoft,
  },
  centred: { textAlign: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
  dot: {
    width: DOT_SIZE,
    height: DOT_SIZE,
    borderRadius: radii.pill,
    backgroundColor: colors.surfacePressed,
  },
  activeDot: { width: ACTIVE_DOT_WIDTH, backgroundColor: colors.accent },
});
