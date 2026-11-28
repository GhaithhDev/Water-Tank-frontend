/**
 * Placeholder start screen for milestone 0: shows the app name from app.json
 * so a successful launch is visible on the phone and in the emulator.
 * Replaced by onboarding and the Home tab in milestone 1.
 */
import Constants from 'expo-constants';
import { StyleSheet, Text, View } from 'react-native';

// Temporary colours until the theme tokens arrive in milestone 1;
// taken from the navy background and white text of docs/design/screens.png.
const PLACEHOLDER_BACKGROUND_COLOR = '#0B1B3F';
const PLACEHOLDER_TEXT_COLOR = '#FFFFFF';

export default function PlaceholderScreen() {
  const appName = Constants.expoConfig?.name ?? '';

  return (
    <View style={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        {appName}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: PLACEHOLDER_BACKGROUND_COLOR,
  },
  title: {
    color: PLACEHOLDER_TEXT_COLOR,
    fontSize: 24,
    fontWeight: '600',
  },
});
