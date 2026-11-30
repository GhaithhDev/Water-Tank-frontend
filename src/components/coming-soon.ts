/**
 * Tells the user a feature isn't built yet. Used only for buttons that are in
 * the design but belong to a later milestone (adding a tank, sharing, help;
 * see docs/ROADMAP.md milestone 3), so the screens can match the design now.
 */
import type { TFunction } from 'i18next';
import { Alert } from 'react-native';

export function showComingSoon(t: TFunction): void {
  Alert.alert(t('common.comingSoonTitle'), t('common.comingSoonMessage'));
}
