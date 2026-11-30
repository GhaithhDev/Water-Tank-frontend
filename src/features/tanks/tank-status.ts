/**
 * Colours for each tank status (Good / Medium / Low). The status itself comes
 * from the API; the app only chooses how to show it.
 */
import type { TankLevelStatus } from '@/api/mock';
import { colors } from '@/theme';

interface StatusColors {
  color: string;
  softColor: string;
}

export const TANK_STATUS_COLORS: Record<TankLevelStatus, StatusColors> = {
  good: { color: colors.statusGood, softColor: colors.statusGoodSoft },
  medium: { color: colors.statusMedium, softColor: colors.statusMediumSoft },
  low: { color: colors.statusLow, softColor: colors.statusLowSoft },
};
