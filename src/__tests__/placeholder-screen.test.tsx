// Lives outside src/app/ because Expo Router would treat any file there as a route.
import { describe, expect, it, jest } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';

import PlaceholderScreen from '@/app/index';

jest.mock('expo-constants', () => ({
  __esModule: true,
  default: { expoConfig: { name: 'Water Tank' } },
}));

describe('PlaceholderScreen', () => {
  it('shows the app name from app.json', async () => {
    await render(<PlaceholderScreen />);

    expect(screen.getByRole('header')).toHaveTextContent('Water Tank');
  });
});
